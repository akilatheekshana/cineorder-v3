// Local owner-only test harness. Never imported by production or staging Workers.
// Requires explicit owner runtime clearance and local config; no secret or email in source.
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {lstatSync,readFileSync,openSync,closeSync,unlinkSync,constants} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Readable} from 'node:stream';
import {createPrivateAccountApp} from '../src/private-account-app.js';
import {privateStorageTarget} from './private-storage-path.js';
function statIfPresent(path){try{return lstatSync(path);}catch(e){if(e.code==='ENOENT')return null;throw e;}}
function acquirePrivateDatabase(path){
 const target=privateStorageTarget(path),lock=target+'.acceptance-lock';
 const fd=openSync(lock,constants.O_WRONLY|constants.O_CREAT|constants.O_EXCL|constants.O_NOFOLLOW,0o600);closeSync(fd);
 let released=false;const release=()=>{if(!released){unlinkSync(lock);released=true;}};
 try{
  for(const suffix of ['-journal','-wal','-shm'])if(statIfPresent(target+suffix))throw Error('Private database recovery required');
  const st=statIfPresent(target),fresh=!st;
  if(st&&(!st.isFile()||st.nlink!==1||st.uid!==process.getuid()||(st.mode&0o077)!==0))throw Error('Unsafe private database file');
  if(fresh){const fd=openSync(target,constants.O_WRONLY|constants.O_CREAT|constants.O_EXCL|constants.O_NOFOLLOW,0o600);closeSync(fd);}
  return {target,fresh,release};
 }catch(e){release();throw e;}
}
export function startPrivateAccountLocal({clientId,testEmails,databasePath,ownerRuntimeApproved=false}){
 if(ownerRuntimeApproved!==true||!databasePath||process.getuid?.()===0)throw Error('Owner-approved non-root local runtime required');
 if(!/^\d+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(clientId??'')||!Array.isArray(testEmails)||!testEmails.length||testEmails.length>10||testEmails.some(x=>typeof x!=='string'||!/^[-.a-z0-9]+@gmail\.com$/.test(x)))throw Error('Private Google configuration required');
 const lease=acquirePrivateDatabase(databasePath);let db;
 try{db=new DatabaseSync(lease.target);db.exec('PRAGMA foreign_keys=ON;');if(lease.fresh)db.exec(readFileSync(new URL('../database/account-migrations/001-user-accounts.sql',import.meta.url),'utf8'));const tables=db.prepare("SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name").all().map(x=>x.name);if(JSON.stringify(tables)!==JSON.stringify(['user_account','user_login_challenge','user_progress','user_session'])||db.prepare('PRAGMA quick_check').get().quick_check!=='ok'||db.prepare('PRAGMA foreign_key_check').all().length)throw Error('Unexpected database inventory or integrity');}catch(e){if(db?.isOpen)db.close();lease.release();throw e;}
 const shim={prepare(sql){return {bind(...params){return {sql,params}}}},async batch(statements){db.exec('BEGIN IMMEDIATE');try{const results=statements.map(s=>({success:true,results:db.prepare(s.sql).all(...s.params)}));db.exec('COMMIT');return results;}catch(e){db.exec('ROLLBACK');throw e;}}};
 const app=createPrivateAccountApp({db:shim,clientId,testEmails,enableLocalAcceptance:true});let active=0;
 const server=createServer({requestTimeout:15000,headersTimeout:5000,maxHeaderSize:8192},async(req,res)=>{if(req.headers.host!=='localhost:8787'||!req.url?.startsWith('/')||req.url.startsWith('//')||req.url.length>512||active>=8){res.writeHead(403,{'cache-control':'no-store'}).end();return;}active++;try{const headers=new Headers();for(const [k,v] of Object.entries(req.headers))if(typeof v==='string')headers.set(k,v);else if(Array.isArray(v))headers.set(k,v.join(', '));const method=req.method??'GET',hasBody=!['GET','HEAD'].includes(method);if(!hasBody&&(headers.has('transfer-encoding')||Number(headers.get('content-length')??0)!==0))throw Error('Unexpected body');const response=await app(new Request('http://localhost:8787'+req.url,{method,headers,...(hasBody?{body:Readable.toWeb(req),duplex:'half'}:{})}));for(const [k,v] of response.headers)if(k!=='set-cookie')res.setHeader(k,v);const cookies=response.headers.getSetCookie();if(cookies.length)res.setHeader('set-cookie',cookies);res.writeHead(response.status);res.end(Buffer.from(await response.arrayBuffer()));}catch{if(!res.headersSent)res.writeHead(403,{'cache-control':'no-store'});res.end('Denied');}finally{active--;}});
 const cleanup=()=>{try{if(db.isOpen)db.close();}finally{lease.release();}};server.on('close',cleanup);server.on('error',cleanup);server.listen(8787,'127.0.0.1');return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const server=startPrivateAccountLocal({clientId:process.env.CINE_GOOGLE_CLIENT_ID,testEmails:(process.env.CINE_GOOGLE_TEST_EMAILS??'').split(',').filter(Boolean),databasePath:process.env.CINE_LOCAL_ACCOUNT_DB,ownerRuntimeApproved:process.env.CINE_LOCAL_ACCOUNT_ACCEPTANCE==='owner-approved'});server.on('listening',()=>console.log('Private local account acceptance: http://localhost:8787/ (no production deployment)'));
}
