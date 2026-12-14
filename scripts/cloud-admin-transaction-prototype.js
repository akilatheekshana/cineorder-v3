// Synthetic, local SQLite model only. Not a Worker, D1 adapter, or real authentication.
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
export const schema = `
CREATE TABLE actor(id INTEGER PRIMARY KEY, role TEXT NOT NULL CHECK(role IN ('editor','reviewer','owner','auditor')), active INTEGER NOT NULL CHECK(active IN (0,1)), epoch INTEGER NOT NULL CHECK(epoch>=0));
CREATE TABLE baseline(entity TEXT PRIMARY KEY, runtime INTEGER NOT NULL CHECK(runtime BETWEEN 1 AND 1440));
CREATE TABLE proposal(id TEXT PRIMARY KEY, entity TEXT NOT NULL REFERENCES baseline(entity), creator INTEGER NOT NULL REFERENCES actor(id), runtime INTEGER NOT NULL CHECK(runtime BETWEEN 1 AND 1440), state TEXT NOT NULL CHECK(state IN ('draft','reviewed','approved','rejected')), version INTEGER NOT NULL CHECK(version>0), reviewer INTEGER REFERENCES actor(id), CHECK(state NOT IN ('reviewed','approved') OR reviewer IS NOT NULL));
CREATE UNIQUE INDEX one_approval ON proposal(entity) WHERE state='approved';
CREATE TABLE command(key TEXT PRIMARY KEY, fingerprint TEXT NOT NULL, actor INTEGER NOT NULL REFERENCES actor(id), epoch INTEGER NOT NULL, action TEXT NOT NULL CHECK(action IN ('create','amend','review','approve','reject')), target TEXT NOT NULL, entity TEXT NOT NULL, expected INTEGER NOT NULL, runtime INTEGER, note TEXT NOT NULL, result_version INTEGER NOT NULL);
CREATE TABLE audit(key TEXT PRIMARY KEY REFERENCES command(key), target TEXT NOT NULL REFERENCES proposal(id), version INTEGER NOT NULL, state TEXT NOT NULL, actor INTEGER NOT NULL REFERENCES actor(id), UNIQUE(target,version));
CREATE TRIGGER command_guard BEFORE INSERT ON command BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM actor a WHERE a.id=NEW.actor AND a.active=1 AND a.epoch=NEW.epoch AND ((a.role='editor' AND NEW.action IN ('create','amend')) OR (a.role='reviewer' AND NEW.action IN ('review','reject')) OR (a.role='owner' AND NEW.action IN ('approve','reject')))) THEN RAISE(ABORT,'role or epoch denied') END;
 SELECT CASE WHEN (SELECT count(*) FROM command)>=2000 THEN RAISE(ABORT,'audit capacity') END;
 SELECT CASE WHEN NEW.result_version<>NEW.expected+1 OR length(NEW.note) NOT BETWEEN 1 AND 500 THEN RAISE(ABORT,'invalid command') END;
 SELECT CASE WHEN NEW.action IN ('create','amend') AND (NEW.runtime IS NULL OR NEW.runtime NOT BETWEEN 1 AND 1440 OR NOT EXISTS(SELECT 1 FROM baseline b WHERE b.entity=NEW.entity AND b.runtime<>NEW.runtime)) THEN RAISE(ABORT,'invalid runtime') END;
 SELECT CASE WHEN NEW.action NOT IN ('create','amend') AND NEW.runtime IS NOT NULL THEN RAISE(ABORT,'immutable proposed value') END;
 SELECT CASE WHEN NEW.action='create' AND (NEW.expected<>0 OR EXISTS(SELECT 1 FROM proposal WHERE id=NEW.target) OR (SELECT count(*) FROM proposal)>=500) THEN RAISE(ABORT,'create conflict') END;
 SELECT CASE WHEN NEW.action<>'create' AND NOT EXISTS(SELECT 1 FROM proposal p WHERE p.id=NEW.target AND p.entity=NEW.entity AND p.version=NEW.expected AND ((NEW.action='amend' AND p.state='draft' AND p.creator=NEW.actor) OR (NEW.action='review' AND p.state='draft' AND p.creator<>NEW.actor) OR (NEW.action='approve' AND p.state='reviewed' AND p.creator<>NEW.actor AND p.reviewer<>NEW.actor) OR (NEW.action='reject' AND p.state IN ('draft','reviewed') AND p.creator<>NEW.actor))) THEN RAISE(ABORT,'revision or transition conflict') END;
END;
CREATE TRIGGER command_apply AFTER INSERT ON command BEGIN
 INSERT INTO proposal(id,entity,creator,runtime,state,version) SELECT NEW.target,NEW.entity,NEW.actor,NEW.runtime,'draft',1 WHERE NEW.action='create';
 UPDATE proposal SET runtime=CASE WHEN NEW.action='amend' THEN NEW.runtime ELSE runtime END, state=CASE NEW.action WHEN 'review' THEN 'reviewed' WHEN 'approve' THEN 'approved' WHEN 'reject' THEN 'rejected' ELSE state END, reviewer=CASE WHEN NEW.action='review' THEN NEW.actor ELSE reviewer END, version=NEW.result_version WHERE id=NEW.target AND NEW.action<>'create';
 INSERT INTO audit(key,target,version,state,actor) SELECT NEW.key,id,version,state,NEW.actor FROM proposal WHERE id=NEW.target;
END;
CREATE TRIGGER command_no_update BEFORE UPDATE ON command BEGIN SELECT RAISE(ABORT,'immutable command'); END;
CREATE TRIGGER command_no_delete BEFORE DELETE ON command BEGIN SELECT RAISE(ABORT,'immutable command'); END;
CREATE TRIGGER audit_no_update BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT,'immutable audit'); END;
CREATE TRIGGER audit_no_delete BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT,'immutable audit'); END;
`;
const id=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(v);
export function setupSyntheticDatabase(){
 const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON;'+schema);
 db.exec("INSERT INTO actor VALUES(1,'editor',1,0),(2,'reviewer',1,0),(3,'owner',1,0),(4,'auditor',1,0);INSERT INTO baseline VALUES('fixture-a',100),('fixture-b',120);");return db;
}
// actor/epoch supplied by trusted test harness, never accepted from a browser.
export function executeSynthetic(db,principal,input){
 const keys=['action','entity','expected','key','note','runtime','target'];
 if(!input||Object.getPrototypeOf(input)!==Object.prototype||Object.keys(input).sort().join('|')!==keys.join('|')||!id(input.key)||!id(input.target)||!id(input.entity)||!['create','amend','review','approve','reject'].includes(input.action)||!Number.isSafeInteger(input.expected)||input.expected<0||input.expected>2000||!(input.runtime===null||Number.isInteger(input.runtime)&&input.runtime>=1&&input.runtime<=1440)||typeof input.note!=='string'||!input.note.trim()||input.note.length>500||/[\x00-\x1f\x7f<>]/.test(input.note)||!Number.isSafeInteger(principal?.id)||!Number.isSafeInteger(principal?.epoch))throw Error('Invalid synthetic request');
 const fingerprint=createHash('sha256').update(JSON.stringify([principal.id,principal.epoch,...keys.map(k=>input[k])])).digest('hex');
 db.exec('BEGIN IMMEDIATE');
 try{
  const a=db.prepare('SELECT role FROM actor WHERE id=? AND epoch=? AND active=1').get(principal.id,principal.epoch);
  if(!a)throw Error('Inactive or stale principal');
  const old=db.prepare('SELECT fingerprint FROM command WHERE key=?').get(input.key);
  if(old){if(old.fingerprint!==fingerprint)throw Error('Idempotency conflict');}
  else db.prepare('INSERT INTO command VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(input.key,fingerprint,principal.id,principal.epoch,input.action,input.target,input.entity,input.expected,input.runtime,input.note,input.expected+1);
  const result=db.prepare('SELECT target,version,state FROM audit WHERE key=?').get(input.key);
  if(!result)throw Error('Missing audit result');db.exec('COMMIT');return {...result,publicationAuthorized:false};
 }catch(e){db.exec('ROLLBACK');throw e;}
}
