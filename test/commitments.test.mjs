import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeFunctionData } from 'viem';
import { createResolver } from 'velure-core';
import { prepareCommitment,createCommitmentReader,COMMITMENT_ABI } from '../src/index.mjs';
const contractAddress='0x'+'11'.repeat(20),publisher='0x'+'22'.repeat(20);
const artifact=createResolver().resolveText('Velure Compute');
const digest='0x'+artifact.outputDigest;
test('constructs unsigned publish calldata with real core artifact',()=>{
 const tx=prepareCommitment({contractAddress,artifact});
 assert.equal(tx.chainId,46630);assert.equal(tx.value,'0x0');assert.equal(tx.to,contractAddress);
 const decoded=decodeFunctionData({abi:COMMITMENT_ABI,data:tx.data});
 assert.equal(decoded.functionName,'publish');
 assert.deepEqual(decoded.args,['0x'+artifact.id,digest]);
 assert.throws(()=>prepareCommitment({contractAddress,artifact:{...artifact,words:99}}),TypeError);
 assert.throws(()=>prepareCommitment({contractAddress:'0x'+'00'.repeat(20),artifact}),TypeError);
});
function fixture({chain='0x'+(46630).toString(16),code='0x6000',stored=digest,after=chain}={}){
 const calls=[];let checks=0;
 return {calls,provider:{async request(args){
 calls.push(args);
 switch(args.method){
 case 'eth_chainId':return checks++===0?chain:after;
 case 'eth_blockNumber':return '0x123';
 case 'eth_getCode':return code;
 case 'eth_call':return stored;
 default:throw Error('Unexpected RPC method');
 }}}};
}
test('reads matching, missing and conflicting commitments at a fixed block',async()=>{
 for(const [stored,status] of [[digest,'match'],['0x'+'00'.repeat(32),'missing'],['0x'+'33'.repeat(32),'conflict']]){
 const f=fixture({stored});const r=await createCommitmentReader({provider:f.provider,contractAddress}).read({publisher,artifact});
 assert.equal(r.status,status);assert.equal(r.blockNumber,'0x123');
 const call=f.calls.find(c=>c.method==='eth_call');
 assert.equal(call.params[1],'0x123');
 const decoded=decodeFunctionData({abi:COMMITMENT_ABI,data:call.params[0].data});
 assert.equal(decoded.functionName,'commitments');assert.deepEqual(decoded.args,[publisher,'0x'+artifact.id]);
 assert.equal(f.calls.some(c=>c.method.includes('send')),false);
 }
});
test('fails closed for wrong chain, missing code, malformed result and chain switch',async()=>{
 for(const [options,pattern] of [[{chain:'0x1237'},/Unexpected chain/],[{code:'0x'},/No contract bytecode/],[{stored:'0x'},/Invalid commitment response/],[{after:'0x1'},/Chain changed/]]){
 const {provider}=fixture(options);
 await assert.rejects(createCommitmentReader({provider,contractAddress}).read({publisher,artifact}),pattern);
 }
});
