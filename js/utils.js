"use strict";

function fmtTime(sec,tenths){
  const s=Math.max(0,Number(sec)||0),total=Math.floor(s);
  const h=(total/3600)|0,m=((total%3600)/60)|0,x=total%60;
  const base=h?h+':'+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0'):String(m).padStart(2,'0')+':'+String(x).padStart(2,'0');
  return tenths===true?base+'.'+Math.floor((s-total)*10):base;
}

// SEC: none (utils.js — клиентский форматтер времени).
