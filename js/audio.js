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
music(it){const c=this.ctx;if(!c||this.muted||document.hidden||c.state!=='running')return;if(this.inten!==it){this.inten=it;this.pad.gain.setTargetAtTime(it>=2?.075:it>=1?.05:.038,c.currentTime,.6);}
const now=c.currentTime;if(this.next<now)this.next=now+.05;const bpm=it>=2?152:it>=1?116:74,spb=60/bpm/2,sc=[55,65.41,73.42,82.41,98];
while(this.next<now+.25){const t=this.next,s=this.step%16;
if(it>=1){if(s%4===0)this.at(t,140,42,.16,it>=2?.5:.34,'sine');if(s%4===2)this.hat(t,it>=2?.1:.06);
if(s%2===0){const f=sc[(this.step>>1)%5];this.at(t,f,f,.22,it>=2?.16:.11,'sawtooth');}
if(it>=2&&(s===3||s===7||s===11||s===14))this.at(t,sc[(this.step*3)%5]*4,sc[(this.step*3)%5]*4,.14,.07,'square');}
else if(s%8===0){const f=choice([220,261.63,329.63,392,440]);this.at(t,f,f,1.3,.045,'triangle');}
this.step++;this.next+=spb;}},
 play(n){try{if(!this.ctx||this.muted||document.hidden||this.ctx.state!=='running')return;const now=performance.now();if(now-(this.last[n]||0)<26)return;this.last[n]=now;
const j=()=>rand(.92,1.08),jitter=/^(pistol|smg|ak|m4|lmg|hit|step|stepSnow|stepWood|stepIce|stepSand)$/.test(n),jf=jitter?j():1;
const T=(f0,f1,d,v,ty,dl)=>this.tone(f0*jf,f1*jf,d,v,ty,dl),N=(d,v,f0,f1,ty,dl,q)=>this.noise(d,v,f0*jf,f1*jf,ty,dl,q);
switch(n){
case'pistol':N(.09,.5,3400,700,'bandpass',0,1.2);T(430,140,.08,.22,'square');break;
case'smg':N(.05,.32,4200,1200,'bandpass',0,1.4);T(600,220,.05,.13,'square');break;
case'shotgun':N(.26,.78,1900,280);T(180,55,.2,.36,'square');break;
case'ak':N(.07,.42,4000,900,'bandpass',0,1.4);T(540,180,.06,.16,'square');break;
case'm4':N(.06,.38,4600,1100,'bandpass',0,1.5);T(660,200,.05,.14,'square');break;
case'bolt':N(.08,.3,2200,500,'bandpass',0,2);T(900,300,.09,.14,'triangle');break;
case'lmg':N(.07,.46,3400,700,'bandpass',0,1.2);T(420,140,.07,.2,'square');break;
case'sniper':N(.22,.7,2600,300);T(300,60,.25,.4,'sawtooth');break;
case'rpg':N(.42,.5,400,2600,'bandpass',0,2);T(130,60,.3,.3,'sawtooth');break;
case'flame':N(.12,.16,700,1800,'bandpass',0,.6);break;
case'launch':T(220,90,.14,.3,'square');N(.1,.3,900,300);break;
case'rail':T(1800,180,.28,.4,'sawtooth');N(.2,.5,5000,900,'highpass');T(90,40,.3,.5);break;
case'plasma':T(700,220,.14,.28,'sawtooth');N(.08,.2,2400,600,'bandpass',0,2);break;
case'tesla':N(.1,.35,5000,2000,'highpass');T(1600,400,.1,.22,'square');break;
case'cryo':N(.08,.25,5200,2400,'bandpass',0,3);T(1200,700,.07,.14,'triangle');break;
case'beam':N(.09,.1,1400,900,'bandpass',0,4);T(320,300,.08,.07,'sawtooth');break;
case'grav':T(200,50,.5,.4);N(.4,.3,300,900,'bandpass',0,2);break;
case'nova':T(60,24,.9,1);N(.9,.9,1200,80);N(.15,.6,5000,1500,'highpass');break;
case'sawgun':N(.12,.35,5200,1800,'bandpass',0,2);T(760,240,.1,.2,'sawtooth');break;
case'acidgun':N(.16,.26,1300,3800,'bandpass',0,1.2);T(320,140,.12,.16,'triangle');break;
case'harpoon':N(.1,.28,2600,600,'bandpass',0,2);T(1100,260,.14,.26,'triangle');break;
case'revolver':N(.11,.5,3800,600,'bandpass',0,1.6);T(520,120,.1,.24,'square');T(1800,1200,.06,.1,'triangle',.03);break;
case'boomerang':N(.18,.22,1200,3200,'bandpass',0,1.4);T(420,980,.18,.2,'triangle');break;
case'microwave':T(1200,1240,.16,.18,'square');N(.14,.16,2800,3100,'bandpass',0,4);T(60,60,.16,.2,'sawtooth');break;
case'blackhole':T(120,620,.45,.42,'sawtooth');N(.45,.38,180,1400,'bandpass',0,1.6);T(60,30,.4,.5);break;
case'chainsaw':N(.2,.3,900,1600,'bandpass',0,.8);T(110,85,.2,.3,'sawtooth');T(220,170,.18,.14,'square');break;
case'shield':T(900,260,.16,.3,'square');N(.1,.35,5200,1600,'highpass',0,1.5);T(1400,1000,.08,.12,'triangle',.04);break;
case'cluster':T(700,320,.06,.22,'square');N(.08,.28,1800,600,'bandpass',0,1.4);T(1200,520,.05,.18,'square',.09);N(.07,.2,2600,900,'bandpass',0,1.6,.12);break;
case'decoy':T(1400,1400,.06,.16,'square');T(1900,1900,.06,.16,'square',.09);N(.18,.16,3000,2200,'bandpass',0,2.5);break;
case'nukeFall':N(1.1,.5,120,420,'lowpass',0,1.1);N(1.1,.38,420,140,'lowpass',1.1,1.1);T(55,78,1.1,.5,'sine');T(78,48,1.1,.42,'sine',1.1);T(1800,190,2.3,.45,'sine',2.2);N(2.3,.28,2400,230,'bandpass',2.2,2.2);break;
case'nukeBoom':T(75,14,2.2,1,'sine');T(38,12,2.4,.8,'sawtooth');N(2,.95,800,45,'lowpass',0,.9);N(1.4,.7,240,38,'bandpass',.08,1.1);N(.45,.55,9000,1200,'highpass',.1,3);N(.18,.35,12000,2400,'highpass',.3,3.2);N(.12,.28,7000,900,'bandpass',.48,3);N(.09,.22,5200,700,'bandpass',.72,3);break;
case'orbitalLock':T(1100,2400,1.35,.2,'sine');T(1100,2400,1.35,.11,'triangle',.01);T(1800,1800,.07,.2,'square',.62);T(2600,2600,.08,.22,'square',1.05);N(.07,.16,4200,2600,'bandpass',.6,3);N(.06,.18,6800,3200,'highpass',1.1,2.6);break;
case'orbitalBoom':T(3200,90,.55,.55,'sawtooth');T(70,22,1.2,1,'sine');T(45,18,1.4,.7,'triangle',.03);N(.9,.75,5200,260,'bandpass',.02,2.6);N(.35,.5,9000,1800,'highpass',.06,3);N(.06,.4,7000,1500,'bandpass',.05,3);N(.05,.3,5200,900,'bandpass',.18,3);N(.04,.24,4200,700,'bandpass',.3,3);break;
case'throw':N(.14,.2,900,2400,'bandpass');break;
case'swing':N(.16,.26,1500,420,'bandpass',0,1.5);T(240,120,.1,.14,'triangle');break;
case'bladeSwing':N(.16,.18,3200,900,'bandpass',0,2.2);T(900,2200,.14,.13,'sine');T(1400,3200,.1,.07,'triangle',.03);break;
case'saberSwing':T(110,240,.07,.24,'sawtooth');T(240,95,.17,.28,'sawtooth',.07);T(220,460,.06,.17,'triangle',.01);T(460,180,.14,.2,'triangle',.07);N(.16,.32,1800,650,'bandpass',.02,2.6);break;
case'saberSuper':T(85,26,.75,.6,'sine');T(523,523,.42,.16,'triangle');T(784,784,.42,.13,'triangle',.02);T(1046,1046,.42,.11,'sine',.04);N(.3,.42,2400,900,'bandpass',.02,2.8);N(.16,.34,6200,1800,'highpass',.06,3);break;
case'heavySwing':N(.22,.26,800,180,'lowpass',0,1.1);T(180,60,.2,.28,'sawtooth');T(260,90,.16,.12,'triangle',.02);break;
case'deflect':T(1800,900,.09,.24,'square');T(2600,1500,.13,.16,'triangle',.02);N(.07,.24,5200,2200,'highpass',0,2.6);T(900,420,.2,.1,'sine',.06);break;
case'meleeHit':N(.1,.42,800,220,'bandpass',0,1.1);T(320,90,.09,.26,'square');break;
case'break':N(.3,.55,1200,320,'bandpass',0,.8);T(180,48,.22,.3,'sawtooth');break;
case'chopWood':N(.12,.4,1100,260,'bandpass',0,1.1);T(240,70,.12,.3,'square');N(.09,.2,2600,800,'bandpass',.02,1.7);break;
case'mineRock':N(.08,.34,4200,1200,'bandpass',0,2.2);T(1100,520,.07,.22,'triangle');T(420,180,.12,.16,'square',.015);break;
case'rockBreak':N(.6,.5,1400,180,'lowpass',0,.8);N(.3,.34,3200,900,'bandpass',.04,1.4);T(160,45,.5,.42,'sawtooth');N(.16,.2,5000,1600,'highpass',.12,2);break;
case'treeFall':N(.45,.36,900,150,'lowpass',0,.9);T(180,42,.55,.38,'sawtooth');N(.2,.24,2800,700,'bandpass',.08,1.3);N(.5,.18,5200,1300,'highpass',.18,1.5);break;
case'glass':N(.22,.5,5200,1800,'highpass',0,2);T(1200,420,.12,.16,'triangle');break;
case'boom':T(115,26,.6,.95);N(.65,.85,1000,110);N(.12,.5,4200,1500,'highpass');break;
case'boomWater':T(95,22,.55,.95);N(.5,.8,650,90,'lowpass',0,.9);N(.35,.45,2200,450,'bandpass',.06,1.1);break;
case'bounce':T(640,380,.05,.16,'square');break;
case'reload':T(920,700,.05,.16,'square');T(1320,1000,.05,.16,'square',.13);break;
case'ready':T(1500,1950,.07,.2,'square');break;
case'hit':T(980,660,.04,.16,'square');break;
case'crit':T(1500,900,.07,.24,'square');N(.06,.2,3000,1200,'bandpass');break;
case'kill':N(.17,.4,750,190);T(270,70,.2,.28,'sawtooth');break;
case'freeze':N(.14,.3,6000,2500,'highpass',0,2);T(2200,900,.12,.16,'triangle');break;
case'fireCrackle':N(.045,.07,2400,900,'bandpass',0,2.4);N(.03,.05,4200,1800,'highpass',.06,2.2);break;
case'shatter':N(.28,.3,6200,1800,'highpass',0,2.8);T(1800,700,.18,.18,'triangle');T(2600,1200,.22,.12,'sine',.04);N(.14,.16,900,260,'bandpass',.08,1.2);break;
case'houndDie':T(900,220,.22,.24,'sawtooth');T(1400,380,.12,.12,'square',.03);N(.12,.18,2600,700,'bandpass',.02,1.8);break;
case'hurt':T(210,75,.2,.5,'sawtooth');N(.13,.3,650,190);break;
case'bite':N(.13,.34,2400,620,'bandpass',0,2.4);T(190,70,.16,.3,'sawtooth');break;
case'death':T(230,38,1.2,.6,'sawtooth');N(1,.42,900,90);break;
case'dash':N(.17,.3,1200,3800,'bandpass',0,1.5);break;
case'step':N(.045,.1,520,240);break;
case'stepWood':N(.055,.16,420,180,'lowpass',0,1.1);T(170,95,.075,.14,'triangle');T(310,150,.045,.07,'sine',.012);break;
case'stepSnow':N(.09,.16,5200,1800,'bandpass',0,2.8);N(.05,.12,7200,3200,'highpass',.02,1.8);T(1600,900,.04,.06,'triangle');break;
case'stepIce':N(.07,.22,6000,2600,'highpass',0,2.5);T(2400,1500,.07,.13,'triangle');N(.13,.14,2600,700,'bandpass',.04,3.2);T(900,520,.1,.07,'sine',.05);break;
case'stepSand':N(.12,.16,2600,700,'bandpass',0,.7);N(.08,.1,4800,1400,'highpass',.015,1.1);break;
case'water':N(.12,.18,1500,500,'bandpass',0,1.2);break;
case'bush':N(.14,.2,1700,700,'bandpass',0,.8);break;
case'heal':T(520,780,.12,.22,'triangle');T(780,1050,.14,.2,'triangle',.09);break;
case'ammo':T(700,900,.07,.2,'square');T(1050,1320,.08,.18,'square',.07);break;
case'wave':T(196,196,.3,.3,'sawtooth');T(262,262,.36,.3,'sawtooth',.18);break;
case'clear':T(523,523,.12,.24,'triangle');T(659,659,.12,.24,'triangle',.1);T(784,784,.26,.26,'triangle',.2);break;
case'up':T(392,784,.25,.28,'triangle');T(587,1175,.3,.2,'triangle',.08);break;
case'lvl':T(523,523,.12,.3,'square');T(659,659,.12,.3,'square',.1);T(784,784,.12,.3,'square',.2);T(1046,1046,.3,.32,'square',.3);break;
case'unlock':T(392,392,.14,.26,'triangle');T(523,523,.14,.26,'triangle',.12);T(659,659,.14,.26,'triangle',.24);T(784,784,.34,.3,'triangle',.36);break;
case'ach':T(880,880,.1,.24,'triangle');T(1174,1174,.24,.26,'triangle',.1);break;
case'secretAch':[523.25,659.25,783.99,1046.5].forEach((f,i)=>T(f,f*1.01,.6+i*.08,.12,'triangle',i*.07));[1318.5,1568].forEach((f,i)=>T(f,f,.5,.08,'sine',.18+i*.09));N(.6,.08,5200,2600,'highpass',.05,2);break;
case'card':T(900,1200,.05,.12,'triangle');break;
case'click':T(800,600,.04,.13,'square');break;
case'tab':T(520,420,.035,.08,'sine');N(.025,.06,1800,900,'bandpass',0,1.2);break;
case'swap':T(500,760,.05,.13,'square');break;
case'spit':N(.14,.3,700,300,'bandpass',0,3);T(300,140,.12,.2,'sawtooth');break;
case'acid':N(.12,.25,1300,400,'bandpass',0,2);break;
case'roar':T(90,42,1.1,.75,'sawtooth');N(1,.5,420,120,'lowpass',0,1.4);break;
case'slam':T(80,30,.4,.8);N(.35,.5,700,150);break;
case'spawnTac':N(.16,.24,1800,900,'bandpass',0,1.6);T(1200,760,.04,.14,'square',.09);T(420,320,.06,.12,'square',.16);break;
case'dieTac':T(180,48,.32,.4,'sawtooth');N(.28,.22,900,220,'bandpass',.05,.9);break;
case'spawnRad':N(.05,.22,5200,2400,'bandpass',0,3);N(.05,.2,4800,1800,'bandpass',.13,3);N(.05,.18,5600,2200,'bandpass',.27,3);N(.4,.18,1200,500,'bandpass',.04,1.4);break;
case'dieRad':N(.7,.34,2400,260,'bandpass',0,1.1);T(160,50,.4,.3,'sawtooth');N(.12,.28,6000,1600,'highpass',.12,2);break;
case'spawnHeavy':T(90,36,.42,.75,'sine');N(.28,.6,700,120,'lowpass',.04,1);T(210,90,.18,.3,'square',.16);break;
case'dieHeavy':N(.65,.42,1800,180,'bandpass',0,.8);T(120,38,.6,.55,'sawtooth');T(320,90,.22,.2,'square',.2);break;
case'spawnCyber':T(1800,520,.07,.2,'square');T(260,1600,.07,.2,'square',.08);N(.12,.24,6000,2200,'highpass',.04,2);T(900,1300,.12,.14,'triangle',.16);break;
case'dieCyber':T(1400,180,.34,.3,'square');T(200,1800,.22,.18,'square',.18);N(.22,.3,5200,900,'bandpass',.08,2.4);break;
case'spawnVoid':T(78,44,.65,.42,'sine');T(116,62,.7,.24,'sawtooth');N(.7,.18,600,90,'lowpass',0,1.1);break;
case'dieVoid':T(96,28,.9,.5,'sine');N(.85,.26,800,60,'lowpass',0,.9);T(220,40,.5,.16,'sawtooth',.1);break;
case'spawnStorm':T(1760,1320,.28,.24,'triangle');N(.12,.34,6000,2800,'highpass',.06,3);T(900,260,.16,.22,'square',.12);N(.1,.3,5200,1600,'highpass',.26,2);break;
case'dieStorm':N(.28,.5,6200,1800,'highpass',0,3);T(1200,180,.3,.3,'square',.05);N(.16,.34,900,300,'bandpass',.18,1.6);break;
case'spawnHoly':T(523,523,.34,.24,'triangle');T(659,659,.34,.22,'triangle',.07);T(784,784,.42,.24,'triangle',.14);N(.2,.12,4200,2600,'highpass',.05,2);break;
case'dieHoly':T(220,1760,.5,.34,'sine');T(1046,784,.4,.22,'triangle',.08);N(.5,.4,5000,900,'highpass',.06,1.6);break;
case'spawnFire':N(.45,.42,900,2200,'bandpass',0,.7);N(.2,.3,4200,1200,'highpass',.1,1.4);T(160,90,.3,.3,'sawtooth');break;
case'dieFire':N(.7,.55,1800,140,'bandpass',0,.8);N(.24,.38,5200,900,'highpass',.08,1.8);T(180,42,.5,.45,'sawtooth');break;
case'drone':T(1400,900,.05,.12,'square');break;
case'typeBlip':T(rand(380,460),rand(380,460),.025,.055,'triangle');break;
case'heliStart':T(45,118,.85,.3,'sawtooth');T(90,236,.85,.13,'triangle',.05);N(.85,.2,120,420,'lowpass',0,1.2);break;
case'heliBlades':T(62,58,1.5,.3,'sawtooth');T(124,116,1.5,.13,'triangle');N(1.5,.22,180,90,'bandpass',0,1.8);N(.5,.1,640,320,'bandpass',.2,2.4);break;
case'collapse':T(92,18,2.4,.8,'sine');T(48,12,2.6,.6,'sawtooth',.06);N(2.4,.7,700,50,'lowpass',0,.9);N(1.4,.48,320,38,'bandpass',.3,1.1);N(.8,.38,1800,160,'bandpass',.7,1.5);N(.45,.28,2400,300,'bandpass',1.4,1.8);break;
case'dry':T(300,200,.05,.14,'square');break;}}catch(e){}},
 groan(pan){const c=this.ctx;if(!c||this.muted||c.state!=='running')return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type='sawtooth';const b=rand(62,105);o.frequency.setValueAtTime(b,t);o.frequency.linearRampToValueAtTime(b*.7,t+.75);f.type='bandpass';f.frequency.value=270;f.Q.value=2;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.1,t+.15);g.gain.exponentialRampToValueAtTime(.0001,t+.85);o.connect(f);f.connect(g);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(pan,-1,1);g.connect(p);p.connect(this.sfx);}else g.connect(this.sfx);o.start(t);o.stop(t+.95);}};
const initAudio=()=>{A.init();A.resume();};
addEventListener('pointerdown',initAudio);addEventListener('keydown',initAudio);

// SEC: none (audio.js — клиентский звук).
// SEC-SERVER: не применимо.
