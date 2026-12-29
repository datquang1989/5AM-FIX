import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getStore} from '@netlify/blobs';
import {writeRecord} from '../netlify/lib/safe-store.mjs';
test('installed Netlify SDK transmits atomic conditions and rejects ambiguous acknowledgements',async()=>{
 const calls=[];let status=200,etag='test-etag';
 const store=getStore({name:'p5am-test',siteID:'11111111-1111-4111-8111-111111111111',token:'test-token',edgeURL:'https://example.invalid',uncachedEdgeURL:'https://example.invalid',consistency:'strong',fetch:async(_url,opts)=>{
  calls.push(new Headers(opts.headers));
  return new Response(null,{status,headers:etag?{etag}:{}});
 }});
 assert.equal(await writeRecord(store,'test',{a:1},'original'),true);
 assert.equal(calls[0].get('if-match'),'original');
 assert.equal(await writeRecord(store,'test',{a:1},null),true);
 assert.equal(calls[1].get('if-none-match'),'*');
 status=412;etag='';assert.equal(await writeRecord(store,'test',{a:2},'original'),false);
 status=400;await assert.rejects(writeRecord(store,'test',{a:3},'original'),/not confirmed/);
});
