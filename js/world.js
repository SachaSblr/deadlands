"use strict";
function treeLeafBlobs(size,rng,style){
  const blobs=[{dx:0,dy:0,r:size*.62}];
  for(let j=0;j<4;j++){const ba=rng()*TAU,bd=size*(.18+rng()*.22),r=size*(.46+rng()*.2);blobs.push({dx:Math.cos(ba)*bd,dy:Math.sin(ba)*bd,r});}
  return blobs;
}
