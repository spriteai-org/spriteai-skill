import test from 'node:test';
import assert from 'node:assert/strict';
import {readFrames} from './frames.mjs';
const base='https://spriteai.io/api/mcp/files/01234567-89ab-4fff-9955-0123456789ab/frames/';
const clip={active:1,versions:[{frames:[{src:base+'99.png'}]},{frames:[0,3,0].map((n,i)=>({src:base+n+'.png',duration:100+i,flip:i===2}))}]};
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
const mock=fn=>({key:'fixture',pause:async()=>{},send:fn});
test('no terminal probe even if extra frames exist, repeats preserve timing and flip',async()=>{
  const urls=[];
  const opts=mock(async (url,o)=>{urls.push(url);assert.equal(o.redirect,'error');return new Response(png);});
  for(let i=0;i<2;i++){
    const frames=await readFrames(clip,opts);
    assert.deepEqual(frames.map(f=>f.duration),[100,101,102]);assert.equal(frames[2].flip,true);
  }
  assert.deepEqual(urls,['0','3','0','3'].map(n=>base+n+'.png'));
});
test('missing frame is an error, never an end marker',async()=>{
  let calls=0;
  await assert.rejects(readFrames(clip,mock(async()=>++calls===1?new Response(png):new Response(null,{status:404}))),/404/);
  assert.equal(calls,2);
});
test('only the interrupted frame retries, capped at three',async()=>{
  let calls=0;
  await readFrames(clip,mock(async()=>{calls++;if(calls===2)return new Response(null,{status:503});if(calls===3)return new Response(png.subarray(0,25));return new Response(png);}));
  assert.equal(calls,4);calls=0;
  await assert.rejects(readFrames(clip,mock(async()=>{calls++;throw Error();})),/three/);assert.equal(calls,3);
});
test('a hole or a foreign origin fails before transmitting credentials',async()=>{
  let calls=0;
  for(const src of [null,'https://other.invalid/file','https://spriteai.io/profile']){
    const c=structuredClone(clip);c.versions[1].frames[1].src=src;
    await assert.rejects(readFrames(c,mock(async()=>{calls++;})));
  }
  assert.equal(calls,0);
});
