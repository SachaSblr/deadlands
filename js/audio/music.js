"use strict";

A.music=function(it){const c=this.ctx;if(!c||this.muted||document.hidden||c.state!=='running')return;if(this.inten!==it){this.inten=it;this.pad.gain.setTargetAtTime(it>=2?.075:it>=1?.05:.038,c.currentTime,.6);}
const now=c.currentTime;if(this.next<now)this.next=now+.05;const bpm=it>=2?152:it>=1?116:74,spb=60/bpm/2,sc=[55,65.41,73.42,82.41,98];
while(this.next<now+.25){const t=this.next,s=this.step%16;
if(it>=1){if(s%4===0)this.at(t,140,42,.16,it>=2?.5:.34,'sine');if(s%4===2)this.hat(t,it>=2?.1:.06);
if(s%2===0){const f=sc[(this.step>>1)%5];this.at(t,f,f,.22,it>=2?.16:.11,'sawtooth');}
if(it>=2&&(s===3||s===7||s===11||s===14))this.at(t,sc[(this.step*3)%5]*4,sc[(this.step*3)%5]*4,.14,.07,'square');}
else if(s%8===0){const f=choice([220,261.63,329.63,392,440]);this.at(t,f,f,1.3,.045,'triangle');}
this.step++;this.next+=spb;}};
