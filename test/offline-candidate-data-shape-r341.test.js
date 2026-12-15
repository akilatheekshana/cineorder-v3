import test from 'node:test';
import assert from 'node:assert/strict';
import {canonicalCandidateJSON,candidateDigest,projectCandidate} from '../scripts/catalogue-candidate-core.js';
import {candidateSelection} from '../scripts/offline-candidate-readiness.js';
test('R341 candidate seals reject hidden, sparse and accessor-backed data without reading getters',()=>{
 let reads=0;const getter=()=>{reads++;return 1;};
 const values=[Object.defineProperty({a:1},'hidden',{value:2}),Object.defineProperty({},'a',{get:getter,enumerable:true}),Object.assign(Array(1),{extra:1}),Object.defineProperty([1],'hidden',{value:2}),Object.defineProperty([],0,{get:getter,enumerable:true})];
 for(const value of values){assert.throws(()=>canonicalCandidateJSON(value),/Non-JSON|non-JSON/);assert.throws(()=>candidateDigest({nested:value}),/Non-JSON|non-JSON/);}
 assert.equal(reads,0);assert.equal(canonicalCandidateJSON({z:[1,null,'é'],a:true}),' {"a":true,"z":[1,null,"é"]}'.trim());
});
test('R341 both candidate entry paths reject malformed selections before processing them',()=>{
 let reads=0;const tip='a'.repeat(64),pick={proposalId:'00000000-0000-4000-8000-000000000001',version:3},getter=()=>{reads++;return pick;};
 const malformed=[Object.defineProperty([],0,{get:getter,enumerable:true}),Object.assign(Array(1),{extra:pick}),Object.defineProperty([pick],'hidden',{value:true})];
 for(const selection of malformed){assert.throws(()=>candidateSelection(null,'base',{tip},{auditTip:tip,selection}),/Invalid candidate selection/);assert.throws(()=>projectCandidate({descriptor:{manifest:tip,principalsHash:tip,publicationAuthorized:false},audit:{tip,publicationAuthorized:false},selection}),/Invalid candidate checkpoint or selection/);}
 const input=Object.defineProperty({selection:[pick]},'auditTip',{get(){reads++;return tip;},enumerable:true});assert.throws(()=>candidateSelection(null,'base',{tip},input),/Invalid candidate selection request/);assert.equal(reads,0);
});
