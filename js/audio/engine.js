"use strict";

const A={ctx:null,master:null,sfx:null,mus:null,pad:null,nb:null,muted:!S.settings.sound,vol:S.settings.volume,last:{},next:0,step:0,inten:-1,
init(){if(this.ctx)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const c=this.ctx=new AC();
this.master=c.createGain();const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=7;this.master.connect(comp);comp.connect(c.destination);
this.sfx=c.createGain();this.sfx.gain.value=.85;this.sfx.connect(this.master);
this.mus=c.createGain();this.mus.gain.value=.5;this.mus.connect(this.master);
const dly=c.createDelay(1);dly.delayTime.value=.38;const fb=c.createGain();fb.gain.value=.33;const wet=c.createGain();wet.gain.value=.35;dly.connect(fb);fb.connect(dly);dly.connect(wet);wet.connect(this.mus);
const L=c.sampleRate;this.nb=c.createBuffer(1,L,c.sampleRate);const d=this.nb.getChannelData(0);for(let i=0;i<L;i++)d[i]=Math.random()*2-1;
this.pad=c.createGain();this.pad.gain.value=.04;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=240;lp.Q.value=.7;
[55,82.41,110,164.81].forEach((f,i)=>{const o=c.createOscillator();o.type=i>1?'triangle':'sawtooth';o.frequency.value=f;o.detune.value=(i-1.5)*8;o.connect(lp);o.start();});
const lfo=c.createOscillator();lfo.frequency.value=.045;const lg=c.createGain();lg.gain.value=120;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
lp.connect(this.pad);this.pad.connect(this.mus);this.next=c.currentTime+.1;this.applyVol();}catch(e){}},
resume(){if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});},
suspend(){if(this.ctx&&this.ctx.state==='running')this.ctx.suspend().catch(()=>{});},
onForeground(){if(this.ctx&&!this.muted&&!document.hidden){this.resume();this.next=0;}},
applyVol(){if(this.ctx)this.master.gain.setTargetAtTime(this.muted?0:this.vol,this.ctx.currentTime,.05);},
setMuted(m){this.muted=m;this.applyVol();},
 tone(f0,f1,d,v,ty,dl){ty=ty||'sine';dl=dl||0;const c=this.ctx;if(!c||this.muted||c.state!=='running')return;const t=c.currentTime+dl,o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(Math.max(20,f0),t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(this.sfx);o.start(t);o.stop(t+d+.05);},
 noise(d,v,f0,f1,ty,dl,q){ty=ty||'lowpass';dl=dl||0;q=q||.8;const c=this.ctx;if(!c||this.muted||c.state!=='running')return;const t=c.currentTime+dl,s=c.createBufferSource();s.buffer=this.nb;s.loop=true;const f=c.createBiquadFilter();f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(Math.max(40,f0),t);f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+d);const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(this.sfx);s.start(t);s.stop(t+d+.05);},
at(t,f0,f1,d,v,ty){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(this.mus);o.start(t);o.stop(t+d+.05);},
hat(t,v){const c=this.ctx,s=c.createBufferSource();s.buffer=this.nb;s.loop=true;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=7000;const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.04);s.connect(f);f.connect(g);g.connect(this.mus);s.start(t);s.stop(t+.06);},
};

const initAudio=()=>{A.init();A.resume();};
addEventListener('pointerdown',initAudio);addEventListener('keydown',initAudio);

// SEC: none (audio/engine.js — клиентский звук).
// SEC-SERVER: не применимо.
