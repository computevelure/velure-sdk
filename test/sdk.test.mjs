import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { createClient,VelureError } from '../src/index.mjs';
async function fixture(t,handler){
 const server=createServer(handler);server.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(async()=>{server.closeAllConnections();await new Promise(r=>server.close(r));});
 return 'http://127.0.0.1:'+server.address().port;
}
test('routes all SDK methods and preserves JSON arguments',async t=>{
 const baseUrl=await fixture(t,async(req,res)=>{let raw='';for await(const c of req)raw+=c;res.setHeader('content-type','application/json');res.end(JSON.stringify({path:req.url,method:req.method,body:raw?JSON.parse(raw):null}));});
 const c=createClient({baseUrl});
 assert.equal((await c.health()).method,'GET');
 assert.deepEqual((await c.resolve('abc')).body,{input:'abc'});
 assert.equal((await c.workflow([])).path,'/v1/workflows');
 assert.deepEqual((await c.verify('abc',{id:'x'})).body,{input:'abc',artifact:{id:'x'}});
});
test('maps HTTP and malformed response errors',async t=>{
 const baseUrl=await fixture(t,(req,res)=>{if(req.url==='/health'){res.statusCode=503;res.end('{"error":"BUSY"}');}else res.end('not json');});
 const c=createClient({baseUrl});
 await assert.rejects(c.health(),e=>e instanceof VelureError&&e.code==='BUSY'&&e.status===503);
 await assert.rejects(c.resolve('a'),{code:'INVALID_RESPONSE'});
 assert.throws(()=>createClient({baseUrl:'file:///tmp'}),TypeError);
});
test('bounds deadlines',async t=>{
 const baseUrl=await fixture(t,()=>{});
 await assert.rejects(createClient({baseUrl,timeoutMs:20}).health(),{code:'TIMEOUT'});
});
