export class VelureError extends Error {
  constructor(code,status=0){super(code);this.name='VelureError';this.code=code;this.status=status;}
}
export function createClient({baseUrl='http://127.0.0.1:8787',timeoutMs=30000,apiToken}={}){
  const base=new URL(baseUrl);
  if(!['http:','https:'].includes(base.protocol)||base.username||base.password||base.search||base.hash||base.pathname!=='/')throw new TypeError('Expected an HTTP(S) origin');
  if(!Number.isSafeInteger(timeoutMs)||timeoutMs<1||timeoutMs>180000)throw new RangeError('Invalid timeout');
  if(apiToken!==undefined){
    if(typeof apiToken!=='string'||!/^[A-Za-z0-9_-]{32,256}$/.test(apiToken))throw new TypeError('Invalid API token');
    if(base.protocol!=='https:'&&!['127.0.0.1','localhost','[::1]'].includes(base.hostname))throw new TypeError('Authenticated remote requests require HTTPS');
  }
  async function request(path,body){
    const payload=body===undefined?undefined:JSON.stringify(body);
    if(payload!==undefined&&Buffer.byteLength(payload)>1024*1024)throw new VelureError('BODY_LIMIT');
    let response;
    try{
      response=await fetch(new URL(path,base),{method:body===undefined?'GET':'POST',headers:body===undefined?{}:{'content-type':'application/json',...(apiToken?{authorization:'Bearer '+apiToken}:{})},body:payload,signal:AbortSignal.timeout(timeoutMs),redirect:'error'});
      const reader=response.body?.getReader();
      const chunks=[];let size=0;
      if(!reader)throw new VelureError('INVALID_RESPONSE',response.status);
      try{
        while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>2*1024*1024)throw new VelureError('RESPONSE_LIMIT',response.status);chunks.push(Buffer.from(value));}
      }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
      let result;try{result=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new VelureError('INVALID_RESPONSE',response.status);}
      if(!result||typeof result!=='object'||Array.isArray(result))throw new VelureError('INVALID_RESPONSE',response.status);
      if(!response.ok)throw new VelureError(typeof result.error==='string'?result.error:'HTTP_ERROR',response.status);
      return result;
    }catch(error){if(error instanceof VelureError)throw error;throw new VelureError(error.name==='TimeoutError'?'TIMEOUT':'TRANSPORT_ERROR',response?.status??0);}
  }
  return {health:()=>request('/health'),resolve:input=>request('/v1/resolve',{input}),workflow:steps=>request('/v1/workflows',{steps}),verify:(input,artifact)=>request('/v1/verify',{input,artifact})};
}

export { COMMITMENT_ABI, ROBINHOOD_TESTNET_CHAIN_ID, prepareCommitment, createCommitmentReader } from './commitments.mjs';
