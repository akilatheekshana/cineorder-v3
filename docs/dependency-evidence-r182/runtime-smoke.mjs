import test from 'node:test';
import assert from 'node:assert/strict';
// No real user, browser, or network requests in these fixture tests.
globalThis.fetch = async () => { throw Error('Network disabled in fixture'); };
const lib = await import('@simplewebauthn/server');
const rpID = 'admin.invalid';
test('exact candidate exports expected runtime functions', () => {
 for (const name of ['generateRegistrationOptions','generateAuthenticationOptions','verifyAuthenticationResponse','verifyRegistrationResponse']) assert.equal(typeof lib[name], 'function');
});
test('fixture options require user verification and contain fresh challenges', async () => {
 const a = await lib.generateAuthenticationOptions({rpID,userVerification:'required'});
 const b = await lib.generateAuthenticationOptions({rpID,userVerification:'required'});
 assert.equal(a.rpId,rpID); assert.equal(a.userVerification,'required'); assert.notEqual(a.challenge,b.challenge); assert.ok(Buffer.from(a.challenge,'base64url').length>=32);
});
test('registration fixture has intended RP and user verification', async () => {
 const a = await lib.generateRegistrationOptions({rpName:'Fixture',rpID,userName:'fixture',userID:new Uint8Array([1,2,3]),attestationType:'none',authenticatorSelection:{userVerification:'required'},supportedAlgorithmIDs:[-7]});
 assert.equal(a.rp.id,rpID); assert.equal(a.authenticatorSelection.userVerification,'required'); assert.equal(a.attestation,'none'); assert.equal(a.pubKeyCredParams.length,1); assert.equal(a.pubKeyCredParams[0].alg,-7);
});
test('malformed authentication response never verifies', async () => {
 await assert.rejects(lib.verifyAuthenticationResponse({response:{},expectedChallenge:'fixture',expectedOrigin:'https://admin.invalid',expectedRPID:rpID,credential:{id:'Zml4dHVyZQ',publicKey:new Uint8Array(),counter:0},requireUserVerification:true}));
});
