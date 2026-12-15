export interface Artifact {
 schema: string; id: string; task: string; words: number; characters: number; outputDigest: string; mode?: 'execute'|'reuse';
}
export interface Verification {ok:boolean; verifier:string; code:string; id?:string; outputDigest?:string; expected?:{words:number;characters:number}}
export interface Step {name:string; input:string|{from:string;field:'words'|'characters'}}
export interface Result {name:string; artifact:Artifact; verification:Verification}
export class VelureError extends Error {code:string;status:number;constructor(code:string,status?:number)}
export function createClient(options?:{baseUrl?:string;timeoutMs?:number;apiToken?:string}):{
 health():Promise<{status:string;version:string;scope:string}>;
 resolve(input:string):Promise<Result>;
 workflow(steps:Step[]):Promise<{steps:Result[];executions:number;reuses:number}>;
 verify(input:string,artifact:Artifact):Promise<Verification>;
};

export const ROBINHOOD_TESTNET_CHAIN_ID:46630;
export const COMMITMENT_ABI:readonly unknown[];
export interface RpcProvider {request(args:{method:string;params?:unknown[]}):Promise<unknown>}
export function prepareCommitment(options:{contractAddress:string;artifact:Artifact}):{chainId:46630;to:string;data:string;value:'0x0'};
export function createCommitmentReader(options:{provider:RpcProvider;contractAddress:string}):{
 read(options:{publisher:string;artifact:Artifact}):Promise<{chainId:46630;contractAddress:string;publisher:string;requestId:string;expectedDigest:string;storedDigest:string;blockNumber:string;status:'missing'|'match'|'conflict'}>;
};
