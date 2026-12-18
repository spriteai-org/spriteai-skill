import {retryDelay} from './recovery.mjs';
// Use with a parsed get_animation clip. No URL guessing, cross-host redirects or disk writes.
import {setTimeout as wait} from 'node:timers/promises';
const png=[137,80,78,71,13,10,26,10];
function listed(src){
  if(typeof src!=='string')throw Error('Missing frame URL. Refresh get_animation.');
  const url=new URL(src);
  if(url.origin!=='https://spriteai.io'||url.username||url.password||url.search||url.hash||
     !/^\/api\/(?:mcp|v1)\/files\/[a-f0-9-]{36}(?:\/(?:frames|crop)\/[\d/-]+\.png)?$/i.test(url.pathname))
    throw Error('Unexpected frame URL.');
  return url.href;
}
async function load(src,session){
  let delay=0;
  for(let n=0;n<3;n++){
    if(n){
      if(delay>session.left)throw Error('Download paused. Resume this frame later without regenerating.');
      session.left-=delay;
      await session.pause(delay);
    }
    let response,bytes;
    delay=retryDelay({status:503},{},n);
    try{
      response=await session.send(src,{headers:{Authorization:'Bearer '+session.key},redirect:'error',signal:AbortSignal.timeout(25000)});
      if(response.ok)bytes=new Uint8Array(await response.arrayBuffer());
    }catch{continue;}
    if(!response.ok){
      if(response.status===401){
        if(!session.renew)throw Error('Reauthorize the same account and resume this download (HTTP 401).');
        const renew=session.renew;session.renew=null;
        session.key=await renew();
        if(!session.key)throw Error('Authorization required.');
        delay=0;continue;
      }
      if(response.status===429||response.status>=500){
        delay=retryDelay(response,{},n);continue;
      }
      throw Error('Listed frame unavailable (HTTP '+response.status+'). Check access and the saved animation ID.');
    }
    if(bytes.length>=20 && png.every((b,i)=>bytes[i]===b) &&
       [73,69,78,68,174,66,96,130].every((b,i)=>bytes[bytes.length-8+i]===b))return bytes;
  }
  throw Error('Could not retrieve a complete frame after three attempts.');
}
export async function readFrames(clip,{key=process.env.SPRITEAI_KEY,send=fetch,pause=wait,renew,cache=new Map(),maxWaitMs=120000}={}){
  if(!key)throw Error('Use the authorization for this server.');
  const frames=clip?.versions?.[clip.active]?.frames;
  if(!Array.isArray(frames)||!frames.length)throw Error('No delivered frame list.');
  const urls=Array.from(frames,frame=>listed(frame?.src));
  if(!Number.isSafeInteger(maxWaitMs)||maxWaitMs<0)throw Error('Invalid retry budget.');
  const session={key,send,pause,renew,left:maxWaitMs};
  // Keep this map private to one authorized clip. No disk cache or global credentials.
  const data=cache;
  for(const url of urls)if(!data.has(url))data.set(url,await load(url,session));
  return frames.map((frame,i)=>({...frame,bytes:data.get(urls[i])}));
}
