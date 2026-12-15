import { encodeFunctionData, decodeFunctionResult, getAddress, parseAbi } from 'viem';
import { verifyArtifact } from 'velure-core';

export const COMMITMENT_ABI=parseAbi([
 'function publish(bytes32 requestId, bytes32 outputDigest) returns (bool created)',
 'function commitments(address publisher, bytes32 requestId) view returns (bytes32)',
 'function matches(address publisher, bytes32 requestId, bytes32 outputDigest) view returns (bool)'
]);
export const ROBINHOOD_TESTNET_CHAIN_ID=46630;
const ZERO='0x'+'0'.repeat(64);
function address(value){
 const result=getAddress(value);
 if(result.toLowerCase()==='0x'+'0'.repeat(40))throw new TypeError('Zero address is not allowed');
 return result;
}
function fields(artifact){
 if(!verifyArtifact(artifact))throw new TypeError('Invalid artifact integrity');
 return ['0x'+artifact.id,'0x'+artifact.outputDigest];
}
export function prepareCommitment({contractAddress,artifact}){
 const args=fields(artifact);
 return {chainId:ROBINHOOD_TESTNET_CHAIN_ID,to:address(contractAddress),
  data:encodeFunctionData({abi:COMMITMENT_ABI,functionName:'publish',args}),value:'0x0'};
}
export function createCommitmentReader({provider,contractAddress}){
 if(!provider||typeof provider.request!=='function')throw new TypeError('Expected an EIP-1193 provider');
 const to=address(contractAddress);
 return {
  async read({publisher,artifact}){
   const owner=address(publisher),[id,digest]=fields(artifact);
   const chainId=await provider.request({method:'eth_chainId'});
   if(typeof chainId!=='string'||!/^0x[0-9a-f]+$/i.test(chainId)||BigInt(chainId)!==BigInt(ROBINHOOD_TESTNET_CHAIN_ID))throw new Error('Unexpected chain: expected Robinhood testnet');
   const block=await provider.request({method:'eth_blockNumber'});
   if(typeof block!=='string'||!/^0x[0-9a-f]+$/i.test(block))throw new Error('Invalid block number');
   const code=await provider.request({method:'eth_getCode',params:[to,block]});
   if(typeof code!=='string'||!/^0x(?:[0-9a-f]{2})+$/i.test(code))throw new Error('No contract bytecode at address');
   const data=encodeFunctionData({abi:COMMITMENT_ABI,functionName:'commitments',args:[owner,id]});
   const result=await provider.request({method:'eth_call',params:[{to,data},block]});
   if(typeof result!=='string'||!/^0x[0-9a-f]{64}$/i.test(result))throw new Error('Invalid commitment response');
   const stored=decodeFunctionResult({abi:COMMITMENT_ABI,functionName:'commitments',data:result}).toLowerCase();
   const finalChain=await provider.request({method:'eth_chainId'});
   if(typeof finalChain!=='string'||!/^0x[0-9a-f]+$/i.test(finalChain)||BigInt(finalChain)!==BigInt(ROBINHOOD_TESTNET_CHAIN_ID))throw new Error('Chain changed while reading');
   return {chainId:ROBINHOOD_TESTNET_CHAIN_ID,contractAddress:to,publisher:owner,requestId:id,expectedDigest:digest,storedDigest:stored,blockNumber:block,status:stored===ZERO?'missing':stored===digest?'match':'conflict'};
  }
 };
}
