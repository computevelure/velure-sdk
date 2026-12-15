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
