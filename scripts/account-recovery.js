// Offline only. The caller holds the high-entropy key and independently trusted
// latest checkpoint digest separately. No restored database is automatically activated.
import {createHmac,createCipheriv,createDecipheriv,createHash,randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,openSync,closeSync,readSync,writeSync,fsyncSync,fstatSync} from 'node:fs';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {hostedBudgetLimits} from '../src/private-hosted-budget.js';
import {canonicalBackup} from '../src/user-account-store.js';
import {createProgress} from '../src/progress-source.js';
const codec=createProgress(),magic=Buffer.from('cineorder-account-v1\n');
const tables={
 user_account:['id','google_subject','created_at'],
 user_progress:['account_id','revision','backup','changed_at'],
 acceptance_budget:['bucket','minute','day','minute_count','day_count']
};
function requireValid(ok){if(!ok)throw Error('Invalid recovery checkpoint');}
function check(db){
 requireValid(db.prepare('PRAGMA quick_check(1)').get().quick_check==='ok');
 requireValid(!db.prepare('PRAGMA foreign_key_check').get());
}
function validate(table,row){
 if(table==='user_account')requireValid(/^[a-f0-9]{64}$/.test(row.id)&&/^[A-Za-z0-9_-]{1,255}$/.test(row.google_subject));
 if(table==='user_progress')requireValid(canonicalBackup(codec,row.backup)===row.backup);
 for(const value of Object.values(row))requireValid(typeof value==='string'||Number.isSafeInteger(value));
}
function withSource(source,key,run){
 requireValid(Buffer.isBuffer(key)&&key.length===32);
 const db=new DatabaseSync(source,{readOnly:true});
 try{
  db.exec('PRAGMA trusted_schema=OFF; PRAGMA cache_size=-2048; BEGIN');check(db);
  return run(db);
 }finally{db.close();}
}
export function sealAccounts(source,path,key){
 return withSource(source,key,db=>writeArchive(db,path,key));
}
function writeArchive(db,path,key){
 let fd;
 try{
  const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);
  cipher.setAAD(magic);
  const hash=createHash('sha256');
  fd=openSync(path,'wx',0o600);
  function write(bytes){
   hash.update(bytes);
   for(let offset=0;offset<bytes.length;){
    const n=writeSync(fd,bytes,offset,bytes.length-offset);requireValid(n>0);offset+=n;
   }
  }
  write(magic);write(iv);
  for(const [table,fields] of Object.entries(tables)){
   for(const row of db.prepare('SELECT '+fields.join(',')+' FROM '+table+' ORDER BY 1').iterate()){
    validate(table,row);
    const bytes=Buffer.from(JSON.stringify([table,...fields.map(k=>row[k])]));
    requireValid(bytes.length<=2100000);
    const size=Buffer.alloc(4);size.writeUInt32BE(bytes.length);
    write(cipher.update(size));write(cipher.update(bytes));
   }
  }
  write(cipher.final());write(cipher.getAuthTag());fsyncSync(fd);
  return hash.digest('hex');
 }finally{if(fd!==undefined)closeSync(fd);}
}
export function recoverCandidate(path,key,latestDigest){
 requireValid(Buffer.isBuffer(key)&&key.length===32&&typeof latestDigest==='string'&&/^[a-f0-9]{64}$/.test(latestDigest));
 const fd=openSync(path,'r');let db;
 try{
  const stat=fstatSync(fd);requireValid(stat.isFile()&&stat.size>=magic.length+28);
  // Verify the independently pinned file before parsing any plaintext. Recheck on the
  // second pass so changes during recovery cannot yield an accepted candidate.
  const first=createHash('sha256'),block=Buffer.alloc(65536);
  let offset=0;
  while(offset<stat.size){
   const n=readSync(fd,block,0,Math.min(block.length,stat.size-offset),offset);
   requireValid(n>0);first.update(block.subarray(0,n));offset+=n;
  }
  requireValid(first.digest('hex')===latestDigest);
  const hash=createHash('sha256');
  function read(size){
   const bytes=Buffer.alloc(size);
   for(let offset=0;offset<size;){
    const n=readSync(fd,bytes,offset,size-offset,null);requireValid(n>0);offset+=n;
   }
   hash.update(bytes);return bytes;
  }
  requireValid(read(magic.length).equals(magic));
  const decipher=createDecipheriv('aes-256-gcm',key,read(12));
  decipher.setAAD(magic);
  // SQLite temporary database can spill to disk. Never open an existing destination.
  db=new DatabaseSync('');
  db.exec('PRAGMA foreign_keys=ON;PRAGMA cache_size=-2048;BEGIN');
  for(const file of ['001-user-accounts','002-hosted-acceptance-budget'])
   db.exec(readFileSync(new URL('../database/account-migrations/'+file+'.sql',import.meta.url),'utf8'));
  const inserts=new Map(Object.entries(tables).map(([t,f])=>[t,db.prepare('INSERT INTO '+t+' ('+f.join(',')+') VALUES ('+f.map(()=>'?').join(',')+')')]));
  let remaining=stat.size-magic.length-28;
  while(remaining){
   requireValid(remaining>=4);
   const n=decipher.update(read(4)).readUInt32BE();remaining-=4;
   requireValid(n>0&&n<=2100000&&n<=remaining);
   const [table,...values]=JSON.parse(decipher.update(read(n)).toString('utf8'));remaining-=n;
   requireValid(inserts.has(table)&&values.length===tables[table].length);
   validate(table,Object.fromEntries(tables[table].map((k,i)=>[k,values[i]])));
   inserts.get(table).run(...values);
  }
  decipher.setAuthTag(read(16));decipher.final();
  requireValid(hash.digest('hex')===latestDigest&&fstatSync(fd).size===stat.size);
  check(db);db.exec('COMMIT;PRAGMA query_only=ON');
  return db;
 }catch{db?.close();throw Error('Recovery denied');}finally{closeSync(fd);}
}

// A separate, latest inventory permits recovery after deletions without retaining
// plaintext identities or copies of progress. Keep its pin outside both files.

const inventoryVersion='cineorder-survivors-v1';
const rowsOf=db=>db.prepare(`SELECT a.id,a.google_subject,a.created_at,p.revision,p.backup,p.changed_at
 FROM user_account a LEFT JOIN user_progress p ON a.id=p.account_id ORDER BY a.id`);
function fingerprint(key,salt,row){
 validate('user_account',{id:row.id,google_subject:row.google_subject,created_at:row.created_at});
 if(row.revision!==null)validate('user_progress',{revision:row.revision,backup:row.backup,changed_at:row.changed_at});
 return createHmac('sha256',key).update(inventoryVersion).update(salt).update(JSON.stringify(row)).digest('hex');
}
function inventoryDigest(db,key){
 const hash=createHmac('sha256',key).update(inventoryVersion+'-pin');
 for(const query of ['SELECT salt FROM metadata','SELECT fingerprint FROM survivors ORDER BY fingerprint',
  'SELECT bucket,minute,day,minute_count,day_count FROM budgets ORDER BY bucket']){
  for(const row of db.prepare(query).iterate())hash.update(JSON.stringify(row)+'\n');
  hash.update('\n');
 }
 return hash.digest('hex');
}
export function sealInventory(source,path,key){
 requireValid(Buffer.isBuffer(key)&&key.length===32);
 return withSource(source,key,live=>writeInventory(live,path,key));
}
function writeInventory(live,path,key){
 let db;
 try{
  closeSync(openSync(path,'wx',0o600));
  db=new DatabaseSync(path);
  db.exec(`PRAGMA synchronous=FULL; BEGIN;
   CREATE TABLE metadata(salt TEXT NOT NULL);
   CREATE TABLE survivors(fingerprint TEXT PRIMARY KEY NOT NULL);
   CREATE TABLE budgets(bucket TEXT PRIMARY KEY NOT NULL,minute INTEGER,day INTEGER,minute_count INTEGER,day_count INTEGER);`);
  const salt=randomBytes(32).toString('hex');
  db.prepare('INSERT INTO metadata VALUES(?)').run(salt);
  const add=db.prepare('INSERT INTO survivors VALUES(?)');
  for(const row of rowsOf(live).iterate())add.run(fingerprint(key,salt,row));
  const budget=db.prepare('INSERT INTO budgets VALUES(?,?,?,?,?)');
  for(const row of live.prepare('SELECT * FROM acceptance_budget').iterate())
   budget.run(...tables.acceptance_budget.map(k=>row[k]));
  db.exec('COMMIT;PRAGMA query_only=ON');check(db);
  return inventoryDigest(db,key);
 }finally{db?.close();}
}
export function reconcileCandidate(archive,key,archivePin,inventory,latestPin){
 requireValid(typeof latestPin==='string'&&/^[a-f0-9]{64}$/.test(latestPin));
 const proof=new DatabaseSync(inventory,{readOnly:true});
 let db;
 try{
  proof.exec('PRAGMA trusted_schema=OFF;BEGIN');
  check(proof);
  requireValid(proof.prepare("SELECT count(*) AS n FROM sqlite_schema WHERE type='table' AND name IN ('metadata','survivors','budgets') AND sql NOT LIKE 'CREATE VIRTUAL%'").get().n===3);
  requireValid(inventoryDigest(proof,key)===latestPin);
  const salt=proof.prepare('SELECT salt FROM metadata').get().salt;
  requireValid(/^[a-f0-9]{64}$/.test(salt));
  db=recoverCandidate(archive,key,archivePin);
  db.exec('PRAGMA query_only=OFF;PRAGMA secure_delete=ON;BEGIN;CREATE TEMP TABLE excluded(id TEXT PRIMARY KEY)');
  const match=proof.prepare('SELECT 1 FROM survivors WHERE fingerprint COLLATE BINARY=?');
  const exclude=db.prepare('INSERT INTO excluded VALUES(?)');
  let found=0;
  for(const row of rowsOf(db).iterate()){
   if(match.get(fingerprint(key,salt,row)))found++;
   else exclude.run(row.id);
  }
  // A new identity, re-registration or changed progress needs a newer backup.
  requireValid(found===proof.prepare('SELECT count(*) AS n FROM survivors').get().n);
  db.exec('DELETE FROM user_account WHERE id IN (SELECT id FROM excluded); DROP TABLE excluded');
  const present=proof.prepare('SELECT 1 FROM budgets WHERE bucket=?');
  for(const {bucket} of db.prepare('SELECT bucket FROM acceptance_budget').iterate())requireValid(present.get(bucket));
  const old=db.prepare('SELECT * FROM acceptance_budget WHERE bucket=?');
  const update=db.prepare('INSERT OR REPLACE INTO acceptance_budget VALUES(?,?,?,?,?)');
  for(const current of proof.prepare('SELECT * FROM budgets').iterate()){
   const prior=old.get(current.bucket);
   if(prior)requireValid(current.minute>=prior.minute&&
    (current.minute!==prior.minute||current.minute_count>=prior.minute_count)&&
    (current.day!==prior.day||current.day_count>=prior.day_count));
   update.run(...tables.acceptance_budget.map(k=>current[k]));
  }
  check(db);db.exec('COMMIT; PRAGMA query_only=ON');
  return db;
 }catch{db?.close();throw Error('Reconciliation denied');}finally{proof.close();}
}

// Both artifacts come from one SQLite read transaction. Only return the two
// pins after a complete isolated recovery. Never use the newest directory name
// to select a backup. The owner must retain the latest trusted pins separately.
export function openCheckpoint(directory,key,pins){
 requireValid(pins?.version===1);
 return reconcileCandidate(join(directory,'accounts.enc'),key,pins.archive,
  join(directory,'inventory.db'),pins.inventory);
}
function checkContinuity(live,prior){
 const lookup=prior?.prepare('SELECT * FROM user_account WHERE id=?');
 const progress=prior?.prepare('SELECT * FROM user_progress WHERE account_id=?');
 const rejoined=prior?.prepare('SELECT created_at FROM user_account WHERE google_subject=?');
 let survivors=0;
 for(const row of rowsOf(live).iterate()){
  if(row.revision!==null)requireValid(row.changed_at>=row.created_at);
  if(!prior)continue;
  const old=lookup.get(row.id);
  if(!old){
   const earlier=rejoined.get(row.google_subject);
   if(earlier)requireValid(row.created_at>=earlier.created_at);
   continue;
  }
  survivors++;
  requireValid(old.google_subject===row.google_subject&&old.created_at===row.created_at);
  const saved=progress.get(row.id);
  if(!saved)continue;
  requireValid(row.revision!==null&&row.revision>=saved.revision&&row.changed_at>=saved.changed_at);
  if(row.revision===saved.revision)requireValid(row.backup===saved.backup&&row.changed_at===saved.changed_at);
 }
 const buckets=new Map();
 for(const row of live.prepare('SELECT * FROM acceptance_budget').iterate()){
  requireValid(Object.hasOwn(hostedBudgetLimits,row.bucket));
  const [minute,day]=hostedBudgetLimits[row.bucket];
  requireValid(row.minute_count<=minute&&row.day_count<=day&&row.day_count>=row.minute_count);
  buckets.set(row.bucket,row);
 }
 if(!prior)return 0;
 for(const old of prior.prepare('SELECT * FROM acceptance_budget').iterate()){
  const next=buckets.get(old.bucket);
  requireValid(next&&next.minute>=old.minute);
  if(next.minute===old.minute)requireValid(next.minute_count>=old.minute_count&&
   next.minute_count-old.minute_count===next.day_count-old.day_count);
  else if(next.day===old.day)requireValid(next.day_count>=old.day_count+next.minute_count);
 }
 return prior.prepare('SELECT count(*) n FROM user_account').get().n-survivors;
}
export function sealCheckpoint(source,directory,key,previous){
 // Explicit null starts the first generation. A missing prior is never
 // silently interpreted as permission to start over.
 requireValid(previous===null||previous?.directory&&previous?.pins);
 return withSource(source,key,live=>{
  const prior=previous===null?null:openCheckpoint(previous.directory,key,previous.pins);
  let removed;
  try{removed=checkContinuity(live,prior);}finally{prior?.close();}
  mkdirSync(directory,{mode:0o700});
  const archive=writeArchive(live,join(directory,'accounts.enc'),key);
  const inventory=writeInventory(live,join(directory,'inventory.db'),key);
  const pins={version:1,archive,inventory};
  const recovered=openCheckpoint(directory,key,pins);
  try{
   for(const table of Object.keys(tables)){
    const query='SELECT '+tables[table].join(',')+' FROM '+table+' ORDER BY 1';
    const cursor=recovered.prepare(query).iterate();
    for(const row of live.prepare(query).iterate()){
     requireValid(JSON.stringify(row)===JSON.stringify(cursor.next().value));
    }
    requireValid(cursor.next().done);
   }
   for(const table of ['user_session','user_login_challenge'])
    requireValid(!recovered.prepare('SELECT 1 FROM '+table+' LIMIT 1').get());
   return {pins,removed,activationAuthorized:false};
  }finally{recovered.close();}
 });
}
