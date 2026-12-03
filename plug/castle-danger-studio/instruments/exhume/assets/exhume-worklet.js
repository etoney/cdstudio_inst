/* Exhume grain engine worklet. Castle Danger Music Company. */
var ExCore=(function(){
/* Exhume grain engine. Castle Danger Music Company. Runs in an AudioWorklet live and on the main thread for offline renders. */
const EX_TAU=Math.PI*2,exClamp=(v,a,b)=>v<a?a:v>b?b:v;
const EX_QS=[null,[0,12,-12,24,-24],[0,7,12,-12,-5,19],[0,3,7,12,-12,15,-9],[0,4,7,12,-12,16,-8],[0,1,6,12,-11,-6,13],[0,1,-1,2,12,13,-11]];const EX_CL=[0,1,6,11,13];
function exWin(w,p){switch(w){
 case 1:return 1-Math.abs(2*p-1);
 case 2:return p<.15?.5-.5*Math.cos(Math.PI*p/.15):p>.85?.5-.5*Math.cos(Math.PI*(1-p)/.15):1;
 case 3:return p<.03?p/.03:Math.exp(-5*(p-.03));
 case 4:return p>.97?(1-p)/.03:Math.exp(-5*(.97-p));
 case 5:{const x=(p-.5)/.16;return Math.exp(-.5*x*x);}
 case 6:return p<.01?p/.01:p>.99?(1-p)/.01:1;
 default:return .5-.5*Math.cos(EX_TAU*p);}}
class ExSVF{constructor(){this.a=0;this.b=0}
 run(x,g,k,t){const hp=(x-(k+g)*this.a-this.b)/(1+g*(g+k)),bp=g*hp+this.a,lp=g*bp+this.b;this.a=g*hp+bp;this.b=g*bp+lp;
  if(!(this.a<1e6&&this.a>-1e6)){this.a=0;this.b=0;return 0}return t===1?hp:t===2?bp:t===3?x-k*bp:lp}}
class ExCore{
 constructor(sr,post){this.sr=sr;this.post=post||null;this.P=null;this.src=null;this.srcSR=44100;this.root=60;this.V=[];
  this.L=[{ph:0,v:0,s:0,t:0},{ph:.25,v:0,s:0,t:0}];this.seed=(Math.random()*4294967295)>>>0;this.vizN=0;this.last=60;this.crh=[0,0];this.crc=0;}
 rnd(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
 msg(m){switch(m.t){
  case 'params':this.P=m.P;break;
  case 'src':this.src=m.data;this.srcSR=m.sr||44100;this.root=m.root==null?60:m.root;break;
  case 'on':this.on(m.note,m.vel==null?.85:m.vel);break;
  case 'off':this.off(m.note);break;
  case 'alloff':this.V.forEach(v=>{v.rel=true});break;
  case 'panic':this.V=[];break;
  case 'seed':this.seed=m.s>>>0;break;}}
 on(note,vel){const P=this.P;if(!P)return;const poly=Math.max(1,Math.round(P.poly||1));
  if(poly===1){const v=this.V.find(x=>!x.kill);if(v){v.note=note;v.tgt=note;v.vel=vel;if(!(P.glide>0))v.pitch=note;if(v.rel){v.rel=false;v.st=0;v.fe=0;v.fst=0}this.last=note;return}}
  const live=this.V.filter(x=>!x.rel&&!x.kill);if(live.length>=poly){live.sort((a,b)=>a.age-b.age);live[0].kill=true}
  while(this.V.length>=16){this.V.sort((a,b)=>(b.kill?1:0)-(a.kill?1:0)||a.age-b.age);this.V.shift()}
  const L=this.src?this.src.length:1,kp=(P.keyPos||0)*(note-60)/24;let ph=(P.pos||0)+kp;ph-=Math.floor(ph);
  this.V.push({note,tgt:note,pitch:P.glide>0?this.last:note,vel,age:this.vN=(this.vN||0)+1,env:0,st:0,rel:false,kill:false,fe:0,fst:0,ph,next:0,G:[],fl:new ExSVF(),fr:new ExSVF(),nl:0,nr:0,bt:.6,be:.6,op:0,rp:0});this.last=note}
 off(note){this.V.forEach(v=>{if(v.note===note)v.rel=true})}
 lfo(o,sh,rate,n){o.ph+=rate*n/this.sr;let w=false;if(o.ph>=1){o.ph-=Math.floor(o.ph);w=true}const p=o.ph;
  if(w||o.t===0){o.s=o.t;o.t=this.rnd()*2-1;if(sh===4)o.v=o.t}
  switch(sh){case 1:return 1-4*Math.abs(p-.5);case 2:return 2*p-1;case 3:return p<.5?1:-1;case 4:return o.v;case 5:{const f=.5-.5*Math.cos(Math.PI*p);return o.s+(o.t-o.s)*f}default:return Math.sin(EX_TAU*p)}}
 process(oL,oR){const n=oL.length;oL.fill(0);oR.fill(0);const P=this.P,S=this.src;if(!P||!S||!S.length||!this.V.length)return;
  const sr=this.sr,SL=S.length,M=new Float32Array(10);
  const l1=this.lfo(this.L[0],P.l1s|0,P.l1r||1,n),l2=this.lfo(this.L[1],P.l2s|0,P.l2r||1,n);M[P.l1d|0]+=l1*(P.l1a||0);M[P.l2d|0]+=l2*(P.l2a||0);M[0]=0;
  const ft=P.ftype|0,k=2-1.96*exClamp(P.res||0,0,1),atk=Math.max(.001,P.atk),dec=Math.max(.005,P.dec),sus=exClamp(P.sus,0,1),rel=Math.max(.005,P.rel);
  const aI=1/(atk*sr),dK=Math.exp(-4.6/(dec*sr)),rK=Math.exp(-6.9/(rel*sr)),kK=Math.exp(-6.9/(.012*sr));
  const fa=1/(Math.max(.001,P.fatk)*sr),fdK=Math.exp(-4.6/(Math.max(.005,P.fdec)*sr));
  const q=EX_QS[P.pQ|0],rsr=this.srcSR/sr;
  for(let vi=this.V.length-1;vi>=0;vi--){const v=this.V[vi];
   const vm=M.slice(),vd=P.vd|0;if(vd)vm[vd]+=(P.va||0)*(v.vel*2-1);
   if(P.glide>0)v.pitch+=(v.tgt-v.pitch)*(1-Math.exp(-n/(sr*P.glide)));else v.pitch=v.tgt;
   const scan=P.frz?0:(P.scan||0)+vm[9]*2;v.ph+=scan*n*rsr/SL;v.ph-=Math.floor(v.ph);
   const spray=exClamp((P.spray||0)+vm[2]*.5,0,1),size=Math.max(.002,(P.size||100)/1000*Math.pow(2,vm[3]*2)),dens=exClamp((P.dens||10)*Math.pow(2,vm[4]*2),.2,400);
   const pm=vm[5]*12,pan0=vm[7],lvl=exClamp(1+vm[8],0,2.5)*(P.level==null?.8:P.level)*1.8;
   const norm=1/Math.sqrt(Math.max(1,dens*size*.7)),G=v.G;
   const fc=exClamp((P.cut||12000)*Math.pow(2,vm[6]*4+(P.fenv||0)*6*v.fe+(P.fkey||0)*(v.pitch-60)/12),20,sr*.45),g=Math.tan(Math.PI*fc/sr);
   const air=(P.air||0)*.6,body=(P.body||0)*.45,bw=P.bodyW|0,bInc=440*Math.pow(2,(v.pitch-69+(P.pitch||0)+pm)/12)/sr,ring=P.ring||0,ga=Math.tan(Math.PI*exClamp(440*Math.pow(2,(v.pitch-69+(P.pitch||0)+pm)/12),40,sr*.4)/sr),ga2=Math.tan(Math.PI*exClamp(880*Math.pow(2,(v.pitch-69+(P.pitch||0)+pm)/12),40,sr*.4)/sr),rInc=440*Math.pow(2,(v.pitch-69+(P.ringR||0)+pm)/12)/sr,cl=P.clash|0,clL=P.clashL||0;
   for(let i=0;i<n;i++){
    if(!v.rel&&!v.kill||v.env>1e-3){if(--v.next<=0){
      v.next=Math.max(1,sr/dens*(1+(P.densR||0)*(this.rnd()*2-1)*.95));
      if(G.length<64){let pos=v.ph+vm[1]*.5+spray*(this.rnd()*2-1)*.5;pos-=Math.floor(pos);
       const sz=size*(1+(P.sizeR||0)*(this.rnd()*2-1)*.85),len=Math.max(16,Math.round(sz*sr));
       let semi=(P.kt?v.pitch-this.root:0)+(P.pitch||0)+(P.fine||0)/100+pm;const pr=P.pRand||0;if(cl>0&&this.rnd()<clL)semi+=EX_CL[cl]-(P.opp?2*pm:0);
       if(pr>0){if(q){if(this.rnd()<Math.min(1,pr/12))semi+=q[Math.floor(this.rnd()*q.length)]}else semi+=pr*(this.rnd()*2-1)}
       const ratio=Math.pow(2,semi/12)*rsr,rev=this.rnd()<(P.rev||0);let st=ratio,p0=pos*SL;if(rev){st=-ratio;p0=p0+len*ratio}
       const pan=exClamp(pan0+(P.width||0)*(this.rnd()*2-1),-1,1),a=(1-(P.gainR||0)*this.rnd())*norm,ang=(pan+1)*Math.PI/4;
       G.push({p:p0,st,k:0,len,w:P.win|0,gl:a*Math.cos(ang),gr:a*Math.sin(ang),pos});}}}
    let sl=0,sr2=0;
    for(let j=G.length-1;j>=0;j--){const gr=G[j];let x=gr.p%SL;if(x<0)x+=SL;const i0=x|0,fr=x-i0,s=S[i0]+(S[i0+1<SL?i0+1:0]-S[i0])*fr,w=exWin(gr.w,gr.k/gr.len)*s;
     sl+=w*gr.gl;sr2+=w*gr.gr;gr.p+=gr.st;if(++gr.k>=gr.len){G[j]=G[G.length-1];G.pop()}}
    if(air>0){if(!v.nf){v.nf=new ExSVF();v.nf2=new ExSVF();v.nf3=new ExSVF()}const w=this.rnd()*2-1;if(this.rnd()<.00025)v.bt=.35+this.rnd()*.65;v.be+=(v.bt-v.be)*.00025;const y=(v.nf.run(w,ga,.11,2)+.55*v.nf2.run(w,ga2,.11,2))*.32*air*v.be+v.nf3.run(w,.09,1.1,2)*.05*air;sl+=y;sr2+=y}
    if(body>0){v.op+=bInc;v.op-=Math.floor(v.op);const y=bw?1-4*Math.abs(v.op-.5):Math.sin(EX_TAU*v.op);sl+=y*body;sr2+=y*body}
    if(ring>0){v.rp+=rInc;v.rp-=Math.floor(v.rp);const m=1-ring+ring*Math.sin(EX_TAU*v.rp);sl*=m;sr2*=m}
    if(v.kill){v.env*=kK}else if(v.rel){v.env*=rK}else if(v.st===0){v.env+=aI;if(v.env>=1){v.env=1;v.st=1}}else{v.env=sus+(v.env-sus)*dK}
    if(v.fst===0){v.fe+=fa;if(v.fe>=1){v.fe=1;v.fst=1}}else v.fe*=fdK;
    const e=v.env*lvl;oL[i]+=v.fl.run(sl,g,k,ft)*e;oR[i]+=v.fr.run(sr2,g,k,ft)*e;}
   if((v.rel||v.kill)&&v.env<1e-4)this.V.splice(vi,1);}
  const cr=P.crush||0;if(cr>0){const step=1+Math.floor(cr*cr*24),lv=Math.pow(2,16-cr*12);for(let i=0;i<n;i++){if(this.crc++%step===0){this.crh[0]=Math.round(oL[i]*lv)/lv;this.crh[1]=Math.round(oR[i]*lv)/lv}oL[i]=this.crh[0];oR[i]=this.crh[1]}}
  if(this.post&&(this.vizN+=n)>=sr*.033){this.vizN=0;const g=[],h=[];for(const v of this.V){h.push(v.ph);for(const x of v.G){if(g.length<120)g.push(x.pos)}}this.post({t:'viz',g,h})}}
}
return ExCore})();
class ExProc extends AudioWorkletProcessor{constructor(){super();this.c=new ExCore(sampleRate,m=>this.port.postMessage(m));this.port.onmessage=e=>this.c.msg(e.data)}process(i,o){const out=o[0];if(out&&out[0])this.c.process(out[0],out[1]||out[0]);return true}}
registerProcessor("exhume-core",ExProc);
