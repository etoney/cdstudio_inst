/* Abyss for Castle Danger Studio 2.5.1. Castle Danger Music Company. */
/* Abyss 1.2.0 - wavetable synthesizer. Castle Danger Music Company. Each .cdm-abyss host gets its own shadow root. */
(function(){
"use strict";
var WORKLET="/* Abyss voice engine (AudioWorklet). Castle Danger Music Company. */\nconst N=2048,NM=N-1,L=11,CR=32;\nconst TAU=Math.PI*2;\nconst clamp=(v,a,b)=>v<a?a:v>b?b:v;\nfunction normv(s,v){if(s.log)return Math.log(v/s.min)/Math.log(s.max/s.min);const t=(v-s.min)/(s.max-s.min);return s.pw?Math.pow(clamp(t,0,1),1/s.pw):t;}\nfunction denormv(s,n){n=clamp(n,0,1);if(s.log)return s.min*Math.pow(s.max/s.min,n);return s.min+(s.max-s.min)*(s.pw?Math.pow(n,s.pw):n);}\nconst SYNC=[0,32,16,8,4,2,1,.5,.25,.125,3,1.5,.75,8/3,4/3,2/3,1/3,1/6];\nconst VOW=[[800,1150,2900],[400,1600,2700],[350,2300,3000],[450,800,2830],[325,700,2530]];\nfunction svfC(fc,res,sr){const g=Math.tan(Math.PI*clamp(fc,10,sr*.49)/sr),k=2-1.96*clamp(res,0,1);const a1=1/(1+g*(g+k));return [a1,g*a1,g*g*a1,k];}\nclass SVF{constructor(){this.i1=0;this.i2=0}\n run(v0,c){const v3=v0-this.i2,v1=c[0]*this.i1+c[1]*v3,v2=this.i2+c[1]*this.i1+c[2]*v3;this.i1=2*v1-this.i1;this.i2=2*v2-this.i2;this.lp=v2;this.bp=v1;this.hp=v0-c[3]*v1-v2;return v2;}\n reset(){this.i1=this.i2=0}}\nfunction lfoShape(sh,ph,v){switch(sh){\n case 0:return .5-.5*Math.cos(TAU*ph);\n case 1:return ph<.5?ph*2:2-ph*2;\n case 2:return ph;\n case 3:return 1-ph;\n case 4:return ph<.5?1:0;\n case 5:return v.sh;\n case 6:{const t=.5-.5*Math.cos(Math.PI*ph);return v.sh0+(v.sh-v.sh0)*t;}\n case 7:{const x=ph<.5?ph*2:2-ph*2;return x*x*x;}\n }return 0;}\nclass Env{constructor(){this.st=0;this.t=0;this.v=0;this.from=0}\n on(){this.st=1;this.t=0;this.from=this.v}\n off(){if(this.st&&this.st<5){this.st=5;this.t=0;this.from=this.v}}\n step(dt,a,h,d,s,r){\n  switch(this.st){\n  case 0:this.v=0;break;\n  case 1:this.t+=dt;if(this.t>=a){this.st=2;this.t=0;this.v=1}else this.v=this.from+(1-this.from)*(this.t/a);break;\n  case 2:this.t+=dt;this.v=1;if(this.t>=h){this.st=3;this.t=0}break;\n  case 3:{this.t+=dt;if(this.t>=d){this.st=4;this.v=s}else{const x=1-this.t/d;this.v=s+(1-s)*x*x*x}}break;\n  case 4:this.v=s;break;\n  case 5:{this.t+=dt;if(this.t>=r){this.st=0;this.v=0}else{const x=1-this.t/r;this.v=this.from*x*x*x}}break;\n  }return this.v;}}\nfunction warpPh(mode,amt,p){switch(mode){\n case 1:{const r=1+amt*7;const q=p*r;return q-Math.floor(q);}\n case 2:{const x=p*2-1,e=1+amt*3,y=Math.sign(x)*Math.pow(Math.abs(x),e);return (y+1)*.5;}\n case 3:{const x=p*2-1,e=1/(1+amt*3),y=Math.sign(x)*Math.pow(Math.abs(x),e);return (y+1)*.5;}\n case 4:{const w=1-amt*.96;return p<w?p/w:-1;}\n case 5:{const e=1+amt*4;return Math.pow(p,e);}\n case 6:{const e=1/(1+amt*4);return Math.pow(p,e);}\n case 7:{const m=p<.5?p*2:(1-p)*2;return p+(m*.5-p)*amt;}\n case 8:{if(amt<.001)return p;const st=Math.pow(2,9-amt*7.5);return Math.floor(p*st)/st;}\n }return p;}\nfunction fold(v){v=(v+1)*.25;v-=Math.floor(v);return 1-4*Math.abs(v-.5);}\nclass Voice{\n constructor(sr){\n  this.sr=sr;this.on=false;this.note=60;this.vel=1;this.age=0;\n  this.envs=[new Env(),new Env(),new Env()];\n  this.lph=[0,0,0,0];this.lv=[0,0,0,0];this.lst=[{sh:Math.random(),sh0:0},{sh:Math.random(),sh0:0},{sh:Math.random(),sh0:0},{sh:Math.random(),sh0:0}];this.lt=0;\n  this.pa=new Float64Array(8);this.pb=new Float64Array(8);this.ps=0;\n  this.fl=[new SVF(),new SVF(),new SVF(),new SVF()];\n  this.ff=[];for(let i=0;i<6;i++)this.ff.push(new SVF());\n  this.cb=[new Float32Array(4096),new Float32Array(4096)];this.cw=0;\n  this.pk=[0,0,0,0,0,0,0];this.br=[0,0];this.rnd=0;this.pitch=60;this.target=60;this.glideT=0;\n  this.lastB=0;this.lastA=0;this.ampPrev=0;this.prev={};\n  this.UA={inc:new Float64Array(8),gl:new Float32Array(8),gr:new Float32Array(8)};this.UB={inc:new Float64Array(8),gl:new Float32Array(8),gr:new Float32Array(8)};this.vz={a:0,b:0,c:0,r:0,vals:null};\n }\n}\nclass Abyss extends AudioWorkletProcessor{\n constructor(){\n  super();this.sr=sampleRate;this.P=null;this.S=null;this.tabs={a:null,b:null};\n  this.voices=[];for(let i=0;i<16;i++)this.voices.push(new Voice(this.sr));\n  this.ageC=0;this.held=[];this.lastNote=-1;this.glph=[0,0,0,0];this.vizC=0;this.mods=[];this.modDst={};\n  this.port.onmessage=e=>this.msg(e.data);\n }\n msg(m){\n  if(m.t==='params'){this.P=m.P;if(m.S)this.S=m.S;this.prepMods();}\n  else if(m.t==='table'){this.tabs[m.slot]={d:m.data,F:m.frames};}\n  else if(m.t==='on')this.noteOn(m.note,m.vel);\n  else if(m.t==='off')this.noteOff(m.note);\n  else if(m.t==='panic'){this.held=[];for(const v of this.voices){v.on=false;for(const e of v.envs){e.st=0;e.v=0}}}\n  else if(m.t==='release'){this.held=[];for(const v of this.voices)if(v.on)v.envs.forEach(e=>e.off());}\n }\n prepMods(){const P=this.P;this.mods=[];this.modDst={};if(!P||!P.mods)return;\n  for(const m of P.mods){if(!m||!m.src||!m.dst||!this.S[m.dst]||!m.amt)continue;this.mods.push(m);(this.modDst[m.dst]=this.modDst[m.dst]||[]).push(m);}}\n alloc(){let best=null;const lim=this.P?clamp(this.P.voices|0,1,16):8;\n  let act=0;for(let i=0;i<16;i++)if(this.voices[i].on)act++;\n  for(let i=0;i<lim;i++){const v=this.voices[i];if(!v.on)return v;}\n  for(let i=0;i<lim;i++){const v=this.voices[i];if(v.envs[0].st===5&&(!best||v.age<best.age))best=v;}\n  if(best)return best;\n  for(let i=0;i<lim;i++){const v=this.voices[i];if(!best||v.age<best.age)best=v;}\n  return best;}\n startVoice(v,note,vel,retrig){\n  const P=this.P;v.note=note;v.vel=vel;v.age=++this.ageC;v.target=note;\n  const g=P.glide||0;\n  if(!v.on||retrig){\n   v.pitch=(g>0&&this.lastNote>=0)?this.lastNote:note;\n   v.rnd=Math.random();\n   for(let i=0;i<8;i++){v.pa[i]=(P.aPhase+P.aRand*Math.random())%1;v.pb[i]=(P.bPhase+P.bRand*Math.random())%1;}\n   v.ps=0;\n   for(let k=0;k<4;k++){const mode=P['l'+(k+1)+'Mode'];v.lph[k]=mode==='free'?this.glph[k]:0;const s=v.lst[k];s.sh0=s.sh;s.sh=Math.random();}\n   v.lt=0;v.fl.forEach(f=>f.reset());v.ff.forEach(f=>f.reset());v.cb[0].fill(0);v.cb[1].fill(0);\n   if(!v.on){v.ampPrev=0;v.envs.forEach(e=>{e.v=0});}\n   v.envs.forEach(e=>e.on());\n  }\n  v.glideT=g;v.on=true;this.lastNote=note;\n }\n noteOn(note,vel){if(!this.P)return;const P=this.P;\n  this.held=this.held.filter(n=>n!==note);this.held.push(note);\n  if(P.poly==='poly'){\n   for(const v of this.voices)if(v.on&&v.note===note&&v.envs[0].st<5){this.startVoice(v,note,vel,true);return;}\n   this.startVoice(this.alloc(),note,vel,true);\n  }else{\n   const v=this.voices[0];for(let i=1;i<16;i++)this.voices[i].on=false;\n   const legato=P.poly==='legato'&&v.on&&v.envs[0].st>0&&v.envs[0].st<5;\n   this.startVoice(v,note,vel,!legato);\n  }}\n noteOff(note){if(!this.P)return;const P=this.P;this.held=this.held.filter(n=>n!==note);\n  if(P.poly==='poly'){for(const v of this.voices)if(v.on&&v.note===note&&v.envs[0].st<5)v.envs.forEach(e=>e.off());}\n  else{const v=this.voices[0];if(!v.on||v.note!==note)return;\n   if(this.held.length){const n=this.held[this.held.length-1];v.note=n;v.target=n;v.glideT=P.glide||0;if(!(P.glide>0))v.pitch=n;}\n   else v.envs.forEach(e=>e.off());}}\n mv(v,id,src){const P=this.P,list=this.modDst[id];if(!list)return P[id];const s=this.S[id];let n=normv(s,P[id]);\n  for(const m of list){let x=src[m.src];if(x===undefined)continue;if(m.bi)x=x*2-1;n+=m.amt*x;}\n  return denormv(s,n);}\n tabRead(tb,pos,lev,ph){const F=tb.F,d=tb.d;const fi=clamp(pos,0,1)*(F-1);let f0=fi|0;if(f0>=F-1)f0=F-2<0?0:F-2;const fr=F>1?fi-f0:0;const f1=F>1?f0+1:0;\n  const x=ph*N;const i0=x|0,t=x-i0,i1=(i0+1)&NM,j0=i0&NM;\n  const b0=(f0*L+lev)*N,b1=(f1*L+lev)*N;\n  const a=d[b0+j0]+(d[b0+i1]-d[b0+j0])*t,b=d[b1+j0]+(d[b1+i1]-d[b1+j0])*t;return a+(b-a)*fr;}\n process(ins,outs){\n  const out=outs[0],oL=out[0],oR=out[1]||out[0],n=oL.length;\n  const P=this.P;if(!P){return true;}\n  const sr=this.sr,dtB=CR/sr;\n  const bpm=P.bpm||120;\n  // global LFO phases\n  for(let k=0;k<4;k++){const r=this.lfoRate(k+1,P.bpm);this.glph[k]=(this.glph[k]+r*n/sr)%1;}\n  let active=0,viz=null;this.vizNow=this.vizC+1>=12;\n  for(const v of this.voices){if(!v.on)continue;active++;\n   for(let b0=0;b0<n;b0+=CR){if(!v.on)break;this.block(v,oL,oR,b0,Math.min(CR,n-b0),dtB);}\n   if(v.on&&(!viz||v.age>viz.age))viz=v;}\n  if(++this.vizC>=12){this.vizC=0;\n   if(viz&&viz.vz)this.port.postMessage({t:'viz',a:viz.vz.a,b:viz.vz.b,c:viz.vz.c,r:viz.vz.r,l:viz.lv.slice(),e:[viz.envs[0].v,viz.envs[1].v,viz.envs[2].v],n:active,vals:viz.vz.vals});\n   else this.port.postMessage({t:'viz',n:0});}\n  return true;}\n lfoRate(k,bpm){const P=this.P;const s=P['l'+k+'Sync']|0;if(s>0)return (bpm/60)/SYNC[s];return P['l'+k+'Rate'];}\n block(v,oL,oR,b0,cnt,dt){\n  const P=this.P,sr=this.sr;\n  // ---- modulation sources\n  const e1=v.envs[0].step(dt*cnt/CR,P.e1A,P.e1H,P.e1D,P.e1S,P.e1R);\n  const e2=v.envs[1].step(dt*cnt/CR,P.e2A,P.e2H,P.e2D,P.e2S,P.e2R);\n  const e3=v.envs[2].step(dt*cnt/CR,P.e3A,P.e3H,P.e3D,P.e3S,P.e3R);\n  v.lt+=dt*cnt/CR;\n  const src={env1:e1,env2:e2,env3:e3,vel:v.vel,note:clamp(v.note/127,0,1),rand:v.rnd,m1:P.m1,m2:P.m2,m3:P.m3,m4:P.m4};\n  for(let k=0;k<4;k++){const K=k+1;const sh=P['l'+K+'Shape']|0;const mode=P['l'+K+'Mode'];\n   let rate=this.lfoRate(K,P.bpm);\n   if(this.modDst['l'+K+'Rate']&&!(P['l'+K+'Sync']|0))rate=this.mv(v,'l'+K+'Rate',src);\n   let ph=v.lph[k]+rate*dt*cnt/CR;\n   if(ph>=1){if(mode==='env')ph=1-1e-9;else{ph-=Math.floor(ph);const s=v.lst[k];s.sh0=s.sh;s.sh=Math.random();}}\n   v.lph[k]=ph;let val=lfoShape(sh,ph,v.lst[k]);\n   const rise=P['l'+K+'Rise']||0;if(rise>0&&v.lt<rise)val*=v.lt/rise;\n   v.lv[k]=val;src['lfo'+K]=val;}\n  // ---- release / free\n  if(v.envs[0].st===0){v.on=false;return;}\n  // ---- glide\n  if(v.glideT>0&&v.pitch!==v.target){const d=v.target-v.pitch,stp=(dt*cnt/CR)/v.glideT*Math.max(1,Math.abs(d))*1.0;\n   v.pitch=Math.abs(d)<=stp?v.target:v.pitch+Math.sign(d)*stp;}else v.pitch=v.target;\n  // ---- modded values\n  const M=id=>this.mv(v,id,src);\n  const aOn=P.aOn&&this.tabs.a,bOn=P.bOn&&this.tabs.b;\n  const aPos=M('aPos'),bPos=M('bPos'),aW=M('aWamt'),bW=M('bWamt');\n  const aLvl=M('aLvl'),bLvl=M('bLvl'),sLvl=M('sLvl'),nLvl=M('nLvl');\n  const aPan=M('aPan'),bPan=M('bPan');\n  const aDet=M('aDet'),bDet=M('bDet'),aBl=M('aBlend'),bBl=M('bBlend');\n  const pa=v.pitch+P.aOct*12+M('aSemi')+M('aFine')/100,pb=v.pitch+P.bOct*12+M('bSemi')+M('bFine')/100;\n  const fA=440*Math.pow(2,(pa-69)/12),fB=440*Math.pow(2,(pb-69)/12),fS=440*Math.pow(2,(v.pitch+P.sOct*12-69)/12);\n  let cut=M('fCut');cut*=Math.pow(2,(v.note-60)/12*P.fKey);cut=clamp(cut,15,sr*.45);\n  const res=M('fRes'),drv=M('fDrive'),fmix=M('fMix');\n  const velAmp=1-P.velAmt*(1-v.vel);\n  // viz cache\n  if(this.vizNow){v.vz={a:aPos,b:bPos,c:cut,r:res,vals:null};\n   if(this.mods.length){const vals={};for(const id in this.modDst)vals[id]=normv(this.S[id],M(id));v.vz.vals=vals;}}\n  // ---- per-block constants\n  const nyq=sr*.5;\n  const uA=P.aUni|0||1,uB=P.bUni|0||1;\n  const wmA=P.aWarp|0,wmB=P.bWarp|0;\n  const effA=fA*(wmA===1?1+aW*7:1),effB=fB*(wmB===1?1+bW*7:1);\n  const levA=clamp(Math.ceil(Math.log2(Math.max(1,1024*effA/nyq))),0,L-1),levB=clamp(Math.ceil(Math.log2(Math.max(1,1024*effB/nyq))),0,L-1);\n  const uni=(u,det,bl,wid,f,out)=>{let sum=0;const dp=Math.pow(det,1.6)*70;\n   for(let i=0;i<u;i++){const d=u>1?i/(u-1)*2-1:0;out.inc[i]=f*Math.pow(2,d*dp/1200)/sr;\n    const center=u===1||(u%2===1?i===(u-1)/2:Math.abs(d)<=1/(u-1)+1e-6);const g=center?1:bl;sum+=g*g;\n    const pn=clamp(d*wid,-1,1);out.gl[i]=g*Math.cos((pn+1)*Math.PI/4);out.gr[i]=g*Math.sin((pn+1)*Math.PI/4);}\n   const nm=1/Math.sqrt(sum||1);for(let i=0;i<u;i++){out.gl[i]*=nm;out.gr[i]*=nm;}};\n  const UA=v.UA,UB=v.UB;\n  if(aOn)uni(uA,aDet,aBl,P.aWidth,fA,UA);if(bOn)uni(uB,bDet,bBl,P.bWidth,fB,UB);\n  const panG=p=>[Math.cos((clamp(p,-1,1)+1)*Math.PI/4)*1.414,Math.sin((clamp(p,-1,1)+1)*Math.PI/4)*1.414];\n  const [aPL,aPR]=panG(aPan),[bPL,bPR]=panG(bPan),[sPL,sPR]=panG(P.sPan),[nPL,nPR]=panG(P.nPan);\n  // filter coefs\n  const fOn=!!P.fOn,ft=P.fType|0;let c1,c2;\n  if(fOn){if(ft<=6){c1=svfC(cut,res,sr);c2=(ft===1||ft===3)?svfC(cut,res*.35,sr):null;}\n   else if(ft===9){const pos=clamp(normv(this.S.fCut,cut),0,1)*4,i=Math.min(3,pos|0),t=pos-i;\n    v.fc=VOW[i].map((f,j)=>svfC(f+(VOW[i+1][j]-f)*t,.6+res*.38,sr));}}\n  const combD=clamp(sr/cut,1,4000),combFb=(ft===8?-1:1)*res*.97;\n  const drvG=1+drv*12,drvC=1/(1+drv*3);\n  const rA=P.fA?1:0,rB=P.fB?1:0,rS=P.fS?1:0,rN=P.fN?1:0;\n  const sShape=P.sShape|0,sOn=P.sOn,nOn=P.nOn,nType=P.nType|0;\n  const sInc=fS/sr;\n  const tA=this.tabs.a,tB=this.tabs.b;\n  const aPos0=v.prev.a===undefined?aPos:v.prev.a,bPos0=v.prev.b===undefined?bPos:v.prev.b;\n  v.prev.a=aPos;v.prev.b=bPos;\n  const amp0=v.ampPrev,amp1=e1*velAmp;v.ampPrev=amp1;\n  const fmA=wmA===9,fmB=wmB===9,rmA=wmA===10,rmB=wmB===10,flA=wmA===11,flB=wmB===11;\n  for(let s=0;s<cnt;s++){\n   const tt=s/cnt;const amp=(amp0+(amp1-amp0)*tt)*.22;\n   let fl=0,fr=0,dl=0,dr=0;\n   let ob=v.lastB;\n   if(bOn){const pos=bPos0+(bPos-bPos0)*tt;let sl=0,srr=0,mono=0;\n    for(let i=0;i<uB;i++){let p=v.pb[i]+UB.inc[i];p-=Math.floor(p);v.pb[i]=p;\n     let q=p;if(fmB){q=p+bW*.35*v.lastA;q-=Math.floor(q);}else if(wmB&&wmB<9)q=warpPh(wmB,bW,p);\n     let x=q<0?0:this.tabRead(tB,pos,levB,q);if(rmB)x*=1-bW+bW*v.lastA;else if(flB)x=fold(x*(1+bW*5));\n     sl+=x*UB.gl[i];srr+=x*UB.gr[i];mono+=x;}\n    ob=mono/uB;v.lastB=ob;sl*=bLvl*bPL;srr*=bLvl*bPR;\n    if(rB){fl+=sl;fr+=srr}else{dl+=sl;dr+=srr}}\n   if(aOn){const pos=aPos0+(aPos-aPos0)*tt;let sl=0,srr=0,mono=0;\n    for(let i=0;i<uA;i++){let p=v.pa[i]+UA.inc[i];p-=Math.floor(p);v.pa[i]=p;\n     let q=p;if(fmA){q=p+aW*.35*ob;q-=Math.floor(q);}else if(wmA&&wmA<9)q=warpPh(wmA,aW,p);\n     let x=q<0?0:this.tabRead(tA,pos,levA,q);if(rmA)x*=1-aW+aW*ob;else if(flA)x=fold(x*(1+aW*5));\n     sl+=x*UA.gl[i];srr+=x*UA.gr[i];mono+=x;}\n    v.lastA=mono/uA;sl*=aLvl*aPL;srr*=aLvl*aPR;\n    if(rA){fl+=sl;fr+=srr}else{dl+=sl;dr+=srr}}\n   if(sOn){let p=v.ps+sInc;if(p>=1)p-=1;v.ps=p;let x;\n    switch(sShape){case 0:x=Math.sin(TAU*p);break;case 1:x=p<.5?4*p-1:3-4*p;break;\n     case 2:x=2*p-1-blep(p,sInc);break;default:{x=(p<.5?1:-1)+blep(p,sInc)-blep((p+.5)%1,sInc);}}\n    x*=sLvl;if(rS){fl+=x*sPL;fr+=x*sPR}else{dl+=x*sPL;dr+=x*sPR}}\n   if(nOn){let xl,xr;const w1=Math.random()*2-1,w2=Math.random()*2-1;\n    if(nType===0){xl=w1;xr=w2}\n    else if(nType===1){const k=v.pk;k[0]=.99765*k[0]+w1*.099;k[1]=.963*k[1]+w1*.2965;k[2]=.57*k[2]+w1*1.0526;xl=(k[0]+k[1]+k[2]+w1*.1848)*.25;\n     k[3]=.99765*k[3]+w2*.099;k[4]=.963*k[4]+w2*.2965;k[5]=.57*k[5]+w2*1.0526;xr=(k[3]+k[4]+k[5]+w2*.1848)*.25;}\n    else if(nType===2){v.br[0]=(v.br[0]+w1*.04)*.996;v.br[1]=(v.br[1]+w2*.04)*.996;xl=v.br[0]*3;xr=v.br[1]*3;}\n    else if(nType===4){const s=v.ar||(v.ar=[0,0,0,0,0,0,0,0,.7,.7]);if(s.f!==fA){s.f=fA;s.g1=Math.tan(Math.PI*Math.min(fA,sr*.4)/sr);s.g2=Math.tan(Math.PI*Math.min(fA*2,sr*.4)/sr);s.g1d=1/(1+s.g1*(s.g1+.11));s.g2d=1/(1+s.g2*(s.g2+.11));s.n1=.15/Math.sqrt(s.g1*.11);s.n2=.15/Math.sqrt(s.g2*.11);}let a1,a2,b1,b2;{const h=(w1-(.11+s.g1)*s[0]-s[1])*s.g1d,b=s.g1*h+s[0];s[0]=s.g1*h+b;s[1]+=2*s.g1*b;a1=b;}{const h=(w1-(.11+s.g2)*s[2]-s[3])*s.g2d,b=s.g2*h+s[2];s[2]=s.g2*h+b;s[3]+=2*s.g2*b;a2=b;}{const h=(w2-(.11+s.g1)*s[4]-s[5])*s.g1d,b=s.g1*h+s[4];s[4]=s.g1*h+b;s[5]+=2*s.g1*b;b1=b;}{const h=(w2-(.11+s.g2)*s[6]-s[7])*s.g2d,b=s.g2*h+s[6];s[6]=s.g2*h+b;s[7]+=2*s.g2*b;b2=b;}if(Math.random()<.00025)s[9]=.4+Math.random()*.6;s[8]+=(s[9]-s[8])*.00025;xl=(a1*s.n1+.55*a2*s.n2)*s[8];xr=(b1*s.n1+.55*b2*s.n2)*s[8];}\n    else{xl=Math.random()<.0025?(Math.random()*2-1)*2.5:0;xr=Math.random()<.0025?(Math.random()*2-1)*2.5:0;}\n    xl*=nLvl*.6*nPL;xr*=nLvl*.6*nPR;if(rN){fl+=xl;fr+=xr}else{dl+=xl;dr+=xr}}\n   // filter\n   if(fOn&&(rA||rB||rS||rN)){let il=fl,ir=fr;\n    if(drv>0){il=Math.tanh(il*drvG)*drvC*1.6;ir=Math.tanh(ir*drvG)*drvC*1.6;}\n    let yl,yr;\n    if(ft<=6){const L1=v.fl[0],R1=v.fl[1];L1.run(il,c1);R1.run(ir,c1);\n     switch(ft){case 0:yl=L1.lp;yr=R1.lp;break;case 1:yl=v.fl[2].run(L1.lp,c2);yr=v.fl[3].run(R1.lp,c2);break;\n      case 2:yl=L1.hp;yr=R1.hp;break;case 3:v.fl[2].run(L1.hp,c2);v.fl[3].run(R1.hp,c2);yl=v.fl[2].hp;yr=v.fl[3].hp;break;\n      case 4:yl=L1.bp;yr=R1.bp;break;case 5:yl=L1.lp+L1.hp;yr=R1.lp+R1.hp;break;default:yl=L1.lp-L1.hp;yr=R1.lp-R1.hp;}}\n    else if(ft===7||ft===8){const bl=v.cb,w=v.cw;const rp=w-combD,i0=Math.floor(rp),t=rp-i0;\n     const g=(b,i)=>b[(i+4096*2)&4095];\n     const dlL=g(bl[0],i0)+(g(bl[0],i0+1)-g(bl[0],i0))*t,dlR=g(bl[1],i0)+(g(bl[1],i0+1)-g(bl[1],i0))*t;\n     yl=il+dlL*combFb;yr=ir+dlR*combFb;bl[0][w&4095]=Math.tanh(yl);bl[1][w&4095]=Math.tanh(yr);v.cw=(w+1)&4095;yl*=.6;yr*=.6;}\n    else{const F=v.ff,c=v.fc;yl=0;yr=0;for(let j=0;j<3;j++){F[j].run(il,c[j]);F[j+3].run(ir,c[j]);const g=j===0?1:j===1?.7:.45;yl+=F[j].bp*g;yr+=F[j+3].bp*g;}yl*=1.6;yr*=1.6;}\n    if(!(yl===yl))yl=0;if(!(yr===yr))yr=0;\n    fl=fl+(yl-fl)*fmix;fr=fr+(yr-fr)*fmix;}\n   oL[b0+s]+=(fl+dl)*amp;oR[b0+s]+=(fr+dr)*amp;\n  }\n  // denormal / blow-up guard\n  for(const f of v.fl){if(!isFinite(f.i1)||!isFinite(f.i2))f.reset();}\n }\n}\nfunction blep(t,dt){if(t<dt){t/=dt;return t+t-t*t-1}if(t>1-dt){t=(t-1)/dt;return t*t+t+t+1}return 0;}\nclass Rec extends AudioWorkletProcessor{constructor(){super();this.on=false;this.port.onmessage=e=>{this.on=e.data==='start';if(!this.on)this.port.postMessage('done')}}\n process(ins,outs){const i=ins[0];if(this.on&&i&&i.length){const l=i[0],r=i[1]||i[0];this.port.postMessage([l.slice(),r.slice()]);}\n  const o=outs[0];if(i&&i.length&&o)for(let c=0;c<o.length;c++)o[c].set(i[c]||i[0]);return true;}}\nregisterProcessor('abyss-voice',Abyss);\nregisterProcessor('abyss-rec',Rec);\n";
function boot(H){
if(H.shadowRoot)return;
var tpl=H.querySelector("template");if(!tpl)return;
var SR=H.attachShadow({mode:"open"});SR.appendChild(tpl.content.cloneNode(true));
var D=window.document;
var document={getElementById:function(i){return SR.getElementById(i)},querySelector:function(s){return SR.querySelector(s)},querySelectorAll:function(s){return SR.querySelectorAll(s)},createElement:function(t){return D.createElement(t)},body:SR,elementFromPoint:function(x,y){return SR.elementFromPoint?SR.elementFromPoint(x,y):D.elementFromPoint(x,y)}};
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const TAU=Math.PI*2;
/* ============ PARAMETERS ============ */
const WARPS=['Off','Sync','Bend +','Bend −','PWM','Asym +','Asym −','Mirror','Quantize','FM (other osc)','RM (other osc)','Fold'];
const SYNCL=['Off','8 bars','4 bars','2 bars','1 bar','1/2','1/4','1/8','1/16','1/32','1/2 dotted','1/4 dotted','1/8 dotted','1/1 triplet','1/2 triplet','1/4 triplet','1/8 triplet','1/16 triplet'];
const SYNCB=[0,32,16,8,4,2,1,.5,.25,.125,3,1.5,.75,8/3,4/3,2/3,1/3,1/6];
const FTYPES=['Low Pass 12','Low Pass 24','High Pass 12','High Pass 24','Band Pass','Notch','Peak','Comb +','Comb −','Formant'];
const LSHAPES=['Sine','Triangle','Saw Up','Saw Down','Square','Sample & Hold','Smooth Random','Exp Triangle'];
const idx=a=>a.map((l,i)=>[i,l]);
const PARAMS={};
function def(id,o){PARAMS[id]=o;}
['a','b'].forEach((X,j)=>{
 const U=X.toUpperCase();
 def(X+'On',{label:'Osc '+U,tog:1,def:j?0:1});
 def(X+'Tab',{label:'Table',def:j?'growl':'basic'});
 def(X+'Pos',{label:'WT Pos',min:0,max:1,def:0,fmt:'pos',mod:1,big:1});
 def(X+'Warp',{label:'Warp',sel:idx(WARPS),num:1,def:0});
 def(X+'Wamt',{label:'Warp Amt',min:0,max:1,def:0,fmt:'pct',mod:1});
 def(X+'Oct',{label:'Oct',min:-4,max:4,def:0,step:1,fmt:'int'});
 def(X+'Semi',{label:'Semi',min:-12,max:12,def:0,step:1,fmt:'st',mod:1});
 def(X+'Fine',{label:'Fine',min:-100,max:100,def:0,fmt:'ct',mod:1});
 def(X+'Uni',{label:'Unison',min:1,max:8,def:1,step:1,fmt:'int0'});
 def(X+'Det',{label:'Detune',min:0,max:1,def:.25,fmt:'pct',mod:1});
 def(X+'Blend',{label:'Blend',min:0,max:1,def:.75,fmt:'pct',mod:1});
 def(X+'Width',{label:'Width',min:0,max:1,def:1,fmt:'pct'});
 def(X+'Phase',{label:'Phase',min:0,max:1,def:0,fmt:'deg'});
 def(X+'Rand',{label:'Rand',min:0,max:1,def:1,fmt:'pct'});
 def(X+'Lvl',{label:'Level',min:0,max:1,def:.75,fmt:'pct',mod:1});
 def(X+'Pan',{label:'Pan',min:-1,max:1,def:0,fmt:'pan',mod:1});
});
def('sOn',{label:'Sub',tog:1,def:0});def('sShape',{label:'Shape',sel:idx(['Sine','Triangle','Saw','Square']),num:1,def:0});
def('sOct',{label:'Oct',min:-3,max:1,def:-1,step:1,fmt:'int'});def('sLvl',{label:'Level',min:0,max:1,def:.6,fmt:'pct',mod:1});def('sPan',{label:'Pan',min:-1,max:1,def:0,fmt:'pan'});
def('nOn',{label:'Noise',tog:1,def:0});def('nType',{label:'Color',sel:idx(['White','Pink','Brown','Crackle','Air / Breath']),num:1,def:1});
def('nLvl',{label:'Level',min:0,max:1,def:.3,fmt:'pct',mod:1});def('nPan',{label:'Pan',min:-1,max:1,def:0,fmt:'pan'});
def('fOn',{label:'Filter',tog:1,def:1});def('fType',{label:'Type',sel:idx(FTYPES),num:1,def:1});
def('fCut',{label:'Cutoff',min:20,max:20000,def:2400,log:1,fmt:'hz',mod:1,big:1});def('fRes',{label:'Res',min:0,max:1,def:.15,fmt:'pct',mod:1,big:1});
def('fDrive',{label:'Drive',min:0,max:1,def:0,fmt:'pct',mod:1});def('fMix',{label:'Mix',min:0,max:1,def:1,fmt:'pct',mod:1});def('fKey',{label:'Key Track',min:0,max:1,def:0,fmt:'pct'});
['fA','fB','fS','fN'].forEach((k,i)=>def(k,{label:['A','B','Sub','Noise'][i],tog:1,def:i<2?1:0}));
const ED=[[.003,0,.6,.8,.35],[.003,0,.4,0,.4],[.1,0,1.2,.5,.8]];
for(let k=1;k<=3;k++){const d=ED[k-1];
 def('e'+k+'A',{label:'Attack',min:.0005,max:12,def:d[0],log:1,fmt:'s'});def('e'+k+'H',{label:'Hold',min:0,max:4,def:d[1],pw:3,fmt:'s'});
 def('e'+k+'D',{label:'Decay',min:.005,max:12,def:d[2],log:1,fmt:'s'});def('e'+k+'S',{label:'Sustain',min:0,max:1,def:d[3],fmt:'pct'});def('e'+k+'R',{label:'Release',min:.005,max:16,def:d[4],log:1,fmt:'s'});}
for(let k=1;k<=4;k++){
 def('l'+k+'Shape',{label:'Shape',sel:idx(LSHAPES),num:1,def:0});def('l'+k+'Rate',{label:'Rate',min:.005,max:30,def:2,log:1,fmt:'hzs',mod:1});
 def('l'+k+'Sync',{label:'Sync',sel:idx(SYNCL),num:1,def:0});def('l'+k+'Mode',{label:'Mode',sel:[['free','Free'],['retrig','Retrig'],['env','One-shot']],def:'retrig'});
 def('l'+k+'Rise',{label:'Rise',min:0,max:8,def:0,pw:2,fmt:'s'});}
for(let k=1;k<=4;k++)def('m'+k,{label:'Macro '+k,min:0,max:1,def:0,fmt:'pct',big:1});
def('poly',{label:'Voice mode',sel:[['poly','Poly'],['mono','Mono'],['legato','Legato']],def:'poly'});
def('voices',{label:'Voices',min:1,max:16,def:8,step:1,fmt:'int0'});def('glide',{label:'Glide',min:0,max:2,def:0,pw:2,fmt:'s'});
def('velAmt',{label:'Vel → Amp',min:0,max:1,def:.5,fmt:'pct'});def('bpm',{label:'Tempo',min:40,max:220,def:120,step:1,fmt:'bpm'});
def('trim',{label:'Preset level',min:-24,max:24,def:0,fmt:'db'});def('vol',{label:'Master',min:0,max:1,def:.7,fmt:'pct',big:1});
/* FX */
def('dsOn',{label:'Distortion',tog:1,def:0});def('dsMode',{label:'Mode',sel:idx(['Tube','Hard Clip','Diode','Fold','Rectify','Crush','Tape']),num:1,def:0});
def('dsDrive',{label:'Drive',min:0,max:1,def:.35,fmt:'pct'});def('dsTone',{label:'Tone',min:200,max:20000,def:9000,log:1,fmt:'hz'});def('dsMix',{label:'Mix',min:0,max:1,def:1,fmt:'pct'});
def('chOn',{label:'Chorus',tog:1,def:0});def('chRate',{label:'Rate',min:.05,max:8,def:.6,log:1,fmt:'hzs'});def('chDepth',{label:'Depth',min:0,max:1,def:.5,fmt:'pct'});def('chFb',{label:'Feedback',min:0,max:.9,def:.2,fmt:'pct'});def('chMix',{label:'Mix',min:0,max:1,def:.4,fmt:'pct'});
def('phOn',{label:'Phaser',tog:1,def:0});def('phRate',{label:'Rate',min:.02,max:8,def:.3,log:1,fmt:'hzs'});def('phDepth',{label:'Depth',min:0,max:1,def:.7,fmt:'pct'});def('phFb',{label:'Feedback',min:0,max:.9,def:.5,fmt:'pct'});def('phMix',{label:'Mix',min:0,max:1,def:.5,fmt:'pct'});
def('dlOn',{label:'Delay',tog:1,def:0});def('dlSync',{label:'Time',sel:idx(SYNCL).slice(4),num:1,def:12});def('dlFb',{label:'Feedback',min:0,max:.95,def:.4,fmt:'pct'});
def('dlPing',{label:'Ping-pong',tog:1,def:1});def('dlTone',{label:'Tone',min:300,max:18000,def:5000,log:1,fmt:'hz'});def('dlMix',{label:'Mix',min:0,max:1,def:.25,fmt:'pct'});
def('rvOn',{label:'Reverb',tog:1,def:0});def('rvSize',{label:'Size',min:0,max:1,def:.6,fmt:'pct'});def('rvDecay',{label:'Decay',min:.3,max:20,def:3,log:1,fmt:'s'});
def('rvDamp',{label:'Damp',min:0,max:1,def:.4,fmt:'pct'});def('rvPre',{label:'Pre-delay',min:0,max:.25,def:.02,fmt:'s'});def('rvMix',{label:'Mix',min:0,max:1,def:.25,fmt:'pct'});def('rvRev',{label:'Reverse',tog:1,def:0});
def('eqOn',{label:'EQ',tog:1,def:0});def('eqLow',{label:'Low',min:-15,max:15,def:0,fmt:'db'});def('eqMid',{label:'Mid',min:-15,max:15,def:0,fmt:'db'});def('eqMidF',{label:'Mid Freq',min:120,max:8000,def:1000,log:1,fmt:'hz'});def('eqHigh',{label:'High',min:-15,max:15,def:0,fmt:'db'});
def('cpOn',{label:'Compressor',tog:1,def:0});def('cpThr',{label:'Threshold',min:-48,max:0,def:-18,fmt:'db'});def('cpRatio',{label:'Ratio',min:1,max:20,def:4,log:1,fmt:'ratio'});
def('cpAtk',{label:'Attack',min:.001,max:.2,def:.005,log:1,fmt:'s'});def('cpRel',{label:'Release',min:.02,max:1,def:.15,log:1,fmt:'s'});def('cpGain',{label:'Makeup',min:0,max:24,def:4,fmt:'db'});
const FXU=[['ds','Distortion',['dsMode','dsDrive','dsTone','dsMix']],['ch','Chorus',['chRate','chDepth','chFb','chMix']],['ph','Phaser',['phRate','phDepth','phFb','phMix']],
 ['dl','Delay',['dlSync','dlFb','dlPing','dlTone','dlMix']],['rv','Reverb',['rvSize','rvDecay','rvDamp','rvPre','rvRev','rvMix']],['eq','EQ',['eqLow','eqMid','eqMidF','eqHigh']],['cp','Compressor',['cpThr','cpRatio','cpAtk','cpRel','cpGain']]];
const DEFAULTS={};for(const k in PARAMS)DEFAULTS[k]=PARAMS[k].def;
DEFAULTS.mods=[];DEFAULTS.mn=['Macro 1','Macro 2','Macro 3','Macro 4'];DEFAULTS.fxOrder=FXU.map(f=>f[0]);
const SRCS=[['env1','Env 1'],['env2','Env 2'],['env3','Env 3'],['lfo1','LFO 1'],['lfo2','LFO 2'],['lfo3','LFO 3'],['lfo4','LFO 4'],['vel','Velocity'],['note','Note'],['rand','Random'],['m1','Macro 1'],['m2','Macro 2'],['m3','Macro 3'],['m4','Macro 4']];
const SRCN=Object.fromEntries(SRCS);
const DSTS=Object.keys(PARAMS).filter(k=>PARAMS[k].mod);
const dstName=id=>{const g=id[0]==='a'?'Osc A ':id[0]==='b'?'Osc B ':id[0]==='s'?'Sub ':id[0]==='n'?'Noise ':id[0]==='f'?'Filter ':id[0]==='l'?'LFO '+id[1]+' ':'';return g+PARAMS[id].label;};
let P=JSON.parse(JSON.stringify(DEFAULTS));
function norm(d,v){if(d.log)return Math.log(v/d.min)/Math.log(d.max/d.min);const t=(v-d.min)/(d.max-d.min);return d.pw?Math.pow(clamp(t,0,1),1/d.pw):t;}
function denorm(d,n){n=clamp(n,0,1);let v=d.log?d.min*Math.pow(d.max/d.min,n):d.min+(d.max-d.min)*(d.pw?Math.pow(n,d.pw):n);if(d.step)v=Math.round(v/d.step)*d.step;return v;}
function fmt(d,v){switch(d.fmt){
 case 'pct':return Math.round(v*100)+'%';
 case 'pos':return Math.round(v*100)+'%';
 case 'int':return (v>0?'+':'')+Math.round(v);
 case 'int0':return String(Math.round(v));
 case 'st':return (v>0?'+':'')+Math.round(v)+' st';
 case 'ct':return (v>0?'+':'')+Math.round(v)+'¢';
 case 's':return v<1?Math.round(v*1000)+' ms':v.toFixed(v<10?2:1)+' s';
 case 'hz':return v>=1000?(v/1000).toFixed(v>=10000?1:2)+' kHz':Math.round(v)+' Hz';
 case 'hzs':return v<1?v.toFixed(2)+' Hz':v.toFixed(1)+' Hz';
 case 'db':return (v>0?'+':'')+v.toFixed(1)+' dB';
 case 'pan':return Math.abs(v)<.02?'C':(v<0?'L':'R')+Math.round(Math.abs(v)*100);
 case 'ratio':return v.toFixed(1)+':1';
 case 'deg':return Math.round(v*360)+'°';
 case 'bpm':return Math.round(v)+' bpm';
 }return v.toFixed(2);}
/* ============ WAVETABLES ============ */
const N=2048,LV=11;
function fft(re,im,inv){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
 for(let len=2;len<=n;len<<=1){const a=(inv?2:-2)*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);
  for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<len/2;j++){const k=i+j,l=k+len/2,tr=re[l]*cr-im[l]*ci,ti=re[l]*ci+im[l]*cr;re[l]=re[k]-tr;im[l]=im[k]-ti;re[k]+=tr;im[k]+=ti;const nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr;}}}}
function mip(frames){const F=frames.length,data=new Float32Array(F*LV*N),re=new Float64Array(N),im=new Float64Array(N),sr=new Float64Array(N),si=new Float64Array(N);
 for(let f=0;f<F;f++){const x=frames[f];for(let i=0;i<N;i++){sr[i]=x[i];si[i]=0;}fft(sr,si,false);sr[0]=si[0]=0;sr[N/2]=si[N/2]=0;
  let gain=1;
  for(let l=0;l<LV;l++){const h=Math.min(1023,1024>>l);re.fill(0);im.fill(0);for(let k=1;k<=h;k++){re[k]=sr[k];im[k]=si[k];re[N-k]=sr[N-k];im[N-k]=si[N-k];}
   fft(re,im,true);const base=(f*LV+l)*N;
   if(l===0){let pk=0;for(let i=0;i<N;i++)pk=Math.max(pk,Math.abs(re[i]/N));gain=pk>1e-9?1/pk:0;}
   for(let i=0;i<N;i++)data[base+i]=re[i]/N*gain;}}
 return data;}
function gen(F,fn){const out=[];for(let f=0;f<F;f++){const t=F>1?f/(F-1):0,a=new Float32Array(N);for(let i=0;i<N;i++)a[i]=fn(t,i/N,f);out.push(a);}return out;}
function addi(F,K,amp){const out=[];for(let f=0;f<F;f++){const t=F>1?f/(F-1):0,a=new Float32Array(N),am=[],ph=[];for(let k=1;k<=K;k++){const r=amp(t,k);am.push(r[0]);ph.push(r[1]||0);}
 for(let i=0;i<N;i++){const x=i/N;let s=0;for(let k=1;k<=K;k++){const g=am[k-1];if(g)s+=g*Math.sin(TAU*k*x+ph[k-1]);}a[i]=s;}out.push(a);}return out;}
const fold=v=>{v=(v+1)*.25;v-=Math.floor(v);return 1-4*Math.abs(v-.5);};
const tri=x=>x<.25?4*x:x<.75?2-4*x:4*x-4,saw=x=>{const y=(x+.5)%1;return y*2-1;},sq=x=>x<.5?1:-1;
function hash(n){n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n);}
const VOW=[[800,1150,2900],[400,1600,2700],[350,2300,3000],[450,800,2830],[325,700,2530]];
const TABLES=[
 ['basic','Basic Shapes',()=>gen(32,(t,x)=>{const s=t*3,i=Math.min(2,s|0),u=s-i;const sh=[Math.sin(TAU*x),tri(x),saw(x),sq(x)];return sh[i]+(sh[i+1]-sh[i])*u;})],
 ['pwm','Pulse Width',()=>gen(32,(t,x)=>x<.5-t*.47?1:-1)],
 ['harm','Harmonic Rise',()=>addi(32,64,(t,k)=>[clamp(2+t*63-k,0,1)/k])],
 ['vowel','Sunken Choir',()=>addi(32,80,(t,k)=>{const p=t*4,i=Math.min(3,p|0),u=p-i,fq=k*110;let a=.12/k;const bw=[90,110,140],g=[1,.6,.35];
  for(let j=0;j<3;j++){const F=VOW[i][j]+(VOW[i+1][j]-VOW[i][j])*u;a+=g[j]*Math.exp(-Math.pow((fq-F)/bw[j],2));}return [a];})],
 ['sync','Hard Sync',()=>gen(32,(t,x)=>{const r=1+t*7,y=x*r;return (y-Math.floor(y))*2-1;})],
 ['fm','FM Growl',()=>gen(32,(t,x)=>Math.sin(TAU*x+t*7*Math.sin(TAU*2*x)))],
 ['growl','Leviathan',()=>addi(32,96,(t,k)=>{const c=1.5+t*34,w=1.2+c*.14;return [Math.exp(-Math.pow((k-c)/w,2))+.22/k];})],
 ['fold','Wavefold',()=>gen(32,(t,x)=>fold(Math.sin(TAU*x)*(1+t*7)))],
 ['crush','Digital Crush',()=>gen(32,(t,x)=>{const st=Math.pow(2,10-t*7),q=Math.pow(2,7-t*5.5),xs=Math.floor(x*st)/st,v=Math.sin(TAU*xs)*.7+saw(xs)*.3;return Math.round(v*q)/q;})],
 ['organ','Drowned Organ',()=>{const R=[[1,0,.6,0,0,0,0,0],[1,.8,.6,.5,0,.3,0,0],[.8,1,.4,.7,.5,.5,.3,.2],[.5,.6,.9,1,.8,.6,.6,.5]],H=[1,2,3,4,6,8,10,12];
  return addi(32,12,(t,k)=>{const j=H.indexOf(k);if(j<0)return [0];const p=t*3,i=Math.min(2,p|0),u=p-i;return [(R[i][j]+(R[i+1][j]-R[i][j])*u)/Math.sqrt(k)];});}],
 ['hollow','Hollow Bones',()=>addi(32,63,(t,k)=>[k%2?1/Math.pow(k,2-1.6*t):0])],
 ['chaos','Phase Chaos',()=>addi(32,48,(t,k)=>[(.3+hash(k)*.7)/Math.pow(k,.7),hash(k+50)*TAU+t*k*.9*TAU])],
 ['pd','Tentacle',()=>gen(32,(t,x)=>{const d=.5-t*.48,y=x<d?x*.5/d:.5+(x-d)*.5/(1-d);return -Math.cos(TAU*y);})],
 ['bits','Bit Plankton',()=>gen(32,(t,x,f)=>{const st=Math.floor(x*16),fr=Math.floor(t*15);return hash(st*13+fr*7.3)>.5?1:-1;})],
 ['stack','Octave Stack',()=>addi(32,32,(t,k)=>{const o=Math.log2(k);if(o%1)return [0];return [clamp(t*5-o+1,0,1)/(1+o*.5)];})]
];
const TABN=Object.fromEntries(TABLES.map(t=>[t[0],t[1]]));
const tabCache={};let userTabs={};
function getTable(id){if(tabCache[id])return tabCache[id];let frames;
 if(id.startsWith('u:')){const u=userTabs[id];if(!u)return getTable('basic');frames=u.frames;}
 else{const t=TABLES.find(t=>t[0]===id)||TABLES[0];frames=t[2]();}
 const r={id,frames,F:frames.length,data:mip(frames)};tabCache[id]=r;return r;}
/* user tables persist in IndexedDB */
let idb=null;
function idbOpen(){return new Promise(res=>{try{const q=indexedDB.open('cdmc-abyss',1);q.onupgradeneeded=()=>q.result.createObjectStore('tables');q.onsuccess=()=>{idb=q.result;res(idb)};q.onerror=()=>res(null);}catch(e){res(null)}});}
function idbAll(){return new Promise(res=>{if(!idb)return res([]);try{const tx=idb.transaction('tables'),st=tx.objectStore('tables'),out=[];const c=st.openCursor();c.onsuccess=()=>{const cu=c.result;if(cu){out.push(cu.value);cu.continue()}else res(out)};c.onerror=()=>res(out);}catch(e){res([])}});}
function idbPut(v){try{if(idb)idb.transaction('tables','readwrite').objectStore('tables').put(v,v.id);}catch(e){}}
function idbDel(id){try{if(idb)idb.transaction('tables','readwrite').objectStore('tables').delete(id);}catch(e){}}
/* ============ AUDIO ============ */
let ctx=null,node=null,ready=false,queue=[],FX={},master,limiter,analyser,recNode,fxIn,displayCtx=null;
const SPEC={};DSTS.forEach(k=>{const d=PARAMS[k];SPEC[k]={min:d.min,max:d.max,log:d.log,pw:d.pw};});
function sendParams(){if(node)node.port.postMessage({t:'params',P:P,S:SPEC});}
let sentTab={a:null,b:null};
function sendTables(){if(!node)return;['a','b'].forEach(X=>{const id=P[X+'Tab'];if(sentTab[X]===id)return;const t=getTable(id);sentTab[X]=id;node.port.postMessage({t:'table',slot:X,data:t.data,frames:t.F});});}
async function ensureAudio(){
 if(ctx){if(ctx.state==='suspended')ctx.resume();return;}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}
 ctx=new AC({latencyHint:'interactive'});kick();
 let ok=false;
 if(ctx.audioWorklet)try{ok=await loadWorklet(ctx);}catch(e){ok=false;}
 if(ok){try{node=new AudioWorkletNode(ctx,'abyss-voice',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});node.port.onmessage=e=>{lastMsg=performance.now();onViz(e.data);};engine='worklet';}catch(e){ok=false;}}
 if(!ok){engine='pending';node={port:{postMessage:()=>{}},connect:()=>{},disconnect:()=>{}};}
 buildFX();
 if(!ok)startFallback();
 sendParams();sendTables();ready=true;
 for(const q of queue)node.port.postMessage(q);queue=[];
 setupMidi();updateGate();
 /* watchdog: if the worklet never reports back once audio is running, switch to the fallback engine */
 const wd=setInterval(()=>{if(engine!=='worklet'){clearInterval(wd);return;}if(ctx.state!=='running'){runSince=0;return;}
  if(!runSince)runSince=performance.now();if(lastMsg>runSince-50){clearInterval(wd);return;}if(performance.now()-runSince>1500){clearInterval(wd);startFallback();}},250);
}
let engine='',lastMsg=0,runSince=0,spNode=null;
/* the same voice engine, run on the main thread through a ScriptProcessor, for browsers whose AudioWorklet fails */
function makeProc(sr){let Proc=null;class AWP{constructor(){this.port={postMessage:()=>{},onmessage:null};}}
 new Function('sampleRate','AudioWorkletProcessor','registerProcessor',WORKLET)(sr,AWP,(n,c)=>{if(n==='abyss-voice')Proc=c;});return new Proc();}
function startFallback(){if(engine==='sp')return;
 try{const proc=makeProc(ctx.sampleRate);proc.port.postMessage=m=>{lastMsg=performance.now();onViz(m);};
  const sp=ctx.createScriptProcessor(1024,1,2);sp.onaudioprocess=e=>{const ob=e.outputBuffer,L=ob.getChannelData(0),R=ob.getChannelData(1);L.fill(0);R.fill(0);
   for(let o=0;o+128<=L.length;o+=128)proc.process([],[[L.subarray(o,o+128),R.subarray(o,o+128)]]);};
  try{node.disconnect()}catch(e){}
  node={port:{postMessage:m=>proc.msg(m)},connect:x=>sp.connect(x),disconnect:()=>sp.disconnect()};spNode=sp;sp.connect(fxIn);engine='sp';
  sentTab={a:null,b:null};sendParams();sendTables();for(const n of sounding.keys())proc.msg({t:'on',note:n,vel:.85});updateGate();}
 catch(e){engine='failed';gateErr='The audio engine could not start: '+(e&&e.message||e);updateGate();}}
async function loadWorklet(C){const wurl=H.dataset.worklet;
 if(wurl){try{await C.audioWorklet.addModule(wurl);return true;}catch(e){}}
 try{await C.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET],{type:'application/javascript'})));return true;}catch(e){}
 try{await C.audioWorklet.addModule('data:application/javascript;charset=utf-8,'+encodeURIComponent(WORKLET));return true;}catch(e){}
 return false;}
function post(m){if(ready)node.port.postMessage(m);else{queue.push(m);ensureAudio();}}
function mk(t){return ctx['create'+t]();}
function unitMix(u,on,mix){const n=ctx.currentTime;u.dry.gain.setTargetAtTime(on?1-mix:1,n,.02);u.wet.gain.setTargetAtTime(on?mix:0,n,.02);}
function curve(mode,dr){const n=4096,c=new Float32Array(n),k=1+dr*24,q=Math.pow(2,8-dr*6.5);
 for(let i=0;i<n;i++){const x=i/(n-1)*2-1,y=x*k;let v;
  switch(mode){case 1:v=clamp(y,-1,1);break;case 2:v=y>0?Math.tanh(y):Math.tanh(y*.4)*.6;break;case 3:v=fold(y*.6);break;case 4:v=Math.abs(Math.tanh(y))*1.4-.4;break;case 5:v=Math.round(Math.tanh(y)*q)/q;break;case 6:{const z=x*(1+dr*7)+.2*dr*x*x;v=Math.tanh(z)/Math.tanh(1+dr*7+.2*dr);break;}default:v=Math.tanh(y);}
  c[i]=v;}return c;}
function buildIR(){const sr=ctx.sampleRate,len=Math.min(20,P.rvDecay*(.6+P.rvSize))*sr|0,b=ctx.createBuffer(2,Math.max(1,len),sr);
 for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;const er=(.005+P.rvSize*.03)*sr|0;
  for(let i=0;i<len;i++){const t=i/sr,env=Math.pow(1-i/len,1.5)*Math.exp(-t*3/P.rvDecay*1.5);const a=clamp(.08+P.rvDamp*.9*(t/(P.rvDecay+.01))+P.rvDamp*.1,0,.97);
   lp=lp*a+(Math.random()*2-1)*(1-a);d[i]=lp*env*(i<er?i/er:1);}if(P.rvRev)d.reverse();}
 return b;}
function buildFX(offline){
 const U={};
 const base=()=>{const u={in:mk('Gain'),out:mk('Gain'),dry:mk('Gain'),wet:mk('Gain')};u.in.connect(u.dry);u.dry.connect(u.out);u.wet.connect(u.out);return u;};
 {const u=base();u.sh=mk('WaveShaper');u.sh.oversample='4x';u.tone=mk('BiquadFilter');u.tone.type='lowpass';u.hp=mk('BiquadFilter');u.hp.type='highpass';u.hp.frequency.value=25;u.post=mk('Gain');
  u.in.connect(u.sh);u.sh.connect(u.hp);u.hp.connect(u.tone);u.tone.connect(u.post);u.post.connect(u.wet);
  u.update=()=>{const key=P.dsMode+'|'+P.dsDrive.toFixed(3);if(u.key!==key){u.key=key;u.sh.curve=curve(P.dsMode,P.dsDrive);}u.tone.frequency.setTargetAtTime(P.dsTone,ctx.currentTime,.02);u.post.gain.value=.75/(1+P.dsDrive*.6);unitMix(u,P.dsOn,P.dsMix);};U.ds=u;}
 {const u=base();const sp=ctx.createChannelSplitter(2),mg=ctx.createChannelMerger(2);u.dL=ctx.createDelay(.1);u.dR=ctx.createDelay(.1);u.fL=mk('Gain');u.fR=mk('Gain');
  u.osc=mk('Oscillator');u.dep=mk('Gain');u.inv=mk('Gain');u.inv.gain.value=-1;u.osc.connect(u.dep);u.dep.connect(u.dL.delayTime);u.dep.connect(u.inv);u.inv.connect(u.dR.delayTime);u.osc.start();
  u.in.connect(sp);sp.connect(u.dL,0);sp.connect(u.dR,1);u.dL.connect(u.fL);u.fL.connect(u.dL);u.dR.connect(u.fR);u.fR.connect(u.dR);u.dL.connect(mg,0,0);u.dR.connect(mg,0,1);mg.connect(u.wet);
  u.update=()=>{const n=ctx.currentTime;u.dL.delayTime.value=u.dR.delayTime.value=.014;u.osc.frequency.setTargetAtTime(P.chRate,n,.05);u.dep.gain.setTargetAtTime(P.chDepth*.007,n,.05);u.fL.gain.value=u.fR.gain.value=P.chFb;unitMix(u,P.chOn,P.chMix);};U.ch=u;}
 {const u=base();u.ap=[];u.osc=mk('Oscillator');u.dep=[];u.fb=mk('Gain');let prev=u.in;
  for(let i=0;i<6;i++){const f=mk('BiquadFilter');f.type='allpass';f.Q.value=.6;prev.connect(f);prev=f;const g=mk('Gain');u.osc.connect(g);g.connect(f.frequency);u.ap.push(f);u.dep.push(g);}
  u.osc.start();prev.connect(u.wet);prev.connect(u.fb);u.fb.connect(u.ap[0]);
  u.update=()=>{const n=ctx.currentTime;u.osc.frequency.setTargetAtTime(P.phRate,n,.05);u.ap.forEach((f,i)=>{const b=300*Math.pow(1.9,i);f.frequency.setTargetAtTime(b,n,.05);u.dep[i].gain.setTargetAtTime(b*.85*P.phDepth,n,.05);});u.fb.gain.value=P.phFb*.85;unitMix(u,P.phOn,P.phMix);};U.ph=u;}
 {const u=base();const sp=ctx.createChannelSplitter(2),mg=ctx.createChannelMerger(2);u.dL=ctx.createDelay(5);u.dR=ctx.createDelay(5);u.tL=mk('BiquadFilter');u.tR=mk('BiquadFilter');u.tL.type=u.tR.type='lowpass';
  const g=()=>mk('Gain');u.iLL=g();u.iRR=g();u.iRL=g();u.sLL=g();u.sRR=g();u.xLR=g();u.xRL=g();
  u.in.connect(sp);sp.connect(u.iLL,0);sp.connect(u.iRR,1);sp.connect(u.iRL,1);u.iLL.connect(u.dL);u.iRR.connect(u.dR);u.iRL.connect(u.dL);
  u.dL.connect(u.tL);u.dR.connect(u.tR);u.tL.connect(u.sLL);u.sLL.connect(u.dL);u.tR.connect(u.sRR);u.sRR.connect(u.dR);u.tL.connect(u.xLR);u.xLR.connect(u.dR);u.tR.connect(u.xRL);u.xRL.connect(u.dL);
  u.tL.connect(mg,0,0);u.tR.connect(mg,0,1);mg.connect(u.wet);
  u.update=()=>{const n=ctx.currentTime,t=clamp(SYNCB[P.dlSync]*60/P.bpm,.01,4.9),pp=!!P.dlPing;
   u.dL.delayTime.setTargetAtTime(t,n,.05);u.dR.delayTime.setTargetAtTime(t,n,.05);u.tL.frequency.value=u.tR.frequency.value=P.dlTone;
   u.iLL.gain.value=1;u.iRR.gain.value=pp?0:1;u.iRL.gain.value=pp?1:0;u.sLL.gain.value=u.sRR.gain.value=pp?0:P.dlFb;u.xLR.gain.value=u.xRL.gain.value=pp?P.dlFb:0;unitMix(u,P.dlOn,P.dlMix);};U.dl=u;}
 {const u=base();u.pre=ctx.createDelay(1);u.cv=mk('Convolver');u.hp=mk('BiquadFilter');u.hp.type='highpass';u.hp.frequency.value=90;u.in.connect(u.pre);u.pre.connect(u.cv);u.cv.connect(u.hp);u.hp.connect(u.wet);let tm=0;
  u.update=()=>{u.pre.delayTime.value=P.rvPre;const key=[P.rvSize,P.rvDecay,P.rvDamp].map(x=>x.toFixed(3)).join()+(P.rvRev?'r':'');if(u.key!==key){u.key=key;clearTimeout(tm);if(!u.cv.buffer)u.cv.buffer=buildIR();else tm=setTimeout(()=>{u.cv.buffer=buildIR();},160);}unitMix(u,P.rvOn,P.rvMix);};U.rv=u;}
 {const u=base();u.lo=mk('BiquadFilter');u.lo.type='lowshelf';u.lo.frequency.value=140;u.mi=mk('BiquadFilter');u.mi.type='peaking';u.mi.Q.value=.9;u.hi=mk('BiquadFilter');u.hi.type='highshelf';u.hi.frequency.value=6000;
  u.in.connect(u.lo);u.lo.connect(u.mi);u.mi.connect(u.hi);u.hi.connect(u.wet);
  u.update=()=>{const n=ctx.currentTime;u.lo.gain.setTargetAtTime(P.eqLow,n,.03);u.mi.gain.setTargetAtTime(P.eqMid,n,.03);u.mi.frequency.setTargetAtTime(P.eqMidF,n,.03);u.hi.gain.setTargetAtTime(P.eqHigh,n,.03);unitMix(u,P.eqOn,1);};U.eq=u;}
 {const u=base();u.c=mk('DynamicsCompressor');u.mk=mk('Gain');u.in.connect(u.c);u.c.connect(u.mk);u.mk.connect(u.wet);
  u.update=()=>{const n=ctx.currentTime;u.c.threshold.setTargetAtTime(P.cpThr,n,.02);u.c.ratio.setTargetAtTime(P.cpRatio,n,.02);u.c.attack.setTargetAtTime(P.cpAtk,n,.02);u.c.release.setTargetAtTime(P.cpRel,n,.02);u.c.knee.value=6;u.mk.gain.setTargetAtTime(Math.pow(10,P.cpGain/20),n,.02);unitMix(u,P.cpOn,1);};U.cp=u;}
 FX=U;fxIn=mk('Gain');if(node&&node.connect)node.connect(fxIn);
 master=mk('Gain');limiter=mk('DynamicsCompressor');limiter.threshold.value=-2;limiter.knee.value=0;limiter.ratio.value=20;limiter.attack.value=.002;limiter.release.value=.12;
 analyser=mk('Analyser');analyser.fftSize=2048;analyser.smoothingTimeConstant=.7;
 master.connect(limiter);limiter.connect(analyser);analyser.connect(ctx.destination);
 if(!offline)try{recNode=new AudioWorkletNode(ctx,'abyss-rec',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});limiter.connect(recNode);const sink=mk('Gain');sink.gain.value=0;recNode.connect(sink);sink.connect(ctx.destination);recNode.port.onmessage=onRec;}catch(e){}
 routeFX();updateFX();
}
function routeFX(){if(!ctx)return;fxIn.disconnect();for(const k in FX)FX[k].out.disconnect();
 let prev=fxIn;for(const k of P.fxOrder){if(!FX[k])continue;prev.connect(FX[k].in);prev=FX[k].out;}prev.connect(master);}
function updateFX(){if(!ctx)return;for(const k in FX)FX[k].update();master.gain.setTargetAtTime(P.vol*P.vol*1.4*Math.pow(10,(P.trim||0)/20),ctx.currentTime,.03);}
let sendT=0;function scheduleUpdate(){if(sendT)return;sendT=requestAnimationFrame(()=>{sendT=0;sendParams();sendTables();updateFX();});}
/* ============ RENDER TO WAV ============ */
function tailLen(){let t=P.e1R+.05;if(P.rvOn&&P.rvMix>0)t+=P.rvDecay*(.6+P.rvSize)+P.rvPre;
 if(P.dlOn&&P.dlMix>0){const d=SYNCB[P.dlSync]*60/P.bpm;t+=d*Math.min(14,Math.log(.001)/Math.log(clamp(P.dlFb,.05,.95)));}
 if(P.chOn&&P.chFb>0)t+=.1;return clamp(t,.3,24);}
async function renderWav(notes,hold,vel,normalize){
 const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OAC)throw new Error('This browser cannot render audio.');
 const sr=48000,startS=128,offS=startS+Math.round(hold*sr),total=Math.ceil(sr*Math.min(45,hold+tailLen()+.1)/128)*128;
 const proc=makeProc(sr);proc.msg({t:'params',P:JSON.parse(JSON.stringify(P)),S:SPEC});
 for(const X of ['a','b']){const t=getTable(P[X+'Tab']);proc.msg({t:'table',slot:X,data:t.data,frames:t.F});}
 const DL=new Float32Array(total),DR=new Float32Array(total);let t0=performance.now();
 for(let o=0;o<total;o+=128){if(o===startS)notes.forEach(x=>proc.msg({t:'on',note:x,vel}));if(offS>=o&&offS<o+128)notes.forEach(x=>proc.msg({t:'off',note:x}));
  proc.process([],[[DL.subarray(o,o+128),DR.subarray(o,o+128)]]);if(performance.now()-t0>40){await new Promise(r=>setTimeout(r,0));t0=performance.now();}}
 const oc=new OAC(2,total,sr),ab=oc.createBuffer(2,total,sr);ab.getChannelData(0).set(DL);ab.getChannelData(1).set(DR);const src=oc.createBufferSource();src.buffer=ab;
 const sv={ctx,node,FX,fxIn,master,limiter,analyser,recNode};
 try{ctx=oc;node=src;buildFX(true);}finally{({ctx,node,FX,fxIn,master,limiter,analyser,recNode}=sv);}
 src.start(0);
 const buf=await oc.startRendering();const L=buf.getChannelData(0),R=buf.getChannelData(1),len=L.length;
 let s0=0;while(s0<len&&Math.abs(L[s0])<1e-5&&Math.abs(R[s0])<1e-5)s0++;
 let s1=len-1;while(s1>s0&&Math.abs(L[s1])<1e-4&&Math.abs(R[s1])<1e-4)s1--;
 if(s1<=s0)throw new Error('The patch made no sound. Check the oscillators are on and the levels are up.');
 s1=Math.min(len-1,s1+Math.round(sr*.02));const m=s1-s0+1;let pk=0;for(let i=s0;i<=s1;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));
 const g=normalize&&pk>0?Math.pow(10,-1/20)/pk:1,fade=Math.min(m,Math.round(sr*.015));
 return {blob:wav24(L,R,s0,m,sr,g,fade),secs:m/sr,peak:pk};}
function wav24(L,R,s0,m,sr,g,fade){
 const out=new ArrayBuffer(44+m*6),dv=new DataView(out),W=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i));};
 W(0,'RIFF');dv.setUint32(4,36+m*6,true);W(8,'WAVE');W(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*6,true);dv.setUint16(32,6,true);dv.setUint16(34,24,true);W(36,'data');dv.setUint32(40,m*6,true);
 let o=44;const put=v=>{let x=Math.round(clamp(v,-1,1)*8388607);if(x<0)x+=16777216;dv.setUint8(o,x&255);dv.setUint8(o+1,(x>>8)&255);dv.setUint8(o+2,(x>>16)&255);o+=3;};
 for(let i=0;i<m;i++){const f=i>=m-fade?(m-1-i)/fade:1,k=g*f;put(L[s0+i]*k);put(R[s0+i]*k);}
 return new Blob([out],{type:'audio/wav'});}
const NOTE_N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],noteName=n=>NOTE_N[n%12]+(Math.floor(n/12)-1);
const CHORDS={single:[0],octave:[-12,0],power:[0,7],minor:[0,3,7],major:[0,4,7]};
{const wm=$('wavModal'),wn=$('wavNote'),msg=$('wavMsg'),go=$('wavGo');
 for(let n=24;n<=84;n++){const o=D.createElement('option');o.value=n;o.textContent=noteName(n);wn.appendChild(o);}wn.value=48;
 if($('wavBtn'))$('wavBtn').onclick=()=>{msg.textContent='';$('wavDone').hidden=true;wm.classList.add('show');};$('wavCancel').onclick=()=>wm.classList.remove('show');
 wm.addEventListener('pointerdown',e=>{if(e.target===wm)wm.classList.remove('show')});
 wm.querySelectorAll('select,input').forEach(x=>x.addEventListener('keydown',e=>e.stopPropagation()));
 go.onclick=async()=>{const root=clamp(parseInt(wn.value,10)||48,24,84),notes=CHORDS[$('wavChord').value]||[0],hold=clamp(parseFloat($('wavHold').value)||2,.1,30),vel=clamp((parseInt($('wavVel').value,10)||110)/127,.01,1);
  go.disabled=true;msg.textContent='Rendering…';$('wavDone').hidden=true;
  try{const r=await renderWav(notes.map(x=>clamp(root+x,0,127)),hold,vel,$('wavNorm').checked);
   const tk=addTake(r.blob,(patchName.textContent||'Patch')+' · '+noteName(root),r.secs,'render',slug(patchName.textContent)+'-'+noteName(root).replace('#','s').toLowerCase());
   msg.textContent='Rendered '+r.secs.toFixed(1)+' s (24-bit, 48 kHz). It is also in Takes.';$('wavDone').hidden=false;$('wavDl').onclick=()=>downloadTake(tk);
   const sh=$('wavShare');sh.hidden=!canShare(tk);sh.onclick=()=>shareTake(tk);}
  catch(e){msg.textContent=(e&&e.message)||'Rendering failed.';}
  go.disabled=false;};}
/* ============ RECORD ============ */
let recBufs=[],recOn=false,recTap=null,recT0=0;
function onRec(e){if(e.data==='done'){finishRec();return;}if(recOn)recBufs.push(e.data);}
function setRecUI(){SR.querySelectorAll('.js-rec').forEach(b=>{b.setAttribute('aria-pressed',recOn);b.textContent=recOn?'■ Stop':'● Rec';});}
function toggleRec(){ensureAudio();kick();if(!ctx||!limiter){showMsg('Turn on sound first, then press Rec.');return;}
 recOn=!recOn;setRecUI();
 if(recOn){recBufs=[];recT0=performance.now();
  if(recNode)recNode.port.postMessage('start');
  else{recTap=ctx.createScriptProcessor(4096,2,2);const sink=ctx.createGain();sink.gain.value=0;limiter.connect(recTap);recTap.connect(sink);sink.connect(ctx.destination);
   recTap.onaudioprocess=e=>{if(recOn){const ib=e.inputBuffer;recBufs.push([ib.getChannelData(0).slice(),ib.getChannelData(1).slice()]);}};}
  showMsg('Recording… press Stop when you are done.');}
 else{if(recNode)recNode.port.postMessage('stop');else{try{limiter.disconnect(recTap);recTap.disconnect();}catch(e){}recTap=null;finishRec();}}}
function finishRec(){const len=recBufs.reduce((a,b)=>a+b[0].length,0);if(!len){showMsg('Nothing was recorded.');return;}
 const L=new Float32Array(len),R=new Float32Array(len);let o=0;for(const [l,r] of recBufs){L.set(l,o);R.set(r,o);o+=l.length;}recBufs=[];
 const sr=ctx.sampleRate,secs=len/sr;takeCount++;
 const tk=addTake(wav24(L,R,0,len,sr,1,Math.min(len,Math.round(sr*.005))),'Take '+takeCount+' · '+(patchName.textContent||'Patch'),secs,'take',slug(patchName.textContent)+'-take-'+takeCount);
 showTakes();showMsg('Take '+takeCount+' saved ('+secs.toFixed(1)+' s). Download or share it under Takes.');}
/* ============ TAKES (recordings and renders, ready to download or share) ============ */
const takes=[];let takeCount=0,player=null,playing=null;
const slug=s=>(String(s||'patch').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'patch').slice(0,40);
function addTake(blob,label,secs,kind,base){const t={id:Date.now()+Math.random(),blob,label:String(label).slice(0,60),secs,kind,fname:'abyss-'+base+'.wav',url:URL.createObjectURL(blob)};takes.unshift(t);renderTakes();return t;}
function showTakes(){const p=$('takes');p.hidden=false;const st=$('stPlay');if(st)st.open=true;setTimeout(()=>{const y=p.getBoundingClientRect().top+window.scrollY-90;window.scrollTo({top:y,behavior:'smooth'});},60);}
function downloadTake(t){const a=D.createElement('a');a.href=t.url;a.download=t.fname;a.rel='noopener';D.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1000);}
function takeFile(t){try{return new File([t.blob],t.fname,{type:'audio/wav'});}catch(e){return null;}}
function canShare(t){const f=takeFile(t);try{return !!(f&&navigator.canShare&&navigator.share&&navigator.canShare({files:[f]}));}catch(e){return false;}}
async function shareTake(t){const f=takeFile(t);try{await navigator.share({files:[f],title:t.fname});}catch(e){if(e&&e.name!=='AbortError')downloadTake(t);}}
function playTake(t){if(player){player.pause();}if(playing===t){playing=null;renderTakes();return;}player=new Audio(t.url);playing=t;player.onended=()=>{playing=null;renderTakes();};player.play().catch(()=>{});renderTakes();}
function renderTakes(){const list=$('takeList');list.innerHTML='';$('takes').hidden=!takes.length;
 takes.forEach(t=>{const r=D.createElement('div');r.className='take';
  const nm=D.createElement('span');nm.className='tn';nm.textContent=t.label;const du=D.createElement('span');du.className='td';du.textContent=t.secs.toFixed(1)+' s';
  const mkb=(txt,cls,fn,lab)=>{const b=D.createElement('button');b.type='button';b.className='btn sm '+cls;b.textContent=txt;if(lab)b.setAttribute('aria-label',lab);b.onclick=fn;return b;};
  const bar=D.createElement('span');bar.className='ta';
  bar.append(mkb(playing===t?'■':'▶','',()=>playTake(t),playing===t?'Stop':'Play'),mkb('Download','red play',()=>downloadTake(t)));
  if(canShare(t))bar.append(mkb('Share','',()=>shareTake(t)));
  bar.append(mkb('✕','x',()=>{if(playing===t){player.pause();playing=null;}URL.revokeObjectURL(t.url);takes.splice(takes.indexOf(t),1);renderTakes();},'Remove'));
  r.append(nm,du,bar);list.appendChild(r);});}
window.addEventListener('error',e=>{if(e&&e.filename&&/abyss/.test(e.filename)&&!/ResizeObserver/.test(e.message||''))showMsg('Abyss error: '+e.message);});
/* ============ SOUND GATE ============ */
let gateErr='';
function updateGate(){const g=$('soundGate'),st=$('soundState');if(!g)return;
 if(gateErr){g.hidden=false;st.textContent=gateErr;return;}
 const on=ctx&&ctx.state==='running'&&ready&&(engine==='worklet'||engine==='sp');g.hidden=!!on;
 if(!on)st.textContent=!ctx?'Tap to start the audio engine.':ctx.state!=='running'?'Sound is paused. Tap to turn it on.':'Starting the engine…';}
setInterval(updateGate,600);
/* ============ MESSAGES ============ */
let msgT=0;function showMsg(t){const m=$('toast');m.textContent=t;m.classList.add('show');clearTimeout(msgT);msgT=setTimeout(()=>m.classList.remove('show'),2600);}
/* unlock audio on any real gesture (iOS only counts touchend/click), and keep trying until it runs */
function kick(){if(!ctx)return;if(ctx.state!=='running'){try{ctx.resume()}catch(e){}}try{const b=ctx.createBuffer(1,1,22050),s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);s.start(0);}catch(e){}}
const UNLOCK=['pointerdown','pointerup','touchend','mousedown','click','keydown'];
function unlock(){if(!ctx)ensureAudio();else kick();if(ctx&&ctx.state==='running')UNLOCK.forEach(ev=>D.removeEventListener(ev,unlock,true));}
UNLOCK.forEach(ev=>D.addEventListener(ev,unlock,true));
D.addEventListener('visibilitychange',()=>{if(!D.hidden&&ctx&&ctx.state!=='running')UNLOCK.forEach(ev=>D.addEventListener(ev,unlock,true));});
/* ============ KEYBOARD / NOTES ============ */
const kb=$('kb');const KEYCOUNT=25,isBlack=i=>[1,3,6,8,10].includes(i%12),whites=[...Array(KEYCOUNT).keys()].filter(i=>!isBlack(i)).length;
const keyEls=[];let wi=0,baseOct=3,hold=false;const held=new Map();
for(let i=0;i<KEYCOUNT;i++){const k=document.createElement('div');k.dataset.off=i;
 if(isBlack(i)){k.className='bk';const w=100/whites*.62;k.style.width=w+'%';k.style.left=(wi*100/whites-w/2)+'%';}else{k.className='wk';if(i%12===0)k.innerHTML='<span></span>';wi++;}kb.appendChild(k);keyEls[i]=k;}
const baseMidi=()=>12*(baseOct+1);
function labelKeys(){keyEls.forEach((k,i)=>{const s=k.querySelector('span');if(s)s.textContent='C'+(baseOct+i/12);});$('octLbl').textContent='C'+baseOct;}labelKeys();
function keyLight(n,on){const i=n-baseMidi();if(keyEls[i])keyEls[i].classList.toggle('on',on);}
const sounding=new Map();
function noteOn(n,vel){ensureAudio();if(hold&&held.has(n)){held.delete(n);noteOffRaw(n);return;}
 if(hold)held.set(n,1);sounding.set(n,(sounding.get(n)||0)+1);post({t:'on',note:n,vel:vel==null?.85:vel});keyLight(n,true);}
function noteOff(n){if(hold&&held.has(n))return;noteOffRaw(n);}
function noteOffRaw(n){const c=(sounding.get(n)||1)-1;if(c>0){sounding.set(n,c);return;}sounding.delete(n);post({t:'off',note:n});keyLight(n,false);}
function releaseAll(){held.clear();for(const n of [...sounding.keys()]){sounding.delete(n);post({t:'off',note:n});keyLight(n,false);}}
function panic(){held.clear();sounding.clear();keyEls.forEach(k=>k.classList.remove('on'));if(node)node.port.postMessage({t:'panic'});}
const ptrNote=new Map();
const velAt=(e,k)=>{const r=k.getBoundingClientRect();return clamp(.35+.65*(e.clientY-r.top)/r.height,.2,1);};
kb.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-off]');if(!k)return;e.preventDefault();const n=baseMidi()+ +k.dataset.off;ptrNote.set(e.pointerId,n);noteOn(n,velAt(e,k));kb.setPointerCapture(e.pointerId);});
kb.addEventListener('pointermove',e=>{if(!ptrNote.has(e.pointerId))return;const el=document.elementFromPoint(e.clientX,e.clientY),k=el&&el.closest&&el.closest('[data-off]');
 if(!k)return;const n=baseMidi()+ +k.dataset.off,old=ptrNote.get(e.pointerId);if(n!==old){if(!hold)noteOff(old);ptrNote.set(e.pointerId,n);if(!(hold&&held.has(n)))noteOn(n,velAt(e,k));}});
const kbUp=e=>{const n=ptrNote.get(e.pointerId);if(n===undefined)return;ptrNote.delete(e.pointerId);noteOff(n);};kb.addEventListener('pointerup',kbUp);kb.addEventListener('pointercancel',kbUp);
const KEYMAP={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12,o:13,l:14,p:15,';':16};const downKeys=new Map();
window.addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;const t=SR.activeElement||e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='SELECT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
 if(!SR.activeElement&&e.target!==D.body&&e.target!==D.documentElement&&e.target!==H)return;if(SR.querySelector('.modal.show'))return;
 const k=(e.key||'').toLowerCase();if(k==='z'){setOct(-1);return;}if(k==='x'){setOct(1);return;}
 if(k in KEYMAP){if(t&&t.classList&&t.classList.contains('knob')&&false)return;const n=baseMidi()+KEYMAP[k];downKeys.set(k,n);noteOn(n,.8);}});
window.addEventListener('keyup',e=>{const k=(e.key||'').toLowerCase();if(downKeys.has(k)){noteOff(downKeys.get(k));downKeys.delete(k);}});
window.addEventListener('blur',()=>{for(const [k,n] of downKeys)noteOff(n);downKeys.clear();});
function setOct(d){const nb=clamp(baseOct+d,0,7);if(nb===baseOct)return;if(!hold)releaseAll();keyEls.forEach(k=>k.classList.remove('on'));baseOct=nb;labelKeys();for(const n of held.keys())keyLight(n,true);}
$('octDn').onclick=()=>setOct(-1);$('octUp').onclick=()=>setOct(1);
const holdBtn=$('holdBtn');holdBtn.onclick=()=>{hold=!hold;holdBtn.setAttribute('aria-pressed',hold);if(!hold)releaseAll();};
if($('panicBtn'))$('panicBtn').onclick=panic;
/* Sting: a dissonant cluster hit, like Heresy's */
function sting(){ensureAudio();const n=12*(baseOct+1)+12,iv=[0,1,6,11,13];iv.forEach(i=>post({t:'on',note:n+i,vel:.95}));setTimeout(()=>iv.forEach(i=>post({t:'off',note:n+i})),160);}
if($('stingBtn'))$('stingBtn').onclick=sting;
SR.querySelectorAll('.js-rec').forEach(b=>b.onclick=toggleRec);
$('soundBtn').onclick=()=>{ensureAudio();kick();setTimeout(updateGate,300);};
/* MIDI */
let midiOn=false;
function setupMidi(){if(midiOn||!navigator.requestMIDIAccess)return;midiOn=true;navigator.requestMIDIAccess().then(acc=>{const hook=i=>{i.onmidimessage=m=>{const [st,a,b]=m.data,c=st&0xf0;
 if(c===0x90&&b>0)noteOn(a,b/127);else if(c===0x80||(c===0x90&&b===0))noteOff(a);else if(c===0xB0&&a===1)setParam('m1',b/127);else if(c===0xB0&&a===123)releaseAll();};};
 acc.inputs.forEach(hook);acc.onstatechange=()=>acc.inputs.forEach(hook);}).catch(()=>{});}
/* ============ CONTROLS ============ */
const ui={};
function polar(r,deg){const a=(deg-90)*Math.PI/180;return [30+r*Math.cos(a),30+r*Math.sin(a)];}
function arc(r,a0,a1){if(a1-a0<.5)a1=a0+.5;const [x0,y0]=polar(r,a0),[x1,y1]=polar(r,a1);return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;}
function modSum(id){let s=0,bi=false;for(const m of P.mods)if(m.dst===id){s+=m.amt;if(m.bi)bi=true;}return [s,bi];}
function makeKnob(id,label){
 const d=PARAMS[id],el=document.createElement('div');el.className='knob'+(d.big?' big':'');el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-label',label||d.label);
 if(d.mod)el.dataset.dst=id;
 el.innerHTML=`<div class="kring"><svg viewBox="0 0 60 60"><path d="${arc(26.5,-135,135)}" fill="none" stroke="#1c120d" stroke-width="6" stroke-linecap="butt"/>
<path class="val" fill="none" stroke="#e8452c" stroke-width="6" stroke-linecap="butt"/><path class="mod" fill="none" stroke="#d9a441" stroke-width="2.6" stroke-linecap="round"/><circle class="mdot" r="2.4" fill="#ffe1a0" cx="30" cy="3.5" style="display:none"/></svg><i class="cap"><b></b></i></div>
<div class="kv"></div><div class="kl">${label||d.label}</div>`;
 const valP=el.querySelector('.val'),modP=el.querySelector('.mod'),dot=el.querySelector('.mdot'),ptr=el.querySelector('.cap b'),kv=el.querySelector('.kv'),kl=el.querySelector('.kl');
 const render=()=>{const v=P[id],n=norm(d,v),ang=-135+270*n;
  let a0=-135,a1=ang;if(d.min<0&&d.max>0){const z=-135+270*norm(d,0);a0=Math.min(z,ang);a1=Math.max(z,ang);}
  valP.setAttribute('d',arc(26.5,a0,a1));ptr.style.transform='rotate('+ang.toFixed(1)+'deg)';
  kv.textContent=fmt(d,v);el.setAttribute('aria-valuetext',fmt(d,v));
  if(d.mod){const [s,bi]=modSum(id);if(Math.abs(s)>.001){const lo=clamp(bi?n-Math.abs(s):Math.min(n,n+s),0,1),hi=clamp(bi?n+Math.abs(s):Math.max(n,n+s),0,1);
    modP.setAttribute('d',arc(31.5,-135+270*lo,-135+270*hi));el.classList.add('modded');}else{modP.setAttribute('d','');el.classList.remove('modded');dot.style.display='none';}}};
 el.setDot=n=>{if(n===undefined||!el.classList.contains('modded')){dot.style.display='none';return;}const [x,y]=polar(31.5,-135+270*clamp(n,0,1));dot.setAttribute('cx',x.toFixed(1));dot.setAttribute('cy',y.toFixed(1));dot.style.display='';};
 el.setLabel=t=>{kl.textContent=t;el.setAttribute('aria-label',t);};
 let sy=0,sx=0,sn=0,lastTap=0,drag=false;
 el.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();const now=performance.now();
  if(now-lastTap<300){setParam(id,d.def);lastTap=0;return;}lastTap=now;
  drag=true;sy=e.clientY;sx=e.clientX;sn=norm(d,P[id]);el.classList.add('turn');el.setPointerCapture(e.pointerId);});
 el.addEventListener('pointermove',e=>{if(!drag)return;const fine=e.shiftKey?.25:1;
  const n=clamp(sn+((sy-e.clientY)/180+(e.clientX-sx)/360)*fine,0,1);setParam(id,denorm(d,n));});
 const end=()=>{drag=false;el.classList.remove('turn')};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
 el.addEventListener('wheel',e=>{e.preventDefault();setParam(id,denorm(d,clamp(norm(d,P[id])-Math.sign(e.deltaY)*(d.step?d.step/(d.max-d.min)+1e-6:.02),0,1)));},{passive:false});
 el.addEventListener('keydown',e=>{const k=e.key;if(k==='ArrowUp'||k==='ArrowRight'||k==='ArrowDown'||k==='ArrowLeft'){e.preventDefault();e.stopPropagation();
  const dir=(k==='ArrowUp'||k==='ArrowRight')?1:-1;setParam(id,denorm(d,clamp(norm(d,P[id])+dir*(d.step?d.step/(d.max-d.min)+1e-6:.02),0,1)));}});
 (ui[id]=ui[id]||[]).push({el,render});render();return el;}
function makeSel(id,opts,label){
 const d=PARAMS[id],w=document.createElement('div');w.className='sel';const o=opts||d.sel;
 w.innerHTML=`<label>${label||d.label}</label><select aria-label="${label||d.label}">${o.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select>`;
 const s=w.querySelector('select');s.addEventListener('change',()=>setParam(id,d.num?+s.value:s.value));s.addEventListener('keydown',e=>e.stopPropagation());
 (ui[id]=ui[id]||[]).push({el:w,render:()=>{s.value=P[id]},sel:s});s.value=P[id];return w;}
function makeTog(id,label,cls){const b=document.createElement('button');b.type='button';b.className='btn tog'+(cls?' '+cls:'');b.textContent=label||PARAMS[id].label;
 b.onclick=()=>setParam(id,P[id]?0:1);(ui[id]=ui[id]||[]).push({el:b,render:()=>b.setAttribute('aria-pressed',P[id]?'true':'false')});b.setAttribute('aria-pressed',P[id]?'true':'false');return b;}
function setParam(id,v,silent){P[id]=v;(ui[id]||[]).forEach(u=>u.render());
 if(id[1]==='T'&&id.endsWith('Tab'))drawWT(id[0],true);
 if(/^[ab](Pos|Warp|Wamt)$/.test(id))drawWT(id[0]);
 if(id[0]==='f')drawFilter();
 if(/^e\d/.test(id))drawEnv();
 if(/^l\d/.test(id))drawLfo();
 if(/^l\dSync$/.test(id))(ui['l'+id[1]+'Rate']||[]).forEach(u=>u.el.classList.toggle('off',!!v));
 drawPads();if(!silent)scheduleUpdate();}
function refreshAll(){for(const k in ui)ui[k].forEach(u=>u.render());for(let k=1;k<=4;k++)(ui['l'+k+'Rate']||[]).forEach(u=>u.el.classList.toggle('off',!!P['l'+k+'Sync']));drawWT('a',true);drawWT('b',true);drawFilter();drawEnv();drawLfo();renderMods();renderMacroNames();renderFxRack();routeFX();drawPads();scheduleUpdate();}
function row(cls,...kids){const r=document.createElement('div');r.className=cls;kids.forEach(k=>k&&r.appendChild(k));return r;}
function ctrls(...ids){return row('ctrls',...ids.map(id=>PARAMS[id].sel?makeSel(id):PARAMS[id].tog?makeTog(id):makeKnob(id)));}
function panel(title,cls){const p=document.createElement('div');p.className='panel'+(cls?' '+cls:'');if(title)p.innerHTML=`<div class="ttl">${title}</div>`;return p;}
/* ---- oscillator panels */
const wtEl={};
function tabOptions(){let h='<optgroup label="Factory">'+TABLES.map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('')+'</optgroup>';
 const u=Object.values(userTabs);if(u.length)h+='<optgroup label="Imported">'+u.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')+'</optgroup>';return h;}
function oscPanel(X){const U=X.toUpperCase(),p=panel('','osc osc-'+X);
 const hd=row('osc-hd',makeTog(X+'On','Osc '+U,'pw'));
 const sw=document.createElement('div');sw.className='sel tabsel';sw.innerHTML=`<label>Wavetable</label><select aria-label="Osc ${U} wavetable"></select>`;
 const s=sw.querySelector('select');s.innerHTML=tabOptions();s.addEventListener('change',()=>setParam(X+'Tab',s.value));s.addEventListener('keydown',e=>e.stopPropagation());
 (ui[X+'Tab']=ui[X+'Tab']||[]).push({el:sw,render:()=>{s.value=P[X+'Tab'];if(s.value!==P[X+'Tab']){s.innerHTML=tabOptions();s.value=P[X+'Tab'];}},sel:s,tabs:1});
 const tb=row('tabnav');const pv=document.createElement('button');pv.type='button';pv.className='btn sm';pv.textContent='◀';pv.setAttribute('aria-label','Previous table');
 const nx=pv.cloneNode();nx.textContent='▶';nx.setAttribute('aria-label','Next table');
 const step=dir=>{const o=[...s.options].map(o=>o.value);let i=o.indexOf(P[X+'Tab']);setParam(X+'Tab',o[(i+dir+o.length)%o.length]);};pv.onclick=()=>step(-1);nx.onclick=()=>step(1);
 const im=document.createElement('button');im.type='button';im.className='btn sm';im.textContent='Import';im.title='Load a WAV as a wavetable';im.onclick=()=>importWT(X);
 tb.append(pv,nx,im);hd.append(sw,tb);p.appendChild(hd);
 const box=document.createElement('div');box.className='box wt';box.innerHTML=`<canvas></canvas><div class="wt-name"></div><div class="wt-pos"></div>`;p.appendChild(box);
 wtEl[X]={cv:box.querySelector('canvas'),name:box.querySelector('.wt-name'),pos:box.querySelector('.wt-pos'),box};
 let drag=false;const mv=e=>{const r=box.getBoundingClientRect();setParam(X+'Pos',clamp((e.clientX-r.left)/r.width,0,1));};
 box.addEventListener('pointerdown',e=>{e.preventDefault();drag=true;box.setPointerCapture(e.pointerId);mv(e);});box.addEventListener('pointermove',e=>{if(drag)mv(e)});
 box.addEventListener('pointerup',()=>drag=false);box.addEventListener('pointercancel',()=>drag=false);
 p.appendChild(row('ctrls main',makeKnob(X+'Pos'),makeSel(X+'Warp'),makeKnob(X+'Wamt'),makeKnob(X+'Lvl'),makeKnob(X+'Pan')));
 p.appendChild(row('ctrls',makeKnob(X+'Oct'),makeKnob(X+'Semi'),makeKnob(X+'Fine'),makeKnob(X+'Uni'),makeKnob(X+'Det'),makeKnob(X+'Blend'),makeKnob(X+'Width'),makeKnob(X+'Phase'),makeKnob(X+'Rand')));
 return p;}
/* ---- wavetable display */
let vizPos={a:null,b:null};
const warpPh=(mode,amt,p)=>{switch(mode){
 case 1:{const q=p*(1+amt*7);return q-Math.floor(q);}case 2:{const x=p*2-1;return (Math.sign(x)*Math.pow(Math.abs(x),1+amt*3)+1)*.5;}
 case 3:{const x=p*2-1;return (Math.sign(x)*Math.pow(Math.abs(x),1/(1+amt*3))+1)*.5;}case 4:{const w=1-amt*.96;return p<w?p/w:-1;}
 case 5:return Math.pow(p,1+amt*4);case 6:return Math.pow(p,1/(1+amt*4));case 7:{const m=p<.5?p*2:(1-p)*2;return p+(m*.5-p)*amt;}
 case 8:{if(amt<.001)return p;const st=Math.pow(2,9-amt*7.5);return Math.floor(p*st)/st;}}return p;};
function sizeCanvas(c){const r=c.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(c.width!==w||c.height!==h){c.width=w;c.height=h;}}
function frameAt(t,pos,lev){const F=t.F,fi=clamp(pos,0,1)*(F-1),f0=Math.min(F-1,Math.floor(fi)),f1=Math.min(F-1,f0+1),fr=fi-f0;
 return i=>{const b0=(f0*LV+lev)*N,b1=(f1*LV+lev)*N;return t.data[b0+i]+(t.data[b1+i]-t.data[b0+i])*fr;};}
const wtRaf={};
function drawWT(X,full){if(wtRaf[X])return;wtRaf[X]=requestAnimationFrame(()=>{wtRaf[X]=0;paintWT(X);});}
function paintWT(X){const E=wtEl[X];if(!E)return;const c=E.cv;sizeCanvas(c);const g=c.getContext('2d'),W=c.width,Hh=c.height;if(W<4)return;
 const t=getTable(P[X+'Tab']);E.name.textContent=t.id.startsWith('u:')?userTabs[t.id].name:TABN[t.id];
 const on=!!P[X+'On'];const pos=vizPos[X]!=null?vizPos[X]:P[X+'Pos'];E.pos.textContent='Frame '+(Math.round(pos*(t.F-1))+1)+' / '+t.F;
 g.clearRect(0,0,W,Hh);
 const lines=Math.min(t.F,24),dx=W*.16/lines,dy=Hh*.34/lines,ww=W*.8,amp=Hh*.2,pts=110,lev=4;
 for(let li=lines-1;li>=0;li--){const fpos=lines>1?li/(lines-1):0,ox=W*.04+li*dx,oy=Hh*.72-li*dy;const fn=frameAt(t,fpos,lev);
  const near=Math.abs(fpos-pos)<.5/lines;g.strokeStyle=near?'rgba(255,170,120,.5)':`rgba(224,88,47,${.1+.22*(1-li/lines)})`;g.lineWidth=1*(W/c.clientWidth||1);g.beginPath();
  for(let i=0;i<=pts;i++){const s=fn(Math.floor(i/pts*(N-1)));const x=ox+i/pts*ww,y=oy-s*amp*.55;i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}
 // active frame with warp
 const li=pos*(lines-1),ox=W*.04+li*dx,oy=Hh*.72-li*dy,fn=frameAt(t,pos,2),wm=P[X+'Warp']|0,wa=P[X+'Wamt'];
 g.lineWidth=2.2*(W/c.clientWidth||1);g.strokeStyle=on?'#ffb894':'#6b5a4c';g.shadowColor='#ff5a2e';g.shadowBlur=on?12:0;g.beginPath();
 for(let i=0;i<=220;i++){let p=i/220;let q=wm&&wm<9?warpPh(wm,wa,p):p;let s;if(q<0)s=0;else{s=fn(Math.floor(q*(N-1)));if(wm===11){const v=(s*(1+wa*5)+1)*.25;s=1-4*Math.abs(v-Math.floor(v)-.5);}}
  const x=ox+p*ww,y=oy-s*amp;i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();g.shadowBlur=0;}
/* ---- filter display */
let fdCv,vizCut=null;
function fResp(fr){const ft=P.fType|0,fc=vizCut||P.fCut,q=P.fRes,sr=48000;
 // analytic SVF magnitude
 const w=Math.tan(Math.PI*clamp(fr,10,sr*.49)/sr)/Math.tan(Math.PI*clamp(fc,10,sr*.49)/sr),k=2-1.96*q,w2=w*w,den=Math.sqrt(Math.pow(1-w2,2)+Math.pow(k*w,2));
 const lp=1/den,hp=w2/den,bp=k*w/den,nt=Math.abs(1-w2)/den;
 switch(ft){case 0:return lp;case 1:{const k2=2-1.96*q*.35,d2=Math.sqrt(Math.pow(1-w2,2)+Math.pow(k2*w,2));return lp/d2;}case 2:return hp;case 3:{const k2=2-1.96*q*.35,d2=Math.sqrt(Math.pow(1-w2,2)+Math.pow(k2*w,2));return hp*w2/d2;}
  case 4:return bp;case 5:return nt;case 6:return (1+w2)/den;
  case 7:case 8:{const fb=(ft===8?-1:1)*q*.97,T=fr/fc*TAU;const re=1-fb*Math.cos(T),im=fb*Math.sin(T);return .6/Math.sqrt(re*re+im*im);}
  default:{const p=clamp(norm(PARAMS.fCut,fc),0,1)*4,i=Math.min(3,p|0),u=p-i;let s=0;for(let j=0;j<3;j++){const F=VOW[i][j]+(VOW[i+1][j]-VOW[i][j])*u,kk=2-1.96*(.6+q*.38),ww=fr/F,d=Math.sqrt(Math.pow(1-ww*ww,2)+Math.pow(kk*ww,2));s+=(kk*ww/d)*(j===0?1:j===1?.7:.45);}return s*1.6;}}}
let fRaf=0;function drawFilter(){if(fRaf||!fdCv)return;fRaf=requestAnimationFrame(()=>{fRaf=0;paintFilter();});}
function paintFilter(){const c=fdCv;sizeCanvas(c);const g=c.getContext('2d'),W=c.width,Hh=c.height;if(W<4)return;g.clearRect(0,0,W,Hh);
 g.strokeStyle='rgba(255,170,120,.07)';g.lineWidth=1;[100,1000,10000].forEach(f=>{const x=Math.log(f/20)/Math.log(1000)*W;g.beginPath();g.moveTo(x,0);g.lineTo(x,Hh);g.stroke();});
 const y0=Hh*.55;g.beginPath();g.moveTo(0,y0);g.lineTo(W,y0);g.stroke();
 const on=P.fOn;g.beginPath();for(let i=0;i<=200;i++){const f=20*Math.pow(1000,i/200);let m=on?fResp(f):1;m=m*P.fMix+(1-P.fMix);const db=20*Math.log10(Math.max(1e-4,m));const y=y0-db/30*Hh*.5;i?g.lineTo(i/200*W,clamp(y,2,Hh-2)):g.moveTo(0,clamp(y,2,Hh-2));}
 g.lineWidth=2*(W/c.clientWidth||1);g.strokeStyle=on?'#ffb894':'#6b5a4c';g.shadowColor='#ff5a2e';g.shadowBlur=on?10:0;g.stroke();g.shadowBlur=0;
 g.lineTo(W,Hh);g.lineTo(0,Hh);g.closePath();g.fillStyle=on?'rgba(224,88,47,.14)':'rgba(120,100,80,.08)';g.fill();}
/* ---- env / lfo displays */
let envTab=1,lfoTab=1,edCv,ldCv,vizEnv=null,vizLfo=null;
let eRaf=0,lRaf=0;function drawEnv(){if(eRaf||!edCv)return;eRaf=requestAnimationFrame(()=>{eRaf=0;paintEnv();});}
function drawLfo(){if(lRaf||!ldCv)return;lRaf=requestAnimationFrame(()=>{lRaf=0;paintLfo();});}
function paintEnv(){const c=edCv;sizeCanvas(c);const g=c.getContext('2d'),W=c.width,Hh=c.height;if(W<4)return;g.clearRect(0,0,W,Hh);const k=envTab;
 const a=P['e'+k+'A'],h=P['e'+k+'H'],d=P['e'+k+'D'],s=P['e'+k+'S'],r=P['e'+k+'R'];const sc=t=>Math.pow(t,.5);const tot=sc(a)+sc(h)+sc(d)+.6+sc(r);const X=t=>t/tot*W*.96+W*.02,Y=v=>Hh*.9-v*Hh*.8;
 let x=0;const pts=[[0,0]];x+=sc(a);pts.push([x,1]);x+=sc(h);pts.push([x,1]);const dx0=x;x+=sc(d);for(let i=1;i<=20;i++){const u=i/20,q=1-u;pts.push([dx0+u*(x-dx0),s+(1-s)*q*q*q]);}x+=.6;pts.push([x,s]);const rx0=x;x+=sc(r);for(let i=1;i<=20;i++){const u=i/20,q=1-u;pts.push([rx0+u*(x-rx0),s*q*q*q]);}
 g.beginPath();pts.forEach(([px,py],i)=>i?g.lineTo(X(px),Y(py)):g.moveTo(X(px),Y(py)));g.lineWidth=2*(W/c.clientWidth||1);g.strokeStyle='#ffb894';g.shadowColor='#ff5a2e';g.shadowBlur=10;g.stroke();g.shadowBlur=0;
 g.lineTo(X(x),Y(0));g.closePath();g.fillStyle='rgba(224,88,47,.14)';g.fill();
 if(vizEnv){const v=vizEnv[k-1];g.fillStyle='#ffe1a0';g.fillRect(W-8*(W/c.clientWidth||1),Y(v)-2,6*(W/c.clientWidth||1),4);}}
function lfoVal(sh,ph){switch(sh){case 0:return .5-.5*Math.cos(TAU*ph);case 1:return ph<.5?ph*2:2-ph*2;case 2:return ph;case 3:return 1-ph;case 4:return ph<.5?1:0;
 case 5:return hash(Math.floor(ph*4)+1);case 6:{const i=Math.floor(ph*4),u=ph*4-i,t=.5-.5*Math.cos(Math.PI*u);return hash(i)+(hash(i+1)-hash(i))*t;}case 7:{const x=ph<.5?ph*2:2-ph*2;return x*x*x;}}return 0;}
function paintLfo(){const c=ldCv;sizeCanvas(c);const g=c.getContext('2d'),W=c.width,Hh=c.height;if(W<4)return;g.clearRect(0,0,W,Hh);const k=lfoTab,sh=P['l'+k+'Shape']|0,cyc=(sh===5||sh===6)?1:2;
 g.strokeStyle='rgba(255,170,120,.07)';g.lineWidth=1;for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*W/4,0);g.lineTo(i*W/4,Hh);g.stroke();}
 g.beginPath();for(let i=0;i<=240;i++){const u=i/240,ph=(u*cyc)%1;const v=sh===5||sh===6?lfoVal(sh,u):lfoVal(sh,ph);const x=u*W,y=Hh*.9-v*Hh*.8;if(sh===4||sh===5){i?g.lineTo(x,y):g.moveTo(x,y);}else{i?g.lineTo(x,y):g.moveTo(x,y);}}
 g.lineWidth=2*(W/c.clientWidth||1);g.strokeStyle='#ffb894';g.shadowColor='#ff5a2e';g.shadowBlur=10;g.stroke();g.shadowBlur=0;
 if(vizLfo){const v=vizLfo[k-1];g.fillStyle='#ffe1a0';g.beginPath();g.arc(W-7*(W/c.clientWidth||1),Hh*.9-v*Hh*.8,4*(W/c.clientWidth||1),0,TAU);g.fill();}
 const r=P['l'+k+'Sync']|0;ldInfo.textContent=r?SYNCL[r]+' @ '+P.bpm+' bpm':fmt(PARAMS.l1Rate,P['l'+k+'Rate']);}
let ldInfo;
/* ---- viz from engine */
let lastViz=0;
function onViz(m){if(m.t!=='viz')return;lastViz=performance.now();
 if(!m.n){if(vizPos.a!=null||vizPos.b!=null||vizCut!=null){vizPos={a:null,b:null};vizCut=null;vizEnv=null;vizLfo=null;drawWT('a');drawWT('b');drawFilter();drawEnv();drawLfo();clearDots();}return;}
 const changed=(x,y)=>x==null||Math.abs(x-y)>.002;
 if(changed(vizPos.a,m.a)){vizPos.a=m.a;drawWT('a');}if(changed(vizPos.b,m.b)){vizPos.b=m.b;drawWT('b');}
 if(vizCut==null||Math.abs(vizCut-m.c)/m.c>.004){vizCut=m.c;drawFilter();}
 vizEnv=m.e;vizLfo=m.l;drawEnv();drawLfo();
 if(m.vals)for(const id in m.vals)(ui[id]||[]).forEach(u=>u.el.setDot&&u.el.setDot(m.vals[id]));}
function clearDots(){for(const id of DSTS)(ui[id]||[]).forEach(u=>u.el.setDot&&u.el.setDot());}
/* ============ BUILD UI ============ */
const oscGrid=$('oscGrid');oscGrid.append(oscPanel('a'),oscPanel('b'));
{const sp=panel('Sub','sub');sp.appendChild(row('osc-hd',makeTog('sOn','Sub','pw')));sp.appendChild(ctrls('sShape','sOct','sLvl','sPan'));
 const np=panel('Noise','noise');np.appendChild(row('osc-hd',makeTog('nOn','Noise','pw')));np.appendChild(ctrls('nType','nLvl','nPan'));$('subNoise').append(sp,np);}
{const fp=$('filterPanel');fp.appendChild(row('osc-hd',makeTog('fOn','Filter','pw'),makeSel('fType'),row('route',(()=>{const s=document.createElement('span');s.className='rl';s.textContent='Route';return s;})(),makeTog('fA','A'),makeTog('fB','B'),makeTog('fS','Sub'),makeTog('fN','Noise'))));
 const box=document.createElement('div');box.className='box fd';box.innerHTML='<canvas></canvas>';fp.appendChild(box);fdCv=box.querySelector('canvas');
 let drag=false;const mv=e=>{const r=box.getBoundingClientRect();setParam('fCut',denorm(PARAMS.fCut,clamp((e.clientX-r.left)/r.width,0,1)));setParam('fRes',clamp(1-(e.clientY-r.top)/r.height,0,1)*.95);};
 box.addEventListener('pointerdown',e=>{e.preventDefault();drag=true;box.setPointerCapture(e.pointerId);mv(e);});box.addEventListener('pointermove',e=>{if(drag)mv(e)});box.addEventListener('pointerup',()=>drag=false);box.addEventListener('pointercancel',()=>drag=false);
 fp.appendChild(ctrls('fCut','fRes','fDrive','fMix','fKey'));}
{const ep=$('envPanel');const tabs=row('tabs');for(let k=1;k<=3;k++){const b=document.createElement('button');b.type='button';b.className='btn sm';b.textContent='Env '+k+(k===1?' · Amp':'');b.dataset.k=k;b.onclick=()=>{envTab=k;showEnv();};tabs.appendChild(b);}
 ep.appendChild(tabs);const box=document.createElement('div');box.className='box ed';box.innerHTML='<canvas></canvas>';ep.appendChild(box);edCv=box.querySelector('canvas');
 for(let k=1;k<=3;k++){const r=ctrls('e'+k+'A','e'+k+'H','e'+k+'D','e'+k+'S','e'+k+'R');r.dataset.env=k;ep.appendChild(r);}
 var showEnv=()=>{ep.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===envTab?'true':'false'));ep.querySelectorAll('[data-env]').forEach(r=>r.hidden=+r.dataset.env!==envTab);drawEnv();};showEnv();}
{const lp=$('lfoPanel');const tabs=row('tabs');for(let k=1;k<=4;k++){const b=document.createElement('button');b.type='button';b.className='btn sm';b.textContent='LFO '+k;b.dataset.k=k;b.onclick=()=>{lfoTab=k;showLfo();};tabs.appendChild(b);}
 lp.appendChild(tabs);const box=document.createElement('div');box.className='box ld';box.innerHTML='<canvas></canvas><div class="ld-info"></div>';lp.appendChild(box);ldCv=box.querySelector('canvas');ldInfo=box.querySelector('.ld-info');
 for(let k=1;k<=4;k++){const r=ctrls('l'+k+'Shape','l'+k+'Sync','l'+k+'Mode','l'+k+'Rate','l'+k+'Rise');r.dataset.lfo=k;lp.appendChild(r);}
 var showLfo=()=>{lp.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===lfoTab?'true':'false'));lp.querySelectorAll('[data-lfo]').forEach(r=>r.hidden=+r.dataset.lfo!==lfoTab);
  for(let k=1;k<=4;k++)(ui['l'+k+'Rate']||[]).forEach(u=>u.el.classList.toggle('off',!!P['l'+k+'Sync']));drawLfo();};showLfo();
 for(let k=1;k<=4;k++)(ui['l'+k+'Sync']||[]).forEach(u=>u.sel.addEventListener('change',showLfo));}
$('voicePanel').appendChild(ctrls('poly','voices','glide','velAmt','bpm'));
/* macros */
const macroRow=$('macroRow');
for(let k=1;k<=4;k++){const w=row('mwrap');const kn=makeKnob('m'+k);w.appendChild(kn);const ch=document.createElement('button');ch.type='button';ch.className='msrc';ch.dataset.src='m'+k;ch.textContent='Drag M'+k;ch.title='Drag onto a knob to make Macro '+k+' move it';w.appendChild(ch);macroRow.appendChild(w);}
macroRow.appendChild(makeKnob('vol'));
function renderMacroNames(){for(let k=1;k<=4;k++)(ui['m'+k]||[]).forEach(u=>u.el.setLabel&&u.el.setLabel(P.mn[k-1]||('Macro '+k)));}
/* mod sources bar */
const srcBar=$('srcBar');SRCS.forEach(([k,l])=>{const b=document.createElement('button');b.type='button';b.className='msrc';b.dataset.src=k;b.textContent=l;srcBar.appendChild(b);});
/* ============ MOD MATRIX + DRAG ============ */
const mmEl=$('mm');
function addMod(src,dst,amt){if(P.mods.length>=16){showMsg('The matrix is full (16 slots).');return;}const ex=P.mods.find(m=>m.src===src&&m.dst===dst);if(ex){showMsg(SRCN[src]+' already moves '+dstName(dst)+'. Change the amount in the matrix.');flashRow(P.mods.indexOf(ex));return;}
 P.mods.push({src,dst,amt:amt==null?.5:amt,bi:false});renderMods();(ui[dst]||[]).forEach(u=>u.render());scheduleUpdate();flashRow(P.mods.length-1);showMsg(SRCN[src]+' → '+dstName(dst)+' added.');}
function flashRow(i){const r=mmEl.children[i];if(r){r.classList.add('flash');setTimeout(()=>r.classList.remove('flash'),900);}}
function renderMods(){mmEl.innerHTML='';
 if(!P.mods.length){const e=document.createElement('p');e.className='hint';e.textContent='No modulation yet. Drag a source chip onto any knob with a ring, or add a slot.';mmEl.appendChild(e);}
 P.mods.forEach((m,i)=>{const r=document.createElement('div');r.className='mmrow';
  r.innerHTML=`<select class="ms" aria-label="Source">${SRCS.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><span class="arw">→</span><select class="md" aria-label="Destination">${DSTS.map(k=>`<option value="${k}">${dstName(k)}</option>`).join('')}</select>
<input type="range" min="-1" max="1" step="0.01" aria-label="Amount"><output></output><button type="button" class="btn sm bi" title="Bipolar: swing both ways around the knob">±</button><button type="button" class="btn sm x" aria-label="Remove">✕</button>`;
  const ms=r.querySelector('.ms'),md=r.querySelector('.md'),rg=r.querySelector('input'),out=r.querySelector('output'),bi=r.querySelector('.bi');
  ms.value=m.src;md.value=m.dst;rg.value=m.amt;out.textContent=(m.amt>0?'+':'')+Math.round(m.amt*100)+'%';bi.setAttribute('aria-pressed',m.bi?'true':'false');
  const touch=old=>{(ui[old]||[]).forEach(u=>u.render());(ui[m.dst]||[]).forEach(u=>u.render());scheduleUpdate();};
  ms.onchange=()=>{m.src=ms.value;scheduleUpdate();};md.onchange=()=>{const o=m.dst;m.dst=md.value;touch(o);};
  rg.oninput=()=>{m.amt=+rg.value;out.textContent=(m.amt>0?'+':'')+Math.round(m.amt*100)+'%';touch(m.dst);};
  rg.addEventListener('dblclick',()=>{rg.value=0;rg.oninput();});
  bi.onclick=()=>{m.bi=!m.bi;bi.setAttribute('aria-pressed',m.bi?'true':'false');touch(m.dst);};
  r.querySelector('.x').onclick=()=>{const o=m.dst;P.mods.splice(i,1);renderMods();touch(o);};
  [ms,md,rg].forEach(x=>x.addEventListener('keydown',e=>e.stopPropagation()));
  mmEl.appendChild(r);});}
$('mmAdd').onclick=()=>addMod(SRCS[3][0],'aPos',.5);
$('mmClear').onclick=()=>{const ds=P.mods.map(m=>m.dst);P.mods=[];renderMods();ds.forEach(d=>(ui[d]||[]).forEach(u=>u.render()));scheduleUpdate();};
/* drag a source chip onto a knob */
let dragSrc=null,ghost=null,dragMoved=false,sx0=0,sy0=0;
SR.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('.msrc');if(!c||e.button>0)return;e.preventDefault();dragSrc=c.dataset.src;dragMoved=false;sx0=e.clientX;sy0=e.clientY;try{c.setPointerCapture(e.pointerId)}catch(_){}
 c.addEventListener('pointermove',onDragMove);c.addEventListener('pointerup',onDragEnd,{once:true});c.addEventListener('pointercancel',onDragEnd,{once:true});});
function onDragMove(e){if(!dragSrc)return;if(!dragMoved&&Math.hypot(e.clientX-sx0,e.clientY-sy0)<6)return;
 if(!dragMoved){dragMoved=true;ghost=document.createElement('div');ghost.className='mghost';ghost.textContent=SRCN[dragSrc];SR.querySelector('.app').appendChild(ghost);SR.querySelector('.app').classList.add('dragging');}
 ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
 const t=document.elementFromPoint(e.clientX,e.clientY),k=t&&t.closest&&t.closest('.knob[data-dst]');SR.querySelectorAll('.knob.hov').forEach(x=>x!==k&&x.classList.remove('hov'));if(k)k.classList.add('hov');
 const vh=window.innerHeight;if(e.clientY>vh-40)window.scrollBy(0,14);else if(e.clientY<40)window.scrollBy(0,-14);}
function onDragEnd(e){const c=e.currentTarget;c.removeEventListener('pointermove',onDragMove);
 if(dragMoved){const t=document.elementFromPoint(e.clientX,e.clientY),k=t&&t.closest&&t.closest('.knob[data-dst]');if(k)addMod(dragSrc,k.dataset.dst);}
 else showMsg('Drag '+SRCN[dragSrc]+' onto a knob to modulate it.');
 if(ghost){ghost.remove();ghost=null;}SR.querySelector('.app').classList.remove('dragging');SR.querySelectorAll('.knob.hov').forEach(x=>x.classList.remove('hov'));dragSrc=null;}
/* ============ FX RACK ============ */
const rack=$('fxRack');
function renderFxRack(){rack.innerHTML='';P.fxOrder.forEach((k,i)=>{const f=FXU.find(x=>x[0]===k);if(!f)return;const p=panel('','fx fx-'+k);
 const hd=row('osc-hd');hd.appendChild(makeTog(k+'On',f[1],'pw'));const mv=row('fxmv');
 const up=document.createElement('button');up.type='button';up.className='btn sm';up.textContent='▲';up.setAttribute('aria-label','Move '+f[1]+' earlier');up.disabled=i===0;
 const dn=up.cloneNode();dn.textContent='▼';dn.setAttribute('aria-label','Move '+f[1]+' later');dn.disabled=i===P.fxOrder.length-1;
 up.onclick=()=>{const o=P.fxOrder;[o[i-1],o[i]]=[o[i],o[i-1]];renderFxRack();routeFX();};dn.onclick=()=>{const o=P.fxOrder;[o[i+1],o[i]]=[o[i],o[i+1]];renderFxRack();routeFX();};
 mv.append(up,dn);hd.appendChild(mv);p.appendChild(hd);
 p.appendChild(row('ctrls',...f[2].map(id=>PARAMS[id].sel?makeSel(id):PARAMS[id].tog?makeTog(id):makeKnob(id))));rack.appendChild(p);});
 for(const id in ui)ui[id]=ui[id].filter(u=>u.el.isConnected||!u.el.closest);}
/* ============ PRESETS ============ */
const M=(src,dst,amt,bi)=>({src,dst,amt,bi:!!bi});
const FACTORY=[
 ['Init',{fOn:0}],
 ['Abyssal Reese',{aTab:'basic',aPos:.667,aOct:-1,aUni:4,aDet:.32,aBlend:.8,bOn:1,bTab:'basic',bPos:.667,bOct:-1,bFine:14,bUni:2,bDet:.2,bLvl:.6,sOn:1,sLvl:.5,sOct:-1,
  fType:1,fCut:900,fRes:.22,fDrive:.2,poly:'mono',glide:.06,e1A:.004,e1S:1,e1R:.25,l1Shape:0,l1Rate:.22,l1Mode:'free',dsOn:1,dsDrive:.28,dsMix:.45,cpOn:1,
  mn:['Cutoff','Detune','Grit','Drift'],m1:.3,mods:[M('m1','fCut',.5),M('m2','aDet',.5),M('m2','bDet',.4),M('m3','fDrive',.7),M('lfo1','fCut',.1,1),M('m4','aPos',-.4)]}],
 ['Leviathan Growl',{aTab:'growl',aPos:.1,aOct:-1,aWarp:9,aWamt:.15,aUni:2,aDet:.12,bOn:1,bTab:'basic',bPos:0,bOct:-1,bLvl:.0,sOn:1,sLvl:.45,sOct:-1,
  fType:0,fCut:2600,fRes:.32,poly:'mono',glide:.04,e1S:1,e1R:.2,l1Shape:0,l1Sync:7,l1Mode:'retrig',dsOn:1,dsMode:3,dsDrive:.3,dsMix:.6,cpOn:1,cpThr:-22,
  mn:['Growl','FM','Bite','Body'],mods:[M('lfo1','aPos',.75),M('lfo1','fCut',.25),M('m1','aPos',.2),M('m2','aWamt',.6),M('m3','fRes',.45),M('m4','bLvl',.7)]}],
 ['Pressure Wobble',{aTab:'basic',aPos:.667,aOct:-1,aUni:3,aDet:.18,bOn:1,bTab:'basic',bPos:1,bOct:-2,bLvl:.55,sOn:1,sLvl:.5,fType:1,fCut:180,fRes:.45,fDrive:.35,
  poly:'legato',glide:.05,e1S:1,e1R:.2,l1Shape:0,l1Sync:7,l1Mode:'retrig',dsOn:1,dsDrive:.4,dsMix:.5,cpOn:1,
  mn:['Wobble','Depth','Grit','Squelch'],m2:.7,mods:[M('lfo1','fCut',.35),M('m2','fCut',.35),M('lfo1','aPos',.15),M('m3','fDrive',.6),M('m4','fRes',.45)]}],
 ['Sunken Choir',{aTab:'vowel',aPos:.15,aUni:5,aDet:.22,aWidth:1,bOn:1,bTab:'vowel',bPos:.75,bFine:7,bUni:3,bDet:.18,bLvl:.45,fType:0,fCut:3600,fRes:.1,
  e1A:1.1,e1D:2,e1S:.85,e1R:3.2,l1Shape:1,l1Rate:.13,l1Mode:'free',l2Shape:6,l2Rate:.21,l2Mode:'free',chOn:1,chMix:.35,rvOn:1,rvDecay:6,rvSize:.85,rvMix:.45,
  mn:['Vowel','Bright','Drift','Air'],mods:[M('lfo1','aPos',.55),M('lfo2','bPos',.3),M('m1','aPos',.6),M('m2','fCut',.4),M('m3','aDet',.5),M('m4','fMix',-.5)]}],
 ['Hadal Pluck',{aTab:'harm',aPos:.55,aUni:2,aDet:.12,fType:1,fCut:320,fRes:.3,e1A:.001,e1D:.55,e1S:0,e1R:.45,e2A:.001,e2D:.28,e2S:0,
  dlOn:1,dlSync:12,dlFb:.35,dlMix:.28,rvOn:1,rvMix:.22,mn:['Snap','Tone','Body','Tail'],mods:[M('env2','fCut',.55),M('env2','aPos',.35),M('m1','fRes',.5),M('m2','fCut',.3),M('m3','aPos',-.4)]}],
 ['Bioluminescent Bells',{aTab:'pd',aPos:.3,bOn:1,bTab:'fm',bPos:.35,bOct:1,bSemi:7,bLvl:.35,fOn:0,e1A:.001,e1D:2.6,e1S:0,e1R:2,e2A:.001,e2D:.7,e2S:0,
  chOn:1,chMix:.3,dlOn:1,dlSync:6,dlFb:.4,dlMix:.22,rvOn:1,rvDecay:5,rvMix:.35,mn:['Shine','Metal','Ring','Space'],mods:[M('env2','aPos',.5),M('env2','bPos',.35),M('m1','aPos',.4),M('m2','bLvl',.6),M('m3','bSemi',.5)]}],
 ['Trench Sub',{aTab:'basic',aPos:0,aOct:-1,aLvl:1,fType:0,fCut:500,fRes:.05,poly:'mono',glide:.04,e1A:.002,e1S:1,e1R:.18,e2A:.001,e2D:.12,e2S:0,dsOn:1,dsDrive:.25,dsMix:.35,
  mn:['Punch','Warmth','Shape','Tone'],mods:[M('env2','aSemi',.1),M('m1','aSemi',.12),M('m2','fCut',.3),M('m3','aPos',.35)]}],
 ['Siren Supersaw',{aTab:'basic',aPos:.667,aUni:7,aDet:.36,aWidth:.95,bOn:1,bTab:'basic',bPos:.667,bOct:1,bUni:3,bDet:.2,bLvl:.3,fType:0,fCut:6500,fRes:.15,
  poly:'legato',glide:.08,e1A:.01,e1S:.9,e1R:.45,l2Shape:0,l2Rate:5.5,l2Rise:.7,l2Mode:'retrig',dlOn:1,dlSync:12,dlMix:.2,rvOn:1,rvMix:.3,
  mn:['Bright','Detune','Vibrato','Octave'],mods:[M('lfo2','aFine',.05,1),M('lfo2','bFine',.05,1),M('m1','fCut',.35),M('m2','aDet',.5),M('m3','aFine',.1,1),M('m4','bLvl',.6)]}],
 ['Kraken FM Bass',{aTab:'fm',aPos:.25,aOct:-1,bOn:1,bTab:'basic',bPos:0,bOct:-1,bLvl:.5,fType:1,fCut:1400,fRes:.2,poly:'mono',e1A:.002,e1S:1,e1R:.2,e2A:.001,e2D:.32,e2S:.1,
  dsOn:1,dsMode:2,dsDrive:.42,dsMix:.6,cpOn:1,mn:['Bite','Growl','Weight','Snarl'],mods:[M('env2','aPos',.6),M('env2','fCut',.35),M('m1','fCut',.4),M('m2','aPos',.5),M('m3','bLvl',.5),M('m4','fDrive',.7)]}],
 ['Undertow Pad',{aTab:'hollow',aPos:.4,aUni:4,aDet:.25,bOn:1,bTab:'chaos',bPos:.2,bUni:2,bDet:.15,bLvl:.4,fType:1,fCut:1800,fRes:.25,e1A:2.4,e1D:3,e1S:.9,e1R:4,
  l1Shape:6,l1Rate:.08,l1Mode:'free',l2Shape:1,l2Rate:.11,l2Mode:'free',l3Shape:0,l3Rate:.2,l3Mode:'free',phOn:1,phMix:.4,rvOn:1,rvDecay:8,rvSize:.9,rvMix:.5,
  mn:['Tide','Murk','Swirl','Depth'],mods:[M('lfo1','aPos',.5),M('lfo2','bPos',.7),M('lfo3','fCut',.2),M('m1','fCut',.4),M('m2','bLvl',.5),M('m3','aDet',.4),M('m4','aPos',.3)]}],
 ['Black Smoker',{aTab:'crush',aPos:.5,aLvl:.3,nOn:1,nType:2,nLvl:.6,fN:1,fType:7,fCut:220,fRes:.85,e1A:.5,e1D:2,e1S:.8,e1R:3,l1Shape:5,l1Sync:8,l1Mode:'free',
  rvOn:1,rvDecay:7,rvMix:.5,dlOn:1,dlSync:11,dlMix:.3,mn:['Vent','Pitch','Rumble','Scatter'],mods:[M('lfo1','fCut',.25,1),M('m1','fRes',.12),M('m2','fCut',.5),M('m3','nLvl',.4),M('m4','aPos',.5)]}],
 ['Depth Charge',{aTab:'sync',aPos:.2,aOct:-1,nOn:1,nType:0,nLvl:0,fType:1,fCut:5000,fRes:.2,e1A:.001,e1D:2.8,e1S:0,e1R:2.4,e2A:.001,e2D:1.3,e2S:0,e3A:.001,e3D:.35,e3S:0,
  dsOn:1,dsDrive:.5,dsMix:.7,rvOn:1,rvDecay:5,rvSize:.9,rvMix:.45,mn:['Drop','Blast','Debris','Tail'],mods:[M('env2','aSemi',.4),M('env2','aPos',.7),M('env3','nLvl',.8),M('env2','fCut',.2),M('m1','aSemi',.2),M('m2','fDrive',.6),M('m3','nLvl',.3)]}],
 ['Anglerfish Lead',{aTab:'pd',aPos:.6,aWarp:2,aWamt:.3,bOn:1,bTab:'basic',bPos:0,bOct:1,bLvl:.2,fType:0,fCut:2500,fRes:.5,fKey:.5,poly:'mono',glide:.1,e1A:.005,e1S:.9,e1R:.4,e2A:.002,e2D:.5,e2S:.2,
  l2Shape:0,l2Rate:5,l2Rise:.5,dlOn:1,dlSync:11,dlMix:.25,rvOn:1,rvMix:.25,mn:['Lure','Bend','Wah','Glow'],mods:[M('env2','fCut',.3),M('lfo2','aFine',.06,1),M('m1','aPos',.35),M('m2','aWamt',.6),M('m3','fCut',.4),M('m4','bLvl',.6)]}],
 ['Riptide Keys',{aTab:'organ',aPos:.4,aUni:2,aDet:.1,fType:0,fCut:4200,fRes:.1,e1A:.002,e1D:1.6,e1S:.4,e1R:.6,e2A:.001,e2D:.9,e2S:.2,chOn:1,chMix:.35,rvOn:1,rvMix:.25,
  mn:['Drawbars','Tone','Chorus','Click'],mods:[M('env2','aPos',.3),M('m1','aPos',.6),M('m2','fCut',.4),M('m3','aDet',.4),M('m4','fRes',.3)]}],
 ['Mariana Drone',{aTab:'chaos',aPos:.5,aUni:6,aDet:.5,bOn:1,bTab:'fold',bPos:.3,bOct:-1,bLvl:.5,bWarp:7,bWamt:.4,fType:9,fCut:900,fRes:.5,e1A:3,e1S:1,e1R:6,
  l1Shape:6,l1Rate:.03,l1Mode:'free',l2Shape:1,l2Rate:.05,l2Mode:'free',l3Shape:0,l3Rate:.07,l3Mode:'free',l4Shape:6,l4Rate:.1,l4Mode:'free',
  rvOn:1,rvDecay:10,rvSize:1,rvMix:.6,dlOn:1,dlSync:4,dlFb:.5,dlMix:.2,mn:['Pressure','Vowel','Fold','Abyss'],mods:[M('lfo1','aPos',.5),M('lfo2','bWamt',.6),M('lfo3','fCut',.3),M('lfo4','bPos',.4),M('m1','aDet',.5),M('m2','fCut',.4),M('m3','bWamt',.5),M('m4','bLvl',.5)]}],
 /* ---- Studio sound set: bass, drones, stabs, leads, pads ---- */
 ['Crypt Reese',{aTab:'basic',aPos:.667,aOct:-1,aUni:5,aDet:.4,aBlend:.8,bOn:1,bTab:'basic',bPos:.667,bOct:-1,bFine:-12,bUni:3,bDet:.3,bLvl:.55,sOn:1,sLvl:.55,sOct:-1,
  fType:1,fCut:600,fRes:.25,fDrive:.3,poly:'mono',glide:.05,e1A:.003,e1S:1,e1R:.2,l1Shape:6,l1Rate:.3,l1Mode:'free',phOn:1,phRate:.15,phMix:.25,dsOn:1,dsDrive:.3,dsMix:.4,cpOn:1,
  mn:['Open','Width','Grit','Growl'],mods:[M('lfo1','fCut',.12,1),M('m1','fCut',.5),M('m2','aDet',.5),M('m2','bDet',.4),M('m3','fDrive',.7),M('m4','aPos',-.3)]}],
 ['Gravedigger Sub',{aTab:'basic',aPos:0,aOct:-1,aLvl:1,fType:0,fCut:300,fRes:.05,poly:'mono',glide:.03,e1A:.002,e1S:1,e1R:.15,e2A:.001,e2D:.07,e2S:0,
  dsOn:1,dsDrive:.2,dsMix:.3,cpOn:1,cpThr:-20,mn:['Click','Warmth','Shape','Tone'],mods:[M('env2','aSemi',.15),M('m1','aSemi',.1),M('m2','fCut',.35),M('m3','aPos',.3),M('m4','fRes',.3)]}],
 ['Bone Saw Bass',{aTab:'fold',aPos:.4,aOct:-1,aUni:2,aDet:.15,bOn:1,bTab:'sync',bPos:.5,bOct:-1,bLvl:.5,fType:1,fCut:1200,fRes:.35,poly:'mono',glide:.04,e1A:.002,e1S:1,e1R:.2,
  e2A:.001,e2D:.25,e2S:.15,dsOn:1,dsMode:3,dsDrive:.45,dsMix:.55,cpOn:1,mn:['Bite','Fold','Body','Squeal'],mods:[M('env2','fCut',.45),M('env2','aPos',.3),M('m1','fCut',.4),M('m2','aPos',.5),M('m3','bLvl',.5),M('m4','fRes',.4)]}],
 ['Hellhound Wobble',{aTab:'growl',aPos:.2,aOct:-1,aUni:3,aDet:.2,aWarp:9,aWamt:.1,bOn:1,bTab:'basic',bPos:1,bOct:-2,bLvl:.4,sOn:1,sLvl:.5,fType:1,fCut:250,fRes:.5,fDrive:.35,
  poly:'legato',glide:.05,e1S:1,e1R:.2,l1Shape:0,l1Sync:7,l1Mode:'retrig',dsOn:1,dsMode:1,dsDrive:.35,dsMix:.5,cpOn:1,
  mn:['Wobble','Snarl','Squelch','Weight'],mods:[M('lfo1','fCut',.4),M('lfo1','aPos',.3),M('m1','fCut',.3),M('m2','aWamt',.6),M('m3','fRes',.4),M('m4','bLvl',.5)]}],
 ['Coffin Pluck Bass',{aTab:'basic',aPos:.667,aOct:-1,bOn:1,bTab:'pwm',bPos:.3,bOct:-1,bLvl:.5,fType:1,fCut:220,fRes:.4,poly:'mono',e1A:.001,e1D:.35,e1S:.2,e1R:.15,
  e2A:.001,e2D:.22,e2S:0,dsOn:1,dsDrive:.2,dsMix:.3,cpOn:1,mn:['Snap','Tone','Width','Body'],mods:[M('env2','fCut',.55),M('m1','fRes',.4),M('m2','fCut',.35),M('m3','bPos',.5),M('m4','aSemi',.05)]}],
 ['Tar Pit 808',{aTab:'basic',aPos:0,aOct:-1,aLvl:1,fType:0,fCut:900,poly:'legato',glide:.12,e1A:.002,e1D:1.4,e1S:.3,e1R:.6,e2A:.001,e2D:.08,e2S:0,
  dsOn:1,dsDrive:.45,dsMix:.5,eqOn:1,eqLow:3,cpOn:1,mn:['Punch','Drive','Tone','Decay'],mods:[M('env2','aSemi',.25),M('m1','aSemi',.15),M('m2','fCut',.4),M('m3','aPos',.3)]}],
 ['Catacomb Breath',{aTab:'vowel',aPos:.3,aUni:6,aDet:.35,aWidth:1,bOn:1,bTab:'hollow',bPos:.5,bOct:-1,bLvl:.5,nOn:1,nType:1,nLvl:.25,fN:1,fType:9,fCut:700,fRes:.4,
  e1A:4,e1S:1,e1R:7,l1Shape:6,l1Rate:.05,l1Mode:'free',l2Shape:0,l2Rate:.07,l2Mode:'free',l3Shape:1,l3Rate:.03,l3Mode:'free',rvOn:1,rvDecay:11,rvSize:1,rvMix:.65,dlOn:1,dlSync:6,dlFb:.5,dlMix:.2,
  mn:['Breath','Vowel','Air','Depth'],mods:[M('lfo1','aPos',.5),M('lfo2','fCut',.25,1),M('lfo3','bPos',.4),M('m1','nLvl',.4),M('m2','aPos',.5),M('m3','fCut',.4),M('m4','bLvl',.5)]}],
 ['Iron Lung',{aTab:'crush',aPos:.4,bOn:1,bTab:'pwm',bPos:.5,bOct:-1,bLvl:.5,nOn:1,nType:2,nLvl:.3,fN:1,fType:4,fCut:500,fRes:.55,e1A:2.5,e1S:1,e1R:5,
  l1Shape:1,l1Sync:3,l1Mode:'free',l2Shape:5,l2Rate:.5,l2Mode:'free',phOn:1,phRate:.08,phMix:.4,rvOn:1,rvDecay:8,rvMix:.5,
  mn:['Breathe','Rust','Hiss','Lung'],mods:[M('lfo1','fCut',.35,1),M('lfo2','aPos',.2),M('m1','fCut',.4),M('m2','aPos',.5),M('m3','nLvl',.5),M('m4','fRes',.3)]}],
 ['Funeral Bell Drone',{aTab:'pd',aPos:.3,bOn:1,bTab:'fm',bPos:.4,bOct:-1,bSemi:6,bLvl:.45,fType:0,fCut:2400,fRes:.2,e1A:3,e1S:1,e1R:8,l1Shape:6,l1Rate:.04,l1Mode:'free',
  chOn:1,chMix:.3,rvOn:1,rvDecay:12,rvSize:1,rvMix:.7,dlOn:1,dlSync:4,dlFb:.6,dlMix:.25,mn:['Toll','Metal','Tritone','Haze'],mods:[M('lfo1','bPos',.4),M('m1','aPos',.5),M('m2','bPos',.5),M('m3','bLvl',.5),M('m4','fCut',-.4)]}],
 ['Hollow Earth',{aTab:'hollow',aPos:.2,aOct:-2,aUni:4,aDet:.3,bOn:1,bTab:'chaos',bPos:.6,bOct:-1,bUni:3,bDet:.4,bLvl:.5,sOn:1,sOct:-2,sLvl:.4,fType:1,fCut:400,fRes:.3,fDrive:.2,
  e1A:5,e1S:1,e1R:8,l1Shape:6,l1Rate:.04,l1Mode:'free',l2Shape:0,l2Rate:.06,l2Mode:'free',l3Shape:1,l3Rate:.09,l3Mode:'free',dsOn:1,dsDrive:.2,dsMix:.3,rvOn:1,rvDecay:10,rvMix:.55,
  mn:['Quake','Chaos','Rumble','Open'],mods:[M('lfo1','aPos',.4),M('lfo2','bPos',.4),M('lfo3','fCut',.2,1),M('m1','sLvl',.5),M('m2','bDet',.5),M('m3','fDrive',.6),M('m4','fCut',.5)]}],
 ['Static Seance',{aTab:'bits',aPos:.5,bOn:1,bTab:'vowel',bPos:.5,bLvl:.4,nOn:1,nType:3,nLvl:.35,fN:1,fType:7,fCut:300,fRes:.7,e1A:3,e1S:1,e1R:6,
  l1Shape:6,l1Rate:.06,l1Mode:'free',l2Shape:5,l2Sync:8,l2Mode:'free',rvOn:1,rvDecay:9,rvMix:.6,dlOn:1,dlSync:11,dlFb:.55,dlMix:.3,
  mn:['Spirit','Static','Comb','Voice'],mods:[M('lfo1','fCut',.3,1),M('lfo2','nLvl',.3),M('m1','bLvl',.5),M('m2','nLvl',.5),M('m3','fRes',.25),M('m4','bPos',.5)]}],
 ['Scream Stab',{aTab:'basic',aPos:.667,aUni:7,aDet:.4,bOn:1,bTab:'sync',bPos:.7,bOct:1,bUni:3,bLvl:.4,fType:0,fCut:7000,fRes:.15,e1A:.001,e1D:.35,e1S:.1,e1R:.4,
  e2A:.001,e2D:.25,e2S:0,dsOn:1,dsMode:1,dsDrive:.3,dsMix:.4,rvOn:1,rvDecay:2.5,rvMix:.3,cpOn:1,mn:['Shriek','Width','Sync','Snap'],mods:[M('env2','fCut',.3),M('m1','bLvl',.5),M('m2','aDet',.5),M('m3','bPos',.4),M('m4','fCut',-.3)]}],
 ['Organ of Doom',{aTab:'organ',aPos:.7,aUni:3,aDet:.15,bOn:1,bTab:'organ',bPos:.3,bOct:-1,bLvl:.5,fType:0,fCut:5000,e1A:.002,e1D:.6,e1S:.3,e1R:.5,
  dsOn:1,dsDrive:.35,dsMix:.5,chOn:1,chMix:.35,rvOn:1,rvDecay:4,rvMix:.35,mn:['Drawbars','Growl','Tone','Hall'],mods:[M('m1','aPos',.5),M('m2','bLvl',.5),M('m3','fCut',-.4),M('m4','aDet',.4)]}],
 ['Shatter Hit',{aTab:'fm',aPos:.5,bOn:1,bTab:'crush',bPos:.6,bOct:1,bLvl:.5,nOn:1,nType:0,nLvl:.4,fN:1,fType:2,fCut:300,e1A:.001,e1D:.5,e1S:0,e1R:.6,e3A:.001,e3D:.1,e3S:0,
  rvOn:1,rvDecay:3.5,rvMix:.4,dlOn:1,dlSync:12,dlMix:.2,mn:['Crack','Metal','Glass','Tail'],mods:[M('env3','nLvl',.6),M('m1','nLvl',.4),M('m2','aPos',.5),M('m3','bPos',.4),M('m4','fCut',.4)]}],
 ['Brass of the Damned',{aTab:'harm',aPos:.7,aUni:4,aDet:.2,bOn:1,bTab:'basic',bPos:.667,bOct:-1,bLvl:.5,fType:1,fCut:900,fRes:.2,e1A:.02,e1D:.7,e1S:.5,e1R:.35,
  e2A:.03,e2D:.4,e2S:.3,dsOn:1,dsDrive:.3,dsMix:.4,chOn:1,chMix:.25,rvOn:1,rvMix:.3,mn:['Blare','Brass','Width','Rasp'],mods:[M('env2','fCut',.45),M('m1','fCut',.4),M('m2','aPos',.3),M('m3','aDet',.4),M('m4','fDrive',.6)]}],
 ['Jump Scare Stab',{aTab:'sync',aPos:.8,aUni:5,aDet:.45,bOn:1,bTab:'basic',bPos:.667,bSemi:1,bUni:3,bDet:.3,bLvl:.6,fType:0,fCut:9000,e1A:.001,e1D:.9,e1S:0,e1R:1.2,
  e2A:.001,e2D:.6,e2S:0,dsOn:1,dsMode:1,dsDrive:.5,dsMix:.6,rvOn:1,rvDecay:5,rvMix:.45,mn:['Dive','Clash','Grit','Tail'],mods:[M('env2','aSemi',-.25),M('m1','aSemi',-.2),M('m2','bLvl',.4),M('m3','fDrive',.6),M('m4','fCut',-.4)]}],
 ['Rust Chord',{aTab:'bits',aPos:.3,aUni:3,aDet:.25,bOn:1,bTab:'pwm',bPos:.6,bLvl:.5,fType:1,fCut:1600,fRes:.35,e1A:.001,e1D:.45,e1S:.15,e1R:.3,e2A:.001,e2D:.2,e2S:0,
  phOn:1,phMix:.3,dlOn:1,dlSync:12,dlFb:.3,dlMix:.22,rvOn:1,rvMix:.25,mn:['Snap','Rust','Width','Echo'],mods:[M('env2','fCut',.4),M('m1','fRes',.4),M('m2','aPos',.5),M('m3','bPos',.4),M('m4','fCut',.3)]}],
 ['Banshee Lead',{aTab:'vowel',aPos:.6,aUni:2,aDet:.1,bOn:1,bTab:'basic',bPos:.667,bOct:1,bLvl:.3,fType:0,fCut:3500,fRes:.35,poly:'mono',glide:.15,e1A:.01,e1S:.9,e1R:.5,
  l1Shape:6,l1Rate:.3,l1Mode:'free',l2Shape:0,l2Rate:6,l2Rise:.6,l2Mode:'retrig',dlOn:1,dlSync:11,dlMix:.25,rvOn:1,rvDecay:4,rvMix:.35,
  mn:['Wail','Vibrato','Edge','Space'],mods:[M('lfo1','aPos',.3),M('lfo2','aFine',.08,1),M('m1','aPos',.4),M('m2','aFine',.08,1),M('m3','bLvl',.5),M('m4','fCut',.3)]}],
 ['Theremin Ghost',{aTab:'basic',aPos:0,aLvl:1,cpOn:1,cpThr:-28,cpGain:9,bOn:1,bTab:'basic',bPos:0,bOct:1,bLvl:.15,fType:0,fCut:5000,poly:'legato',glide:.35,e1A:.08,e1S:1,e1R:.6,
  l2Shape:0,l2Rate:5.5,l2Rise:1,l2Mode:'retrig',chOn:1,chMix:.3,dlOn:1,dlSync:11,dlFb:.4,dlMix:.25,rvOn:1,rvDecay:6,rvMix:.45,
  mn:['Tremble','Glide','Shape','Haunt'],mods:[M('lfo2','aFine',.12,1),M('lfo2','bFine',.12,1),M('m1','aFine',.1,1),M('m3','aPos',.4),M('m4','bLvl',.5)]}],
 ['Razor Wire Lead',{aTab:'sync',aPos:.5,aWarp:1,aWamt:.4,aUni:3,aDet:.2,bOn:1,bTab:'basic',bPos:.667,bFine:8,bLvl:.4,fType:0,fCut:4000,fRes:.3,poly:'mono',glide:.05,
  e1A:.002,e1S:.9,e1R:.3,e2A:.001,e2D:.3,e2S:.3,dsOn:1,dsMode:1,dsDrive:.35,dsMix:.5,dlOn:1,dlSync:12,dlMix:.2,mn:['Sync','Cut','Width','Teeth'],mods:[M('env2','aWamt',.4),M('m1','aWamt',.5),M('m2','fCut',.4),M('m3','aDet',.5),M('m4','fRes',.4)]}],
 ['Plague Doctor Lead',{aTab:'harm',aPos:.5,fType:9,fCut:1200,fRes:.5,poly:'mono',glide:.08,e1A:.01,e1S:.9,e1R:.3,l1Shape:1,l1Rate:.8,l1Mode:'free',phOn:1,phMix:.3,rvOn:1,rvMix:.3,
  mn:['Beak','Nasal','Wah','Breath'],mods:[M('lfo1','fCut',.2,1),M('m1','fCut',.4),M('m2','fRes',.4),M('m3','aPos',.4),M('m4','aDet',.3)]}],
 ['Wraith Saw Lead',{aTab:'basic',aPos:.667,aUni:5,aDet:.25,aWidth:.8,bOn:1,bTab:'basic',bPos:.667,bOct:-1,bUni:3,bLvl:.45,fType:1,fCut:2800,fRes:.25,fKey:.5,poly:'legato',glide:.07,
  e1A:.005,e1S:.9,e1R:.4,l2Shape:0,l2Rate:5,l2Rise:.7,l2Mode:'retrig',chOn:1,chMix:.2,dlOn:1,dlSync:11,dlMix:.25,rvOn:1,rvMix:.3,
  mn:['Bright','Detune','Vibrato','Octave'],mods:[M('lfo2','aFine',.05,1),M('m1','fCut',.4),M('m2','aDet',.5),M('m3','aFine',.08,1),M('m4','bLvl',.5)]}],
 ['Possessed Whistle',{aTab:'pd',aPos:.2,aLvl:1,cpOn:1,cpThr:-30,cpGain:12,bOn:1,bTab:'harm',bPos:.1,bOct:2,bLvl:.2,fType:4,fCut:2200,fRes:.6,fKey:.8,poly:'mono',glide:.2,e1A:.02,e1S:.9,e1R:.5,
  l2Shape:0,l2Rate:6.5,l2Rise:.4,l2Mode:'retrig',dlOn:1,dlSync:6,dlFb:.5,dlMix:.3,rvOn:1,rvDecay:7,rvMix:.5,mn:['Whistle','Shape','Overtone','Echo'],mods:[M('lfo2','aFine',.07,1),M('m1','fCut',.3),M('m2','aPos',.5),M('m3','bLvl',.5),M('m4','fRes',-.3)]}],
 ['Wailing Wall',{aTab:'vowel',aPos:.2,aUni:6,aDet:.3,bOn:1,bTab:'vowel',bPos:.8,bOct:1,bUni:4,bDet:.25,bLvl:.4,fType:0,fCut:3000,fRes:.15,e1A:2,e1D:3,e1S:.85,e1R:5,
  l1Shape:6,l1Rate:.1,l1Mode:'free',l2Shape:6,l2Rate:.13,l2Mode:'free',chOn:1,chMix:.35,rvOn:1,rvDecay:9,rvSize:.95,rvMix:.55,
  mn:['Wail','Vowel','Width','Air'],mods:[M('lfo1','aPos',.45),M('lfo2','bPos',.45),M('m1','bLvl',.5),M('m2','aPos',.5),M('m3','aDet',.4),M('m4','fCut',.4)]}],
 ['Cold Morgue Pad',{aTab:'hollow',aPos:.6,aUni:4,aDet:.2,bOn:1,bTab:'basic',bPos:.333,bOct:-1,bLvl:.5,fType:1,fCut:1200,fRes:.2,e1A:2.5,e1S:.9,e1R:6,
  l1Shape:1,l1Rate:.06,l1Mode:'free',phOn:1,phRate:.05,phMix:.35,rvOn:1,rvDecay:10,rvMix:.6,mn:['Chill','Bones','Swirl','Depth'],mods:[M('lfo1','fCut',.25,1),M('m1','fCut',.4),M('m2','aPos',.5),M('m3','aDet',.4),M('m4','bLvl',.5)]}],
 ['Rotting Strings Pad',{aTab:'basic',aPos:.667,aUni:7,aDet:.3,aWidth:1,bOn:1,bTab:'pwm',bPos:.4,bUni:4,bDet:.3,bLvl:.45,fType:1,fCut:2200,fRes:.1,e1A:1.2,e1D:2,e1S:.9,e1R:3.5,
  l2Shape:0,l2Rate:4.5,l2Rise:2,l2Mode:'retrig',chOn:1,chMix:.4,eqOn:1,eqHigh:-4,rvOn:1,rvDecay:6,rvMix:.45,mn:['Bow','Rot','Vibrato','Hall'],mods:[M('lfo2','aFine',.04,1),M('m1','fCut',.4),M('m2','bPos',.5),M('m3','aFine',.06,1),M('m4','aDet',.4)]}],
 ['Ouija Shimmer',{aTab:'stack',aPos:.5,aUni:3,aDet:.15,bOn:1,bTab:'pd',bPos:.4,bOct:1,bSemi:7,bLvl:.3,fType:0,fCut:6000,e1A:1.5,e1S:.85,e1R:6,l1Shape:6,l1Rate:.2,l1Mode:'free',
  chOn:1,chMix:.35,dlOn:1,dlSync:6,dlFb:.6,dlMix:.3,rvOn:1,rvDecay:12,rvSize:1,rvMix:.65,mn:['Shimmer','Spirit','Glow','Beyond'],mods:[M('lfo1','bPos',.4),M('m1','bLvl',.5),M('m2','aPos',.5),M('m3','fCut',-.4),M('m4','aDet',.4)]}],
 ['Asylum Choir',{aTab:'vowel',aPos:.5,aUni:8,aDet:.4,aWidth:1,bOn:1,bTab:'vowel',bPos:.2,bOct:-1,bUni:4,bDet:.3,bLvl:.5,fType:9,fCut:900,fRes:.3,e1A:1.8,e1D:2,e1S:.9,e1R:4,
  l1Shape:6,l1Rate:.08,l1Mode:'free',l2Shape:1,l2Rate:.1,l2Mode:'free',chOn:1,chMix:.25,rvOn:1,rvDecay:8,rvMix:.55,mn:['Voices','Mouth','Crowd','Low'],mods:[M('lfo1','aPos',.6),M('lfo2','fCut',.2,1),M('m1','aPos',.4),M('m2','fCut',.4),M('m3','aDet',.4),M('m4','bLvl',.5)]}],
 ['Nocturne Glass Pad',{aTab:'harm',aPos:.3,aUni:3,aDet:.12,bOn:1,bTab:'fold',bPos:.2,bOct:1,bWarp:11,bWamt:.2,bLvl:.3,fType:0,fCut:4500,fRes:.25,e1A:1,e1S:.8,e1R:5,
  l1Shape:0,l1Rate:.15,l1Mode:'free',phOn:1,phMix:.25,dlOn:1,dlSync:11,dlFb:.45,dlMix:.2,rvOn:1,rvDecay:9,rvMix:.55,mn:['Glass','Fold','Bright','Space'],mods:[M('lfo1','bWamt',.3),M('m1','bLvl',.5),M('m2','bWamt',.5),M('m3','fCut',.4),M('m4','aPos',.4)]}],
 /* ---- Horror sound-design set: dissonance, slow drift, breath, resonance, ring/glide, dark space ---- */
 ['Tritone Seance',{aTab:'basic',aPos:.667,aUni:3,aDet:.18,bOn:1,bTab:'basic',bPos:.667,bSemi:6,bFine:5,bUni:2,bDet:.12,bLvl:.55,sOn:1,sLvl:.3,fType:1,fCut:1400,fRes:.55,e1A:2,e1S:1,e1R:6,
  l1Shape:6,l1Rate:.04,l1Mode:'free',l2Shape:0,l2Rate:.011,l2Mode:'free',dlOn:1,dlPing:1,dlSync:6,dlFb:.5,dlTone:2500,dlMix:.2,rvOn:1,rvDecay:14,rvSize:1,rvDamp:.8,rvMix:.55,
  mn:['Clash','Drift','Dark','Space'],mods:[M('lfo1','aFine',.15,1),M('lfo1','bFine',-.15,1),M('lfo2','fCut',.15,1),M('m1','bFine',.4),M('m2','aDet',.5),M('m3','fCut',-.4),M('m4','fRes',.3)]}],
 ['Breath Under Door',{aTab:'basic',aPos:.333,aLvl:.7,fA:0,nOn:1,nType:4,nLvl:1,fN:1,fType:4,fCut:1100,fRes:.3,e1A:2.5,e1S:1,e1R:6,
  l1Shape:6,l1Rate:.02,l1Mode:'free',l2Shape:6,l2Rate:.07,l2Mode:'free',rvOn:1,rvDecay:10,rvDamp:.7,rvMix:.5,
  mn:['Breath','Throat','Close','Room'],mods:[M('lfo1','fCut',.3,1),M('lfo2','nLvl',.25,1),M('m1','nLvl',.4),M('m2','fRes',.35),M('m3','fCut',-.4),M('m4','aLvl',.4)]}],
 ['Ring Wraith Glide',{aTab:'basic',aPos:0,aLvl:.8,aWarp:10,aWamt:.7,bOn:1,bTab:'basic',bPos:0,bSemi:7,bFine:30,bLvl:.25,poly:'legato',glide:.6,fType:1,fCut:3000,fRes:.6,e1A:.01,e1S:.9,e1R:1.5,
  l1Shape:6,l1Rate:.05,l1Mode:'free',dsOn:1,dsMode:1,dsDrive:.4,dsMix:.5,dlOn:1,dlPing:1,dlSync:11,dlFb:.55,dlMix:.3,rvOn:1,rvDecay:6,rvMix:.4,
  mn:['Ring','Clip','Slide','Echo'],mods:[M('lfo1','bFine',.2,1),M('m1','aWamt',.3),M('m2','fDrive',.5),M('m3','bSemi',.5),M('m4','fCut',.3)]}],
 ['Claustro Static',{aTab:'basic',aPos:.667,aUni:2,aDet:.1,bOn:1,bTab:'basic',bPos:1,bSemi:1,bFine:-8,bLvl:.4,nOn:1,nType:3,nLvl:.35,fN:1,fType:4,fCut:700,fRes:.9,e1A:.4,e1S:.9,e1R:2,
  l1Shape:6,l1Rate:.01,l1Mode:'free',dsOn:1,dsMode:6,dsDrive:.5,dsMix:.7,eqOn:1,eqLow:-12,eqMid:6,eqMidF:900,eqHigh:-12,rvOn:1,rvDecay:1.2,rvSize:.2,rvMix:.2,
  mn:['Walls','Tape','Static','Air'],mods:[M('lfo1','fCut',.25,1),M('m1','fRes',-.3),M('m2','fDrive',.4),M('m3','nLvl',.4),M('m4','fCut',.4)]}],
 ['Backwards Requiem',{aTab:'vowel',aPos:.4,aUni:5,aDet:.3,bOn:1,bTab:'vowel',bPos:.7,bSemi:1,bFine:-12,bLvl:.45,nOn:1,nType:4,nLvl:.25,fN:1,fType:9,fCut:900,fRes:.45,e1A:1.5,e1S:.9,e1R:5,
  l1Shape:6,l1Rate:.03,l1Mode:'free',l2Shape:0,l2Rate:.008,l2Mode:'free',dsOn:1,dsMode:6,dsDrive:.3,dsMix:.4,rvOn:1,rvRev:1,rvDecay:6,rvSize:.8,rvDamp:.6,rvMix:.6,dlOn:1,dlPing:1,dlSync:6,dlFb:.45,dlMix:.2,
  mn:['Vowel','Tape','Ghosts','Hall'],mods:[M('lfo1','aPos',.4),M('lfo2','aFine',.1,1),M('lfo2','bFine',-.1,1),M('m1','aPos',.5),M('m2','fDrive',.4),M('m3','nLvl',.4),M('m4','bLvl',.4)]}]
];
const ATRIM={"Abyssal Reese":-5,"Leviathan Growl":-1.5,"Pressure Wobble":-6.5,"Trench Sub":6.5,"Kraken FM Bass":-5.5,"Crypt Reese":-4.5,"Gravedigger Sub":-2.5,"Bone Saw Bass":-4.5,"Hellhound Wobble":-7,"Coffin Pluck Bass":14,"Tar Pit 808":-7,"Mariana Drone":12.5,"Black Smoker":18,"Catacomb Breath":17,"Iron Lung":24,"Funeral Bell Drone":16,"Hollow Earth":7.5,"Static Seance":17,"Hadal Pluck":23.5,"Scream Stab":10.5,"Organ of Doom":12,"Shatter Hit":17.5,"Brass of the Damned":14.5,"Jump Scare Stab":6.5,"Rust Chord":15.5,"Siren Supersaw":14,"Anglerfish Lead":13.5,"Banshee Lead":20,"Theremin Ghost":-5,"Razor Wire Lead":5.5,"Plague Doctor Lead":11,"Wraith Saw Lead":14.5,"Possessed Whistle":4,"Sunken Choir":21.5,"Undertow Pad":14.5,"Wailing Wall":21.5,"Cold Morgue Pad":20,"Rotting Strings Pad":15,"Ouija Shimmer":16,"Asylum Choir":15.5,"Nocturne Glass Pad":19,"Bioluminescent Bells":16,"Riptide Keys":18,"Depth Charge":6.5,"Tritone Seance":11.5,"Breath Under Door":14,"Ring Wraith Glide":7,"Claustro Static":5.5,"Backwards Requiem":21.5};FACTORY.forEach(p=>{if(ATRIM[p[0]]!=null)p[1].trim=ATRIM[p[0]];});
let myPresets=[],communityPresets=[],factoryExtra=[];let userPresets=[];try{userPresets=JSON.parse(localStorage.getItem('cdmc-abyss-patches')||'[]')||[];}catch(e){}
const persist=()=>{try{localStorage.setItem('cdmc-abyss-patches',JSON.stringify(userPresets))}catch(e){}};
const presetSel=$('presetSel'),patchName=$('patchName');
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
const FGROUPS=[['Bass',['Abyssal Reese','Leviathan Growl','Pressure Wobble','Trench Sub','Kraken FM Bass','Crypt Reese','Gravedigger Sub','Bone Saw Bass','Hellhound Wobble','Coffin Pluck Bass','Tar Pit 808']],
 ['Drones',['Mariana Drone','Black Smoker','Catacomb Breath','Iron Lung','Funeral Bell Drone','Hollow Earth','Static Seance']],
 ['Stabs & Plucks',['Hadal Pluck','Scream Stab','Organ of Doom','Shatter Hit','Brass of the Damned','Jump Scare Stab','Rust Chord']],
 ['Leads',['Siren Supersaw','Anglerfish Lead','Banshee Lead','Theremin Ghost','Razor Wire Lead','Plague Doctor Lead','Wraith Saw Lead','Possessed Whistle']],
 ['Pads',['Sunken Choir','Undertow Pad','Wailing Wall','Cold Morgue Pad','Rotting Strings Pad','Ouija Shimmer','Asylum Choir','Nocturne Glass Pad']],
 ['Keys & FX',['Bioluminescent Bells','Riptide Keys','Depth Charge']]];
function fgHTML(){const used=new Set([0]),opt=i=>'<option value="f'+i+'">'+FACTORY[i][0]+'</option>';let h=opt(0);
 FGROUPS.forEach(([g,ns])=>{const o=ns.map(n=>FACTORY.findIndex(p=>p[0]===n)).filter(i=>i>=0);o.forEach(i=>used.add(i));const ex=[];if(o.length||ex.length)h+='<optgroup label="'+g+'">'+o.map(opt).join('')+ex.map(([p,i])=>'<option value="g'+i+'">★ '+esc(p.name)+'</option>').join('')+'</optgroup>';});
 const rest=FACTORY.map((p,i)=>i).filter(i=>!used.has(i));const gl=FGROUPS.map(x=>x[0]),ex2=[];if(rest.length||ex2.length)h+='<optgroup label="More">'+rest.map(opt).join('')+ex2.map(([p,i])=>'<option value="g'+i+'">★ '+esc(p.name)+'</option>').join('')+'</optgroup>';return h;}
function buildPresetSel(sel){let h=fgHTML();
 if(myPresets.some(p=>p.status==='review'))h+='<optgroup label="Under review">'+myPresets.map((p,i)=>p.status!=='review'?'':`<option value="m${i}">${esc(p.name)}${p.status==='publish'?'':p.status==='review'?' · under review':' · pending'}</option>`).join('')+'</optgroup>';
 if(false)h+='<optgroup label="Community">'+communityPresets.map((p,i)=>`<option value="c${i}">${esc(p.name)} · ${esc(p.author||'')}</option>`).join('')+'</optgroup>';
 h+='<option value="x" hidden>— Summoned —</option>';presetSel.innerHTML=h;presetSel.value=sel||'f0';}
/* every value from a patch (factory, saved, summoned or loaded from a file) is forced into its allowed range */
function sanitize(data){const out={};if(!data||typeof data!=='object')return out;
 for(const k in PARAMS){if(!Object.prototype.hasOwnProperty.call(data,k))continue;const d=PARAMS[k],v=data[k];
  if(k==='aTab'||k==='bTab'){if(typeof v==='string'&&(TABN[v]||userTabs[v]))out[k]=v;continue;}
  if(d.sel){const hit=d.sel.find(([o])=>String(o)===String(v));if(hit)out[k]=hit[0];continue;}
  if(d.tog){out[k]=v?1:0;continue;}
  const n=typeof v==='number'?v:parseFloat(v);if(!Number.isFinite(n))continue;let c=clamp(n,d.min,d.max);if(d.step)c=clamp(Math.round(c/d.step)*d.step,d.min,d.max);out[k]=c;}
 if(Array.isArray(data.mods))out.mods=data.mods.slice(0,16).filter(m=>m&&typeof m==='object'&&SRCN[m.src]&&PARAMS[m.dst]&&PARAMS[m.dst].mod&&Number.isFinite(+m.amt))
  .map(m=>({src:String(m.src),dst:String(m.dst),amt:clamp(Math.round(+m.amt*100)/100,-1,1),bi:!!m.bi}));
 if(Array.isArray(data.mn))out.mn=[0,1,2,3].map(i=>{const s=data.mn[i];return typeof s==='string'&&s.trim()?s.trim().slice(0,16):'Macro '+(i+1);});
 const ids=FXU.map(f=>f[0]);if(Array.isArray(data.fxOrder)&&data.fxOrder.length===ids.length&&ids.every(id=>data.fxOrder.includes(id)))out.fxOrder=data.fxOrder.map(String);
 return out;}
function applyPatch(data,name){const keep={vol:P.vol,bpm:P.bpm},s=sanitize(data);P=JSON.parse(JSON.stringify({...DEFAULTS,...s}));P.vol=keep.vol;if(!('bpm' in s))P.bpm=keep.bpm;
 patchName.textContent=String(name||'Patch').slice(0,32);refreshAll();}
function loadPreset(val){let name,data;if(val[0]==='f'){[name,data]=FACTORY[+val.slice(1)];}else if(val[0]==='u'){const u=userPresets[+val.slice(1)];if(!u)return;name=u.name;data=u.params;}else if(val[0]==='m'){const u=myPresets[+val.slice(1)];if(!u)return;name=u.name;data=u.params;}else if(val[0]==='g'){const u=factoryExtra[+val.slice(1)];if(!u)return;name=u.name;data=u.params;}else if(val[0]==='c'){const u=communityPresets[+val.slice(1)];if(!u)return;name=u.name;data=u.params;}else return;
 presetSel.value=val;applyPatch(data,name);}
presetSel.addEventListener('change',()=>loadPreset(presetSel.value));presetSel.addEventListener('keydown',e=>e.stopPropagation());
function stepPreset(dir){const opts=[...presetSel.options].filter(o=>o.value!=='x');let i=opts.findIndex(o=>o.value===presetSel.value);i=(i+dir+opts.length)%opts.length;loadPreset(opts[i].value);}
$('prev').onclick=()=>stepPreset(-1);$('next').onclick=()=>stepPreset(1);
const rnd=Math.random,pick=a=>a[Math.floor(rnd()*a.length)],lr=(a,b)=>a*Math.pow(b/a,rnd());
$('summon').onclick=()=>{const T=TABLES.map(t=>t[0]);const q={
 aTab:pick(T),aPos:rnd(),aWarp:rnd()<.4?pick([1,2,3,4,5,7,8,9,11]):0,aWamt:rnd()*.6,aOct:pick([-1,-1,0,0,0]),aUni:pick([1,1,2,3,4,5,7]),aDet:rnd()*.4,aBlend:.5+rnd()*.5,
 bOn:rnd()<.7?1:0,bTab:pick(T),bPos:rnd(),bOct:pick([-1,0,0,1]),bSemi:pick([0,0,0,7,12,-12,5]),bFine:Math.round((rnd()*2-1)*15),bLvl:.25+rnd()*.5,bUni:pick([1,1,2,3]),bDet:rnd()*.3,bWarp:rnd()<.3?pick([1,2,7,10,11]):0,bWamt:rnd()*.5,
 sOn:rnd()<.35?1:0,sLvl:.3+rnd()*.4,nOn:rnd()<.2?1:0,nType:pick([0,1,2,3]),nLvl:rnd()*.4,
 fOn:rnd()<.85?1:0,fType:pick([0,1,1,1,4,7,9,2]),fCut:lr(200,9000),fRes:rnd()*.6,fDrive:rnd()<.4?rnd()*.5:0,
 e1A:lr(.001,2),e1D:lr(.1,3),e1S:rnd(),e1R:lr(.1,4),e2A:lr(.001,1),e2D:lr(.05,2),e2S:rnd()*.6,e3A:lr(.001,2),e3D:lr(.1,3),e3S:rnd(),
 l1Shape:pick([0,1,2,3,5,6]),l1Rate:lr(.05,8),l1Sync:rnd()<.4?pick([5,6,7,8,12,15]):0,l1Mode:pick(['free','retrig']),l2Shape:pick([0,1,6]),l2Rate:lr(.05,6),l2Mode:'free',
 poly:pick(['poly','poly','mono','legato']),glide:rnd()<.3?lr(.02,.3):0,
 dsOn:rnd()<.4?1:0,dsMode:pick([0,1,2,3,5]),dsDrive:rnd()*.5,chOn:rnd()<.4?1:0,phOn:rnd()<.2?1:0,dlOn:rnd()<.4?1:0,dlSync:pick([6,7,11,12]),rvOn:rnd()<.7?1:0,rvMix:.15+rnd()*.35,rvDecay:lr(1,8),cpOn:rnd()<.4?1:0};
 const mods=[],srcs=['env2','env3','lfo1','lfo2','vel'],dsts=['aPos','bPos','fCut','aWamt','fRes','bLvl','aDet'];
 for(let i=0,n=1+Math.floor(rnd()*4);i<n;i++)mods.push(M(pick(srcs),pick(dsts),Math.round((rnd()*1.4-.5)*100)/100,rnd()<.3));
 mods.push(M('m1','aPos',.5),M('m2','fCut',.5),M('m3','aWamt',.5),M('m4','bPos',.5));q.mods=mods;q.mn=['Morph','Filter','Warp','B Morph'];
 const A=['Drowned','Abyssal','Hadal','Sunless','Brine','Crushing','Lightless','Sunken','Black','Silent','Benthic','Pelagic'],B=['Leviathan','Trench','Siren','Kraken','Current','Vent','Lantern','Wreck','Choir','Maw','Swell','Hull'];
 presetSel.value='x';applyPatch(q,pick(A)+' '+pick(B));};
const saveModal=$('saveModal'),saveName=$('saveName'),saveMsg=$('saveMsg');
const patchData=()=>{const p=JSON.parse(JSON.stringify(P));delete p.vol;return p;};

fetch('/wp-json/abyss/v1/presets',{credentials:'omit'}).then(r=>r.ok?r.json():[]).then(l=>{if(!Array.isArray(l)||!l.length)return;communityPresets=l.filter(p=>p&&p.name&&p.params&&typeof p.params==='object');factoryExtra=communityPresets.filter(p=>p.factory);communityPresets=communityPresets.filter(p=>!p.factory);const v=presetSel.value;buildPresetSel(v&&v!=='x'?v:undefined);if(v==='x')presetSel.value='x'}).catch(()=>{});
/* ============ SHARE: sharing is saving. Sounds you share are kept in your account under My sounds,
   and appear for everyone under Community once approved. ============ */
(function(){
 const g=$,rest='/wp-json/abyss/v1/',AKEY='cdmc-abyss-author',RQ='abyss_review';
 const modal=g('saveModal'),nm=g('saveName'),au=g('cmAuthor'),de=g('cmDesc'),web=g('cmWebsite'),msg=g('saveMsg'),ok=g('cmSubmit'),del=g('delBtn'),cat=g('cmCat'),PLN={strings:'Shriek',brass:'Shriek',choir:'Requiem',basslead:'Limbo',pads:'Limbo',drone:'Limbo',perc:'Ossuary',fx:'Graveyard'};
 if(!modal||!ok)return;
 let nonce=null,t0=Date.now(),review=null;
 const getNonce=async force=>{if(nonce!==null&&!force)return nonce;try{const r=await fetch('/wp-admin/admin-ajax.php?action=rest-nonce',{credentials:'same-origin',cache:'no-store'});const t=(await r.text()).trim();nonce=r.ok&&/^[a-f0-9]{10}$/i.test(t)?t:''}catch(e){nonce=''}return nonce};
 const call=async(path,opt,retry)=>{const n=await getNonce();if(!n){const e=new Error('login');e.login=true;throw e}
   const r=await fetch(rest+path,Object.assign({credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-WP-Nonce':n}},opt||{}));const j=await r.json().catch(()=>({}));
   if(r.status===403&&j.code==='rest_cookie_invalid_nonce'&&!retry){await getNonce(true);return call(path,opt,true)}if(r.status===401){const e=new Error('login');e.login=true;throw e}if(!r.ok)throw new Error(j.message||'Could not reach the server. Try again later.');return j};
 const loadMine=async()=>{let l=[];try{l=await call('presets?mine=1')}catch(e){}myPresets=(Array.isArray(l)?l:[]).filter(p=>p&&p.name&&p.params&&typeof p.params==='object');if(review)myPresets.push(review);
   const v=presetSel.value;buildPresetSel(v&&v!=='x'?v:undefined);if(v==='x')presetSel.value='x'};
 loadMine().then(()=>{if(!RQ)return;const rid=new URL(location.href).searchParams.get(RQ);if(!rid)return;call('presets/'+parseInt(rid,10)).then(p=>{if(p&&p.params){review=Object.assign({},p,{status:'review'});myPresets.push(review);buildPresetSel('m'+(myPresets.length-1));loadPreset('m'+(myPresets.length-1))}}).catch(()=>{})});
 try{au.value=localStorage.getItem(AKEY)||''}catch(e){}
 const curMine=()=>{const v=presetSel.value;const m=v&&v[0]==='m'?myPresets[+v.slice(1)]:null;return m&&m.status!=='review'?m:null};
 g('saveBtn').onclick=async()=>{t0=Date.now();const name=patchName.textContent||'';nm.value=/^(Init|Patch|Studio patch)$/.test(name)?'':name;msg.textContent='';const m=curMine();del.style.display=m?'':'none';de.value=m?(m.description||''):'';if(cat)cat.value=m&&PLN[m.cat]?m.cat:'';
   modal.classList.add('show');setTimeout(()=>nm.focus(),50);
   const n=await getNonce();[nm,au,de,ok,cat].forEach(x=>{if(x)x.disabled=!n});if(!n)msg.innerHTML='<a href="/wp-login.php?redirect_to='+encodeURIComponent(location.href)+'" style="color:inherit;text-decoration:underline">Log in</a> to share and keep your sounds.'};
 g('saveCancel').onclick=()=>modal.classList.remove('show');if(cat)cat.addEventListener('keydown',e=>e.stopPropagation());
 [nm,au,de].forEach(el=>el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')ok.click()}));
 ok.onclick=async()=>{const name=nm.value.trim(),author=au.value.trim();if(!name){msg.textContent='Give it a name first.';nm.focus();return}if(!author){msg.textContent='Add your name so we can credit you.';au.focus();return}if(cat&&!cat.value){msg.textContent='Pick a category so it goes to the right player.';cat.focus();return}const PL=PLN[cat?cat.value:'']||'Limbo';
   ok.disabled=true;msg.textContent='Sharing…';
   try{const j=await call('presets',{method:'POST',body:JSON.stringify({name,author,description:de.value.trim(),cat:cat?cat.value:'',params:patchData(),website:web.value,elapsed:Date.now()-t0})});try{localStorage.setItem(AKEY,author)}catch(e){}
     patchName.textContent=name;await loadMine();const i=myPresets.findIndex(p=>p.id===j.id);if(i>=0)presetSel.value='m'+i;
     msg.textContent=j.status==='publish'?'Shared! "'+name+'" is live in the '+PL+' library for everyone.':j.updated?'Updated "'+name+'". It is in the '+PL+' library under My sounds, and the change goes back for review before everyone hears it.':'Shared! "'+name+'" is saved in the '+PL+' library under My sounds. Once it is approved, everyone can play it there.';
     setTimeout(()=>modal.classList.remove('show'),2800)}
   catch(e){msg.textContent=e.login?'Your login has expired. Reload the page and log in again.':e.message}ok.disabled=false};
 del.onclick=async()=>{const m=curMine();if(!m)return;if(!window.confirm('Delete "'+m.name+'" from your sounds'+(m.status==='publish'?' and from Community':'')+'?'))return;
   try{await call('presets/'+m.id,{method:'DELETE'});await loadMine();buildPresetSel('f0');loadPreset('f0');modal.classList.remove('show')}catch(e){msg.textContent=e.message}};
 modal.addEventListener('pointerdown',e=>{if(e.target===modal)modal.classList.remove('show')});
})();


/* ============ PROMOTE (admins): turn a shared sound into a factory sound for everyone ============ */
(function(){
 const g=$,rest='/wp-json/abyss/v1/',GROUPS=FGROUPS.map(x=>x[0]).concat(['More']);const btn=g('promoBtn'),sel=g('promoGrp'),msg=g('saveMsg');if(!btn)return;
 let nonce='',can=false;
 fetch('/wp-admin/admin-ajax.php?action=rest-nonce',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{t=(t||'').trim();if(!/^[a-f0-9]{10}$/i.test(t))return;nonce=t;return fetch(rest+'me',{credentials:'same-origin',cache:'no-store',headers:{'X-WP-Nonce':nonce}}).then(r=>r.json()).then(j=>{can=!!(j&&j.canPromote)})}).catch(()=>{});
 if(sel&&GROUPS)sel.innerHTML=GROUPS.map(x=>'<option>'+x+'</option>').join('');
 const cur=()=>{const v=presetSel.value;if(!v)return null;const L={m:myPresets,c:communityPresets,g:factoryExtra}[v[0]];const p=L?L[+v.slice(1)]:null;return p&&p.id&&p.status!=='review'?p:null};
 g('saveBtn').addEventListener('click',()=>{const p=cur(),show=can&&!!p;btn.style.display=show?'':'none';if(sel)sel.style.display=show&&GROUPS&&!p.factory?'':'none';if(p){btn.textContent=p.factory?'Remove from factory':'Promote to factory';if(sel&&GROUPS)sel.value=GROUPS.includes(p.group)?p.group:GROUPS[GROUPS.length-1]}});
 btn.onclick=async()=>{const p=cur();if(!p)return;const on=!p.factory;btn.disabled=true;msg.textContent=on?'Promoting…':'Removing…';
  try{const r=await fetch(rest+'presets/'+p.id+'/factory',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-WP-Nonce':nonce},body:JSON.stringify({on,group:sel&&GROUPS?sel.value:''})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.message||'Could not change it.');
   p.factory=on;p.status='publish';if(sel&&GROUPS&&on)p.group=sel.value;
   const all=[...factoryExtra,...communityPresets,...myPresets].filter((x,i,a)=>x&&x.id&&x.status!=='review'&&a.findIndex(y=>y&&y.id===x.id)===i);factoryExtra=all.filter(x=>x.factory&&x.status!=='pending');communityPresets=all.filter(x=>!x.factory&&x.status!=='pending');
   const fi=factoryExtra.findIndex(x=>x.id===p.id),ci=communityPresets.findIndex(x=>x.id===p.id);buildPresetSel(on&&fi>=0?'g'+fi:ci>=0?'c'+ci:'f0');
   msg.textContent=on?'"'+p.name+'" is now a factory sound for everyone.':'"'+p.name+'" is back in Community.';btn.textContent=on?'Remove from factory':'Promote to factory';if(sel)sel.style.display='none'}
  catch(e){msg.textContent=e.message}btn.disabled=false};
})();

$('expBtn').onclick=()=>{const a=D.createElement('a');const name=patchName.textContent||'patch';const ut=['a','b'].map(X=>P[X+'Tab']).filter(t=>t.startsWith('u:'));
 a.href=URL.createObjectURL(new Blob([JSON.stringify({abyss:1,name,params:patchData(),note:ut.length?'Uses imported wavetables, which stay in the browser that imported them.':undefined},null,1)],{type:'application/json'}));
 a.download=name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.abyss.json';D.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},4000);};
$('impBtn').onclick=()=>{const f=D.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=async()=>{const file=f.files[0];if(!file)return;if(file.size>256*1024){showMsg('That file is too big to be an Abyss patch.');return;}try{const j=JSON.parse(await file.text());if(!j||typeof j!=='object')throw 0;if(!j.params)throw 0;const nm=String(j.name||'Imported').slice(0,32);presetSel.value='x';applyPatch(j.params,nm);showMsg('Loaded '+nm+'. Save it to keep it in the list.');}catch(e){showMsg('That file is not an Abyss patch.');}};f.click();};
const helpModal=$('helpModal');$('helpBtn').onclick=()=>helpModal.classList.add('show');$('helpOk').onclick=()=>helpModal.classList.remove('show');
[saveModal,helpModal].forEach(m=>m.addEventListener('pointerdown',e=>{if(e.target===m)m.classList.remove('show')}));
/* ---- wavetable import */
const WT_MAX_MB=10,WT_MAX_S=30;
function importWT(X){const f=D.createElement('input');f.type='file';f.accept='audio/*,.wav';f.onchange=async()=>{const file=f.files[0];if(!file)return;
 if(file.size>WT_MAX_MB*1024*1024){showMsg('That file is over '+WT_MAX_MB+' MB. Use a shorter clip (up to '+WT_MAX_S+' seconds).');return;}
 showMsg('Reading '+file.name.slice(0,40)+'…');
 try{const AC=window.OfflineAudioContext||window.webkitOfflineAudioContext;const oc=new AC(1,1,48000);const ab=await file.arrayBuffer();
  const buf=await new Promise((res,rej)=>{const p=oc.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej);});
  if(!buf||!buf.length){showMsg('That file has no audio in it.');return;}
  if(buf.duration>WT_MAX_S){showMsg('That clip is '+Math.round(buf.duration)+' seconds long. Wavetables can be up to '+WT_MAX_S+' seconds.');return;}
  const ch=buf.numberOfChannels,len=buf.length,mono=new Float32Array(len);for(let c=0;c<ch;c++){const d=buf.getChannelData(c);for(let i=0;i<len;i++){const s=d[i];mono[i]+=Number.isFinite(s)?s/ch:0;}}
  let frames=[];
  if(len<=N*1.6){const a=new Float32Array(N);for(let i=0;i<N;i++){const x=i/N*len,i0=Math.floor(x),t=x-i0;a[i]=mono[Math.min(len-1,i0)]*(1-t)+mono[Math.min(len-1,i0+1)]*t;}frames=[a];}
  else{const n=Math.min(64,Math.floor(len/N)),step=(len-N)/Math.max(1,n-1);for(let k=0;k<n;k++){const st=Math.floor(k*step);frames.push(mono.slice(st,st+N));}}
  const name=file.name.replace(/\.[^.]+$/,'').replace(/[\u0000-\u001f<>]/g,'').slice(0,28)||'Imported',id='u:'+name+':'+Date.now().toString(36);
  userTabs[id]={id,name,frames};idbPut({id,name,frames});refreshTabSelects();setParam(X+'Tab',id);showMsg('Imported '+name+' ('+frames.length+' frame'+(frames.length>1?'s':'')+').');}
 catch(e){showMsg('Could not read that file. Try a WAV.');}};f.click();}
function refreshTabSelects(){['aTab','bTab'].forEach(id=>(ui[id]||[]).forEach(u=>{if(u.tabs){u.sel.innerHTML=tabOptions();u.sel.value=P[id];}}));}
const okTab=t=>t&&typeof t.id==='string'&&t.id.startsWith('u:')&&typeof t.name==='string'&&Array.isArray(t.frames)&&t.frames.length>0&&t.frames.length<=64&&t.frames.every(fr=>fr instanceof Float32Array&&fr.length===N);
idbOpen().then(idbAll).then(list=>{for(const t of list)if(okTab(t)){t.name=t.name.slice(0,28);userTabs[t.id]=t;}if(list.length)refreshTabSelects();});
/* ============ STEPS NAV / SECTIONS ============ */
SR.querySelectorAll('#stepnav [data-go]').forEach(b=>b.onclick=()=>{const t=$(b.dataset.go);if(!t)return;t.open=true;const y=t.getBoundingClientRect().top+window.scrollY-80;window.scrollTo({top:y,behavior:'smooth'});
 setTimeout(()=>{redrawAll();},60);});
SR.querySelectorAll('details.step').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)setTimeout(redrawAll,30);}));
function redrawAll(){drawWT('a',1);drawWT('b',1);drawFilter();drawEnv();drawLfo();resizePads();}
/* ============ PADS ============ */
const PADS=[
 {id:'padMorph',xl:()=>'Osc A position',yl:()=>'Osc B position',gx:()=>P.aPos,gy:()=>P.bPos,sx:v=>setParam('aPos',v),sy:v=>setParam('bPos',v)},
 {id:'padFilter',xl:()=>'Cutoff',yl:()=>'Resonance',gx:()=>norm(PARAMS.fCut,P.fCut),gy:()=>P.fRes/.95,sx:v=>setParam('fCut',denorm(PARAMS.fCut,v)),sy:v=>setParam('fRes',v*.95)},
 {id:'padSpace',xl:()=>'Reverb',yl:()=>'Delay',gx:()=>P.rvOn?P.rvMix:0,gy:()=>P.dlOn?P.dlMix/.6:0,sx:v=>{if(!P.rvOn)setParam('rvOn',1);setParam('rvMix',v);},sy:v=>{if(!P.dlOn)setParam('dlOn',1);setParam('dlMix',v*.6);}}];
for(const p of PADS){p.el=$(p.id);p.cv=p.el.querySelector('canvas');p.g=p.cv.getContext('2d');p.lx=p.el.querySelector('.lx');p.ly=p.el.querySelector('.ly');let drag=false;
 const move=e=>{const r=p.el.getBoundingClientRect();p.sx(clamp((e.clientX-r.left)/r.width,0,1));p.sy(clamp(1-(e.clientY-r.top)/r.height,0,1));};
 p.el.addEventListener('pointerdown',e=>{e.preventDefault();drag=true;p.el.setPointerCapture(e.pointerId);move(e);ensureAudio();});p.el.addEventListener('pointermove',e=>{if(drag)move(e);});
 const end=()=>{drag=false};p.el.addEventListener('pointerup',end);p.el.addEventListener('pointercancel',end);}
function drawPad(p){const W=p.cv.width,Hh=p.cv.height,g=p.g;if(!W)return;g.clearRect(0,0,W,Hh);g.strokeStyle='rgba(255,170,120,.07)';g.lineWidth=1;
 for(let i=1;i<8;i++){g.beginPath();g.moveTo(i*W/8,0);g.lineTo(i*W/8,Hh);g.stroke();g.beginPath();g.moveTo(0,i*Hh/8);g.lineTo(W,i*Hh/8);g.stroke();}
 const x=clamp(p.gx(),0,1)*W,y=(1-clamp(p.gy(),0,1))*Hh;const gr=g.createRadialGradient(x,y,0,x,y,Math.max(W,Hh)*.3);gr.addColorStop(0,'rgba(255,90,46,.55)');gr.addColorStop(1,'rgba(255,90,46,0)');
 g.fillStyle=gr;g.fillRect(0,0,W,Hh);g.strokeStyle='rgba(232,69,44,.45)';g.beginPath();g.moveTo(x,0);g.lineTo(x,Hh);g.moveTo(0,y);g.lineTo(W,y);g.stroke();
 g.shadowColor='#ff5a2e';g.shadowBlur=16;g.fillStyle='#ffd8bc';g.beginPath();g.arc(x,y,6*(W/p.cv.clientWidth||1),0,TAU);g.fill();g.shadowBlur=0;
 p.lx.textContent='← '+p.xl()+' →';p.ly.textContent=p.yl()+' ↑';}
let padRaf=0;function drawPads(){if(padRaf)return;padRaf=requestAnimationFrame(()=>{padRaf=0;PADS.forEach(drawPad);});}
function resizePads(){PADS.forEach(p=>sizeCanvas(p.cv));drawPads();}
/* ============ SCOPE ============ */
const scope=$('scope'),sg=scope.getContext('2d');let td,fd;
function drawScope(){requestAnimationFrame(drawScope);if(D.hidden)return;const W=scope.width,Hh=scope.height;sg.fillStyle='rgba(6,4,3,.42)';sg.fillRect(0,0,W,Hh);
 if(lastViz&&performance.now()-lastViz>400&&(vizPos.a!=null)){onViz({t:'viz',n:0});}
 if(!analyser)return;if(!td){td=new Float32Array(analyser.fftSize);fd=new Uint8Array(analyser.frequencyBinCount);}
 analyser.getByteFrequencyData(fd);const bars=96,bw=W/bars;
 for(let i=0;i<bars;i++){const ix=Math.floor(Math.pow(i/bars,2)*fd.length*.7),v=fd[ix]/255;sg.fillStyle=`rgba(255,90,46,${.07+v*.3})`;sg.fillRect(i*bw,Hh-v*Hh*.9,bw-1,v*Hh*.9);}
 analyser.getFloatTimeDomainData(td);let st=0;for(let i=1;i<td.length/2;i++){if(td[i-1]<0&&td[i]>=0){st=i;break;}}const n=Math.floor(td.length/2);
 sg.lineWidth=2*(W/scope.clientWidth||1);sg.strokeStyle='#ffb894';sg.shadowColor='#ff5a2e';sg.shadowBlur=12;sg.beginPath();
 for(let i=0;i<n;i++){const x=i/n*W,y=Hh/2-td[st+i]*Hh*.42;i?sg.lineTo(x,y):sg.moveTo(x,y);}sg.stroke();sg.shadowBlur=0;}
function resize(){sizeCanvas(scope);redrawAll();}
window.addEventListener('resize',resize);
/* ============ START ============ */
buildPresetSel('f1');renderFxRack();loadPreset('f1');
requestAnimationFrame(()=>{resize();drawScope();});
setTimeout(resize,400);
if(typeof ResizeObserver!=='undefined'){let roRaf=0;const ro=new ResizeObserver(()=>{if(roRaf)return;roRaf=requestAnimationFrame(()=>{roRaf=0;redrawAll();});});ro.observe(SR.querySelector('.app'));}
/* ---- Castle Danger Studio connection: abyss runs inside the studio. Standalone-only parts (recording, export, Send to Conjure, its own layer studio) are hidden; the studio does those. ---- */
const __cdsOn=noteOn,__cdsOff=noteOff;
noteOn=function(n,v){{const s0=H.__studio;if(s0&&s0.map)n=s0.map(n)}__cdsOn(n,v);const s=H.__studio;if(s&&s.onNote)try{s.onNote("on",n,v==null?.85:v)}catch(e){}};
noteOff=function(n){{const s0=H.__studio;if(s0&&s0.map)n=s0.map(n)}__cdsOff(n);const s=H.__studio;if(s&&s.onNote)try{s.onNote("off",n)}catch(e){}};
(function(){const st=D.createElement("style");st.textContent=".lead,.vol-warn,.soundgate,.js-rec,#takes,.hazard,#impBtn,#expBtn,#wavModal{display:none!important}main.app{z-index:2}";SR.appendChild(st);SR.addEventListener("pointerdown",()=>{try{ensureAudio()}catch(e){}},true);})();

/* compact studio layout for Abyss: fits the editor pane, sections fold like an accordion (tabs when space is short) */
(function(){
 const A=SR.querySelector('main.app');if(!A||A.__abc)return;A.__abc=1;A.classList.add('ab-c');
 const q=s=>SR.querySelector(s),mk=(t,c)=>{const e=D.createElement(t);if(c)e.className=c;return e;};
 const K='.ab-b .knob';
 const css=[
 "main.app.ab-c{display:flex!important;flex-direction:column!important;height:var(--abh,620px)!important;min-height:0!important;max-width:none!important;padding:6px 10px!important;gap:5px!important;box-sizing:border-box!important;overflow:hidden!important}",
 ".ab-c>header.plug-hd,.ab-c>#stepnav,.ab-c>details.step,.ab-c>p{display:none!important}",
 ".ab-wrap{display:flex;flex-direction:column;gap:5px;flex:1 1 auto;min-height:0}",
 ".ab-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;flex:0 0 auto}",
 ".ab-top .bar.presets{margin:0!important;padding:0!important;flex-wrap:nowrap!important;gap:6px!important;display:flex!important;align-items:center!important}",
 ".ab-top .bar.presets .btn,.ab-top .bar.presets select{height:30px!important;min-height:0!important;padding:0 10px!important;font-size:13px!important;margin:0!important}",
 ".ab-top .bar.presets select{width:190px!important}",
 ".ab-top .srcbar{display:flex!important;align-items:center!important;gap:6px!important;margin:0 0 0 auto!important;padding:0!important;min-width:0;flex:1 1 300px}",
 ".ab-top .srcbar .rl{display:none!important}",
 ".ab-top .srcbar .chips{display:flex!important;flex-wrap:wrap!important;gap:3px!important;justify-content:flex-end;margin:0!important}",
 ".ab-top .msrc{font-size:10px!important;padding:1px 6px!important;height:20px!important;line-height:18px!important;margin:0!important}",
 ".ab-acc{display:flex;flex-direction:column;gap:4px;flex:1 1 auto;min-height:0}",
 ".ab-sec{display:flex;flex-direction:column;min-height:0;flex:0 0 auto;border:1px solid rgba(255,96,44,.2);border-radius:6px;background:rgba(0,0,0,.28)}",
 ".ab-sec.open{flex:1 1 auto}",
 ".ab-h{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;padding:4px 12px;font:600 12px/1.25 Oswald,'Arial Narrow',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#f3dccb}",
 ".ab-h small{font:400 11px/1.2 'Courier Prime',monospace;letter-spacing:0;text-transform:none;opacity:.6}",
 ".ab-h i{margin-left:auto;font-style:normal;color:#ff6a2b;transition:transform .2s}",
 ".ab-sec.open>.ab-h i{transform:rotate(180deg)}",
 ".ab-h:focus-visible{outline:2px solid #ff6a2b;outline-offset:-2px}",
 "@media (hover:hover){.ab-h:hover{background:rgba(255,96,44,.09)}}",
 ".ab-b{display:none;flex:1 1 auto;min-height:0;padding:4px 6px 6px;gap:6px;overflow:auto}",
 ".ab-sec.open>.ab-b{display:flex}",
 ".ab-tabs .ab-acc{display:grid!important;grid-template-columns:repeat(var(--abn,8),minmax(0,1fr));grid-template-rows:auto minmax(0,1fr);gap:4px}",
 ".ab-tabs .ab-sec{display:contents!important}",
 ".ab-tabs .ab-h{border:1px solid rgba(255,96,44,.2);border-radius:6px;background:rgba(0,0,0,.28);padding:4px 6px;justify-content:center;letter-spacing:.08em;font-size:11px}",
 ".ab-tabs .ab-h small,.ab-tabs .ab-h i{display:none}",
 ".ab-tabs .ab-sec.open>.ab-h{background:rgba(255,96,44,.22);color:#fff;border-color:rgba(255,96,44,.6)}",
 ".ab-tabs .ab-sec.open>.ab-b{grid-column:1/-1;grid-row:2;border:1px solid rgba(255,96,44,.2);border-radius:6px;background:rgba(0,0,0,.28)}",
 ".ab-b .panel{flex:1 1 0!important;min-width:0!important;width:auto!important;height:auto!important;margin:0!important;padding:5px 8px!important;overflow:hidden!important;box-sizing:border-box!important}",
 ".ab-b .ttl{font-size:12px!important;height:auto!important;line-height:1.25!important;margin:0 0 3px!important;padding:0!important}",
 ".ab-b .ctrls,.ab-b #macroRow{display:flex!important;flex-wrap:nowrap!important;gap:3px 5px!important;align-items:flex-start!important;justify-content:flex-start!important;margin:0!important;padding:0!important;min-width:0}",
 K+"{flex:1 1 0!important;width:auto!important;min-width:36px!important;max-width:62px!important;padding:0!important;margin:0!important}",
 K+" .kring{width:min(36px,100%)!important;height:auto!important;aspect-ratio:1;margin:0 auto!important}",
 K+".big .kring{width:min(44px,100%)!important}",
 K+" .kv{font-size:10px!important;line-height:1.15!important;margin:1px 0 0!important}",
 K+" .kl{font-size:9.5px!important;line-height:1.15!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
 ".ab-b .sel{flex:1.6 1 0!important;width:auto!important;min-width:64px!important;max-width:150px!important;margin:0!important;padding:0!important}",
 ".ab-b .sel label{font-size:9.5px!important;margin:0 0 2px!important}",
 ".ab-b .sel select{width:100%!important;font-size:12px!important;padding:2px 6px!important;height:26px!important;margin:0!important}",
 ".ab-b .osc-hd{display:flex!important;align-items:center!important;gap:6px!important;margin:0 0 3px!important;padding:0!important;min-height:0!important;flex-wrap:nowrap}",
 ".ab-b .osc-hd .btn{height:24px!important;min-height:0!important;padding:0 8px!important;font-size:11px!important;margin:0!important;line-height:22px!important}",
 ".ab-b .osc-hd .sel{flex:0 1 220px!important;max-width:220px!important;display:flex!important;align-items:center!important;gap:6px}",
 ".ab-b .osc-hd .sel label{margin:0!important}",
 ".ab-b .btn.sm,.ab-b .tabs .btn{height:22px!important;min-height:0!important;padding:0 7px!important;font-size:10.5px!important;line-height:20px!important;margin:0!important}",
 ".ab-b .box{margin:0!important;height:auto!important;min-height:0!important}",
 ".ab-b .box canvas{width:100%!important;height:100%!important;display:block}",
 /* perform */
 ".ab-b>.box.screen{flex:1.3 1 0!important;min-width:0!important}",
 ".ab-b>.panel.macros{flex:0 0 auto!important}",
 ".ab-b .mwrap{display:flex!important;flex-direction:column!important;align-items:center!important;gap:2px!important;width:62px!important;margin:0!important}",
 ".ab-b .mwrap .knob{max-width:62px!important;width:62px!important;flex:0 0 auto!important}",
 ".ab-b .mwrap .msrc{font-size:9px!important;padding:0 4px!important;height:16px!important;line-height:14px!important}",
 ".ab-b>.box.xy{flex:1 1 0!important;min-width:0!important}",
 /* oscillators: table on the left, knobs on the right */
 ".ab-b .panel.osc{display:grid!important;grid-template-columns:minmax(160px,30%) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) minmax(0,1fr);grid-template-areas:'hd hd' 'wt main' 'wt more';column-gap:10px;row-gap:2px}",
 ".ab-b .panel.osc>.osc-hd{grid-area:hd}.ab-b .panel.osc>.box.wt{grid-area:wt}.ab-b .panel.osc>.ctrls.main{grid-area:main}.ab-b .panel.osc>.ctrls:not(.main){grid-area:more}",
 ".ab-b .wt-name,.ab-b .wt-pos{font-size:9px!important}",
 /* filter */
 ".ab-b #filterPanel{display:grid!important;grid-template-columns:minmax(200px,38%) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);grid-template-areas:'hd hd' 'fd kn';column-gap:10px}",
 ".ab-b #filterPanel>.osc-hd{grid-area:hd}.ab-b #filterPanel>.box.fd{grid-area:fd}.ab-b #filterPanel>.ctrls{grid-area:kn;align-self:center}",
 ".ab-b .route{display:flex!important;align-items:center;gap:3px;margin:0 0 0 6px!important}",
 /* env + lfo */
 ".ab-b #envPanel,.ab-b #lfoPanel{display:grid!important;grid-template-columns:minmax(140px,40%) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);grid-template-areas:'ttl tabs' 'box kn';column-gap:8px;row-gap:3px}",
 ".ab-b #envPanel>.ttl,.ab-b #lfoPanel>.ttl{grid-area:ttl}.ab-b #envPanel>.tabs,.ab-b #lfoPanel>.tabs{grid-area:tabs;display:flex;gap:3px;flex-wrap:wrap;margin:0!important}",
 ".ab-b #envPanel>.box,.ab-b #lfoPanel>.box{grid-area:box}.ab-b #envPanel>.ctrls,.ab-b #lfoPanel>.ctrls{grid-area:kn;align-self:center;flex-wrap:wrap!important}",
 /* mod matrix */
 ".ab-b .panel.mmp{display:flex!important;flex-direction:column!important}",
 ".ab-b #mm{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(440px,1fr));gap:3px 10px;overflow:auto;flex:1 1 auto;min-height:0;align-content:start;margin:0!important;height:auto!important;max-height:none!important}",
 ".ab-b .mmrow{display:flex!important;align-items:center!important;gap:5px!important;height:auto!important;min-height:0!important;padding:2px 4px!important;margin:0!important}",
 ".ab-b .mmrow select{height:24px!important;font-size:11px!important;padding:0 4px!important;margin:0!important;min-width:0;flex:1 1 0}",
 ".ab-b .mmrow input[type=range]{flex:1 1 0;min-width:50px;margin:0!important}",
 ".ab-b .mmrow output{font-size:10px!important;min-width:36px}",
 ".ab-b .mmbar{margin:3px 0 0!important;padding:0!important;gap:6px}",
 ".ab-b .mmbar .btn{height:24px!important;min-height:0!important;padding:0 10px!important;font-size:11px!important;line-height:22px!important}",
 /* fx rack */
 ".ab-b #fxRack{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;flex:1 1 auto;min-height:0;margin:0!important;align-content:stretch}",
 ".ab-b #fxRack>.panel{padding:4px 6px!important}",
 ".ab-b .fxmv{display:flex;gap:2px;margin-left:auto}",
 /* dock */
 ".ab-c .dock{position:static!important;flex:0 0 auto!important;margin:0!important;padding:0!important;bottom:auto!important;box-shadow:none!important}",
 ".ab-c .dock .inner{display:flex!important;align-items:stretch!important;gap:8px!important;padding:0!important;margin:0!important;max-width:none!important}",
 ".ab-c .dock .bar{display:grid!important;grid-template-columns:1fr 1fr 1fr;align-content:center;gap:4px!important;margin:0!important;padding:0!important;flex:0 0 auto!important;width:auto!important}",
 ".ab-c .dock .bar .btn,.ab-c .dock .bar .oct{height:26px!important;min-height:0!important;padding:0 8px!important;font-size:11px!important;margin:0!important;line-height:26px!important}",
 ".ab-c .dock #kb{flex:1 1 auto!important;height:68px!important;margin:0!important}",
 ".ab-c .kb .wk{height:68px!important}.ab-c .kb .bk{height:42px!important}",
 ".ab-c .cds-dot{bottom:7px!important;width:7px!important;height:7px!important}.ab-c .bk .cds-dot{bottom:5px!important}",
 ".ab-tabs .dock #kb,.ab-tabs .kb .wk{height:58px!important}.ab-tabs .kb .bk{height:35px!important}",".ab-top .srcbar .chips{flex-wrap:nowrap!important;overflow:hidden}",".ab-top .msrc{font-size:9px!important;padding:0 4px!important;letter-spacing:.02em!important}",".ab-xt .ab-b .panel.osc{grid-template-columns:minmax(120px,20%) auto minmax(0,1fr)!important;grid-template-rows:auto minmax(0,1fr)!important;grid-template-areas:'hd hd hd' 'wt main more'!important}",".ab-xt .ab-b .panel.osc>.ctrls{align-self:center}",".ab-xt .ab-b .panel.sub,.ab-xt .ab-b .panel.noise,.ab-xt .ab-b #voicePanel,.ab-xt .ab-b #fxRack>.panel{display:flex!important;flex-direction:row!important;align-items:center!important;gap:6px!important}",".ab-xt .ab-b .panel.sub>.osc-hd,.ab-xt .ab-b .panel.noise>.osc-hd,.ab-xt .ab-b #fxRack>.panel>.osc-hd{flex:0 0 auto;flex-direction:column!important;align-items:stretch!important;margin:0!important}",".ab-xt .ab-b #voicePanel>.ttl{flex:0 0 auto;writing-mode:vertical-rl;transform:rotate(180deg);margin:0!important}",".ab-xt .ab-b #fxRack{grid-template-columns:repeat(4,minmax(0,1fr))!important;grid-auto-rows:minmax(0,1fr)}",".ab-xt .ab-b #filterPanel{grid-template-areas:'hd kn' 'fd kn'!important;grid-template-columns:minmax(260px,40%) minmax(0,1fr)!important}",".ab-xt .ab-b .mwrap .msrc{display:none!important}",".ab-xt .ab-b #envPanel,.ab-xt .ab-b #lfoPanel{grid-template-areas:'ttl kn' 'tabs kn' 'box kn'!important;grid-template-rows:auto auto minmax(0,1fr)!important;grid-template-columns:minmax(150px,38%) minmax(0,1fr)!important}",".ab-xt .ab-b .knob .kring{width:min(30px,100%)!important}",".ab-xt .ab-b .knob.big .kring{width:min(34px,100%)!important}",".ab-xt .ab-b .knob .kv{font-size:9.5px!important;margin:0!important;line-height:1.1!important}",".ab-xt .ab-b .knob .kl{line-height:1.1!important}",".ab-xt .ab-b .panel{padding:3px 6px!important}",".ab-xt .ab-b .osc-hd .sel select{height:22px!important}",".ab-xt .ab-b .osc-hd .btn{height:22px!important;line-height:20px!important}",".ab-xt .ab-b{padding:3px 5px 4px!important;gap:5px!important}",".ab-xt .dock #kb,.ab-xt .kb .wk{height:52px!important}.ab-xt .kb .bk{height:32px!important}",".ab-xt .dock .bar .btn,.ab-xt .dock .bar .oct{height:22px!important;line-height:22px!important}",".ab-xt .ab-b #fxRack .knob{position:relative;min-width:30px!important}",".ab-xt .ab-b #fxRack .knob .kv{position:absolute;left:50%;top:-2px;transform:translate(-50%,-100%);background:#140c08;border:1px solid rgba(255,96,44,.5);border-radius:4px;padding:1px 4px;white-space:nowrap;z-index:5;display:none}",".ab-xt .ab-b #fxRack .knob:hover .kv,.ab-xt .ab-b #fxRack .knob:focus .kv,.ab-xt .ab-b #fxRack .knob:active .kv{display:block}",".ab-xt .ab-b #fxRack .sel{min-width:54px!important}",".ab-xt .ab-b #fxRack .sel label{display:none!important}",".ab-xt .ab-b #fxRack .btn:not(.sm):not(.pw){font-size:9px!important;padding:0 4px!important;height:22px!important;line-height:20px!important;min-height:0!important;width:auto!important}",".ab-xt .ab-b #fxRack>.panel{overflow:visible!important}",".ab-xt .ab-b #fxRack{overflow:visible!important}",".ab-xt .ab-b #fxRack{grid-template-columns:repeat(7,minmax(0,1fr))!important;grid-auto-rows:auto!important;grid-template-rows:minmax(0,1fr)!important}",".ab-xt .ab-b #fxRack>.panel{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:2px!important}",".ab-xt .ab-b #fxRack>.panel>.osc-hd{flex-direction:row!important;align-items:center!important}",".ab-xt .ab-b #fxRack>.panel>.osc-hd .btn.pw{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:10px!important;padding:0 5px!important}",".ab-xt .ab-b #fxRack .ctrls{flex-wrap:wrap!important;gap:1px 2px!important;justify-content:space-around!important}",".ab-xt .ab-b #fxRack .knob{flex:0 0 31%!important;max-width:31%!important;min-width:0!important}",".ab-xt .ab-b #fxRack .sel{flex:0 0 64%!important;max-width:64%!important;min-width:0!important}",".ab-xt .ab-b #fxRack .knob .kl{font-size:8.5px!important}",".ab-xt .ab-b #fxRack .ctrls>.btn{flex:0 0 31%!important;max-width:31%!important}"
 ].join('');
 const st2=mk('style');st2.id='ab-compact';st2.textContent=css;SR.appendChild(st2);
 const wrap=mk('div','ab-wrap'),top=mk('div','ab-top'),acc=mk('div','ab-acc');wrap.append(top,acc);
 const dock=q('.dock');if(dock)A.insertBefore(wrap,dock);else A.appendChild(wrap);
 const pb=q('.bar.presets');if(pb)top.appendChild(pb);
 const sb=q('.srcbar');if(sb)top.appendChild(sb);
 const SECS=[
  ['perf','Perform','scope, macros, XY pads',[q('.box.screen'),q('.panel.macros')].concat([...SR.querySelectorAll('section.pads>*')])],
  ['osca','Osc A','wavetable A',[q('.panel.osc-a')]],
  ['oscb','Osc B','wavetable B',[q('.panel.osc-b')]],
  ['sub','Sub & Noise','sub, noise, voicing',[q('.panel.sub'),q('.panel.noise'),q('#voicePanel')]],
  ['filt','Filter','filter and routing',[q('#filterPanel')]],
  ['mod','Env & LFO','envelopes, LFOs',[q('#envPanel'),q('#lfoPanel')]],
  ['mm','Mod Matrix','modulation slots',[q('.panel.mmp')]],
  ['fx','FX','effects rack',[q('#fxRack')]]];
 A.style.setProperty('--abn',SECS.length);
 let open='perf';try{open=localStorage.getItem('cds-ab-acc')||'perf';}catch(e){}
 const secs=[];
 const redraw=()=>requestAnimationFrame(()=>{try{redrawAll();}catch(e){}try{resizePads();}catch(e){}});
 const show=k=>{secs.forEach(s=>{const on=s.k===k;s.el.classList.toggle('open',on);s.h.setAttribute('aria-expanded',on?'true':'false');});open=k;try{localStorage.setItem('cds-ab-acc',k);}catch(e){}redraw();};
 SECS.forEach(([k,name,sub,els])=>{
  const s=mk('section','ab-sec'),h=mk('button','ab-h'),b=mk('div','ab-b');h.type='button';
  h.innerHTML=name+' <small>'+sub+'</small><i>&#9662;</i>';
  els.forEach(e=>{if(e)b.appendChild(e);});s.append(h,b);acc.appendChild(s);
  h.addEventListener('click',()=>show(k));secs.push({k,el:s,h});
 });
 if(!secs.some(s=>s.k===open))open='perf';show(open);
 let obs=null,obsBox=null;
 const fit=()=>{const ci=H.parentElement,slot=ci&&ci.assignedSlot,box=slot&&slot.parentElement;
  if(box&&box!==obsBox&&window.ResizeObserver){try{if(obs)obs.disconnect();obs=new ResizeObserver(()=>fit());obs.observe(box);obsBox=box;}catch(e){}}
  const h=box?box.clientHeight:0;if(h>120){A.classList.toggle('ab-tabs',h<680);A.classList.toggle('ab-xt',h<330);const v=(h-2)+'px';if(A.style.getPropertyValue('--abh')!==v){A.style.setProperty('--abh',v);redraw();}}};
 fit();setTimeout(fit,60);setTimeout(fit,400);setInterval(()=>{if(H.isConnected)fit();},1500);
 window.addEventListener('resize',fit);
})();

H.__studio={id:"abyss",
 factoryList:function(){const used=new Set(),out=FGROUPS.map(([g,ns])=>{ns.forEach(n=>used.add(n));return [g,ns.filter(n=>FACTORY.some(p=>p[0]===n))]}).filter(x=>x[1].length),rest=FACTORY.map(p=>p[0]).filter(n=>!used.has(n));if(rest.length)out.push(['More',rest]);return out;},
 presetPatch:function(n){const f=FACTORY.find(p=>p[0]===n);return f?{params:JSON.parse(JSON.stringify(f[1])),name:f[0]}:null},
 getPatch:function(){return {params:JSON.parse(JSON.stringify(patchData())),name:patchName.textContent||"Abyss"};},
 setPatch:function(x){if(!x||!x.params)return;try{presetSel.value="x";}catch(e){}applyPatch(JSON.parse(JSON.stringify(x.params)),x.name||"Studio patch");},
 noteOn:function(n,v){__cdsOn(n,v==null?.85:v);},noteOff:function(n){__cdsOff(n);},allOff:function(){releaseAll();},
 render:async function(notes,secs){
  const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OAC)throw new Error("This browser cannot render audio.");
  const sr=48000,total=Math.ceil(sr*Math.min(900,secs+tailLen()+.2)/128)*128;
  const proc=makeProc(sr);proc.msg({t:"params",P:JSON.parse(JSON.stringify(P)),S:SPEC});
  for(const X of ["a","b"]){const t=getTable(P[X+"Tab"]);proc.msg({t:"table",slot:X,data:t.data,frames:t.F});}
  const ev=[];notes.forEach(n=>{ev.push([Math.round(n.t*sr),1,n.m,n.v==null?.85:n.v]);ev.push([Math.round((n.t+Math.max(.01,n.d))*sr),0,n.m,0]);});
  ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const DL=new Float32Array(total),DR=new Float32Array(total);let t0=performance.now(),ei=0;
  for(let o=0;o<total;o+=128){while(ei<ev.length&&ev[ei][0]<o+128){const e=ev[ei++];proc.msg(e[1]?{t:"on",note:e[2],vel:e[3]}:{t:"off",note:e[2]});}
   proc.process([],[[DL.subarray(o,o+128),DR.subarray(o,o+128)]]);if(performance.now()-t0>40){await new Promise(r=>setTimeout(r,0));t0=performance.now();}}
  const oc=new OAC(2,total,sr),ab=oc.createBuffer(2,total,sr);ab.getChannelData(0).set(DL);ab.getChannelData(1).set(DR);const src=oc.createBufferSource();src.buffer=ab;
  const sv={ctx,node,FX,fxIn,master,limiter,analyser,recNode};
  try{ctx=oc;node=src;buildFX(true);}finally{({ctx,node,FX,fxIn,master,limiter,analyser,recNode}=sv);}
  src.start(0);return await oc.startRendering();}
};
H.__abyss={get P(){return P},setParam,loadPreset,ensureAudio,noteOn,noteOff,FACTORY,get ctx(){return ctx},getTable,WORKLET,SPEC};
}
function bootErr(H,e){try{const box=document.createElement('div');box.setAttribute('role','alert');box.style.cssText='margin:10px;padding:12px 14px;border:1px solid #e0582f;background:#1a0b07;color:#f2d79c;font:14px/1.45 system-ui,sans-serif';
 const ln=String(e&&e.stack||'').split('\n').filter(s=>/abyss/.test(s))[0]||'';box.textContent='Abyss hit a problem while starting: '+(e&&e.message||e)+(ln?' — '+ln.trim().slice(0,160):'')+'. Please send this message to Castle Danger.';
 (H.shadowRoot||H).insertBefore(box,(H.shadowRoot||H).firstChild);}catch(_){}}
function init(){Array.prototype.forEach.call(document.querySelectorAll('.cdm-abyss'),H=>{try{boot(H);}catch(e){bootErr(H,e);}});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
