// Offline synthetic sync lifecycle only. No authentication, persistent service or live account.
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import progress from '../src/progress-source.js';
import {reconcileProgressModel} from '../src/progress-reconciliation.js';
const P=vm.runInNewContext(progress),hash=s=>createHash('sha256').update(s).digest('hex');
const gates={accountAuthorized:false,syncAuthorized:false,productionAuthorized:false};
const canonical=text=>P.encodeBackup(P.parseBackup(text));
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const scopeOk=s=>typeof s==='string'&&/^fixture-[a-z0-9-]{1,48}$/.test(s);
const counter=n=>Number.isSafeInteger(n)&&n>=1;
function snapshot(scope,generation,revision,backup){return Object.freeze({scope,generation,revision,backup,digest:hash(backup)});}
function valid(s){if(!exact(s,['scope','generation','revision','backup','digest'])||!scopeOk(s.scope)||!counter(s.generation)||!counter(s.revision)||canonical(s.backup)!==s.backup||hash(s.backup)!==s.digest)throw Error('Invalid synthetic checkpoint');return s;}
const same=(a,b)=>a.scope===b.scope&&a.generation===b.generation&&a.revision===b.revision&&a.digest===b.digest;
const result=(status,extra={})=>({status,...gates,...extra});
export function initialSyncCheckpoint(scope,backup){if(!scopeOk(scope))throw Error('Synthetic fixture scope required');return snapshot(scope,1,1,canonical(backup));}
export function replaceSyncCheckpoint(current,expected,backup){valid(current);valid(expected);if(current.scope!==expected.scope)return result('scope-mismatch');if(current.generation!==expected.generation)return result('generation-retired');if(!same(current,expected))return result('stale-checkpoint');const next=canonical(backup);if(next===current.backup)return result('unchanged',{checkpoint:current});if(!counter(current.revision+1))throw Error('Revision limit reached');return result('draft-replaced',{checkpoint:snapshot(current.scope,current.generation,current.revision+1,next)});}
export function resetSyncCheckpoint(current,expected){valid(current);valid(expected);if(current.scope!==expected.scope)return result('scope-mismatch');if(current.generation!==expected.generation)return result('generation-retired');if(!same(current,expected))return result('stale-checkpoint');if(!counter(current.generation+1))throw Error('Generation limit reached');return result('draft-reset',{checkpoint:snapshot(current.scope,current.generation+1,1,P.encodeBackup(P.empty()))});}
export function reviewSyncConflict(base,current,localBackup,choices={}){valid(base);valid(current);if(base.scope!==current.scope)return result('scope-mismatch');if(base.generation!==current.generation)return result('generation-retired');if(base.revision>current.revision||(base.revision===current.revision&&!same(base,current)))return result('invalid-base');const review=reconcileProgressModel(P,base.backup,localBackup,current.backup,choices);return result(review.status,{review,expected:current,note:'Synthetic checkpoints only. Matching fixture labels and counters do not authenticate accounts or prove common ancestry. No server transaction, storage mutation or deletion guarantee.'});}
