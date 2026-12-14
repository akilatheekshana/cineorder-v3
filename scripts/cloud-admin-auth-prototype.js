// LOCAL SYNTHETIC MODEL ONLY. No network, real OAuth, WebAuthn, D1 or deployment entrypoint.
import {randomBytes,createHash} from 'node:crypto';
export const origin='https://admin.invalid';
const callback=origin+'/callback';
const random=()=>randomBytes(32).toString('base64url');
const digest=v=>createHash('sha256').update(v).digest('base64url');
const token=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{43}$/.test(v);
const roles=Object.freeze({editor:['read','draft'],reviewer:['read'],owner:['read'],auditor:['read']});
const reject=()=>{throw Error('Prototype access denied');};
export function syntheticAdmin({principals,exchangeMock,assertionMock,now=Date.now,available=()=>true,capacity=64}){
 if(!Number.isSafeInteger(capacity)||capacity<1||capacity>64||typeof exchangeMock!=='function'||typeof assertionMock!=='function')reject();
 if(!Array.isArray(principals)||principals.length<1||principals.length>16)reject();
 const people=new Map(),credentials=new Set();
 for(const p of principals){if(!Number.isSafeInteger(p.id)||p.id<=0||people.has(p.id)||!Object.hasOwn(roles,p.role)||!token(p.credential)||credentials.has(p.credential)||typeof p.active!=='boolean')reject();credentials.add(p.credential);people.set(p.id,{...p,epoch:0});}
 const attempts=new Map(),pending=new Map(),sessions=new Map();
 const check=()=>{if(available()!==true)reject();};
 const fresh=(map,key)=>{const r=map.get(key);if(!r||now()>=r.until){map.delete(key);reject();}return r;};
 const consume=(map,key)=>{const r=fresh(map,key);map.delete(key);return r;};
 const room=map=>{for(const [k,v] of map)if(now()>=v.until)map.delete(k);if(map.size>=capacity)reject();};
 const person=(id,epoch)=>{const p=people.get(id);if(!p?.active||(epoch!==undefined&&p.epoch!==epoch))reject();return p;};
 const context=(ctx,method,mutating)=>{check();if(ctx?.host!==origin||ctx.method!==method||(mutating&&ctx.origin!==origin))reject();};
 const valid=(...values)=>{if(!values.every(token))reject();};
 const start=ctx=>{context(ctx,'POST',true);room(attempts);const state=random(),binding=random(),verifier=random();attempts.set(digest(state),{binding:digest(binding),verifier,until:now()+120000});return {state,binding,pkce:digest(verifier),redirect:callback};};
 const finish=async(ctx,input)=>{context(ctx,'GET',false);const {state,binding,code,redirect}=input??{};valid(state,binding);if(redirect!==callback||typeof code!=='string'||! /^[A-Za-z0-9_-]{1,128}$/.test(code))reject();const key=digest(state),a=fresh(attempts,key);if(a.binding!==digest(binding))reject();consume(attempts,key);const identity=await exchangeMock({code,verifier:a.verifier,redirect:callback});check();if(now()>=a.until||!identity||!Array.isArray(identity.scopes)||identity.scopes.length!==0)reject();const p=person(identity.id);room(pending);const ticket=random(),challenge=random();pending.set(digest(ticket),{id:p.id,epoch:p.epoch,binding:digest(binding),challenge,until:now()+120000});return {ticket,challenge};};
 const stepUp=async(ctx,input)=>{context(ctx,'POST',true);const {ticket,binding,assertion}=input??{};valid(ticket,binding);const key=digest(ticket),r=fresh(pending,key);if(r.binding!==digest(binding))reject();const p=person(r.id,r.epoch);consume(pending,key);const result=await assertionMock({assertion,challenge:r.challenge,credential:p.credential,origin,rpId:'admin.invalid'});check();person(r.id,r.epoch);if(now()>=r.until||result?.verified!==true||result.userVerified!==true||result.credential!==p.credential)reject();room(sessions);const session=random(),csrf=random();sessions.set(digest(session),{id:r.id,epoch:r.epoch,csrf:digest(csrf),until:now()+300000});return {session,csrf};};
 const authenticate=(ctx,input,action)=>{if(!['read','draft','logout'].includes(action))reject();context(ctx,action==='read'?'GET':'POST',action!=='read');const {session,csrf}=input??{};valid(session);const r=fresh(sessions,digest(session)),p=person(r.id,r.epoch);if(action!=='read'){valid(csrf);if(digest(csrf)!==r.csrf)reject();}if(action==='logout'){sessions.delete(digest(session));return {ok:true};}if(!roles[p.role].includes(action))reject();return {id:p.id,role:p.role,action,publicationAuthorized:false,synthetic:true};};
 // Test harness control only; deliberately not exposed as a browser route.
 const changePrincipal=(id,role,active)=>{const p=people.get(id);if(!p||!Object.hasOwn(roles,role)||typeof active!=='boolean')reject();p.role=role;p.active=active;p.epoch++;for(const [k,r] of sessions)if(r.id===id)sessions.delete(k);for(const [k,r] of pending)if(r.id===id)pending.delete(k);};
 return Object.freeze({start,finish,stepUp,authenticate,changePrincipal});
}
