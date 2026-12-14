// Offline draft only. Never connects to an account or writes browser progress.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';
import progress from '../src/progress-source.js';
import {reconcileProgressModel} from '../src/progress-reconciliation.js';
const P=vm.runInNewContext(progress);
export function reconcileProgress(baseText,localText,remoteText,choices={}){return reconcileProgressModel(P,baseText,localText,remoteText,choices);}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const [base,local,remote,choices,...extra]=process.argv.slice(2);if(!base||!local||!remote||extra.length)throw Error('Usage: node scripts/progress-reconciliation.js BASE.json LOCAL.json REMOTE.json [CHOICES.json]');const read=path=>{const b=readFileSync(path);if(b.length>1000000)throw Error('Input exceeds 1 MB');return b.toString('utf8');};const result=reconcileProgress(read(base),read(local),read(remote),choices?JSON.parse(read(choices)):{});console.log(JSON.stringify(result,null,2));if(result.status!=='draft-ready')process.exitCode=1;}
