/* Abyss voice engine (AudioWorklet). Castle Danger Music Company. */
const N=2048,NM=N-1,L=11,CR=32;
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function normv(s,v){if(s.log)return Math.log(v/s.min)/Math.log(s.max/s.min);const t=(v-s.min)/(s.max-s.min);return s.pw?Math.pow(clamp(t,0,1),1/s.pw):t;}
function denormv(s,n){n=clamp(n,0,1);if(s.log)return s.min*Math.pow(s.max/s.min,n);return s.min+(s.max-s.min)*(s.pw?Math.pow(n,s.pw):n);}
const SYNC=[0,32,16,8,4,2,1,.5,.25,.125,3,1.5,.75,8/3,4/3,2/3,1/3,1/6];
const VOW=[[800,1150,2900],[400,1600,2700],[350,2300,3000],[450,800,2830],[325,700,2530]];
function svfC(fc,res,sr){const g=Math.tan(Math.PI*clamp(fc,10,sr*.49)/sr),k=2-1.96*clamp(res,0,1);const a1=1/(1+g*(g+k));return [a1,g*a1,g*g*a1,k];}
class SVF{constructor(){this.i1=0;this.i2=0}
 run(v0,c){const v3=v0-this.i2,v1=c[0]*this.i1+c[1]*v3,v2=this.i2+c[1]*this.i1+c[2]*v3;this.i1=2*v1-this.i1;this.i2=2*v2-this.i2;this.lp=v2;this.bp=v1;this.hp=v0-c[3]*v1-v2;return v2;}
 reset(){this.i1=this.i2=0}}
function lfoShape(sh,ph,v){switch(sh){
 case 0:return .5-.5*Math.cos(TAU*ph);
 case 1:return ph<.5?ph*2:2-ph*2;
 case 2:return ph;
 case 3:return 1-ph;
 case 4:return ph<.5?1:0;
 case 5:return v.sh;
 case 6:{const t=.5-.5*Math.cos(Math.PI*ph);return v.sh0+(v.sh-v.sh0)*t;}
 case 7:{const x=ph<.5?ph*2:2-ph*2;return x*x*x;}
 }return 0;}
class Env{constructor(){this.st=0;this.t=0;this.v=0;this.from=0}
 on(){this.st=1;this.t=0;this.from=this.v}
 off(){if(this.st&&this.st<5){this.st=5;this.t=0;this.from=this.v}}
 step(dt,a,h,d,s,r){
  switch(this.st){
  case 0:this.v=0;break;
  case 1:this.t+=dt;if(this.t>=a){this.st=2;this.t=0;this.v=1}else this.v=this.from+(1-this.from)*(this.t/a);break;
  case 2:this.t+=dt;this.v=1;if(this.t>=h){this.st=3;this.t=0}break;
  case 3:{this.t+=dt;if(this.t>=d){this.st=4;this.v=s}else{const x=1-this.t/d;this.v=s+(1-s)*x*x*x}}break;
  case 4:this.v=s;break;
  case 5:{this.t+=dt;if(this.t>=r){this.st=0;this.v=0}else{const x=1-this.t/r;this.v=this.from*x*x*x}}break;
  }return this.v;}}
function warpPh(mode,amt,p){switch(mode){
 case 1:{const r=1+amt*7;const q=p*r;return q-Math.floor(q);}
 case 2:{const x=p*2-1,e=1+amt*3,y=Math.sign(x)*Math.pow(Math.abs(x),e);return (y+1)*.5;}
 case 3:{const x=p*2-1,e=1/(1+amt*3),y=Math.sign(x)*Math.pow(Math.abs(x),e);return (y+1)*.5;}
 case 4:{const w=1-amt*.96;return p<w?p/w:-1;}
 case 5:{const e=1+amt*4;return Math.pow(p,e);}
 case 6:{const e=1/(1+amt*4);return Math.pow(p,e);}
 case 7:{const m=p<.5?p*2:(1-p)*2;return p+(m*.5-p)*amt;}
 case 8:{if(amt<.001)return p;const st=Math.pow(2,9-amt*7.5);return Math.floor(p*st)/st;}
 }return p;}
function fold(v){v=(v+1)*.25;v-=Math.floor(v);return 1-4*Math.abs(v-.5);}
class Voice{
 constructor(sr){
  this.sr=sr;this.on=false;this.note=60;this.vel=1;this.age=0;
  this.envs=[new Env(),new Env(),new Env()];
  this.lph=[0,0,0,0];this.lv=[0,0,0,0];this.lst=[{sh:Math.random(),sh0:0},{sh:Math.random(),sh0:0},{sh:Math.random(),sh0:0},{sh:Math.random(),sh0:0}];this.lt=0;
  this.pa=new Float64Array(8);this.pb=new Float64Array(8);this.ps=0;
  this.fl=[new SVF(),new SVF(),new SVF(),new SVF()];
  this.ff=[];for(let i=0;i<6;i++)this.ff.push(new SVF());
  this.cb=[new Float32Array(4096),new Float32Array(4096)];this.cw=0;
  this.pk=[0,0,0,0,0,0,0];this.br=[0,0];this.rnd=0;this.pitch=60;this.target=60;this.glideT=0;
  this.lastB=0;this.lastA=0;this.ampPrev=0;this.prev={};
  this.UA={inc:new Float64Array(8),gl:new Float32Array(8),gr:new Float32Array(8)};this.UB={inc:new Float64Array(8),gl:new Float32Array(8),gr:new Float32Array(8)};this.vz={a:0,b:0,c:0,r:0,vals:null};
 }
}
class Abyss extends AudioWorkletProcessor{
 constructor(){
  super();this.sr=sampleRate;this.P=null;this.S=null;this.tabs={a:null,b:null};
  this.voices=[];for(let i=0;i<16;i++)this.voices.push(new Voice(this.sr));
  this.ageC=0;this.held=[];this.lastNote=-1;this.glph=[0,0,0,0];this.vizC=0;this.mods=[];this.modDst={};
  this.port.onmessage=e=>this.msg(e.data);
 }
 msg(m){
  if(m.t==='params'){this.P=m.P;if(m.S)this.S=m.S;this.prepMods();}
  else if(m.t==='table'){this.tabs[m.slot]={d:m.data,F:m.frames};}
  else if(m.t==='on')this.noteOn(m.note,m.vel);
  else if(m.t==='off')this.noteOff(m.note);
  else if(m.t==='panic'){this.held=[];for(const v of this.voices){v.on=false;for(const e of v.envs){e.st=0;e.v=0}}}
  else if(m.t==='release'){this.held=[];for(const v of this.voices)if(v.on)v.envs.forEach(e=>e.off());}
 }
 prepMods(){const P=this.P;this.mods=[];this.modDst={};if(!P||!P.mods)return;
  for(const m of P.mods){if(!m||!m.src||!m.dst||!this.S[m.dst]||!m.amt)continue;this.mods.push(m);(this.modDst[m.dst]=this.modDst[m.dst]||[]).push(m);}}
 alloc(){let best=null;const lim=this.P?clamp(this.P.voices|0,1,16):8;
  let act=0;for(let i=0;i<16;i++)if(this.voices[i].on)act++;
  for(let i=0;i<lim;i++){const v=this.voices[i];if(!v.on)return v;}
  for(let i=0;i<lim;i++){const v=this.voices[i];if(v.envs[0].st===5&&(!best||v.age<best.age))best=v;}
  if(best)return best;
  for(let i=0;i<lim;i++){const v=this.voices[i];if(!best||v.age<best.age)best=v;}
  return best;}
 startVoice(v,note,vel,retrig){
  const P=this.P;v.note=note;v.vel=vel;v.age=++this.ageC;v.target=note;
  const g=P.glide||0;
  if(!v.on||retrig){
   v.pitch=(g>0&&this.lastNote>=0)?this.lastNote:note;
   v.rnd=Math.random();
   for(let i=0;i<8;i++){v.pa[i]=(P.aPhase+P.aRand*Math.random())%1;v.pb[i]=(P.bPhase+P.bRand*Math.random())%1;}
   v.ps=0;
   for(let k=0;k<4;k++){const mode=P['l'+(k+1)+'Mode'];v.lph[k]=mode==='free'?this.glph[k]:0;const s=v.lst[k];s.sh0=s.sh;s.sh=Math.random();}
   v.lt=0;v.fl.forEach(f=>f.reset());v.ff.forEach(f=>f.reset());v.cb[0].fill(0);v.cb[1].fill(0);
   if(!v.on){v.ampPrev=0;v.envs.forEach(e=>{e.v=0});}
   v.envs.forEach(e=>e.on());
  }
  v.glideT=g;v.on=true;this.lastNote=note;
 }
 noteOn(note,vel){if(!this.P)return;const P=this.P;
  this.held=this.held.filter(n=>n!==note);this.held.push(note);
  if(P.poly==='poly'){
   for(const v of this.voices)if(v.on&&v.note===note&&v.envs[0].st<5){this.startVoice(v,note,vel,true);return;}
   this.startVoice(this.alloc(),note,vel,true);
  }else{
   const v=this.voices[0];for(let i=1;i<16;i++)this.voices[i].on=false;
   const legato=P.poly==='legato'&&v.on&&v.envs[0].st>0&&v.envs[0].st<5;
   this.startVoice(v,note,vel,!legato);
  }}
 noteOff(note){if(!this.P)return;const P=this.P;this.held=this.held.filter(n=>n!==note);
  if(P.poly==='poly'){for(const v of this.voices)if(v.on&&v.note===note&&v.envs[0].st<5)v.envs.forEach(e=>e.off());}
  else{const v=this.voices[0];if(!v.on||v.note!==note)return;
   if(this.held.length){const n=this.held[this.held.length-1];v.note=n;v.target=n;v.glideT=P.glide||0;if(!(P.glide>0))v.pitch=n;}
   else v.envs.forEach(e=>e.off());}}
 mv(v,id,src){const P=this.P,list=this.modDst[id];if(!list)return P[id];const s=this.S[id];let n=normv(s,P[id]);
  for(const m of list){let x=src[m.src];if(x===undefined)continue;if(m.bi)x=x*2-1;n+=m.amt*x;}
  return denormv(s,n);}
 tabRead(tb,pos,lev,ph){const F=tb.F,d=tb.d;const fi=clamp(pos,0,1)*(F-1);let f0=fi|0;if(f0>=F-1)f0=F-2<0?0:F-2;const fr=F>1?fi-f0:0;const f1=F>1?f0+1:0;
  const x=ph*N;const i0=x|0,t=x-i0,i1=(i0+1)&NM,j0=i0&NM;
  const b0=(f0*L+lev)*N,b1=(f1*L+lev)*N;
  const a=d[b0+j0]+(d[b0+i1]-d[b0+j0])*t,b=d[b1+j0]+(d[b1+i1]-d[b1+j0])*t;return a+(b-a)*fr;}
 process(ins,outs){
  const out=outs[0],oL=out[0],oR=out[1]||out[0],n=oL.length;
  const P=this.P;if(!P){return true;}
  const sr=this.sr,dtB=CR/sr;
  const bpm=P.bpm||120;
  // global LFO phases
  for(let k=0;k<4;k++){const r=this.lfoRate(k+1,P.bpm);this.glph[k]=(this.glph[k]+r*n/sr)%1;}
  let active=0,viz=null;this.vizNow=this.vizC+1>=12;
  for(const v of this.voices){if(!v.on)continue;active++;
   for(let b0=0;b0<n;b0+=CR){if(!v.on)break;this.block(v,oL,oR,b0,Math.min(CR,n-b0),dtB);}
   if(v.on&&(!viz||v.age>viz.age))viz=v;}
  if(++this.vizC>=12){this.vizC=0;
   if(viz&&viz.vz)this.port.postMessage({t:'viz',a:viz.vz.a,b:viz.vz.b,c:viz.vz.c,r:viz.vz.r,l:viz.lv.slice(),e:[viz.envs[0].v,viz.envs[1].v,viz.envs[2].v],n:active,vals:viz.vz.vals});
   else this.port.postMessage({t:'viz',n:0});}
  return true;}
 lfoRate(k,bpm){const P=this.P;const s=P['l'+k+'Sync']|0;if(s>0)return (bpm/60)/SYNC[s];return P['l'+k+'Rate'];}
 block(v,oL,oR,b0,cnt,dt){
  const P=this.P,sr=this.sr;
  // ---- modulation sources
  const e1=v.envs[0].step(dt*cnt/CR,P.e1A,P.e1H,P.e1D,P.e1S,P.e1R);
  const e2=v.envs[1].step(dt*cnt/CR,P.e2A,P.e2H,P.e2D,P.e2S,P.e2R);
  const e3=v.envs[2].step(dt*cnt/CR,P.e3A,P.e3H,P.e3D,P.e3S,P.e3R);
  v.lt+=dt*cnt/CR;
  const src={env1:e1,env2:e2,env3:e3,vel:v.vel,note:clamp(v.note/127,0,1),rand:v.rnd,m1:P.m1,m2:P.m2,m3:P.m3,m4:P.m4};
  for(let k=0;k<4;k++){const K=k+1;const sh=P['l'+K+'Shape']|0;const mode=P['l'+K+'Mode'];
   let rate=this.lfoRate(K,P.bpm);
   if(this.modDst['l'+K+'Rate']&&!(P['l'+K+'Sync']|0))rate=this.mv(v,'l'+K+'Rate',src);
   let ph=v.lph[k]+rate*dt*cnt/CR;
   if(ph>=1){if(mode==='env')ph=1-1e-9;else{ph-=Math.floor(ph);const s=v.lst[k];s.sh0=s.sh;s.sh=Math.random();}}
   v.lph[k]=ph;let val=lfoShape(sh,ph,v.lst[k]);
   const rise=P['l'+K+'Rise']||0;if(rise>0&&v.lt<rise)val*=v.lt/rise;
   v.lv[k]=val;src['lfo'+K]=val;}
  // ---- release / free
  if(v.envs[0].st===0){v.on=false;return;}
  // ---- glide
  if(v.glideT>0&&v.pitch!==v.target){const d=v.target-v.pitch,stp=(dt*cnt/CR)/v.glideT*Math.max(1,Math.abs(d))*1.0;
   v.pitch=Math.abs(d)<=stp?v.target:v.pitch+Math.sign(d)*stp;}else v.pitch=v.target;
  // ---- modded values
  const M=id=>this.mv(v,id,src);
  const aOn=P.aOn&&this.tabs.a,bOn=P.bOn&&this.tabs.b;
  const aPos=M('aPos'),bPos=M('bPos'),aW=M('aWamt'),bW=M('bWamt');
  const aLvl=M('aLvl'),bLvl=M('bLvl'),sLvl=M('sLvl'),nLvl=M('nLvl');
  const aPan=M('aPan'),bPan=M('bPan');
  const aDet=M('aDet'),bDet=M('bDet'),aBl=M('aBlend'),bBl=M('bBlend');
  const pa=v.pitch+P.aOct*12+M('aSemi')+M('aFine')/100,pb=v.pitch+P.bOct*12+M('bSemi')+M('bFine')/100;
  const fA=440*Math.pow(2,(pa-69)/12),fB=440*Math.pow(2,(pb-69)/12),fS=440*Math.pow(2,(v.pitch+P.sOct*12-69)/12);
  let cut=M('fCut');cut*=Math.pow(2,(v.note-60)/12*P.fKey);cut=clamp(cut,15,sr*.45);
  const res=M('fRes'),drv=M('fDrive'),fmix=M('fMix');
  const velAmp=1-P.velAmt*(1-v.vel);
  // viz cache
  if(this.vizNow){v.vz={a:aPos,b:bPos,c:cut,r:res,vals:null};
   if(this.mods.length){const vals={};for(const id in this.modDst)vals[id]=normv(this.S[id],M(id));v.vz.vals=vals;}}
  // ---- per-block constants
  const nyq=sr*.5;
  const uA=P.aUni|0||1,uB=P.bUni|0||1;
  const wmA=P.aWarp|0,wmB=P.bWarp|0;
  const effA=fA*(wmA===1?1+aW*7:1),effB=fB*(wmB===1?1+bW*7:1);
  const levA=clamp(Math.ceil(Math.log2(Math.max(1,1024*effA/nyq))),0,L-1),levB=clamp(Math.ceil(Math.log2(Math.max(1,1024*effB/nyq))),0,L-1);
  const uni=(u,det,bl,wid,f,out)=>{let sum=0;const dp=Math.pow(det,1.6)*70;
   for(let i=0;i<u;i++){const d=u>1?i/(u-1)*2-1:0;out.inc[i]=f*Math.pow(2,d*dp/1200)/sr;
    const center=u===1||(u%2===1?i===(u-1)/2:Math.abs(d)<=1/(u-1)+1e-6);const g=center?1:bl;sum+=g*g;
    const pn=clamp(d*wid,-1,1);out.gl[i]=g*Math.cos((pn+1)*Math.PI/4);out.gr[i]=g*Math.sin((pn+1)*Math.PI/4);}
   const nm=1/Math.sqrt(sum||1);for(let i=0;i<u;i++){out.gl[i]*=nm;out.gr[i]*=nm;}};
  const UA=v.UA,UB=v.UB;
  if(aOn)uni(uA,aDet,aBl,P.aWidth,fA,UA);if(bOn)uni(uB,bDet,bBl,P.bWidth,fB,UB);
  const panG=p=>[Math.cos((clamp(p,-1,1)+1)*Math.PI/4)*1.414,Math.sin((clamp(p,-1,1)+1)*Math.PI/4)*1.414];
  const [aPL,aPR]=panG(aPan),[bPL,bPR]=panG(bPan),[sPL,sPR]=panG(P.sPan),[nPL,nPR]=panG(P.nPan);
  // filter coefs
  const fOn=!!P.fOn,ft=P.fType|0;let c1,c2;
  if(fOn){if(ft<=6){c1=svfC(cut,res,sr);c2=(ft===1||ft===3)?svfC(cut,res*.35,sr):null;}
   else if(ft===9){const pos=clamp(normv(this.S.fCut,cut),0,1)*4,i=Math.min(3,pos|0),t=pos-i;
    v.fc=VOW[i].map((f,j)=>svfC(f+(VOW[i+1][j]-f)*t,.6+res*.38,sr));}}
  const combD=clamp(sr/cut,1,4000),combFb=(ft===8?-1:1)*res*.97;
  const drvG=1+drv*12,drvC=1/(1+drv*3);
  const rA=P.fA?1:0,rB=P.fB?1:0,rS=P.fS?1:0,rN=P.fN?1:0;
  const sShape=P.sShape|0,sOn=P.sOn,nOn=P.nOn,nType=P.nType|0;
  const sInc=fS/sr;
  const tA=this.tabs.a,tB=this.tabs.b;
  const aPos0=v.prev.a===undefined?aPos:v.prev.a,bPos0=v.prev.b===undefined?bPos:v.prev.b;
  v.prev.a=aPos;v.prev.b=bPos;
  const amp0=v.ampPrev,amp1=e1*velAmp;v.ampPrev=amp1;
  const fmA=wmA===9,fmB=wmB===9,rmA=wmA===10,rmB=wmB===10,flA=wmA===11,flB=wmB===11;
  for(let s=0;s<cnt;s++){
   const tt=s/cnt;const amp=(amp0+(amp1-amp0)*tt)*.22;
   let fl=0,fr=0,dl=0,dr=0;
   let ob=v.lastB;
   if(bOn){const pos=bPos0+(bPos-bPos0)*tt;let sl=0,srr=0,mono=0;
    for(let i=0;i<uB;i++){let p=v.pb[i]+UB.inc[i];p-=Math.floor(p);v.pb[i]=p;
     let q=p;if(fmB){q=p+bW*.35*v.lastA;q-=Math.floor(q);}else if(wmB&&wmB<9)q=warpPh(wmB,bW,p);
     let x=q<0?0:this.tabRead(tB,pos,levB,q);if(rmB)x*=1-bW+bW*v.lastA;else if(flB)x=fold(x*(1+bW*5));
     sl+=x*UB.gl[i];srr+=x*UB.gr[i];mono+=x;}
    ob=mono/uB;v.lastB=ob;sl*=bLvl*bPL;srr*=bLvl*bPR;
    if(rB){fl+=sl;fr+=srr}else{dl+=sl;dr+=srr}}
   if(aOn){const pos=aPos0+(aPos-aPos0)*tt;let sl=0,srr=0,mono=0;
    for(let i=0;i<uA;i++){let p=v.pa[i]+UA.inc[i];p-=Math.floor(p);v.pa[i]=p;
     let q=p;if(fmA){q=p+aW*.35*ob;q-=Math.floor(q);}else if(wmA&&wmA<9)q=warpPh(wmA,aW,p);
     let x=q<0?0:this.tabRead(tA,pos,levA,q);if(rmA)x*=1-aW+aW*ob;else if(flA)x=fold(x*(1+aW*5));
     sl+=x*UA.gl[i];srr+=x*UA.gr[i];mono+=x;}
    v.lastA=mono/uA;sl*=aLvl*aPL;srr*=aLvl*aPR;
    if(rA){fl+=sl;fr+=srr}else{dl+=sl;dr+=srr}}
   if(sOn){let p=v.ps+sInc;if(p>=1)p-=1;v.ps=p;let x;
    switch(sShape){case 0:x=Math.sin(TAU*p);break;case 1:x=p<.5?4*p-1:3-4*p;break;
     case 2:x=2*p-1-blep(p,sInc);break;default:{x=(p<.5?1:-1)+blep(p,sInc)-blep((p+.5)%1,sInc);}}
    x*=sLvl;if(rS){fl+=x*sPL;fr+=x*sPR}else{dl+=x*sPL;dr+=x*sPR}}
   if(nOn){let xl,xr;const w1=Math.random()*2-1,w2=Math.random()*2-1;
    if(nType===0){xl=w1;xr=w2}
    else if(nType===1){const k=v.pk;k[0]=.99765*k[0]+w1*.099;k[1]=.963*k[1]+w1*.2965;k[2]=.57*k[2]+w1*1.0526;xl=(k[0]+k[1]+k[2]+w1*.1848)*.25;
     k[3]=.99765*k[3]+w2*.099;k[4]=.963*k[4]+w2*.2965;k[5]=.57*k[5]+w2*1.0526;xr=(k[3]+k[4]+k[5]+w2*.1848)*.25;}
    else if(nType===2){v.br[0]=(v.br[0]+w1*.04)*.996;v.br[1]=(v.br[1]+w2*.04)*.996;xl=v.br[0]*3;xr=v.br[1]*3;}
    else if(nType===4){const s=v.ar||(v.ar=[0,0,0,0,0,0,0,0,.7,.7]);if(s.f!==fA){s.f=fA;s.g1=Math.tan(Math.PI*Math.min(fA,sr*.4)/sr);s.g2=Math.tan(Math.PI*Math.min(fA*2,sr*.4)/sr);s.g1d=1/(1+s.g1*(s.g1+.11));s.g2d=1/(1+s.g2*(s.g2+.11));s.n1=.15/Math.sqrt(s.g1*.11);s.n2=.15/Math.sqrt(s.g2*.11);}let a1,a2,b1,b2;{const h=(w1-(.11+s.g1)*s[0]-s[1])*s.g1d,b=s.g1*h+s[0];s[0]=s.g1*h+b;s[1]+=2*s.g1*b;a1=b;}{const h=(w1-(.11+s.g2)*s[2]-s[3])*s.g2d,b=s.g2*h+s[2];s[2]=s.g2*h+b;s[3]+=2*s.g2*b;a2=b;}{const h=(w2-(.11+s.g1)*s[4]-s[5])*s.g1d,b=s.g1*h+s[4];s[4]=s.g1*h+b;s[5]+=2*s.g1*b;b1=b;}{const h=(w2-(.11+s.g2)*s[6]-s[7])*s.g2d,b=s.g2*h+s[6];s[6]=s.g2*h+b;s[7]+=2*s.g2*b;b2=b;}if(Math.random()<.00025)s[9]=.4+Math.random()*.6;s[8]+=(s[9]-s[8])*.00025;xl=(a1*s.n1+.55*a2*s.n2)*s[8];xr=(b1*s.n1+.55*b2*s.n2)*s[8];}
    else{xl=Math.random()<.0025?(Math.random()*2-1)*2.5:0;xr=Math.random()<.0025?(Math.random()*2-1)*2.5:0;}
    xl*=nLvl*.6*nPL;xr*=nLvl*.6*nPR;if(rN){fl+=xl;fr+=xr}else{dl+=xl;dr+=xr}}
   // filter
   if(fOn&&(rA||rB||rS||rN)){let il=fl,ir=fr;
    if(drv>0){il=Math.tanh(il*drvG)*drvC*1.6;ir=Math.tanh(ir*drvG)*drvC*1.6;}
    let yl,yr;
    if(ft<=6){const L1=v.fl[0],R1=v.fl[1];L1.run(il,c1);R1.run(ir,c1);
     switch(ft){case 0:yl=L1.lp;yr=R1.lp;break;case 1:yl=v.fl[2].run(L1.lp,c2);yr=v.fl[3].run(R1.lp,c2);break;
      case 2:yl=L1.hp;yr=R1.hp;break;case 3:v.fl[2].run(L1.hp,c2);v.fl[3].run(R1.hp,c2);yl=v.fl[2].hp;yr=v.fl[3].hp;break;
      case 4:yl=L1.bp;yr=R1.bp;break;case 5:yl=L1.lp+L1.hp;yr=R1.lp+R1.hp;break;default:yl=L1.lp-L1.hp;yr=R1.lp-R1.hp;}}
    else if(ft===7||ft===8){const bl=v.cb,w=v.cw;const rp=w-combD,i0=Math.floor(rp),t=rp-i0;
     const g=(b,i)=>b[(i+4096*2)&4095];
     const dlL=g(bl[0],i0)+(g(bl[0],i0+1)-g(bl[0],i0))*t,dlR=g(bl[1],i0)+(g(bl[1],i0+1)-g(bl[1],i0))*t;
     yl=il+dlL*combFb;yr=ir+dlR*combFb;bl[0][w&4095]=Math.tanh(yl);bl[1][w&4095]=Math.tanh(yr);v.cw=(w+1)&4095;yl*=.6;yr*=.6;}
    else{const F=v.ff,c=v.fc;yl=0;yr=0;for(let j=0;j<3;j++){F[j].run(il,c[j]);F[j+3].run(ir,c[j]);const g=j===0?1:j===1?.7:.45;yl+=F[j].bp*g;yr+=F[j+3].bp*g;}yl*=1.6;yr*=1.6;}
    if(!(yl===yl))yl=0;if(!(yr===yr))yr=0;
    fl=fl+(yl-fl)*fmix;fr=fr+(yr-fr)*fmix;}
   oL[b0+s]+=(fl+dl)*amp;oR[b0+s]+=(fr+dr)*amp;
  }
  // denormal / blow-up guard
  for(const f of v.fl){if(!isFinite(f.i1)||!isFinite(f.i2))f.reset();}
 }
}
function blep(t,dt){if(t<dt){t/=dt;return t+t-t*t-1}if(t>1-dt){t=(t-1)/dt;return t*t+t+t+1}return 0;}
class Rec extends AudioWorkletProcessor{constructor(){super();this.on=false;this.port.onmessage=e=>{this.on=e.data==='start';if(!this.on)this.port.postMessage('done')}}
 process(ins,outs){const i=ins[0];if(this.on&&i&&i.length){const l=i[0],r=i[1]||i[0];this.port.postMessage([l.slice(),r.slice()]);}
  const o=outs[0];if(i&&i.length&&o)for(let c=0;c<o.length;c++)o[c].set(i[c]||i[0]);return true;}}
registerProcessor('abyss-voice',Abyss);
registerProcessor('abyss-rec',Rec);
