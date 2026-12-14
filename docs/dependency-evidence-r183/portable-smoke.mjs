// Local synthetic compatibility probe only. Not a Worker entrypoint or authentication service.
import {generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse} from '@simplewebauthn/server';
const rpID='admin.invalid';
export async function runPortableSmoke(){
 const checks=[];
 async function check(name,fn){try{checks.push({name,passed:(await fn())===true});}catch{checks.push({name,passed:false});}}
 await check('web-crypto-sha256',async()=>{
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('abc')));
  return Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('')==='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
 });
 await check('authentication-options',async()=>{
  const a=await generateAuthenticationOptions({rpID,userVerification:'required'});
  const b=await generateAuthenticationOptions({rpID,userVerification:'required'});
  return a.rpId===rpID&&a.userVerification==='required'&&typeof a.challenge==='string'&&a.challenge.length>=43&&a.challenge!==b.challenge;
 });
 await check('registration-options',async()=>{
  const a=await generateRegistrationOptions({rpName:'Fixture',rpID,userName:'fixture',userID:new Uint8Array([1,2,3]),attestationType:'none',authenticatorSelection:{userVerification:'required'},supportedAlgorithmIDs:[-7]});
  return a.rp.id===rpID&&a.authenticatorSelection.userVerification==='required'&&a.attestation==='none'&&a.pubKeyCredParams.length===1&&a.pubKeyCredParams[0].alg===-7;
 });
 await check('malformed-assertion-denied',async()=>{
  try{const result=await verifyAuthenticationResponse({response:{},expectedChallenge:'fixture',expectedOrigin:'https://admin.invalid',expectedRPID:rpID,credential:{id:'Zml4dHVyZQ',publicKey:new Uint8Array(),counter:0},requireUserVerification:true});return result.verified===false;}catch{return true;}
 });
 return {mode:'synthetic-runtime-probe',checks,passed:checks.every(x=>x.passed),publicationAuthorized:false};
}
