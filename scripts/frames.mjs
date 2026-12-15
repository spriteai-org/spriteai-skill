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
async function load(src,send,key,pause){
  for(let n=0;n<3;n++){
    if(n)await pause(500*2**(n-1));
    let response,bytes;
    try{
      response=await send(src,{headers:{Authorization:'Bearer '+key},redirect:'error',signal:AbortSignal.timeout(25000)});
      if(response.ok)bytes=new Uint8Array(await response.arrayBuffer());
    }catch{continue;}
    if(!response.ok){
      if(response.status>=500)continue;
      throw Error('Listed frame unavailable (HTTP '+response.status+'). Refresh get_animation.');
    }
    if(bytes.length>=20 && png.every((b,i)=>bytes[i]===b) &&
       [73,69,78,68,174,66,96,130].every((b,i)=>bytes[bytes.length-8+i]===b))return bytes;
  }
  throw Error('Could not retrieve a complete frame after three attempts.');
}
export async function readFrames(clip,{key=process.env.SPRITEAI_KEY,send=fetch,pause=wait}={}){
  if(!key)throw Error('Use the authorization for this server.');
  const frames=clip?.versions?.[clip.active]?.frames;
  if(!Array.isArray(frames)||!frames.length)throw Error('No delivered frame list.');
  const urls=Array.from(frames,frame=>listed(frame?.src));
  const data=new Map();
  for(const url of urls)if(!data.has(url))data.set(url,await load(url,send,key,pause));
  return frames.map((frame,i)=>({...frame,bytes:data.get(urls[i])}));
}
