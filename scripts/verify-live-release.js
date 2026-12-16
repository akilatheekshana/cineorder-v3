// Offline comparison of a Cloudflare readback with the pinned public guest build.
// This verifies captured state only. It grants no approval or deployment permission.
import {deepStrictEqual,equal} from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {publicWorkerArchive} from './public-worker-archive.js';

const sorted=rows=>[...rows].sort(([a],[b])=>a<b?-1:a>b?1:0);
export function verifyRelease(snapshot,archive){
 const active=[{version_id:archive.version,percentage:100}];
 deepStrictEqual(snapshot.active,active,'Unexpected initial deployment');
 deepStrictEqual(snapshot.after,active,'Deployment changed during capture');
 deepStrictEqual(snapshot.rollback,[{version_id:'dbf5ba6c-be3f-46a3-ab6a-1cab25fca776',percentage:100}],'V2 rollback changed');
 deepStrictEqual(snapshot.bindings,[],'Unexpected guest bindings');
 const hosts=['cineorder.top','www.cineorder.top'];
 deepStrictEqual(sorted(snapshot.routes),hosts.map(host=>[host+'/*','cineorder-v3-public']),'Public route mismatch');
 deepStrictEqual(sorted(snapshot.domains),hosts.map(host=>[host,'crimson-band-1f22',true]),'Underlying domain mismatch');
 const expected=Object.entries(archive.files).map(([name,source])=>[
  name,Buffer.byteLength(source),createHash('sha256').update(source).digest('hex')
 ]);
 equal(expected.length,169);
 deepStrictEqual(sorted(snapshot.rows),sorted(expected),'Worker module inventory or content mismatch');
 return {revision:archive.revision,version:archive.version,modules:expected.length,hosts,recordedSnapshotMatches:true};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const file=process.argv[2]??new URL('../docs/PUBLIC-WORKER-98c023e.json',import.meta.url);
 console.log(JSON.stringify(verifyRelease(JSON.parse(readFileSync(file)),publicWorkerArchive())));
}
