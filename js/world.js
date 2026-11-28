"use strict";
function treeLeafBlobs(size,rng,style){
  const blobs=[];
  if(style==='pine'||style==='snowpine')return blobs;
  blobs.push({dx:0,dy:0,r:size*.62});
  for(let j=0;j<4;j++){const ba=rng()*TAU,bd=size*.18+rng()*size*.22;blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd,r:size*.52+rng()*size*.2});}
  return blobs;
}
