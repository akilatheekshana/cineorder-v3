// Offline only. The caller holds the high-entropy key and independently trusted
// latest checkpoint digest separately. No restored database is automatically activated.
import {createCipheriv,createDecipheriv,createHash,randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,openSync,closeSync,readSync,writeSync,fsyncSync,fstatSync} from 'node:fs';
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
export function sealAccounts(source,path,key){
 requireValid(Buffer.isBuffer(key)&&key.length===32);
 const db=new DatabaseSync(source,{readOnly:true});
 let fd;
 try{
  db.exec('BEGIN');check(db);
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
 }finally{if(fd!==undefined)closeSync(fd);db.close();}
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
