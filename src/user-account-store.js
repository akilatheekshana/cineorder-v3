import {accountBackup as canonicalBackup} from './private-sync-receipts.js';
// Isolated regular-user data layer. No public route or deployed binding imports this module.
// The verifier and progress codec are trusted server dependencies, not request-controlled inputs.
// Never substitute a decoded JWT, tokeninfo debug call, or client-supplied claims for verification.
export class AccountStorageUnavailable extends Error{}
const deny=()=>{throw Error('Account operation denied');};
const secret=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const digest=async v=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
const own=(v,k)=>Object.prototype.hasOwnProperty.call(v,k);
const maxRevision=2147483647;
const revision=v=>Number.isSafeInteger(v)&&v>=0&&v<maxRevision;
const challengeLifetime=300,sessionLifetime=86400*7;
const gates=Object.freeze({productionAuthorized:false,accountActivationAuthorized:false,independentApproval:false});
// Adapter for Google's documented OAuth2Client.verifyIdToken method. Cryptographic and
// provider-key verification are delegated to the approved library, not implemented here.
export function googleIdTokenVerifier(client,clientId){
 if(typeof client?.verifyIdToken!=='function'||typeof clientId!=='string'||!/^\d+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(clientId))deny();
 return async credential=>{
  if(typeof credential!=='string'||credential.length>16384||!/^[-_A-Za-z0-9]+\.[-_A-Za-z0-9]+\.[-_A-Za-z0-9]+$/.test(credential))deny();
  const ticket=await client.verifyIdToken({idToken:credential,audience:clientId});
  const p=ticket?.getPayload?.();if(!p)deny();return p;
 };
}
function validateClaims(p,clientId,now){
 if(!p||!['https://accounts.google.com','accounts.google.com'].includes(p.iss)||p.aud!==clientId||own(p,'azp')&&p.azp!==clientId||typeof p.sub!=='string'||!/^[A-Za-z0-9_-]{1,255}$/.test(p.sub)||!secret(p.nonce)||!Number.isSafeInteger(p.exp)||p.exp<=now||!Number.isSafeInteger(p.iat)||p.iat>now+60||p.iat<now-challengeLifetime-60||p.exp<=p.iat)deny();
 return {subject:p.sub,nonce:p.nonce};
}
// Preserve supported backup data including activity and list names; reject unknown extensions
// rather than silently upload or strip them. Guest backups remain local until explicit transfer.
export {canonicalBackup};
export function createUserAccountStore({db,googleClient,clientId,codec,clock=()=>Math.floor(Date.now()/1000),pruneOnLoginStart=false}){
 if(!db||typeof db.prepare!=='function'||typeof db.batch!=='function'||typeof codec?.parseBackup!=='function'||typeof codec?.encodeBackup!=='function'||typeof codec?.empty!=='function')deny();
 const verify=googleIdTokenVerifier(googleClient,clientId);
 const now=()=>{const n=clock();if(!Number.isSafeInteger(n)||n<0||n>Number.MAX_SAFE_INTEGER-sessionLifetime)deny();return n;};
 const statement=(sql,...args)=>{
  try{return db.prepare(sql).bind(...args);}catch{throw new AccountStorageUnavailable();}
 };
 async function run(...statements){
  let result;
  try{result=await db.batch(statements);}catch{throw new AccountStorageUnavailable();}
  if(!Array.isArray(result)||result.length!==statements.length||result.some(r=>r?.success!==true||!Array.isArray(r.results)))
   throw new AccountStorageUnavailable();
  return result.map(r=>r.results);
 }
 const sessionHash=async token=>{if(!secret(token))deny();return digest(token);};
 // Every query derives the principal from a current server session; no account ID is accepted.
 const principal='SELECT account_id FROM user_session WHERE session_hash=? AND expires_at>? AND issued_at<=?';
 const readSQL=`SELECT a.id,a.created_at AS createdAt,p.revision,p.backup,p.changed_at AS changedAt FROM user_account a LEFT JOIN user_progress p ON p.account_id=a.id WHERE a.id=(${principal})`;
 // Only an explicit all-null LEFT JOIN denotes an account with no progress.
 // Partial or malformed storage responses must never become an empty backup.
 function snapshot(rows,at,validated){
  if(!rows.length)deny();
  const r=rows[0];
  if(rows.length!==1||!secret(r?.id)||!Number.isSafeInteger(r.createdAt)||r.createdAt<0||r.createdAt>at)
   throw new AccountStorageUnavailable();
  if(r.revision===null&&r.backup===null&&r.changedAt===null)
   return {revision:0,backup:codec.encodeBackup(codec.empty()),...gates};
  if(!Number.isSafeInteger(r.revision)||r.revision<1||r.revision>maxRevision||
     !Number.isSafeInteger(r.changedAt)||r.changedAt<r.createdAt||r.changedAt>at)
   throw new AccountStorageUnavailable();
  try{
   // Only the exact, already validated submission can skip a second parse.
   if(typeof r.backup!=='string'||(r.backup!==validated&&canonicalBackup(codec,r.backup)!==r.backup))throw Error();
  }catch{throw new AccountStorageUnavailable();}
  return {revision:r.revision,backup:r.backup,...gates};
 }
 // Bounded indexed maintenance. Never scan or return an unlimited expired set.
 const pruneLimit=64;
 function expiredStatements(at){
  return [
   statement('DELETE FROM user_login_challenge WHERE nonce_hash IN (SELECT nonce_hash FROM user_login_challenge WHERE expires_at<=? ORDER BY expires_at LIMIT ?) RETURNING nonce_hash',at,pruneLimit),
   statement('DELETE FROM user_session WHERE session_hash IN (SELECT session_hash FROM user_session WHERE expires_at<=? ORDER BY expires_at LIMIT ?) RETURNING session_hash',at,pruneLimit)
  ];
 }
 async function startLogin(){
  const nonce=random(),binding=random(),at=now();
  // Hosted start is already admitted by the shared database budget. Keep cleanup
  // and issuance in one atomic batch; no public maintenance endpoint.
  const result=await run(...(pruneOnLoginStart===true?expiredStatements(at):[]),statement('INSERT INTO user_login_challenge(nonce_hash,binding_hash,expires_at) VALUES(?,?,?) RETURNING nonce_hash',await digest(nonce),await digest(binding),at+challengeLifetime));
  if(result.at(-1).length!==1)deny();return {nonce,binding,expiresAt:at+challengeLifetime,...gates};
 }
 async function finishLogin(credential,binding){
  if(!secret(binding))deny();const payload=await verify(credential),at=now(),{subject,nonce}=validateClaims(payload,clientId,at);
  const marker=random(),account=random(),token=random(),hash=await digest(token);
  const r=await run(
   statement('UPDATE user_login_challenge SET claimed_by=? WHERE nonce_hash=? AND binding_hash=? AND expires_at>? AND expires_at<=? AND claimed_by IS NULL RETURNING nonce_hash',marker,await digest(nonce),await digest(binding),at,at+challengeLifetime),
   statement('INSERT INTO user_account(id,google_subject,created_at) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM user_login_challenge WHERE claimed_by=?) ON CONFLICT(google_subject) DO NOTHING',account,subject,at,marker),
   statement('INSERT INTO user_session(session_hash,account_id,issued_at,expires_at) SELECT ?,id,?,? FROM user_account WHERE google_subject=? AND EXISTS(SELECT 1 FROM user_login_challenge WHERE claimed_by=?) RETURNING account_id',hash,at,at+sessionLifetime,subject,marker),
   statement('DELETE FROM user_login_challenge WHERE claimed_by=?',marker));
  if(r[0].length!==1||r[2].length!==1)deny();return {token,expiresAt:at+sessionLifetime,...gates};
 }
 async function sessionActive(token){const hash=await sessionHash(token),at=now();const [rows]=await run(statement(principal,hash,at,at));return rows.length===1;}
 async function readProgress(token){const hash=await sessionHash(token),at=now();const [rows]=await run(statement(readSQL,hash,at,at));return snapshot(rows,at);}
 async function replaceProgress(token,expectedRevision,text){
  if(!revision(expectedRevision))deny();
  const backup=canonicalBackup(codec,text),hash=await sessionHash(token);
  // Validate the stored copy before overwriting it, then bind the update to
  // the exact validated bytes. Recheck the principal inside the transaction.
  const before=now();
  const [prior]=await run(statement(readSQL,hash,before,before));
  const existing=snapshot(prior,before);
  if(existing.revision!==expectedRevision)return {status:'conflict',...existing};
  const at=now();
  if(at<before)throw new AccountStorageUnavailable();
  const change=expectedRevision===0?
   statement(`INSERT INTO user_progress(account_id,revision,backup,changed_at)
    SELECT account_id,1,?,? FROM (${principal}) WHERE account_id=?
    ON CONFLICT(account_id) DO NOTHING RETURNING revision`,backup,at,hash,at,at,prior[0].id):
   statement(`UPDATE user_progress SET revision=revision+1,backup=?,changed_at=?
    WHERE account_id=(${principal}) AND account_id=? AND revision=? AND backup=? AND changed_at=?
    RETURNING revision`,backup,at,hash,at,at,prior[0].id,expectedRevision,existing.backup,prior[0].changedAt);
  const [written,rows]=await run(change,statement(readSQL,hash,at,at));
  const current=snapshot(rows,at,backup);
  if(rows[0].id!==prior[0].id||written.length>1||
    (written.length===1?(written[0]?.revision!==expectedRevision+1||
      current.revision!==written[0].revision||current.backup!==backup):current.revision<=expectedRevision))
   throw new AccountStorageUnavailable();
  return {status:written.length===1?'saved':'conflict',...current};
 }
 // Sensitive operations require a recent login, checked in the same statement.
 const recent='SELECT account_id FROM user_session WHERE session_hash=? AND expires_at>? AND issued_at BETWEEN ? AND ?';
 async function exportAccount(token){
  const hash=await sessionHash(token),at=now();
  const [rows]=await run(statement(`SELECT a.id,a.google_subject AS subject,a.created_at AS createdAt,p.revision,p.backup,p.changed_at AS changedAt FROM user_account a LEFT JOIN user_progress p ON p.account_id=a.id WHERE a.id=(${recent})`,hash,at,at-300,at));
  const data=snapshot(rows,at),row=rows[0];
  if(!secret(row.id)||!Number.isSafeInteger(row.createdAt)||typeof row.subject!=='string'||!/^[A-Za-z0-9_-]{1,255}$/.test(row.subject))deny();
  return {format:'cineorder-account-v1',exportedAt:at,account:{id:row.id,googleSubject:row.subject,createdAt:row.createdAt},progress:{revision:data.revision,changedAt:row.changedAt,backup:JSON.parse(data.backup)}};
 }
 async function revokeSessions(token){
  const hash=await sessionHash(token),at=now();
  // No unbounded RETURNING list. Check the principal before deletion in the same batch.
  const [verified]=await run(statement(recent,hash,at,at-300,at),
   statement(`DELETE FROM user_session WHERE account_id=(${recent})`,hash,at,at-300,at));
  if(verified.length!==1)deny();
  return {revoked:true,...gates};
 }
 async function logout(token){const [rows]=await run(statement('DELETE FROM user_session WHERE session_hash=? RETURNING session_hash',await sessionHash(token)));return {revoked:rows.length===1,...gates};}
 async function deleteAccount(token,confirmation){
  if(confirmation!=='DELETE MY ACCOUNT')deny();const at=now();const [rows]=await run(statement('DELETE FROM user_account WHERE id=(SELECT account_id FROM user_session WHERE session_hash=? AND expires_at>? AND issued_at BETWEEN ? AND ?) RETURNING id',await sessionHash(token),at,at-300,at));if(rows.length!==1)deny();return {deleted:true,...gates,note:'Active account, progress and sessions removed by cascade. Historical backups require separate retention and recovery policy.'};
 }
 // Internal scheduled/owner-controlled maintenance only; no public endpoint.
 async function pruneExpired(){const at=now();const [challenges,sessions]=await run(...expiredStatements(at));return {challenges:challenges.length,sessions:sessions.length,...gates};}
 return Object.freeze({startLogin,finishLogin,sessionActive,readProgress,replaceProgress,exportAccount,revokeSessions,logout,deleteAccount,pruneExpired});
}
