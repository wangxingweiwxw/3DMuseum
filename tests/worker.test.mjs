import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../cloudflare/worker.mjs';
test('health returns JSON without calling the asset binding',async()=>{
 const env={ASSETS:{fetch(){throw Error('unexpected asset request')}}};const r=await worker.fetch(new Request('https://3dmuseum.chipai.cc/api/health'),env);assert.equal(r.status,200);assert.equal((await r.json()).project,'3DMuseum');assert.equal(r.headers.get('cache-control'),'no-store');
});
test('HEAD health is bodyless',async()=>{
 const r=await worker.fetch(new Request('https://3dmuseum.chipai.cc/api/health',{method:'HEAD'}),{});assert.equal(r.status,200);assert.equal(await r.text(),'');
});
test('unsupported methods and unknown API routes do not hit static assets',async()=>{
 assert.equal((await worker.fetch(new Request('https://3dmuseum.chipai.cc/api/health',{method:'POST'}),{})).status,405);assert.equal((await worker.fetch(new Request('https://3dmuseum.chipai.cc/api/missing'),{})).status,404);
});
test('asset fallback preserves request and missing status',async()=>{
 const req=new Request('https://3dmuseum.chipai.cc/missing.glb?v=2',{method:'HEAD'});const r=await worker.fetch(req,{ASSETS:{async fetch(received){assert.equal(received,req);return new Response(null,{status:404});}}});assert.equal(r.status,404);
});
