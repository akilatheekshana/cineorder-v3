// Local-only D1-shaped batch contract. Never bind a real database to this prototype.
import {createHash} from 'node:crypto';
const keys=['action','entity','expected','key','note','runtime','target'];
const id=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(v);
export async function executeBatchPrototype(db,principal,input){
 if(!input||Object.getPrototypeOf(input)!==Object.prototype||Object.keys(input).sort().join('|')!==keys.join('|')||!id(input.key)||!id(input.target)||!id(input.entity)||!['create','amend','review','approve','reject'].includes(input.action)||!Number.isSafeInteger(input.expected)||input.expected<0||input.expected>2000||!(input.runtime===null||Number.isInteger(input.runtime)&&input.runtime>=1&&input.runtime<=1440)||typeof input.note!=='string'||!input.note.trim()||input.note.length>500||/[\x00-\x1f\x7f<>]/.test(input.note)||!Number.isSafeInteger(principal?.id)||principal.id<=0||!Number.isSafeInteger(principal?.epoch)||principal.epoch<0)throw Error('Invalid synthetic request');
 const fingerprint=createHash('sha256').update(JSON.stringify([principal.id,principal.epoch,...keys.map(k=>input[k])])).digest('hex');
 // No explicit BEGIN/COMMIT sent to binding. The trigger guards new commands.
 // Existing keys cannot write anything, including when the fingerprint differs.
 const insert=db.prepare('INSERT INTO command SELECT ?,?,?,?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM command WHERE key=?)').bind(input.key,fingerprint,principal.id,principal.epoch,input.action,input.target,input.entity,input.expected,input.runtime,input.note,input.expected+1,input.key);
 const select=db.prepare('SELECT a.target,a.version,a.state FROM audit a JOIN command c ON c.key=a.key JOIN actor p ON p.id=c.actor WHERE c.key=? AND c.fingerprint=? AND c.actor=? AND c.epoch=? AND p.active=1 AND p.epoch=c.epoch').bind(input.key,fingerprint,principal.id,principal.epoch);
 const results=await db.batch([insert,select]);
 if(!Array.isArray(results)||results.length!==2||results.some(r=>r?.success!==true)||results[1].results?.length!==1)throw Error('Command denied or outcome unconfirmed');
 const {target,version,state}=results[1].results[0];
 if(target!==input.target||version!==input.expected+1||!['draft','reviewed','approved','rejected'].includes(state))throw Error('Unexpected batch result');
 return {target,version,state,publicationAuthorized:false};
}
