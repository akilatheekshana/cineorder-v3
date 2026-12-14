import assert from 'node:assert/strict';
globalThis.fetch=async()=>{throw Error('Network disabled for fixture');};
const {runPortableSmoke}=await import('./portable-smoke.mjs');
const result=await runPortableSmoke();
console.log(JSON.stringify(result,null,2));
assert.equal(result.checks.length,4);
assert.equal(result.passed,true);
