// Local synthetic acceptance probes. Never a service or authentication adapter.
import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {schema,executeSynthetic} from '../scripts/cloud-admin-transaction-prototype.js';

function workspace(fn){return ()=>{const dir=mkdtempSync(join(tmpdir(),'cineorder-r179-'));try{return fn(dir);}finally{rmSync(dir,{recursive:true,force:true});}};}
const open=path=>{const db=new DatabaseSync(path);db.exec('PRAGMA foreign_keys=ON');return db;};
const fixtureSchema=`CREATE TABLE fixture_session(id TEXT PRIMARY KEY, actor INTEGER NOT NULL REFERENCES actor(id), epoch INTEGER NOT NULL, until INTEGER NOT NULL, revoked INTEGER NOT NULL DEFAULT 0 CHECK(revoked IN (0,1)));`;
function init(db){db.exec('BEGIN IMMEDIATE');try{db.exec(schema+fixtureSchema);db.exec("INSERT INTO actor VALUES(1,'editor',1,0),(2,'reviewer',1,0),(3,'owner',1,0);INSERT INTO baseline VALUES('fixture-a',100);PRAGMA user_version=1;");db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}}
const lookup=`SELECT s.id FROM fixture_session s JOIN actor a ON a.id=s.actor WHERE s.id=? AND s.until>? AND s.revoked=0 AND a.active=1 AND s.epoch=a.epoch`;
const cmd=(patch={})=>({action:'create',entity:'fixture-a',expected:0,key:'request-1',note:'Synthetic only',runtime:110,target:'proposal-1',...patch});
const count=db=>['proposal','command','audit'].map(t=>db.prepare('SELECT count(*) AS n FROM '+t).get().n);

test('S01 storage-only: new Node process reads current fixture state but rejects expired and revoked rows',workspace(dir=>{
 const path=join(dir,'fixture.sqlite');const db=open(path);
 try{init(db);db.exec("INSERT INTO fixture_session VALUES('valid',1,0,200,0),('expired',1,0,100,0),('revoked',1,0,200,1),('old-epoch',2,0,200,0);UPDATE actor SET epoch=1 WHERE id=2;");}finally{db.close();}
 const worker=`import {DatabaseSync} from 'node:sqlite';const db=new DatabaseSync(process.argv[1],{readOnly:true});const q=db.prepare(${JSON.stringify(lookup)});console.log(JSON.stringify(['valid','expired','revoked','old-epoch','missing'].map(id=>!!q.get(id,100))));db.close();`;
 const result=spawnSync(process.execPath,['--input-type=module','-e',worker,path],{encoding:'utf8',timeout:5000});assert.equal(result.status,0,result.stderr);assert.deepEqual(JSON.parse(result.stdout),[true,false,false,false,false]);
}));

test('S03 storage-only: epoch revocation persists across independent database handles',workspace(dir=>{
 const path=join(dir,'fixture.sqlite'),a=open(path);let b;try{init(a);a.exec("INSERT INTO fixture_session VALUES('fixture',1,0,200,0)");b=open(path);assert.ok(b.prepare(lookup).get('fixture',100));a.exec('UPDATE actor SET active=0,epoch=1 WHERE id=1');assert.equal(b.prepare(lookup).get('fixture',100),undefined);a.exec('UPDATE actor SET active=1 WHERE id=1');assert.equal(b.prepare(lookup).get('fixture',100),undefined);}finally{b?.close();a.close();}
}));

test('D01 local migration: repeated initialization aborts without changing schema or fixture records',workspace(dir=>{
 const db=open(join(dir,'fixture.sqlite'));try{init(db);const inspect=()=>({version:db.prepare('PRAGMA user_version').get().user_version,objects:db.prepare('SELECT type,name,sql FROM sqlite_schema ORDER BY name').all(),baseline:db.prepare('SELECT * FROM baseline').all(),actors:db.prepare('SELECT * FROM actor ORDER BY id').all()});const before=inspect();assert.equal(before.version,1);assert.throws(()=>init(db));assert.deepEqual(inspect(),before);assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);}finally{db.close();}
}));

test('D02-D04 durable fixture: committed command reopens exactly once; injected audit failure changes nothing',workspace(dir=>{
 const path=join(dir,'fixture.sqlite');let db=open(path);try{init(db);const result=executeSynthetic(db,{id:1,epoch:0},cmd());db.close();db=open(path);assert.deepEqual(executeSynthetic(db,{id:1,epoch:0},cmd()),result);assert.deepEqual(count(db),[1,1,1]);db.exec("CREATE TRIGGER injected BEFORE INSERT ON audit BEGIN SELECT RAISE(ABORT,'fixture audit failure'); END;");assert.throws(()=>executeSynthetic(db,{id:1,epoch:0},cmd({action:'amend',expected:1,key:'request-2',runtime:120})),/fixture audit failure/);db.close();db=open(path);assert.deepEqual(count(db),[1,1,1]);assert.equal(db.prepare('SELECT runtime FROM proposal').get().runtime,110);assert.equal(db.prepare('SELECT runtime FROM baseline').get().runtime,100);}finally{db.close();}
}));

test('D05 independent local handles: stale write and revoked epoch cannot mutate durable ledger',workspace(dir=>{
 const path=join(dir,'fixture.sqlite'),a=open(path);let b;try{init(a);b=open(path);executeSynthetic(a,{id:1,epoch:0},cmd());executeSynthetic(a,{id:1,epoch:0},cmd({action:'amend',expected:1,key:'request-2',runtime:120}));assert.throws(()=>executeSynthetic(b,{id:1,epoch:0},cmd({action:'amend',expected:1,key:'stale',runtime:130})));a.exec('UPDATE actor SET epoch=1 WHERE id=1');assert.throws(()=>executeSynthetic(b,{id:1,epoch:0},cmd({action:'amend',expected:2,key:'revoked',runtime:130})));assert.deepEqual(count(b),[1,2,2]);}finally{b?.close();a.close();}
}));
