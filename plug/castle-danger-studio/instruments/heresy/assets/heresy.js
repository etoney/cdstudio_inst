/* Heresy for Castle Danger Studio 2.5.0. Castle Danger Music Company. */
/* Heresy 1.6.2 - horror sound-design synth. Castle Danger Music Company. Each .cdm-heresy host gets its own shadow root. */
(function(){
"use strict";
function boot(H){
if(H.shadowRoot)return;
var tpl=H.querySelector("template");if(!tpl)return;
var SR=H.attachShadow({mode:"open"});SR.appendChild(tpl.content.cloneNode(true));
var D=window.document;
var document={getElementById:function(i){return SR.getElementById(i)},querySelector:function(s){return SR.querySelector(s)},querySelectorAll:function(s){return SR.querySelectorAll(s)},createElement:function(t){return D.createElement(t)},body:SR,addEventListener:function(a,b,c){D.addEventListener(a,b,c)},elementFromPoint:function(x,y){return SR.elementFromPoint?SR.elementFromPoint(x,y):D.elementFromPoint(x,y)},get hidden(){return D.hidden}};
/* ============ PARAMETERS ============ */
const VOICINGS={
single:{label:'Single',iv:[0]},
octave:{label:'Octave Doom',iv:[-12,0]},
tritone:{label:'Tritone',iv:[0,6]},
minor2:{label:'Minor 2nd',iv:[0,1]},
dim:{label:'Diminished',iv:[0,3,6,9]},
cluster:{label:'Cluster',iv:[0,1,2,3]},
abyss:{label:'Abyss',iv:[-24,-12,-11,0]},
sting:{label:'Stinger',iv:[0,1,6,11,13]}
};
const WAVES=[['sine','Sine'],['triangle','Tri'],['sawtooth','Saw'],['square','Square']];
/* ============ INSTRUMENTS: sampled (VSCO 2 CE) + modelled ============ */
let VEL=100;
const SRC_META={'violins-sustain':['s',.08,.35],'violins-tremolo':['s',.03,.3],'violins-pizzicato':['o',0,.2],'cellos-sustain':['s',.1,.4],'cellos-tremolo':['s',.03,.3],'contrabass':['s',.08,.45],'harp':['o',0,.6],'upright-piano':['o',0,.5],'church-organ':['s',.05,.5],'glockenspiel':['o',0,.8],saw:['m',.45,1.4],glass:['m',.3,2.2],waterphone:['m',.7,3.2],bugle:['m',.004,.25]};
function noiseSrc(){const s=ctx.createBufferSource();s.buffer=noiseBuf.pink||noiseBuf.white||noiseBuf[P.noiseColor];s.loop=true;s.__rnd=1;return s;}
const BUGLE_BUF={},BUGLE_TB=(function(){const a=new Float32Array(4097);for(let i=0;i<=4096;i++)a[i]=Math.sin(2*Math.PI*i/4096);return a;})();
function bugleBuf(z){if(BUGLE_BUF[z])return BUGLE_BUF[z];const sr=44100,dur=5,len=sr*dur,f0=440*Math.pow(2,(z-69)/12),TB=BUGLE_TB;
 const b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0);const N=Math.max(1,Math.min(40,Math.floor(11000/f0)));
 const B=new Float32Array(N+1),A=new Float32Array(N+1);for(let n=1;n<=N;n++){const hz=n*f0;B[n]=(1+.9*Math.exp(-Math.pow((hz-1250)/700,2)))/(1+Math.pow(hz/3200,3))*(n===1?.8:1);}
 let ph=0,jit=0,jt=0,am=0,at=0,l1=0,l2=0,hp=0,hx=0;
 for(let i=0;i<len;i++){const t=i/sr;
  if(i%1500===0)jt=Math.random()*2-1;jit+=(jt-jit)*.0015;if(i%2200===0)at=(Math.random()*2-1)*.05;am+=(at-am)*.0008;
  let e=t<.012?.6*Math.pow(t/.012,1.5):t<.06?.6+.5*(t-.012)/.048:.82+.28*Math.exp(-(t-.06)/.07);e*=(1+am)*(1-.1*Math.min(1,t/4))*Math.min(1,(dur-t)/.3);
  const vib=t>.45?Math.sin(2*Math.PI*5.3*t)*Math.min(1,(t-.45)/.8)*.0035:0;
  ph+=f0*(1-.022*Math.exp(-t/.028)+.0018*jit+vib)/sr;ph-=Math.floor(ph);
  if((i&31)===0){const le=Math.log(Math.max(1e-4,e));for(let n=1;n<=N;n++)A[n]=B[n]*Math.exp(le*(1+.5*(n-1)));}
  let s=0;for(let n=1;n<=N;n++){const q=ph*n;s+=A[n]*TB[((q-Math.floor(q))*4096)|0];}
  const nz=Math.random()*2-1;l1+=(nz-l1)*.5;l2+=(l1-l2)*.08;const br=(l1-l2)*(.5+.5*TB[(ph*4096)|0])*(.045*e+.12*Math.exp(-t/.015));
  const x=s*.3+br;hp=.982*(hp+x-hx);hx=x;d[i]=hp;}
 let rs=0;const a0=Math.floor(.3*sr),a1=Math.floor(1.5*sr);for(let i=a0;i<a1;i++)rs+=d[i]*d[i];const k=.34/Math.sqrt(rs/(a1-a0)||1);for(let i=0;i<len;i++){const y=d[i]*k;d[i]=y>.6||y<-.6?Math.tanh(y):y;}
 BUGLE_BUF[z]=b;return b;}
const MODELS={
saw(v,f,t){
 const o=ctx.createOscillator();o.type='sine';o.frequency.value=f;
 const h=ctx.createOscillator();h.type='sine';h.frequency.value=f*2;const hg=G(.07);
 const h3=ctx.createOscillator();h3.type='sine';h3.frequency.value=f*3;const h3g=G(.025);
 const vib=ctx.createOscillator();vib.frequency.value=5+Math.random()*.9;const vg=G(0);vib.connect(vg);
 vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(10,t+.6);vg.gain.linearRampToValueAtTime(28,t+2.4);
 const sc=ctx.createConstantSource();sc.offset.setValueAtTime(-110,t);sc.offset.setTargetAtTime(0,t,.1);
 for(const x of [o,h,h3]){vg.connect(x.detune);sc.connect(x.detune);}
 const g=G(.95);o.connect(g);h.connect(hg).connect(g);h3.connect(h3g).connect(g);
 const n=noiseSrc(),bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=Math.min(8000,f*3);bp.Q.value=5;const ng=G(.04);n.connect(bp).connect(ng).connect(g);
 g.connect(v.mix);return {main:o,srcs:[o,h,h3,vib,sc,n],det:[o.detune,h.detune,h3.detune]};
},
bugle(v,f,t){
 const m=69+12*Math.log2(f/440),z=Math.max(36,Math.min(92,Math.round((m-36)/4)*4+36)),buf=bugleBuf(z),zf=440*Math.pow(2,(z-69)/12);
 const s=ctx.createBufferSource();s.buffer=buf;s.playbackRate.value=f/zf;
 const vel=Math.max(.15,Math.min(1,VEL/127)),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.Q.value=.5;lp.frequency.value=Math.max(f*3,1400+9500*vel*vel);
 const g=G(1);s.connect(lp).connect(g);g.connect(v.mix);return {main:s,srcs:[s],det:[s.detune]};
},
glass(v,f,t){
 const g=G(.85),srcs=[],det=[];let main=null;
 const tr=ctx.createOscillator();tr.frequency.value=3.4+Math.random()*1.2;const tg=G(.16);tr.connect(tg);srcs.push(tr);
 const am=G(.84);tg.connect(am.gain);am.connect(g);
 [[1,1],[2.005,.26],[3.01,.08],[5.03,.03]].forEach(([r,a],i)=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=f*r;o.detune.value=(Math.random()*2-1)*4;const og=G(a);o.connect(og).connect(am);srcs.push(o);det.push(o.detune);if(!i)main=o;});
 const n=noiseSrc(),bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=Math.min(9000,f*4);bp.Q.value=12;const ng=G(.018);n.connect(bp).connect(ng).connect(g);srcs.push(n);
 g.connect(v.mix);return {main,srcs,det};
},
waterphone(v,f,t){
 const g=G(.6),srcs=[],det=[];let main=null;
 const w1=ctx.createOscillator();w1.frequency.value=.22+Math.random()*.3;const w1g=G(40);w1.connect(w1g);
 const w2=ctx.createOscillator();w2.frequency.value=.06+Math.random()*.08;const w2g=G(75);w2.connect(w2g);srcs.push(w1,w2);
 [[1,1],[2.76,.45],[5.4,.26],[8.93,.15],[13.3,.07]].forEach(([r,a],i)=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=f*r;o.detune.value=(Math.random()*2-1)*18;w1g.connect(o.detune);w2g.connect(o.detune);const og=G(a);o.connect(og).connect(g);srcs.push(o);det.push(o.detune);if(!i)main=o;});
 const n=noiseSrc(),bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=Math.min(10000,f*6);bp.Q.value=18;const ng=G(.07);n.connect(bp).connect(ng).connect(g);srcs.push(n);
 g.connect(v.mix);return {main,srcs,det};
}
};
const SAMP=(function(){
 const BASES=['https://cdn.jsdelivr.net/gh/etoney/cdstudio_inst@main/','https://raw.githubusercontent.com/etoney/cdstudio_inst/main/'];
 const cache={},fail={};
 const bases=()=>window.CDS_INSTR_BASE?[window.CDS_INSTR_BASE].concat(BASES):BASES;
 const isSample=id=>!!id&&id!=='synth'&&!MODELS[id];
 async function getJSON(rel){let err=null;for(const b of bases()){try{const r=await fetch(b+rel);if(r.ok)return {j:await r.json(),b:b};}catch(e){err=e;}}throw err||new Error('not found '+rel);}
 async function getBuf(b,rel){const list=[b].concat(bases().filter(x=>x!==b));for(const bb of list){try{const r=await fetch(bb+rel);if(!r.ok)continue;const ab=await r.arrayBuffer();const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;const oc=new OC(2,1,44100);return await new Promise((res,rej)=>{const p=oc.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej);});}catch(e){}}return null;}
 function load(id){
  if(!isSample(id))return Promise.resolve(null);
  if(cache[id])return cache[id].p;
  delete fail[id];const I={id:id,ready:false,zones:[]};cache[id]=I;
  I.p=(async()=>{const r=await getJSON(id+'/instrument.json');I.man=r.j;
   await Promise.all(r.j.zones.map(async z=>{const buf=await getBuf(r.b,id+'/'+z.f);if(!buf)return;
    const off=buf.length>z.n+500?Math.min(buf.length-z.n,1105)/buf.sampleRate:0;
    I.zones.push({k:z.k,v:z.v||[0,127],ls:z.ls,le:z.le,pk:z.pk||1,buf:buf,off:off});}));
   if(!I.zones.length)throw new Error('no samples');
   I.zones.sort((a,b)=>a.k-b.k);I.maxPk=Math.max.apply(null,I.zones.map(z=>z.pk));I.ready=true;srcStatus();return I;
  })().catch(e=>{console.warn('Heresy: instrument could not load',id,e);delete cache[id];fail[id]=1;srcStatus();return null;});
  return I.p;}
 const get=id=>{const I=cache[id];return I&&I.ready?I:null;};
 function pick(I,note,vel){let best=null,bd=1e9;for(const z of I.zones){if(vel<z.v[0]||vel>z.v[1])continue;const d=Math.abs(z.k-note);if(d<bd){bd=d;best=z;}}
  if(!best)for(const z of I.zones){const d=Math.abs(z.k-note);if(d<bd){bd=d;best=z;}}return best;}
 return {isSample:isSample,load:load,get:get,pick:pick,failed:id=>!!fail[id]};
})();
function startAltVoice(note,scale,when){
if(allVoices.length>=MAXV){const old=allVoices.shift();killVoice(old,.03);}
const t=Math.max(ctx.currentTime+.005,when||0),f=440*Math.pow(2,(note-69)/12);
const v={note,f,alt:true,srcs:[],detunes:[],filters:[],formant:P.ftype==='formant',released:false};
v.mix=G(VOICE_GAIN*scale*(MODELS[P.src]?(P.src==='saw'?.6:.75):1.6));
v.pcs=ctx.createConstantSource();v.pcs.offset.value=0;v.srcs.push(v.pcs);
v.fcs=ctx.createConstantSource();v.fcs.offset.value=0;v.srcs.push(v.fcs);
v.drift=ctx.createOscillator();v.drift.frequency.value=.06+Math.random()*.35;v.driftG=G(eff('drift'));v.drift.connect(v.driftG);v.srcs.push(v.drift);
let det=[],main=null;const M=MODELS[P.src];
if(M){const r=M(v,f,t);main=r.main;v.srcs.push.apply(v.srcs,r.srcs);det=r.det;}
else{const I=SAMP.get(P.src);if(!I)SAMP.load(P.src);else{const z=SAMP.pick(I,note,VEL);if(z){
 const bs=ctx.createBufferSource();bs.buffer=z.buf;bs.playbackRate.value=Math.pow(2,(note-z.k)/12);
 if(I.man.type==='sustain'&&z.le>z.ls){bs.loop=true;bs.loopStart=z.ls+z.off;bs.loopEnd=z.le+z.off;}
 const sg=G(1.7/I.maxPk*Math.pow(I.maxPk/z.pk,.6));bs.connect(sg).connect(v.mix);bs.__off=z.off;main=bs;v.srcs.push(bs);if(bs.detune)det=[bs.detune];}}}
for(const d of det){v.pcs.connect(d);v.driftG.connect(d);lfoPitchG.connect(d);lfoSplitP.connect(d);v.detunes.push(d);}
v.pre=ctx.createWaveShaper();v.pre.oversample='2x';v.preG=G(1);v.mix.connect(v.pre).connect(v.preG);v.mix=v.preG;setPre(v);
v.out=G(1);
if(v.formant){const fr=vowelF(P.vowel);
for(let k=0;k<3;k++){const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=fr[k];b.Q.value=formQ(k);
const g=G(FORM_G[k]*2.4);v.mix.connect(b);b.connect(g).connect(v.out);v.filters.push(b);}}
else{const b=ctx.createBiquadFilter();b.type=P.ftype;b.frequency.value=P.cutoff;b.Q.value=filtQ();v.mix.connect(b);b.connect(v.out);v.filters.push(b);}
for(const b of v.filters){v.fcs.connect(b.detune);lfoFiltG.connect(b.detune);}
if(!v.formant)v.out.gain.value=bpGain();v.vca=G(0);v.out.connect(v.vca).connect(voicesBus);
const atk=P.atk,g=v.vca.gain;
g.setValueAtTime(0,t);g.linearRampToValueAtTime(1,t+atk);g.setTargetAtTime(P.sus,t+atk,P.dec/3);
if(P.penv!==0){v.pcs.offset.setValueAtTime(P.penv*100,t);v.pcs.offset.setTargetAtTime(0,t,P.ptime/4);}
if(P.fenv!==0){const o=v.fcs.offset;o.setValueAtTime(0,t);o.linearRampToValueAtTime(P.fenv*1200,t+P.fatk);o.setTargetAtTime(0,t+P.fatk,P.fdec/3);}
for(const s of v.srcs){if(s.__off!=null)s.start(t,s.__off);else if(s.__rnd)s.start(t,Math.random()*2.5);else s.start(t);}
if(main&&main.buffer&&!main.loop)main.onended=()=>{for(const s of v.srcs)if(s!==main)try{s.stop()}catch(e){}cleanup(v);};
else v.pcs.onended=()=>cleanup(v);
allVoices.push(v);
return v;
}
function srcStatus(){const u=ui.src;if(!u)return;let s=u.el.querySelector('.srcStat');
if(!s){s=document.createElement('span');s.className='srcStat';s.style.cssText='display:block;font-size:11px;opacity:.75;margin-top:4px;min-height:14px;max-width:180px';u.el.appendChild(s);}
const id=P.src;s.textContent=SAMP.isSample(id)?(SAMP.get(id)?'Sampled · VSCO 2 CE':SAMP.failed(id)?'Samples could not load':'Loading samples…'):MODELS[id]?'Modelled instrument':'Heresy oscillators';}
function srcDim(){const alt=!!P.src&&P.src!=='synth';
for(const id of ['o1wave','noiseColor']){const e=ui[id]&&ui[id].el.closest('.panel');if(e)e.style.opacity=alt?'.35':'';}
if(SAMP.isSample(P.src)&&!SAMP.get(P.src)&&!SAMP.failed(P.src))SAMP.load(P.src);srcStatus();}
function srcDefaults(id){
if(!id||id==='synth'){refreshAll();return;}
const m=SRC_META[id]||['s',.05,.5];
Object.assign(P,{voicing:'single',penv:0,ftype:'lowpass',cutoff:18000,reso:.7,fenv:0,lpitch:0,lfilt:0,lamp:0,drive:0,bits:16,warble:0,torment:0,crush:0,drift:0,noise:0,
 atk:Math.max(.002,m[1]),dec:1,sus:1,rel:Math.max(.2,m[2])});
const o=PARAMS.src.sel.find(x=>x[0]===id);if(o&&patchName)patchName.textContent=o[1];
refreshAll();}

const PARAMS={
src:{label:'Instrument',sel:[['synth','Heresy Synth'],['violins-sustain','Violins · Sustain'],['violins-tremolo','Violins · Tremolo'],['violins-pizzicato','Violins · Pizzicato'],['cellos-sustain','Cellos · Sustain'],['cellos-tremolo','Cellos · Tremolo'],['contrabass','Contrabass'],['harp','Harp'],['upright-piano','Upright Piano'],['church-organ','Church Organ'],['glockenspiel','Glockenspiel'],['saw','Musical Saw (modelled)'],['glass','Glass Harmonica (modelled)'],['waterphone','Waterphone (modelled)'],['bugle','Bugle (modelled)']],def:'synth'},
o1wave:{label:'Osc 1',sel:WAVES,def:'sawtooth'},
o1oct:{label:'Oct',min:-3,max:3,def:0,step:1,fmt:'int'},
o1lvl:{label:'Level',min:0,max:1,def:.7,fmt:'pct'},
sub:{label:'Sub',min:0,max:1,def:.3,fmt:'pct'},
o2wave:{label:'Osc 2',sel:WAVES,def:'sawtooth'},
o2semi:{label:'Semi',min:-24,max:24,def:6,step:1,fmt:'st'},
o2fine:{label:'Fine',min:-100,max:100,def:7,fmt:'ct'},
o2lvl:{label:'Level',min:0,max:1,def:.4,fmt:'pct'},
o3wave:{label:'Osc 3',sel:WAVES,def:'sawtooth'},
o3semi:{label:'Semi',min:-24,max:24,def:1,step:1,fmt:'st'},
o3fine:{label:'Fine',min:-100,max:100,def:-11,fmt:'ct'},
o3lvl:{label:'Level',min:0,max:1,def:0,fmt:'pct'},
fm:{label:'FM',min:0,max:1,def:0,fmt:'pct'},
ring:{label:'Ring',min:0,max:1,def:0,fmt:'pct'},
drift:{label:'Drift',min:0,max:100,def:10,fmt:'ct'},
noise:{label:'Noise',min:0,max:1,def:.08,fmt:'pct'},
noiseColor:{label:'Noise',sel:[['white','White'],['pink','Pink'],['brown','Brown'],['air','Air / Breath']],def:'pink'},
voicing:{label:'Voicing',sel:Object.entries(VOICINGS).map(([k,v])=>[k,v.label]),def:'single'},
penv:{label:'Dive',min:-48,max:48,def:0,step:1,fmt:'st'},
ptime:{label:'Dive Time',min:.01,max:10,def:.5,log:true,fmt:'s'},
mono:{label:'Play',sel:[['poly','Poly'],['mono','Mono legato']],def:'poly'},
glide:{label:'Glide',min:0,max:3,def:0,fmt:'s'},
ftype:{label:'Filter',sel:[['lowpass','Low Pass'],['highpass','High Pass'],['bandpass','Band Pass'],['notch','Notch'],['formant','Formant (Voice)']],def:'lowpass'},
cutoff:{label:'Cutoff',min:20,max:18000,def:1400,log:true,fmt:'hz'},
reso:{label:'Reso',min:0,max:25,def:4,fmt:'f1'},
vowel:{label:'Vowel',min:0,max:4,def:0,fmt:'vowel'},
fenv:{label:'Env Amt',min:-6,max:6,def:2,fmt:'oct'},
fatk:{label:'Env Atk',min:.001,max:10,def:.01,log:true,fmt:'s'},
fdec:{label:'Env Dec',min:.01,max:12,def:1.5,log:true,fmt:'s'},
atk:{label:'Attack',min:.001,max:12,def:.04,log:true,fmt:'s'},
dec:{label:'Decay',min:.01,max:12,def:.8,log:true,fmt:'s'},
sus:{label:'Sustain',min:0,max:1,def:.7,fmt:'pct'},
rel:{label:'Release',min:.01,max:16,def:2,log:true,fmt:'s'},
lshape:{label:'Shape',sel:[['sine','Sine'],['triangle','Triangle'],['square','Square'],['saw','Saw'],['random','Random S&H'],['wander','Wander (smooth)']],def:'sine'},
lrate:{label:'Rate',min:.005,max:30,def:3,log:true,fmt:'hzs'},
lpitch:{label:'→ Pitch',min:0,max:1200,def:0,fmt:'ct'},
lsplit:{label:'Split',min:0,max:1,def:0,fmt:'pct'},
lfilt:{label:'→ Filter',min:0,max:4800,def:0,fmt:'ct'},
lamp:{label:'→ Amp',min:0,max:1,def:0,fmt:'pct'},
dtype:{label:'Drive Type',sel:[['dist','Distortion'],['tape','Tape'],['hard','Hard Clip'],['fuzz','Fuzz']],def:'dist'},
dpos:{label:'Drive Pos',sel:[['post','After filter'],['pre','Before filter']],def:'post'},
drive:{label:'Drive',min:0,max:1,def:.12,fmt:'pct'},
bits:{label:'Bits',min:2,max:16,def:16,step:1,fmt:'bits'},
warble:{label:'Warble',min:0,max:1,def:.2,fmt:'pct'},
wrate:{label:'Wbl Rate',min:.05,max:8,def:.6,log:true,fmt:'hzs'},
dtime:{label:'Delay',min:.01,max:2,def:.45,log:true,fmt:'s'},
dfb:{label:'Feedback',min:0,max:.95,def:.4,fmt:'pct'},
dmix:{label:'Dly Mix',min:0,max:1,def:.22,fmt:'pct'},
dpp:{label:'Ping-Pong',min:0,max:1,def:0,fmt:'pct'},
rsize:{label:'Size',min:.5,max:20,def:4,log:true,fmt:'s'},
rtone:{label:'Verb Tone',min:300,max:18000,def:18000,log:true,fmt:'hz'},
rmix:{label:'Verb Mix',min:0,max:1,def:.4,fmt:'pct'},
rrev:{label:'Reverb',sel:[['normal','Normal'],['reverse','Reverse']],def:'normal'},
torment:{label:'Torment',min:0,max:1,def:0,fmt:'pct',big:true},
crush:{label:'Crush',min:0,max:1,def:0,fmt:'pct',big:true},
trim:{label:'Preset level',min:-24,max:24,def:0,fmt:'f1'},
master:{label:'Volume',min:0,max:1,def:.7,fmt:'pct',big:true}
};
const LAYOUT=[
['Instrument',['src']],
['Oscillators',['o1wave','o2wave','o1oct','o1lvl','sub','o2semi','o2fine','o2lvl']],
['Dissonance',['o3wave','noiseColor','o3semi','o3fine','o3lvl','fm','ring','drift','noise']],
['Pitch',['voicing','mono','penv','ptime','glide']],
['Filter',['ftype','cutoff','reso','vowel','fenv','fatk','fdec']],
['Amp Envelope',['atk','dec','sus','rel']],
['LFO',['lshape','lrate','lpitch','lsplit','lfilt','lamp']],
['Damage',['dtype','dpos','drive','bits','warble','wrate']],
['Space',['rrev','dtime','dfb','dmix','dpp','rsize','rtone','rmix']]
];
const MACRO={lsplit:['torment',.7],o3lvl:['torment',.3],fm:['torment',.6],ring:['torment',.45],drift:['torment',90],lpitch:['torment',120],warble:['torment',.45],o2fine:['torment',35],
drive:['crush',.85],noise:['crush',.3],bits:['crush',-13]};
const DEFAULTS={};for(const k in PARAMS)DEFAULTS[k]=PARAMS[k].def;
let P={...DEFAULTS};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function eff(id){let v=P[id];const m=MACRO[id];if(m)v+=P[m[0]]*m[1];const d=PARAMS[id];return clamp(v,d.min,d.max);}
/* ============ PRESETS ============ */
const SB={ftype:'lowpass',cutoff:18000,reso:.7,fenv:0,penv:0,drive:0,warble:0,drift:0,noise:0,dec:1,sus:1,lpitch:0,lfilt:0,lamp:0,torment:0,crush:0};
const CL={...SB,lpitch:0,lsplit:0,dmix:0,dpp:0,rsize:2.2,rmix:.18,rtone:12000,bits:16,warble:0,drift:0,o3lvl:0,glide:0,mono:'poly',voicing:'single'};
const DI='Damaged instruments';
const FACTORY=[
['Init',{}],
['Abyssal Drone',{voicing:'abyss',o1wave:'sawtooth',o1lvl:.6,o2wave:'square',o2fine:9,o2lvl:.35,o3wave:'sawtooth',o3semi:1,o3fine:-6,o3lvl:.12,sub:.35,ring:.08,noise:.1,noiseColor:'brown',drift:18,ftype:'lowpass',cutoff:340,reso:9,fenv:1.2,fatk:4,fdec:8,lshape:'wander',lrate:.02,lpitch:10,lsplit:.6,lfilt:700,atk:4,dec:3,sus:.95,rel:9,dtype:'tape',drive:.2,warble:.25,wrate:.12,dtime:.9,dfb:.45,dmix:.18,dpp:.6,rsize:16,rtone:2400,rmix:.6,torment:.15}],
['Jump Scare',{voicing:'sting',o1wave:'sawtooth',o2wave:'square',o2semi:1,o2fine:25,o2lvl:.5,fm:.25,ring:.2,sub:.2,noise:.6,noiseColor:'white',penv:24,ptime:.25,ftype:'lowpass',cutoff:9000,reso:4,fenv:0,atk:.001,dec:.9,sus:0,rel:1.6,dtype:'hard',drive:.55,warble:0,dtime:.12,dfb:.3,dmix:.15,dpp:1,rsize:6,rtone:7000,rmix:.45,torment:.3,crush:.2}],
['Ghost Whisper',{o1lvl:0,o2lvl:0,sub:0,noise:.95,noiseColor:'air',ftype:'formant',vowel:1.2,reso:9,fenv:0,lshape:'wander',lrate:.6,lfilt:900,lamp:.25,atk:1.2,dec:1,sus:.85,rel:4.5,drive:.08,warble:.5,wrate:.4,dtime:.6,dfb:.35,dmix:.2,dpp:.8,rsize:9,rtone:4500,rmix:.65}],
['Hell Siren',{mono:'mono',glide:.4,o1wave:'sawtooth',o2wave:'sawtooth',o2semi:12,o2fine:-10,o2lvl:.45,o3wave:'square',o3semi:6,o3lvl:.15,sub:.2,noise:.04,ftype:'bandpass',cutoff:1400,reso:7,fenv:0,lshape:'triangle',lrate:.18,lpitch:900,lfilt:900,atk:.8,dec:.5,sus:1,rel:3.5,dtype:'fuzz',drive:.4,warble:.15,dtime:.38,dfb:.55,dmix:.28,dpp:.7,rsize:9,rtone:5000,rmix:.45,torment:.2}],
['Haunted Music Box',{o1wave:'triangle',o1oct:1,o1lvl:.7,o2wave:'sine',o2semi:24,o2fine:8,o2lvl:.25,fm:.08,sub:0,noise:.04,noiseColor:'air',drift:30,ftype:'lowpass',cutoff:6000,reso:1,atk:.001,dec:1.6,sus:0,rel:3,lshape:'sine',lrate:4.5,lpitch:12,dtype:'tape',dpos:'pre',drive:.15,bits:9,warble:.65,wrate:.35,dtime:.42,dfb:.5,dmix:.32,dpp:.6,rsize:7,rtone:5000,rmix:.55}],
['Metal Scrape',{o1wave:'sine',o1lvl:.7,o2wave:'sine',o2semi:13,o2fine:37,o2lvl:.05,fm:.85,ring:.5,sub:0,noise:.05,noiseColor:'white',ftype:'bandpass',cutoff:2600,reso:14,fenv:0,lshape:'random',lrate:14,lpitch:30,lfilt:1500,atk:.25,dec:1.2,sus:.6,rel:2.5,dtype:'hard',drive:.3,warble:.3,wrate:.8,dpp:.5,dmix:.12,rsize:6,rtone:6000,rmix:.5,torment:.1}],
['Possession Choir',{voicing:'dim',o1wave:'sawtooth',o2wave:'sawtooth',o2fine:14,o2lvl:.5,o3wave:'sawtooth',o3semi:6,o3fine:5,o3lvl:.2,sub:0,noise:.15,noiseColor:'air',ftype:'formant',vowel:3.2,reso:10,penv:-3,ptime:5,drift:30,lshape:'wander',lrate:.12,lpitch:25,lsplit:.8,lfilt:400,atk:2.5,dec:1,sus:.9,rel:6,drive:.1,warble:.35,wrate:5,dtime:.5,dfb:.3,dmix:.1,rsize:11,rtone:3500,rmix:.65,torment:.1}],
['Reverse Spirits',{o1wave:'triangle',o2wave:'sine',o2semi:7,o2lvl:.4,sub:.1,noise:.2,noiseColor:'air',drift:15,ftype:'lowpass',cutoff:3000,reso:2,fenv:1.5,fatk:.005,fdec:.4,atk:.002,dec:.7,sus:0,rel:1.2,drive:.05,warble:.2,rrev:'reverse',rsize:5,rtone:6000,rmix:.85,dtime:.55,dfb:.25,dmix:.15,dpp:.8}],
['Terror Riser',{voicing:'tritone',o1wave:'sawtooth',o2wave:'sawtooth',o2semi:1,o2fine:15,o2lvl:.5,o3wave:'sawtooth',o3semi:-1,o3fine:-12,o3lvl:.3,noise:.45,noiseColor:'white',penv:-24,ptime:9,ftype:'lowpass',cutoff:250,reso:12,fenv:5.5,fatk:9,fdec:12,atk:7,dec:1,sus:1,rel:2.5,lshape:'square',lrate:7,lamp:.35,dtype:'dist',dpos:'pre',drive:.45,warble:.1,rsize:8,rtone:6000,rmix:.5,torment:.25}],
['Heartbeat Below',{o1wave:'sine',o1oct:-2,o1lvl:.8,sub:.9,o2lvl:0,noise:0,penv:14,ptime:.06,ftype:'lowpass',cutoff:180,reso:1,fenv:1,fatk:.001,fdec:.08,atk:.002,dec:.22,sus:0,rel:.35,dtype:'tape',drive:.55,warble:0,dmix:0,rsize:2,rtone:3000,rmix:.15}],
['Bit Rot Static',{o1wave:'square',o2wave:'square',o2semi:6,o2lvl:.4,noise:.55,noiseColor:'brown',drift:40,bits:5,ftype:'lowpass',cutoff:2600,reso:11,lshape:'random',lrate:11,lfilt:2400,lamp:.4,atk:.05,dec:.5,sus:.8,rel:1.2,dtype:'hard',drive:.3,warble:.2,rsize:4,rmix:.3,crush:.35}],
['Wraith Wind',{o1lvl:0,o2lvl:0,sub:0,noise:1,noiseColor:'air',ftype:'bandpass',cutoff:650,reso:15,lshape:'wander',lrate:.05,lfilt:2000,lamp:.25,atk:2.5,dec:1,sus:1,rel:7,drive:.12,warble:.3,wrate:.3,dtime:.7,dfb:.3,dmix:.12,dpp:.7,rsize:16,rtone:3000,rmix:.6}],
['Cellar Organ',{voicing:'octave',o1wave:'square',o2wave:'sawtooth',o2semi:7,o2fine:3,o2lvl:.35,sub:.35,noise:.03,ftype:'lowpass',cutoff:2000,reso:2,fenv:.3,atk:.06,dec:.4,sus:.9,rel:2.5,lshape:'sine',lrate:6,lpitch:10,lamp:.15,dtype:'tape',drive:.3,warble:.4,wrate:.25,rsize:12,rtone:3500,rmix:.55,torment:.08}],
['Drowned Bell',{o1wave:'sine',o2wave:'sine',o2semi:19,o2fine:-25,o2lvl:.3,fm:.5,ring:.2,sub:0,noise:0,drift:25,ftype:'lowpass',cutoff:3500,reso:3,fenv:-2,fatk:.001,fdec:3,atk:.002,dec:5,sus:0,rel:7,lshape:'sine',lrate:.3,lfilt:600,drive:0,warble:.55,wrate:.2,dtime:.8,dfb:.55,dmix:.3,dpp:.6,rsize:16,rtone:2500,rmix:.7}],
['Tritone Hymn',{o1wave:'sawtooth',o1lvl:.55,o2wave:'sawtooth',o2semi:6,o2fine:4,o2lvl:.4,o3wave:'triangle',o3semi:1,o3fine:-8,o3lvl:.3,sub:.2,noise:.1,noiseColor:'air',drift:12,ftype:'lowpass',cutoff:900,reso:9,fenv:.8,fatk:2,fdec:6,lshape:'sine',lrate:.06,lpitch:35,lsplit:1,lfilt:400,atk:2.5,dec:3,sus:.9,rel:7,drive:.08,dtime:.7,dfb:.5,dmix:.2,dpp:.8,rsize:14,rtone:3200,rmix:.55}],
['Breathing Wall',{o1wave:'sawtooth',o1lvl:.5,o2wave:'sawtooth',o2fine:13,o2lvl:.5,sub:.2,noise:.6,noiseColor:'air',drift:8,ftype:'bandpass',cutoff:1000,reso:8,lshape:'wander',lrate:.03,lfilt:1500,lpitch:8,atk:2,dec:2,sus:1,rel:8,drive:0,warble:.2,wrate:.1,dtime:.9,dfb:.3,dmix:.12,rsize:18,rtone:2500,rmix:.6}],
['Claustrophobe',{o1wave:'sawtooth',o1lvl:.6,o2wave:'square',o2semi:1,o2fine:-6,o2lvl:.4,sub:.25,noise:.15,noiseColor:'pink',ftype:'bandpass',cutoff:700,reso:18,lshape:'wander',lrate:.01,lfilt:900,atk:.6,dec:1,sus:.9,rel:2.5,dtype:'tape',dpos:'pre',drive:.3,bits:10,warble:.15,wrate:.3,dmix:.05,rsize:1.6,rmix:.2}],
['Ring of Teeth',{mono:'mono',glide:.35,o1wave:'sine',o1lvl:.6,o2wave:'sine',o2semi:7,o2fine:30,o2lvl:.4,sub:.15,fm:.3,ring:.7,noise:.04,ftype:'lowpass',cutoff:3000,reso:8,fenv:1,fatk:.01,fdec:.6,atk:.01,dec:.6,sus:.8,rel:1.5,dtype:'hard',drive:.4,dtime:.33,dfb:.55,dmix:.3,dpp:1,rsize:4,rmix:.3}],
['Funeral Glide',{mono:'mono',glide:1.2,o1wave:'sawtooth',o1oct:-1,o1lvl:.6,o2wave:'sawtooth',o2fine:18,o2lvl:.45,o3wave:'square',o3semi:-11,o3fine:0,o3lvl:.2,sub:.5,noise:.05,noiseColor:'brown',ftype:'lowpass',cutoff:500,reso:11,fenv:1.5,fatk:.4,fdec:3,lshape:'sine',lrate:.008,lpitch:20,lsplit:.6,atk:.3,dec:2,sus:.9,rel:4,dtype:'fuzz',drive:.5,dtime:.8,dfb:.35,dmix:.15,rsize:16,rtone:1800,rmix:.45}],
['Backwards Choir',{ftype:'formant',vowel:2,reso:6,o1wave:'sawtooth',o1lvl:.55,o2wave:'sawtooth',o2semi:1,o2fine:9,o2lvl:.4,o3wave:'sawtooth',o3semi:6,o3fine:0,o3lvl:.25,sub:.1,noise:.2,noiseColor:'air',lshape:'wander',lrate:.04,lpitch:25,lsplit:.7,atk:1.5,dec:2,sus:.9,rel:5,drive:.06,rrev:'reverse',rsize:6,rtone:5000,rmix:.65,dtime:1.1,dfb:.5,dmix:.25,dpp:.7}],
['Haunted Tremolo',{...CL,src:'violins-tremolo',voicing:'minor2',atk:.5,rel:2.5,lshape:'wander',lrate:.05,lpitch:18,warble:.25,wrate:.3,dtime:.6,dfb:.35,dmix:.15,dpp:.5,rsize:12,rtone:3500,rmix:.5},DI],
['Cello Lament',{...CL,src:'cellos-sustain',atk:.6,rel:2.5,ftype:'lowpass',cutoff:2200,reso:9,lshape:'wander',lrate:.04,lfilt:600,dtype:'tape',dpos:'pre',drive:.25,rsize:14,rtone:2500,rmix:.45,dmix:.08},DI],
['Deep Bass Bow',{...CL,src:'contrabass',atk:.3,rel:1.6,ftype:'lowpass',cutoff:1200,reso:12,dtype:'fuzz',drive:.35,rsize:8,rtone:2000,rmix:.3},DI],
['Pizzicato Creep',{...CL,src:'violins-pizzicato',atk:.002,rel:.5,ftype:'highpass',cutoff:500,reso:8,dtime:.25,dfb:.45,dmix:.3,dpp:1,rsize:5,rmix:.3},DI],
['Plucked Dread',{...CL,src:'harp',voicing:'tritone',atk:.002,rel:1.4,rrev:'reverse',rsize:5,rmix:.6,dtime:.45,dfb:.5,dmix:.3,dpp:.7},DI],
['Funeral Organ',{...CL,src:'church-organ',voicing:'octave',atk:.2,rel:3,dtype:'tape',drive:.3,bits:12,warble:.3,wrate:.2,rsize:16,rtone:2200,rmix:.6,dmix:.1},DI],
['Broken Parlour Piano',{...CL,src:'upright-piano',atk:.002,rel:1,drift:25,warble:.45,wrate:.4,ftype:'lowpass',cutoff:4000,reso:4,dtype:'tape',dpos:'pre',drive:.2,bits:11,rsize:5,rmix:.3,dmix:.1},DI],
['Broken Music Box',{...CL,src:'glockenspiel',atk:.002,rel:1.5,ftype:'lowpass',cutoff:7000,reso:2,warble:.55,wrate:1.3,bits:8,dtime:.38,dfb:.4,dmix:.25,dpp:.6,rsize:7,rtone:5000,rmix:.4},DI],
['Sawblade Wail',{...CL,src:'saw',mono:'mono',glide:.6,atk:.5,rel:1.8,lshape:'sine',lrate:5,lpitch:30,dtype:'dist',drive:.3,rsize:10,rtone:4000,rmix:.5,dmix:.12},DI],
['Glass Spirits',{...CL,src:'glass',voicing:'minor2',atk:.6,rel:3,rrev:'reverse',rsize:9,rtone:6000,rmix:.6,dtime:.7,dfb:.4,dmix:.2,dpp:.8},DI],
['Waterphone Terror',{...CL,src:'waterphone',atk:.8,rel:4,ftype:'bandpass',cutoff:1500,reso:10,lshape:'wander',lrate:.3,lpitch:40,lfilt:1200,torment:.3,rsize:18,rtone:3000,rmix:.65,dmix:.15},DI],
['Ghost Bugler',{...CL,src:'bugle',atk:.01,rel:1.2,ftype:'lowpass',cutoff:5000,reso:1,warble:.35,wrate:.8,rsize:12,rtone:3500,rmix:.65,dtime:.6,dfb:.45,dmix:.25,dpp:.7},DI],
['Shellshock Reveille',{...CL,src:'bugle',atk:.004,rel:.5,ftype:'bandpass',cutoff:1600,reso:5,dtype:'hard',drive:.35,bits:9,rsize:3,rmix:.25,dmix:.1},DI],
['Tremolo Bit Rot',{...CL,src:'cellos-tremolo',voicing:'cluster',atk:.3,rel:2,dtype:'hard',dpos:'pre',drive:.3,bits:6,crush:.2,ftype:'lowpass',cutoff:3000,reso:8,lshape:'random',lrate:6,lfilt:1500,rsize:6,rmix:.35},DI]
];
const TRIM={"Abyssal Drone":1,"Jump Scare":-5,"Ghost Whisper":3,"Hell Siren":-8.5,"Haunted Music Box":16,"Metal Scrape":-2,"Possession Choir":-5.5,"Reverse Spirits":4,"Terror Riser":6,"Heartbeat Below":8,"Bit Rot Static":-9,"Wraith Wind":2,"Cellar Organ":-4,"Drowned Bell":7,"Tritone Hymn":-8,"Breathing Wall":9,"Claustrophobe":13.5,"Ring of Teeth":-11,"Funeral Glide":-12,"Backwards Choir":2.5,"Haunted Tremolo":9.5,"Cello Lament":6,"Deep Bass Bow":-12,"Pizzicato Creep":5.5,"Plucked Dread":7,"Funeral Organ":-8.5,"Broken Parlour Piano":6,"Broken Music Box":4,"Sawblade Wail":-11.5,"Glass Spirits":8.5,"Waterphone Terror":14,"Ghost Bugler":11.5,"Shellshock Reveille":-4,"Tremolo Bit Rot":-4};FACTORY.forEach(p=>{if(TRIM[p[0]]!=null)p[1].trim=TRIM[p[0]];});
const FGROUPS=(()=>{const g=[];FACTORY.forEach((p,i)=>{const n=p[2]||'Horror synths';let e=g.find(x=>x[0]===n);if(!e)g.push(e=[n,[]]);e[1].push(i);});return g;})();
let userPresets=[],myPresets=[],factoryExtra=[],communityPresets=[],reviewPreset=null;
try{userPresets=JSON.parse(localStorage.getItem('cdmc-heresy-presets')||localStorage.getItem('cdmc-haunt-presets')||'[]')}catch(e){userPresets=[]}
function persist(){try{localStorage.setItem('cdmc-heresy-presets',JSON.stringify(userPresets))}catch(e){}}
/* ============ AUDIO ENGINE ============ */
let ctx=null,voicesBus,trem,driveWS,crushWS,driveMake,wIn,wDelay,wLfo,wLfoG,wDry,wWet,wOut,
dIn,dDelay,dTone,dFb,dWet,dOut,rIn,conv,rDry,rWet,master,limiter,analyser,
lfoSrc=null,tracksBus,clickBus,outBus,finalLim,lfoOut,lfoPitchG,lfoFiltG,lfoAmpG,noiseBuf={},recNode,lfoSplitP,lfoSplitN,dDelay2,dFb2,dPL,dPR,rTone,preCurve=null,preKey='',preMake=1,lastNoteF=0,glideRatio=0;
const allVoices=[];const MAXV=18;const VOICE_GAIN=.24;
const G=(v)=>{const g=ctx.createGain();g.gain.value=v;return g};
function initAudio(useCtx){
const AC=window.AudioContext||window.webkitAudioContext;
ctx=useCtx||new AC({latencyHint:'interactive'});
voicesBus=G(1);trem=G(1);
driveWS=ctx.createWaveShaper();driveWS.oversample='4x';driveMake=G(1);
crushWS=ctx.createWaveShaper();
// warble
wIn=G(1);wOut=G(1);wDry=G(1);wWet=G(0);wDelay=ctx.createDelay(.2);wDelay.delayTime.value=.014;
wLfo=ctx.createOscillator();wLfo.frequency.value=.6;wLfoG=G(0);wLfo.connect(wLfoG).connect(wDelay.delayTime);wLfo.start();
wIn.connect(wDry).connect(wOut);wIn.connect(wDelay).connect(wWet).connect(wOut);
// delay
dIn=G(1);dOut=G(1);dDelay=ctx.createDelay(2.5);dTone=ctx.createBiquadFilter();dTone.type='lowpass';dTone.frequency.value=3200;dFb=G(.4);dWet=G(.2);
dDelay2=ctx.createDelay(2.5);dFb2=G(.4);dPL=ctx.createStereoPanner();dPR=ctx.createStereoPanner();
dIn.connect(dOut);dIn.connect(dDelay);dDelay.connect(dTone);dTone.connect(dFb);dFb.connect(dDelay2);dDelay2.connect(dFb2);dFb2.connect(dDelay);dTone.connect(dPL);dPL.connect(dWet);dDelay2.connect(dPR);dPR.connect(dWet);dWet.connect(dOut);
// reverb
rIn=G(1);conv=ctx.createConvolver();rDry=G(1);rWet=G(.4);master=G(.8);
rIn.connect(rDry).connect(master);rTone=ctx.createBiquadFilter();rTone.type='lowpass';rTone.frequency.value=18000;rTone.Q.value=.5;rIn.connect(conv).connect(rTone).connect(rWet).connect(master);
limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-4;limiter.knee.value=0;limiter.ratio.value=20;limiter.attack.value=.002;limiter.release.value=.2;
analyser=ctx.createAnalyser();analyser.fftSize=2048;analyser.smoothingTimeConstant=.75;
{const dcb=ctx.createBiquadFilter();dcb.type='highpass';dcb.frequency.value=16;dcb.Q.value=.6;voicesBus.connect(trem).connect(driveWS).connect(crushWS).connect(driveMake).connect(dcb).connect(wIn);}
wOut.connect(dIn);dOut.connect(rIn);
tracksBus=G(1);clickBus=G(.5);outBus=G(1);
finalLim=ctx.createDynamicsCompressor();finalLim.threshold.value=-2;finalLim.knee.value=0;finalLim.ratio.value=20;finalLim.attack.value=.002;finalLim.release.value=.2;
master.connect(limiter).connect(outBus);tracksBus.connect(outBus);clickBus.connect(outBus);
outBus.connect(finalLim).connect(analyser).connect(ctx.destination);
// LFO
lfoOut=G(1);lfoPitchG=G(0);lfoFiltG=G(0);lfoAmpG=G(0);lfoSplitP=G(0);lfoSplitN=G(0);lfoOut.connect(lfoSplitP);lfoOut.connect(lfoSplitN);
lfoOut.connect(lfoPitchG);lfoOut.connect(lfoFiltG);lfoOut.connect(lfoAmpG);lfoAmpG.connect(trem.gain);
buildLfo();
// noise
const len=ctx.sampleRate*3;
for(const c of ['white','pink','brown','air']){
const b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0);
let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,last=0,lp=0,tg=.6,env=.6;const bstep=Math.floor(ctx.sampleRate*.22);
for(let i=0;i<len;i++){const w=Math.random()*2-1;
if(c==='white')d[i]=w*.5;
else if(c==='pink'){b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.12;b6=w*.115926;}
else if(c==='brown'){last=(last+.02*w)/1.02;d[i]=last*3.2;}
else{lp+=(w-lp)*.16;if(i%bstep===0)tg=.2+Math.random()*.8;env+=(tg-env)*.00015;d[i]=w*.7*env;}
}
noiseBuf[c]=b;
}
// recorder tap (AudioWorklet; ScriptProcessor only where worklets are missing)
if(!useCtx){const tapSP=()=>{recNode=ctx.createScriptProcessor(2048,2,2);
recNode.onaudioprocess=e=>{if(!recording)return;const ib=e.inputBuffer;recChunks.push([ib.getChannelData(0).slice(0),ib.getChannelData(ib.numberOfChannels>1?1:0).slice(0)]);recLen+=ib.length;};
limiter.connect(recNode);const sink=G(0);recNode.connect(sink).connect(ctx.destination);};
if(ctx.audioWorklet&&window.AudioWorkletNode){const c0=ctx,lim0=limiter,code="class R extends AudioWorkletProcessor{constructor(){super();this.on=false;this.port.onmessage=e=>{this.on=!!e.data}}process(i){const x=i[0];if(this.on&&x&&x.length)this.port.postMessage([x[0].slice(0),(x[1]||x[0]).slice(0)]);return true}}registerProcessor('cds-hx-rec',R)";
c0.audioWorklet.addModule(URL.createObjectURL(new Blob([code],{type:'application/javascript'}))).then(()=>{const n=new AudioWorkletNode(c0,'cds-hx-rec',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit'});n.__wk=1;n.port.onmessage=e=>{if(!recording)return;recChunks.push(e.data);recLen+=e.data[0].length};lim0.connect(n);const sink=c0.createGain();sink.gain.value=0;n.connect(sink).connect(c0.destination);recNode=n;if(recording)n.port.postMessage(true);}).catch(tapSP);}
else tapSP();}
lastRev='';lastDrive=-1;lastBits=-1;
updateFX(true);
}
function buildLfo(){
if(!ctx)return;
const sr=ctx.sampleRate,shape=P.lshape,steps=shape==='random'?64:shape==='wander'?12:1;
const len=sr,b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0);
if(shape==='random'){const seg=len/steps;let v=0;for(let i=0;i<len;i++){if(i%Math.floor(seg)===0)v=Math.random()*2-1;d[i]=v;}}
else if(shape==='wander'){const pts=[];for(let k=0;k<steps;k++)pts.push(Math.random()*2-1);const seg=len/steps;for(let i=0;i<len;i++){const p=i/seg,k=Math.floor(p),fr=p-k,a=pts[k%steps],b=pts[(k+1)%steps];d[i]=a+(b-a)*(1-Math.cos(Math.PI*fr))/2;}}
else for(let i=0;i<len;i++){const p=i/len;
d[i]=shape==='sine'?Math.sin(2*Math.PI*p):shape==='triangle'?(p<.5?4*p-1:3-4*p):shape==='square'?(p<.5?1:-1):1-2*p;}
const s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=P.lrate/steps;s._steps=steps;
s.connect(lfoOut);s.start();
if(lfoSrc){try{lfoSrc.stop()}catch(e){}lfoSrc.disconnect();}
lfoSrc=s;
}
let lastRev='',lastDrive=-1,lastBits=-1,revTimer=null;
function driveCurve(a,type){const n=2048,c=new Float32Array(n),k=a*60;for(let i=0;i<n;i++){const x=i/(n-1)*2-1;let y;
if(k<.01)y=x;
else if(type==='tape'){const q=1+a*7,b=.18*a;y=Math.tanh(q*x+b*x*x)/Math.tanh(q+b);}
else if(type==='hard'){y=Math.max(-1,Math.min(1,x*(1+a*30)));}
else if(type==='fuzz'){const z=x*(1+a*90);y=Math.sign(z)*(1-Math.exp(-Math.abs(z)))*.85+.15*Math.max(-1,Math.min(1,z));}
else y=Math.tanh(x*(1+k))/Math.tanh(1+k);
c[i]=y;}return c;}
function setPre(v){if(!v.pre)return;const on=P.dpos==='pre'&&preCurve,k=on?preKey:'';if(v.pre._k===k)return;v.pre._k=k;v.pre.curve=on?preCurve:null;v.preG.gain.value=on?.35*preMake:1;}
function crushCurve(bits){const n=8192,c=new Float32Array(n),st=Math.pow(2,bits-1);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.round(x*st)/st;}return c;}
function makeImpulse(size,rev){
const sr=ctx.sampleRate,len=Math.floor(sr*size),b=ctx.createBuffer(2,len,sr);
for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;
for(let i=0;i<len;i++){const t=i/len;const w=Math.random()*2-1;const a=.25+.6*(1-t);y+=(w-y)*a;d[i]=y*Math.pow(1-t,2.6)*(i<sr*.012?i/(sr*.012):1);}
if(rev)d.reverse();}
return b;
}
function updateFX(force){
if(!ctx)return;const t=ctx.currentTime,s=(p,v,tc=.03)=>p.setTargetAtTime(v,t,tc);
// lfo
if(lfoSrc)s(lfoSrc.playbackRate,P.lrate/lfoSrc._steps,.02);
{const lp=eff('lpitch'),sp=eff('lsplit');s(lfoPitchG.gain,lp*(1-sp));s(lfoSplitP.gain,lp*sp);s(lfoSplitN.gain,-lp*sp);}s(lfoFiltG.gain,P.lfilt);
s(trem.gain,1-P.lamp/2);s(lfoAmpG.gain,P.lamp/2);
// damage
const dr=Math.round(eff('drive')*100)/100,pre=P.dpos==='pre',dk=dr+(P.dtype||'dist')+(pre?'p':'');
if(dk!==lastDrive){lastDrive=dk;const c=driveCurve(dr,P.dtype);preMake=1/(1+dr*1.6);
if(pre){driveWS.curve=null;s(driveMake.gain,1);preCurve=dr>0?c:null;preKey=dk;}else{driveWS.curve=c;s(driveMake.gain,preMake);preCurve=null;preKey='';}}
const bits=Math.round(eff('bits'));
if(bits!==lastBits){crushWS.curve=bits>=16?null:crushCurve(bits);lastBits=bits;}
const wb=eff('warble');s(wLfoG.gain,wb*.007);s(wLfo.frequency,P.wrate);s(wWet.gain,wb);s(wDry.gain,1-wb*.6);
// delay
s(dDelay.delayTime,P.dtime,.06);s(dFb.gain,P.dfb);s(dDelay2.delayTime,P.dtime,.06);s(dFb2.gain,P.dfb);{const pp=P.dpp||0;s(dPL.pan,-.9*pp);s(dPR.pan,.9*pp);}s(rTone.frequency,P.rtone||18000,.05);s(dWet.gain,P.dmix);
// reverb
const m=P.rmix;s(rDry.gain,Math.cos(m*Math.PI/2));s(rWet.gain,Math.sin(m*Math.PI/2)*1.15);
const key=P.rsize.toFixed(2)+P.rrev;
if(key!==lastRev){lastRev=key;clearTimeout(revTimer);
const go=()=>{conv.buffer=makeImpulse(P.rsize,P.rrev==='reverse')};
if(force)go();else revTimer=setTimeout(go,220);}
s(master.gain,P.master*1.15*Math.pow(10,(P.trim||0)/20));
}
const VOWELS=[[800,1150,2900],[400,1600,2700],[270,1850,2600],[450,800,2830],[325,700,2530]];
const FORM_G=[1,.55,.32];
function vowelF(x){const i=Math.min(3,Math.floor(x)),f=x-i;return VOWELS[i].map((v,k)=>v+(VOWELS[i+1][k]-v)*f);}
const formQ=k=>[8,11,13][k]*(.5+P.reso/12);
const bpGain=()=>P.ftype==='bandpass'?.8+.9*Math.sqrt(filtQ()):1;
const filtQ=()=>P.ftype==='lowpass'||P.ftype==='highpass'?P.reso:Math.max(.4,P.reso);
const fmAmt=f=>Math.pow(eff('fm'),2)*f*6;
function startVoice(note,scale,when){
if(P.src&&P.src!=='synth')return startAltVoice(note,scale,when);
if(allVoices.length>=MAXV){const old=allVoices.shift();killVoice(old,.03);}
const t=Math.max(ctx.currentTime+.005,when||0),f=440*Math.pow(2,(note-69)/12);
const v={note,f,srcs:[],detunes:[],filters:[],formant:P.ftype==='formant',released:false};
const mk=(type,freq)=>{const o=ctx.createOscillator();o.type=type;o.frequency.value=freq;v.srcs.push(o);return o;};
v.o1=mk(P.o1wave,f*Math.pow(2,P.o1oct));
v.o2=mk(P.o2wave,f*Math.pow(2,P.o2semi/12));v.o2.detune.value=eff('o2fine');
v.o3=mk(P.o3wave,f*Math.pow(2,P.o3semi/12));v.o3.detune.value=eff('o3fine');
v.sub=mk('sine',f*Math.pow(2,P.o1oct-1));
v.drift=mk('sine',.06+Math.random()*.35);v.driftG=G(eff('drift'));v.drift.connect(v.driftG);
v.pcs=ctx.createConstantSource();v.pcs.offset.value=0;v.srcs.push(v.pcs);
v.fcs=ctx.createConstantSource();v.fcs.offset.value=0;v.srcs.push(v.fcs);
for(const o of [v.o1,v.o2,v.o3,v.sub]){v.pcs.connect(o.detune);v.driftG.connect(o.detune);lfoPitchG.connect(o.detune);(o===v.o2||o===v.o3?lfoSplitN:lfoSplitP).connect(o.detune);v.detunes.push(o.detune);}
if(glideRatio>0){for(const o of [v.o1,v.o2,v.o3,v.sub]){const tf=o.frequency.value;o.frequency.setValueAtTime(tf*glideRatio,t);o.frequency.setTargetAtTime(tf,t,Math.max(.005,P.glide/3));}}
v.mix=G(VOICE_GAIN*scale);
v.o1g=G(P.o1lvl);v.o2g=G(P.o2lvl);v.subg=G(P.sub);v.o3g=G(eff('o3lvl'));v.o3.connect(v.o3g).connect(v.mix);
v.o1.connect(v.o1g).connect(v.mix);v.o2.connect(v.o2g).connect(v.mix);v.sub.connect(v.subg).connect(v.mix);
v.fmG=G(fmAmt(f));v.o2.connect(v.fmG);v.fmG.connect(v.o1.frequency);
v.ringV=G(0);v.o1.connect(v.ringV);v.o2.connect(v.ringV.gain);v.ringG=G(eff('ring'));v.ringV.connect(v.ringG).connect(v.mix);
v.ns=ctx.createBufferSource();v.ns.buffer=noiseBuf[P.noiseColor];v.ns.loop=true;v.srcs.push(v.ns);
v.nG=G(eff('noise'));if(P.noiseColor==='air'){const nb=G(1);for(const [r,q,l] of [[1,9,1],[2,9,.55],[3,7,.2]]){const fc=Math.min(9000,Math.max(80,f*r)),bq=ctx.createBiquadFilter();bq.type='bandpass';bq.frequency.value=fc;bq.Q.value=q;v.ns.connect(bq).connect(G(l*Math.sqrt(ctx.sampleRate/2/(fc/q))*.65)).connect(nb);}const ab=ctx.createBiquadFilter();ab.type='bandpass';ab.frequency.value=1300;ab.Q.value=.9;v.ns.connect(ab).connect(G(.5)).connect(nb);nb.connect(v.nG);}else v.ns.connect(v.nG);v.nG.connect(v.mix);
v.pre=ctx.createWaveShaper();v.pre.oversample='2x';v.preG=G(1);v.mix.connect(v.pre).connect(v.preG);v.mix=v.preG;setPre(v);
v.out=G(1);
if(v.formant){const fr=vowelF(P.vowel);
for(let k=0;k<3;k++){const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=fr[k];b.Q.value=formQ(k);
const g=G(FORM_G[k]*2.4);v.mix.connect(b);b.connect(g).connect(v.out);v.filters.push(b);}}
else{const b=ctx.createBiquadFilter();b.type=P.ftype;b.frequency.value=P.cutoff;b.Q.value=filtQ();v.mix.connect(b);b.connect(v.out);v.filters.push(b);}
for(const b of v.filters){v.fcs.connect(b.detune);lfoFiltG.connect(b.detune);}
if(!v.formant)v.out.gain.value=bpGain();v.vca=G(0);v.out.connect(v.vca).connect(voicesBus);
// envelopes
const atk=P.atk,g=v.vca.gain;
g.setValueAtTime(0,t);g.linearRampToValueAtTime(1,t+atk);g.setTargetAtTime(P.sus,t+atk,P.dec/3);
if(P.penv!==0){v.pcs.offset.setValueAtTime(P.penv*100,t);v.pcs.offset.setTargetAtTime(0,t,P.ptime/4);}
if(P.fenv!==0){const o=v.fcs.offset;o.setValueAtTime(0,t);o.linearRampToValueAtTime(P.fenv*1200,t+P.fatk);o.setTargetAtTime(0,t+P.fatk,P.fdec/3);}
for(const s of v.srcs){if(s===v.ns)s.start(t,Math.random()*2.5);else s.start(t);}
v.o1.onended=()=>cleanup(v);
allVoices.push(v);
return v;
}
function holdAt(p,t){if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{const val=p.value;p.cancelScheduledValues(t);p.setValueAtTime(val,t);}}
function releaseVoice(v,when){
if(v.released)return;v.released=true;
const t=Math.max(ctx.currentTime,when||0),rel=P.rel;holdAt(v.vca.gain,t);v.vca.gain.setTargetAtTime(0,t,rel/5);
const end=t+rel*1.25+.05;for(const s of v.srcs)try{s.stop(end)}catch(e){}
}
function killVoice(v,time){
v.released=true;const t=ctx.currentTime;holdAt(v.vca.gain,t);v.vca.gain.setTargetAtTime(0,t,time/4);
for(const s of v.srcs)try{s.stop(t+time+.02)}catch(e){}
}
function cleanup(v){
for(const d of v.detunes){try{lfoPitchG.disconnect(d)}catch(e){}try{lfoSplitP.disconnect(d)}catch(e){}try{lfoSplitN.disconnect(d)}catch(e){}}
for(const b of v.filters)try{lfoFiltG.disconnect(b.detune)}catch(e){}
try{v.vca.disconnect()}catch(e){}
const i=allVoices.indexOf(v);if(i>=0)allVoices.splice(i,1);
}
function updateVoices(){
if(!ctx)return;const t=ctx.currentTime,s=(p,v)=>p.setTargetAtTime(v,t,.025);
const fr=vowelF(P.vowel);
for(const v of allVoices){
setPre(v);if(!v.formant&&v.out)s(v.out.gain,bpGain());
if(!v.alt){s(v.o3g.gain,eff('o3lvl'));s(v.o3.frequency,v.f*Math.pow(2,P.o3semi/12));s(v.o3.detune,eff('o3fine'));if(v.o3.type!==P.o3wave)v.o3.type=P.o3wave;setPre(v);s(v.o1g.gain,P.o1lvl);s(v.o2g.gain,P.o2lvl);s(v.subg.gain,P.sub);s(v.nG.gain,eff('noise'));s(v.ringG.gain,eff('ring'));
s(v.fmG.gain,fmAmt(v.f));s(v.driftG.gain,eff('drift'));
s(v.o1.frequency,v.f*Math.pow(2,P.o1oct));s(v.sub.frequency,v.f*Math.pow(2,P.o1oct-1));
s(v.o2.frequency,v.f*Math.pow(2,P.o2semi/12));s(v.o2.detune,eff('o2fine'));
if(v.o1.type!==P.o1wave)v.o1.type=P.o1wave;if(v.o2.type!==P.o2wave)v.o2.type=P.o2wave;}
if(v.formant)v.filters.forEach((b,k)=>{s(b.frequency,fr[k]);s(b.Q,formQ(k));});
else{const b=v.filters[0];if(P.ftype!=='formant'&&b.type!==P.ftype)b.type=P.ftype;s(b.frequency,P.cutoff);s(b.Q,filtQ());}
}
}
let upPending=false;
function scheduleUpdate(){if(upPending)return;upPending=true;requestAnimationFrame(()=>{upPending=false;updateFX();updateVoices();});}
/* ============ NOTES ============ */
let baseOct=3,hold=false;const held=new Map();
const baseMidi=()=>12*(baseOct+1);
const pressed=[];const isSynth=()=>!P.src||P.src==='synth';const mf=n=>440*Math.pow(2,(n-69)/12);
function glideTo(vs,n){const iv=VOICINGS[P.voicing].iv,t=ctx.currentTime,tc=Math.max(.004,P.glide/3);
vs.forEach((v,k)=>{if(v.alt||v.released)return;const nn=n+(iv[k]||0),nf=mf(nn);v.f=nf;v.note=nn;
const T=[[v.o1,nf*Math.pow(2,P.o1oct)],[v.o2,nf*Math.pow(2,P.o2semi/12)],[v.o3,nf*Math.pow(2,P.o3semi/12)],[v.sub,nf*Math.pow(2,P.o1oct-1)]];
for(const [o,tf] of T){holdAt(o.frequency,t);o.frequency.setTargetAtTime(tf,t,tc);}holdAt(v.fmG.gain,t);v.fmG.gain.setTargetAtTime(fmAmt(nf),t,tc);});}
function noteOn(n){
if(!ctx)return;
const pi=pressed.indexOf(n);if(pi>=0)pressed.splice(pi,1);pressed.push(n);
if(P.mono==='mono'&&isSynth()){const cur=[...held.keys()].filter(k=>k!==n);
if(cur.length){const last=cur[cur.length-1],vs=held.get(last);for(const k of cur)if(k!==last)noteOffForce(k);held.delete(last);keyLight(last,false);
if(vs.every(v=>!v.released&&!v.alt)){glideTo(vs,n);held.set(n,vs);keyLight(n,true);lastNoteF=mf(n);return;}vs.forEach(releaseVoice);}}
if(held.has(n)){noteOffForce(n);if(hold)return;}
glideRatio=P.glide>0&&lastNoteF>0?lastNoteF/mf(n):0;lastNoteF=mf(n);
const iv=VOICINGS[P.voicing].iv,sc=1/Math.sqrt(iv.length);
held.set(n,iv.map(i=>startVoice(n+i,sc)));glideRatio=0;keyLight(n,true);
}
function noteOff(n){const pi=pressed.indexOf(n);if(pi>=0)pressed.splice(pi,1);if(hold)return;
if(P.mono==='mono'&&isSynth()&&held.has(n)&&pressed.length){const back=pressed[pressed.length-1];if(!held.has(back)){const vs=held.get(n);held.delete(n);keyLight(n,false);glideTo(vs,back);held.set(back,vs);keyLight(back,true);lastNoteF=mf(back);return;}}
noteOffForce(n);}
function noteOffForce(n){const vs=held.get(n);if(!vs)return;vs.forEach(releaseVoice);held.delete(n);keyLight(n,false);}
function releaseAll(){for(const n of [...held.keys()])noteOffForce(n);}
function panic(){releaseAll();for(const v of [...allVoices])killVoice(v,.05);if(ctx){dFb.gain.cancelScheduledValues(0);dFb.gain.value=0;setTimeout(()=>scheduleUpdate(),400);}}
function sting(){
if(!ctx)return;const n=baseMidi()+12,iv=[0,1,6,11,13],sc=1/Math.sqrt(iv.length);
const vs=iv.map(i=>startVoice(n+i,sc));flash();setTimeout(()=>vs.forEach(releaseVoice),140);
}
/* ============ UI: KNOBS ============ */
const ui={};
const norm=(d,v)=>d.log?Math.log(v/d.min)/Math.log(d.max/d.min):(v-d.min)/(d.max-d.min);
const denorm=(d,n)=>{let v=d.log?d.min*Math.pow(d.max/d.min,n):d.min+n*(d.max-d.min);if(d.step)v=Math.round(v/d.step)*d.step;return clamp(v,d.min,d.max);};
function fmt(d,v){
switch(d.fmt){
case 'pct':return Math.round(v*100)+'%';
case 'int':return (v>0?'+':'')+Math.round(v);
case 'st':return (v>0?'+':'')+Math.round(v)+' st';
case 'ct':return Math.round(v)+'¢';
case 'oct':return (v>0?'+':'')+v.toFixed(1)+' oct';
case 's':return v<1?Math.round(v*1000)+' ms':v.toFixed(v<10?2:1)+' s';
case 'hz':return v>=1000?(v/1000).toFixed(v>=10000?1:2)+' kHz':Math.round(v)+' Hz';
case 'hzs':return v<1?v.toFixed(2)+' Hz':v.toFixed(1)+' Hz';
case 'bits':return v>=16?'Off':Math.round(v)+'-bit';
case 'vowel':{const L='AEIOU',i=Math.min(3,Math.floor(v)),f=v-i;return f<.15?L[i]:f>.85?L[i+1]:L[i]+'→'+L[i+1];}
default:return v.toFixed(1);
}
}
function polar(r,deg){const a=(deg-90)*Math.PI/180;return [30+r*Math.cos(a),30+r*Math.sin(a)];}
function arc(r,a0,a1){if(a1-a0<.5)a1=a0+.5;const [x0,y0]=polar(r,a0),[x1,y1]=polar(r,a1);return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;}
function makeKnob(id){
const d=PARAMS[id],el=document.createElement('div');el.className='knob'+(d.big?' big':'');el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-label',d.label);
el.innerHTML=`<div class="kring"><svg viewBox="0 0 60 60"><path d="${arc(26.5,-135,135)}" fill="none" stroke="#1c120d" stroke-width="6" stroke-linecap="butt"/>
<path class="val" fill="none" stroke="#e8452c" stroke-width="6" stroke-linecap="butt"/></svg><i class="cap"><b></b></i></div>
<div class="kv"></div><div class="kl">${d.label}</div>`;
const valP=el.querySelector('.val'),ptr=el.querySelector('.cap b'),kv=el.querySelector('.kv');
const render=()=>{const v=P[id],n=norm(d,v),ang=-135+270*n;
let a0=-135,a1=ang;if(d.min<0&&d.max>0){const z=-135+270*norm(d,0);a0=Math.min(z,ang);a1=Math.max(z,ang);}
valP.setAttribute('d',arc(26.5,a0,a1));ptr.style.transform='rotate('+ang.toFixed(1)+'deg)';
kv.textContent=fmt(d,v);el.setAttribute('aria-valuetext',fmt(d,v));};
let sy=0,sx=0,sn=0,lastTap=0,drag=false;
el.addEventListener('pointerdown',e=>{e.preventDefault();const now=performance.now();
if(now-lastTap<300){setParam(id,d.def);lastTap=0;return;}lastTap=now;
drag=true;sy=e.clientY;sx=e.clientX;sn=norm(d,P[id]);el.setPointerCapture(e.pointerId);});
el.addEventListener('pointermove',e=>{if(!drag)return;const fine=e.shiftKey?.25:1;
const n=clamp(sn+((sy-e.clientY)/180+(e.clientX-sx)/360)*fine,0,1);setParam(id,denorm(d,n));});
const end=()=>{drag=false};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
el.addEventListener('wheel',e=>{e.preventDefault();setParam(id,denorm(d,clamp(norm(d,P[id])-Math.sign(e.deltaY)*.02,0,1)));},{passive:false});
el.addEventListener('keydown',e=>{const k=e.key;if(k==='ArrowUp'||k==='ArrowRight'||k==='ArrowDown'||k==='ArrowLeft'){e.preventDefault();e.stopPropagation();
const dir=(k==='ArrowUp'||k==='ArrowRight')?1:-1;setParam(id,denorm(d,clamp(norm(d,P[id])+dir*(d.step?d.step/(d.max-d.min)+1e-6:.02),0,1)));}});
ui[id]={el,render};render();return el;
}
function makeSel(id){
const d=PARAMS[id],w=document.createElement('div');w.className='sel';
w.innerHTML=`<label>${d.label}</label><select aria-label="${d.label}">${d.sel.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select>`;
const s=w.querySelector('select');s.addEventListener('change',()=>setParam(id,s.value));
s.addEventListener('keydown',e=>e.stopPropagation());
ui[id]={el:w,render:()=>{s.value=P[id]}};ui[id].render();return w;
}
function setParam(id,v,silent){
P[id]=v;if(ui[id])ui[id].render();
if(id==='lshape'&&ctx)buildLfo();
if(id==='ftype'||id==='src')refreshDim();if(id==='src'&&!silent)srcDefaults(v);
drawPads();
if(!silent)scheduleUpdate();
}
function refreshDim(){srcDim();const f=P.ftype==='formant';if(ui.cutoff)ui.cutoff.el.classList.toggle('off',f);if(ui.vowel)ui.vowel.el.classList.toggle('off',!f);
drawPads();}
function refreshAll(){for(const k in ui)ui[k].render();refreshDim();if(ctx){buildLfo();updateFX();updateVoices();}}
const panels=document.getElementById('panels');
for(const [title,ids] of LAYOUT){
const p=document.createElement('div');p.className='panel';p.innerHTML=`<div class="ttl">${title}</div>`;
const c=document.createElement('div');c.className='ctrls';
for(const id of ids)c.appendChild(PARAMS[id].sel?makeSel(id):makeKnob(id));
p.appendChild(c);panels.appendChild(p);
}
const macroRow=document.getElementById('macroRow');
['torment','crush','master'].forEach(id=>macroRow.appendChild(makeKnob(id)));
/* ============ PRESET UI ============ */
const presetSel=document.getElementById('presetSel'),patchName=document.getElementById('patchName');
function buildPresetSel(sel){
let h=FGROUPS.map(([g,ix])=>'<optgroup label="'+g+'">'+ix.map(i=>`<option value="f${i}">${FACTORY[i][0]}</option>`).join('')+'</optgroup>').join('');
if(false)h+='<optgroup label="My sounds">'+myPresets.map((p,i)=>`<option value="m${i}">${esc(p.name)}${p.status==='publish'?'':p.status==='review'?' · under review':' · pending'}</option>`).join('')+'</optgroup>';
if(false)h+='<optgroup label="Community">'+communityPresets.map((p,i)=>`<option value="c${i}">${esc(p.name)} · ${esc(p.author)}</option>`).join('')+'</optgroup>';if(reviewPreset)h+='<optgroup label="Under review"><option value="r0">'+esc(reviewPreset.name)+' · '+esc(reviewPreset.author)+'</option></optgroup>';h+='<option value="x" hidden>— Summoned —</option>';
presetSel.innerHTML=h;presetSel.value=sel||'f0';
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function loadPreset(val){
let name,data;
if(val[0]==='f'){[name,data]=FACTORY[+val.slice(1)];}
else if(val[0]==='u'){const u=userPresets[+val.slice(1)];if(!u)return;name=u.name;data=u.params;}else if(val[0]==='m'){const u=myPresets[+val.slice(1)];if(!u)return;name=u.name;data=u.params;}else if(val[0]==='g'){const u=factoryExtra[+val.slice(1)];if(!u)return;name=u.name;data=u.params;}else if(val[0]==='c'){const u=communityPresets[+val.slice(1)];if(!u)return;name=u.name;data=u.params;}else if(val[0]==='r'){if(!reviewPreset)return;name=reviewPreset.name;data=reviewPreset.params;}
else return;
const keep={master:P.master};P={...DEFAULTS,...data,...keep};
for(const k in P)if(!(k in PARAMS))delete P[k];
patchName.textContent=name;presetSel.value=val;refreshAll();
}
presetSel.addEventListener('change',()=>loadPreset(presetSel.value));
presetSel.addEventListener('keydown',e=>e.stopPropagation());
function stepPreset(dir){const opts=[...presetSel.options].filter(o=>o.value!=='x');let i=opts.findIndex(o=>o.value===presetSel.value);
i=(i+dir+opts.length)%opts.length;loadPreset(opts[i].value);}
document.getElementById('prev').onclick=()=>stepPreset(-1);
document.getElementById('next').onclick=()=>stepPreset(1);
const rnd=Math.random,pick=a=>a[Math.floor(rnd()*a.length)],lr=(a,b)=>a*Math.pow(b/a,rnd());
document.getElementById('summon').onclick=()=>{
const w=['sine','triangle','sawtooth','square'];
const q={
o1wave:pick(w),o2wave:pick(w),o1oct:pick([-2,-1,-1,0,0,0,1]),o1lvl:.4+rnd()*.5,sub:rnd()<.5?rnd()*.6:0,
o2semi:pick([1,6,11,13,-6,-11,0,12,-12,18,7]),o2fine:Math.round(rnd()*40),o2lvl:rnd()*.7,
fm:rnd()<.5?Math.pow(rnd(),2)*.7:0,ring:rnd()<.35?rnd()*.6:0,drift:Math.round(rnd()*55),noise:Math.pow(rnd(),2)*.6,noiseColor:pick(['white','pink','brown']),
voicing:pick(['single','single','single','octave','tritone','minor2','dim','cluster','abyss']),
penv:rnd()<.3?Math.round((rnd()*2-1)*24):0,ptime:lr(.05,6),
ftype:pick(['lowpass','lowpass','lowpass','bandpass','highpass','formant','formant','notch']),cutoff:lr(180,7000),reso:rnd()*16,vowel:rnd()*4,
fenv:(rnd()*6-2),fatk:lr(.001,3),fdec:lr(.1,8),
atk:lr(.001,5),dec:lr(.1,5),sus:rnd(),rel:lr(.4,9),
lshape:pick(['sine','triangle','square','saw','random']),lrate:lr(.05,12),lpitch:Math.pow(rnd(),3)*400,lfilt:Math.pow(rnd(),2)*2400,lamp:Math.pow(rnd(),3)*.5,
drive:rnd()*.55,bits:rnd()<.25?Math.round(4+rnd()*8):16,warble:rnd()*.6,wrate:lr(.1,4),
dtime:lr(.05,1.5),dfb:rnd()*.7,dmix:rnd()*.4,rsize:lr(2,11),rmix:.2+rnd()*.5,rrev:rnd()<.15?'reverse':'normal'
};
if(q.o1lvl+q.o2lvl+q.sub+q.noise<.3)q.o1lvl=.7;
const A=['Rotting','Hollow','Cursed','Drowned','Feral','Unholy','Wretched','Sunken','Bleeding','Forgotten','Shrouded','Starving'],
N=['Choir','Cellar','Wraith','Engine','Lullaby','Hive','Abyss','Chapel','Organ','Static','Lantern','Marrow'];
P={...DEFAULTS,...q,torment:P.torment,crush:P.crush,master:P.master};
patchName.textContent=pick(A)+' '+pick(N);presetSel.value='x';refreshAll();
};
const saveModal=document.getElementById('saveModal'),saveName=document.getElementById('saveName'),saveMsg=document.getElementById('saveMsg');
const helpModal=document.getElementById('helpModal');
document.getElementById('helpBtn').onclick=()=>helpModal.classList.add('show');
document.getElementById('helpOk').onclick=()=>helpModal.classList.remove('show');
[saveModal,helpModal].forEach(m=>m.addEventListener('pointerdown',e=>{if(e.target===m)m.classList.remove('show')}));
buildPresetSel('f0');
const adv=document.getElementById('adv'),advBtn=adv.querySelector('.adv-btn');
try{if(localStorage.getItem('cdmc-heresy-adv')==='1')adv.open=true;}catch(e){}
const advSync=()=>{advBtn.textContent=adv.open?'Hide':'Show';try{localStorage.setItem('cdmc-heresy-adv',adv.open?'1':'0')}catch(e){}};
adv.addEventListener('toggle',advSync);advSync();
/* ============ KEYBOARD ============ */
const kb=document.getElementById('kb'),NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const KEYCOUNT=25,isBlack=i=>[1,3,6,8,10].includes(i%12),whites=[...Array(KEYCOUNT).keys()].filter(i=>!isBlack(i)).length;
const keyEls=[];let wi=0;
for(let i=0;i<KEYCOUNT;i++){
const k=document.createElement('div');k.dataset.off=i;
if(isBlack(i)){k.className='bk';const w=100/whites*.62;k.style.width=w+'%';k.style.left=(wi*100/whites-w/2)+'%';}
else{k.className='wk';if(i%12===0)k.innerHTML='<span></span>';wi++;}
kb.appendChild(k);keyEls[i]=k;
}
function labelKeys(){keyEls.forEach((k,i)=>{const s=k.querySelector('span');if(s)s.textContent='C'+(baseOct+i/12);});document.getElementById('octLbl').textContent='C'+baseOct;}
labelKeys();
function keyLight(n,on){const i=n-baseMidi();if(keyEls[i])keyEls[i].classList.toggle('on',on);}
const ptrNote=new Map();
kb.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-off]');if(!k)return;e.preventDefault();
const n=baseMidi()+ +k.dataset.off;ptrNote.set(e.pointerId,n);noteOn(n);kb.setPointerCapture(e.pointerId);});
kb.addEventListener('pointermove',e=>{if(!ptrNote.has(e.pointerId))return;const el=document.elementFromPoint(e.clientX,e.clientY),k=el&&el.closest&&el.closest('[data-off]');
if(!k)return;const n=baseMidi()+ +k.dataset.off,old=ptrNote.get(e.pointerId);if(n!==old){if(!hold)noteOff(old);ptrNote.set(e.pointerId,n);if(!(hold&&held.has(n)))noteOn(n);}});
const kbUp=e=>{const n=ptrNote.get(e.pointerId);if(n===undefined)return;ptrNote.delete(e.pointerId);noteOff(n);};
kb.addEventListener('pointerup',kbUp);kb.addEventListener('pointercancel',kbUp);
const KEYMAP={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12,o:13,l:14,p:15,';':16};
const downKeys=new Map();
window.addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;const t=SR.activeElement||e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='SELECT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;if(!SR.activeElement&&e.target!==D.body&&e.target!==D.documentElement&&e.target!==H)return;
const k=(e.key||'').toLowerCase();
if(k===' '||k==='r'||k in KEYMAP)ensureAudio();
if(k===' '){if(t&&t.tagName==='BUTTON')return;e.preventDefault();S.playing?stopT():play();return;}
if(k==='r'){S.recording?stopT():startRec();return;}
if(k==='z'){setOct(-1);return;}if(k==='x'){setOct(1);return;}
if(k in KEYMAP){const n=baseMidi()+KEYMAP[k];downKeys.set(k,n);noteOn(n);}});
window.addEventListener('keyup',e=>{const k=(e.key||'').toLowerCase();if(downKeys.has(k)){noteOff(downKeys.get(k));downKeys.delete(k);}});
function setOct(d){const nb=clamp(baseOct+d,0,6);if(nb===baseOct)return;if(!hold)releaseAll();
keyEls.forEach(k=>k.classList.remove('on'));baseOct=nb;labelKeys();for(const n of held.keys())keyLight(n,true);}
document.getElementById('octDn').onclick=()=>setOct(-1);
document.getElementById('octUp').onclick=()=>setOct(1);
const holdBtn=document.getElementById('holdBtn');
holdBtn.onclick=()=>{hold=!hold;holdBtn.setAttribute('aria-pressed',hold);if(!hold)releaseAll();};
document.getElementById('stingBtn').onclick=sting;
document.getElementById('panicBtn').onclick=panic;
/* ============ TOUCH PADS ============ */
function sizeCanvas(c){const r=c.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);c.width=Math.max(1,r.width*dpr);c.height=Math.max(1,r.height*dpr);}
const formant=()=>P.ftype==='formant';
const PADS=[
{id:'padFear',name:'Fear',xl:()=>formant()?'Vowel':'Cutoff',yl:()=>'Torment',
gx:()=>formant()?P.vowel/4:norm(PARAMS.cutoff,P.cutoff),gy:()=>P.torment,
sx:v=>formant()?setParam('vowel',v*4):setParam('cutoff',denorm(PARAMS.cutoff,v)),sy:v=>setParam('torment',v)},
{id:'padSpace',name:'Space',xl:()=>'Reverb',yl:()=>'Echo',
gx:()=>P.rmix,gy:()=>clamp(P.dmix/.55,0,1),
sx:v=>setParam('rmix',v),sy:v=>{setParam('dmix',v*.55);setParam('dfb',v*.82);}},
{id:'padMotion',name:'Motion',xl:()=>'Speed',yl:()=>'Depth',
gx:()=>norm(PARAMS.lrate,P.lrate),gy:()=>clamp(P.lfilt/3600,0,1),
sx:v=>setParam('lrate',denorm(PARAMS.lrate,v)),sy:v=>{setParam('lfilt',v*3600);setParam('lpitch',v*v*240);setParam('lamp',v*.3);}}
];
for(const p of PADS){
p.el=document.getElementById(p.id);p.cv=p.el.querySelector('canvas');p.g=p.cv.getContext('2d');
p.lx=p.el.querySelector('.lx');p.ly=p.el.querySelector('.ly');
let drag=false;
const move=e=>{const r=p.el.getBoundingClientRect();p.sx(clamp((e.clientX-r.left)/r.width,0,1));p.sy(clamp(1-(e.clientY-r.top)/r.height,0,1));};
p.el.addEventListener('pointerdown',e=>{e.preventDefault();drag=true;p.el.setPointerCapture(e.pointerId);move(e);});
p.el.addEventListener('pointermove',e=>{if(drag)move(e);});
const end=()=>{drag=false};p.el.addEventListener('pointerup',end);p.el.addEventListener('pointercancel',end);
}
function drawPad(p){
const W=p.cv.width,H=p.cv.height,g=p.g;if(!W)return;g.clearRect(0,0,W,H);
g.strokeStyle='rgba(255,170,120,.07)';g.lineWidth=1;
for(let i=1;i<8;i++){g.beginPath();g.moveTo(i*W/8,0);g.lineTo(i*W/8,H);g.stroke();g.beginPath();g.moveTo(0,i*H/8);g.lineTo(W,i*H/8);g.stroke();}
const x=clamp(p.gx(),0,1)*W,y=(1-clamp(p.gy(),0,1))*H;
const gr=g.createRadialGradient(x,y,0,x,y,Math.max(W,H)*.3);gr.addColorStop(0,'rgba(255,90,46,.55)');gr.addColorStop(1,'rgba(255,90,46,0)');
g.fillStyle=gr;g.fillRect(0,0,W,H);
g.strokeStyle='rgba(232,69,44,.45)';g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.moveTo(0,y);g.lineTo(W,y);g.stroke();
g.shadowColor='#ff5a2e';g.shadowBlur=16;g.fillStyle='#ffd8bc';g.beginPath();g.arc(x,y,6*(W/p.cv.clientWidth||1),0,Math.PI*2);g.fill();g.shadowBlur=0;
p.lx.textContent='← '+p.xl()+' →';p.ly.textContent=p.yl()+' ↑';
}
let padRaf=0;
function drawPads(){if(padRaf)return;padRaf=requestAnimationFrame(()=>{padRaf=0;PADS.forEach(drawPad);});}
/* ============ SCOPE ============ */
const scope=document.getElementById('scope'),sg=scope.getContext('2d');let td,fd,flashT=0;
function flash(){flashT=performance.now();}
function drawScope(){
requestAnimationFrame(drawScope);studioTick();
const W=scope.width,H=scope.height;sg.fillStyle='rgba(6,4,3,.42)';sg.fillRect(0,0,W,H);
const fl=Math.max(0,1-(performance.now()-flashT)/300);if(fl>0){sg.fillStyle=`rgba(200,32,42,${fl*.35})`;sg.fillRect(0,0,W,H);}
if(!analyser)return;
if(!td){td=new Float32Array(analyser.fftSize);fd=new Uint8Array(analyser.frequencyBinCount);}
analyser.getByteFrequencyData(fd);
const bars=96,bw=W/bars;
for(let i=0;i<bars;i++){const idx=Math.floor(Math.pow(i/bars,2)*fd.length*.7),v=fd[idx]/255;
sg.fillStyle=`rgba(255,90,46,${.07+v*.3})`;sg.fillRect(i*bw,H-v*H*.9,bw-1,v*H*.9);}
analyser.getFloatTimeDomainData(td);
let start=0;for(let i=1;i<td.length/2;i++){if(td[i-1]<0&&td[i]>=0){start=i;break;}}
const n=Math.floor(td.length/2);
sg.lineWidth=2*(W/scope.clientWidth||1);sg.strokeStyle='#ffb894';sg.shadowColor='#ff5a2e';sg.shadowBlur=12;sg.beginPath();
for(let i=0;i<n;i++){const x=i/n*W,y=H/2-td[start+i]*H*.42;i?sg.lineTo(x,y):sg.moveTo(x,y);}
sg.stroke();sg.shadowBlur=0;
}
function resize(){sizeCanvas(scope);PADS.forEach(p=>sizeCanvas(p.cv));drawPads();layoutStudio();}
window.addEventListener('resize',resize);
/* ============ STUDIO (multitrack layers) ============ */
let recording=false,recChunks=[],recLen=0,clickTimer=null;
const S={tracks:[],playing:false,recording:false,pos:0,t0:0,p0:0,pps:40,click:false,bpm:90,srcs:[],nextBeat:0,recP0:0,nextId:1};
const TCOL=['#e8452c','#d9a441','#e9e2d0','#c8202a','#b3a893','#ff7a4a','#7bd389','#a8794f'];
const MAXT=8;
const stBody=document.getElementById('stBody'),stTime=document.getElementById('stTime'),stMsgEl=document.getElementById('stMsg'),recInd=document.getElementById('recInd');
const fmtT=s=>{s=Math.max(0,s);const m=Math.floor(s/60);return m+':'+(s%60).toFixed(1).padStart(4,'0');};
const stMsg=t=>{stMsgEl.textContent=t;};
const projLen=()=>S.tracks.reduce((m,t)=>Math.max(m,t.offset+t.buf.duration),0);
const curPos=()=>S.playing?S.p0+(ctx.currentTime-S.t0):S.pos;
const hdrW=()=>parseFloat(getComputedStyle(document.getElementById('studio')).getPropertyValue('--hdr'))||160;
function audible(t){const solo=S.tracks.some(x=>x.solo);return !t.mute&&(!solo||t.solo);}
function applyTrackMix(){if(!ctx)return;const n=ctx.currentTime;for(const t of S.tracks){t.g.gain.setTargetAtTime(audible(t)?t.vol:0,n,.02);t.pan.pan.setTargetAtTime(t.panV,n,.02);}}
function play(){
if(!ctx||S.playing)return;
const t=ctx.currentTime+.04;S.t0=t;S.p0=S.pos;S.playing=true;S.srcs=[];
for(const tr of S.tracks){
if(tr.offset+tr.buf.duration<=S.pos)continue;
const src=ctx.createBufferSource();src.buffer=tr.buf;src.connect(tr.g);
if(tr.offset>=S.pos)src.start(t+tr.offset-S.pos);else src.start(t,S.pos-tr.offset);
S.srcs.push(src);
}
S.nextBeat=Math.ceil(S.pos*S.bpm/60-1e-6);
clearInterval(clickTimer);clickTimer=setInterval(schedClicks,25);schedClicks();
updTransportUI();
}
function stopT(){
if(!S.playing)return;
S.playing=false;S.pos=S.p0; // return to where playback began, so the next take lines up with the last
for(const s of S.srcs)try{s.stop()}catch(e){}
S.srcs=[];clearInterval(clickTimer);
if(S.recording)finishRec();
updTransportUI();drawPlayhead();updTime();
}
function restartIfPlaying(){if(S.playing&&!S.recording){const p=curPos();stopT();S.pos=p;play();}}
function setPos(p){
if(S.recording)return;p=Math.max(0,p);
if(S.playing){stopT();S.pos=p;play();}else{S.pos=p;drawPlayhead();updTime();}
}
function schedClicks(){
if(!S.click||!S.playing)return;
const bl=60/S.bpm,horizon=ctx.currentTime+.12;
for(let guard=0;guard<2000;guard++){
const at=S.t0+(S.nextBeat*bl-S.p0);if(at>horizon)break;
if(at>=ctx.currentTime-.005)blip(at,S.nextBeat%4===0);
S.nextBeat++;
}
}
function blip(at,accent){
const o=ctx.createOscillator(),g=G(0);o.frequency.value=accent?1760:1100;o.type='square';
g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(accent?.35:.2,at+.002);g.gain.exponentialRampToValueAtTime(.001,at+.05);
o.connect(g).connect(clickBus);o.start(at);o.stop(at+.06);
}
function startRec(){
if(!ctx)return;
if(S.recording){stopT();return;}
if(S.tracks.length>=MAXT){stMsg(MAXT+' layers max — delete one to record another.');return;}
if(!S.playing)play();
S.recP0=Math.max(S.p0,curPos());recChunks=[];recLen=0;recording=true;S.recording=true;if(recNode&&recNode.__wk)recNode.port.postMessage(true);
stMsg(S.tracks.length?'Recording a new layer over '+S.tracks.length+' playing back…':'Recording layer 1…');
updTransportUI();
}
function finishRec(){
recording=false;S.recording=false;if(recNode&&recNode.__wk)recNode.port.postMessage(false);
if(!recLen){stMsg('');return;}
const sr=ctx.sampleRate;
// line the take up with what you heard: undo the capture block and the output latency
let off=S.recP0-2048/sr-(ctx.outputLatency||ctx.baseLatency||0),skip=0;
if(off<0){skip=Math.min(recLen-1,Math.round(-off*sr));off=0;}
const n=recLen-skip,buf=ctx.createBuffer(2,n,sr),L=buf.getChannelData(0),R=buf.getChannelData(1);
let o=-skip;
for(const [a,b] of recChunks){for(let i=0;i<a.length;i++,o++){if(o>=0&&o<n){L[o]=a[i];R[o]=b[i];}}}
recChunks=[];recLen=0;
addTrack(buf,off);
stMsg('Layer added. Drag it to shift timing; Rec again to stack another.');
}
function addTrack(buf,offset){
const id=S.nextId++;
const t={id,name:patchName.textContent||('Layer '+id),buf,offset,vol:.9,panV:0,mute:false,solo:false,color:TCOL[(id-1)%TCOL.length]};
t.g=G(t.vol);t.pan=ctx.createStereoPanner();t.g.connect(t.pan).connect(tracksBus);
S.tracks.push(t);renderStudio();applyTrackMix();
}
function deleteTrack(t){
try{t.g.disconnect()}catch(e){}
S.tracks.splice(S.tracks.indexOf(t),1);
renderStudio();applyTrackMix();restartIfPlaying();
}
function updTransportUI(){
document.querySelectorAll('.js-play').forEach(b=>{b.textContent=S.playing?'■ Stop':'▶ Play';b.classList.toggle('hot',S.playing&&!S.recording);});
document.querySelectorAll('.js-rec').forEach(b=>{b.textContent=S.recording?'■ Stop Rec':'● Rec';b.classList.toggle('hot',S.recording);});
recInd.classList.toggle('on',S.recording);
const ph=document.getElementById('stPh');if(ph)ph.classList.toggle('rec',S.recording);
}
function updTime(p){stTime.textContent=fmtT(p===undefined?curPos():p);}
function drawPlayhead(){const ph=document.getElementById('stPh');if(ph)ph.style.left=(hdrW()+(ctx?curPos():S.pos)*S.pps)+'px';}
function renderStudio(){
stBody.innerHTML='';
const ruler=document.createElement('div');ruler.className='st-row ruler';
ruler.innerHTML='<div class="st-hdr">TIME</div><div class="st-lane"></div>';
stBody.appendChild(ruler);
const rl=ruler.querySelector('.st-lane');
rl.addEventListener('pointerdown',e=>seekAt(e.clientX,rl));
if(!S.tracks.length){
const e=document.createElement('div');e.className='st-empty';
e.innerHTML='No layers yet. Hit <b>● Rec</b> and play — the take becomes a layer.<br>Record again and your earlier layers play back while you stack the next one.';
stBody.appendChild(e);
}
for(const t of S.tracks){
const row=document.createElement('div');row.className='st-row';
row.innerHTML=`<div class="st-hdr"><div class="cb" style="background:${t.color}"></div>
<input type="text" value="${esc(t.name)}" maxlength="40" aria-label="Layer name">
<div class="b"><button class="tb m${t.mute?' on':''}" title="Mute">M</button><button class="tb s${t.solo?' on':''}" title="Solo">S</button><button class="tb rv${t.rev?' on':''}" title="Reverse this layer">⇄</button><button class="tb x" title="Delete layer">✕</button></div>
<div class="r">Vol<input type="range" class="vol" min="0" max="1.5" step="0.01" value="${t.vol}" aria-label="Layer volume"></div>
<div class="r">Pan<input type="range" class="pan" min="-1" max="1" step="0.01" value="${t.panV}" aria-label="Layer pan"></div></div>
<div class="st-lane"><div class="clip" style="background:${t.color}22;border-color:${t.color}"><canvas></canvas><div class="cn"></div></div></div>`;
const q=sel=>row.querySelector(sel);
t.clipEl=q('.clip');t.lane=q('.st-lane');t.wfKey='';
q('.cn').textContent=t.name;
const nm=q('input[type=text]');nm.addEventListener('input',()=>{t.name=nm.value;q('.cn').textContent=t.name;});
nm.addEventListener('keydown',e=>e.stopPropagation());
q('.m').onclick=e=>{t.mute=!t.mute;e.target.classList.toggle('on',t.mute);applyTrackMix();};
q('.s').onclick=e=>{t.solo=!t.solo;e.target.classList.toggle('on',t.solo);applyTrackMix();};
q('.rv').onclick=e=>{t.rev=!t.rev;e.currentTarget.classList.toggle('on',t.rev);for(let c=0;c<t.buf.numberOfChannels;c++)t.buf.getChannelData(c).reverse();t.wfKey='';drawClip(t);restartIfPlaying();};
q('.x').onclick=()=>deleteTrack(t);
q('.vol').addEventListener('input',e=>{t.vol=+e.target.value;applyTrackMix();});
q('.pan').addEventListener('input',e=>{t.panV=+e.target.value;applyTrackMix();});
q('.pan').addEventListener('dblclick',e=>{e.target.value=0;t.panV=0;applyTrackMix();});
t.lane.addEventListener('pointerdown',e=>{if(e.target===t.lane)seekAt(e.clientX,t.lane);});
// drag the clip to move it in time; tap it to set the playhead
const c=t.clipEl;let sx=0,so=0,dr=false,moved=false;
c.addEventListener('pointerdown',e=>{e.preventDefault();dr=true;moved=false;sx=e.clientX;so=t.offset;c.setPointerCapture(e.pointerId);c.style.cursor='grabbing';});
c.addEventListener('pointermove',e=>{if(!dr)return;const dx=e.clientX-sx;if(Math.abs(dx)>4)moved=true;if(!moved)return;
t.offset=Math.max(0,so+dx/S.pps);c.style.left=t.offset*S.pps+'px';});
const up=e=>{if(!dr)return;dr=false;c.style.cursor='';if(moved){layoutStudio();restartIfPlaying();}else if(e.type==='pointerup')seekAt(e.clientX,t.lane);};
c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
stBody.appendChild(row);
}
const ph=document.createElement('div');ph.className='st-ph'+(S.recording?' rec':'');ph.id='stPh';stBody.appendChild(ph);
layoutStudio();
}
function seekAt(clientX,lane){const r=lane.getBoundingClientRect();setPos((clientX-r.left)/S.pps);}
function laneWidth(){return Math.max(stBody.clientWidth-hdrW()-2,(Math.max(projLen(),curPos())+30)*S.pps);}
function layoutStudio(){
if(!stBody.firstChild)return;
const W=laneWidth();S.laneW=W;
stBody.querySelectorAll('.st-lane').forEach(l=>l.style.width=W+'px');
drawRuler(W);
for(const t of S.tracks){
if(!t.clipEl)continue;
t.clipEl.style.left=t.offset*S.pps+'px';t.clipEl.style.width=Math.max(3,t.buf.duration*S.pps)+'px';
drawClip(t);
}
drawPlayhead();
}
function drawRuler(W){
const rl=stBody.querySelector('.ruler .st-lane');if(!rl)return;
const steps=[.5,1,2,5,10,15,30,60,120];let st=steps.find(x=>x*S.pps>=56)||120;
let h='';const end=W/S.pps;
for(let x=0;x<=end;x+=st)h+=`<div class="tick" style="left:${x*S.pps}px">${x<60?(st<1?x.toFixed(1):x)+'s':fmtT(x).replace(/\.\d$/,'')}</div>`;
const bl=60/S.bpm;
if(S.click&&bl*S.pps>=6)for(let b=0,x=0;x<=end&&b<4000;b++,x=b*bl)h+=`<div class="beat" style="left:${x*S.pps}px;height:${b%4===0?10:5}px"></div>`;
rl.innerHTML=h;
}
function drawClip(t){
const cv=t.clipEl.querySelector('canvas'),w=Math.max(2,Math.min(8000,Math.round(t.buf.duration*S.pps))),h=80,key=w+'';
if(t.wfKey===key)return;t.wfKey=key;
cv.width=w;cv.height=h;const g=cv.getContext('2d');g.clearRect(0,0,w,h);
const L=t.buf.getChannelData(0),R=t.buf.getChannelData(1),n=L.length,spp=n/w;
let peak=0.0001;for(let i=0;i<n;i+=64)peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]));
const sc=Math.min(1/peak,4)*.46*h;
g.fillStyle=t.color;
for(let x=0;x<w;x++){
const i0=Math.floor(x*spp),i1=Math.min(n,Math.floor((x+1)*spp)),stp=Math.max(1,Math.floor((i1-i0)/160));
let mn=0,mx=0;for(let i=i0;i<i1;i+=stp){const v=(L[i]+R[i])*.5;if(v<mn)mn=v;if(v>mx)mx=v;}
const y0=h/2-mx*sc,y1=h/2-mn*sc;g.fillRect(x,y0,1,Math.max(1,y1-y0));
}
}
function studioTick(){
if(!ctx||!S.playing)return;
const p=curPos();updTime(p);drawPlayhead();
if(S.recording){const e=Math.max(0,p-S.recP0);recInd.textContent=`● REC ${Math.floor(e/60)}:${String(Math.floor(e%60)).padStart(2,'0')}`;
if(e>600)stopT();
if((p+10)*S.pps>S.laneW)layoutStudio();}
const x=p*S.pps,v0=stBody.scrollLeft,v1=v0+stBody.clientWidth-hdrW();
if(x>v1-24||x<v0)stBody.scrollLeft=Math.max(0,x-40);
if(!S.recording&&!S.click&&!(sqQ.on&&sqQ.byStudio)&&p>projLen()+.25){stopT();drawPlayhead();updTime();}
}
document.querySelectorAll('.js-play').forEach(b=>b.onclick=()=>S.playing?stopT():play());
document.querySelectorAll('.js-rec').forEach(b=>b.onclick=()=>S.recording?stopT():startRec());
document.getElementById('stHome').onclick=()=>{setPos(0);stBody.scrollLeft=0;};
const clickBtn=document.getElementById('clickBtn');
clickBtn.onclick=()=>{S.click=!S.click;clickBtn.setAttribute('aria-pressed',S.click);if(S.playing){S.nextBeat=Math.ceil(curPos()*S.bpm/60);}layoutStudio();};
document.getElementById('bpm').addEventListener('change',e=>{S.bpm=clamp(+e.target.value||90,30,240);e.target.value=S.bpm;if(S.playing)restartIfPlaying();layoutStudio();});
let zoomRaf=0;
document.getElementById('zoom').addEventListener('input',e=>{const p=curPos(),rel=p*S.pps-stBody.scrollLeft;S.pps=+e.target.value;
cancelAnimationFrame(zoomRaf);zoomRaf=requestAnimationFrame(()=>{layoutStudio();stBody.scrollLeft=Math.max(0,p*S.pps-rel);});});
/* ---- export ---- */
async function renderTracks(list,len,limit){
const sr=ctx.sampleRate,oc=new OfflineAudioContext(2,Math.max(1,Math.ceil(len*sr)),sr);
let dest=oc.destination;
if(limit){const l=oc.createDynamicsCompressor();l.threshold.value=-2;l.knee.value=0;l.ratio.value=20;l.attack.value=.002;l.release.value=.2;l.connect(oc.destination);dest=l;}
for(const t of list){const s=oc.createBufferSource();s.buffer=t.buf;const g=oc.createGain();g.gain.value=t.vol;const p=oc.createStereoPanner();p.pan.value=t.panV;
s.connect(g).connect(p).connect(dest);s.start(t.offset);}
return oc.startRendering();
}
function wavBytes(b){
const L=b.getChannelData(0),R=b.numberOfChannels>1?b.getChannelData(1):L,len=L.length,sr=b.sampleRate;
const buf=new ArrayBuffer(44+len*4),v=new DataView(buf),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
w(0,'RIFF');v.setUint32(4,36+len*4,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);
v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,len*4,true);
for(let i=0,o=44;i<len;i++,o+=4){v.setInt16(o,clamp(L[i],-1,1)*32767,true);v.setInt16(o+2,clamp(R[i],-1,1)*32767,true);}
return new Uint8Array(buf);
}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function zipFiles(files){
const d=new Date(),tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
const put=(dv,spec)=>spec.forEach(([o,x,n])=>n===4?dv.setUint32(o,x,true):dv.setUint16(o,x,true));
const parts=[],central=[];let off=0;
for(const f of files){
const nm=new TextEncoder().encode(f.name),crc=crc32(f.data),sz=f.data.length;
const lh=new DataView(new ArrayBuffer(30));
put(lh,[[0,0x04034b50,4],[4,20,2],[6,0x0800,2],[8,0,2],[10,tm,2],[12,dt,2],[14,crc,4],[18,sz,4],[22,sz,4],[26,nm.length,2],[28,0,2]]);
const cd=new DataView(new ArrayBuffer(46));
put(cd,[[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x0800,2],[10,0,2],[12,tm,2],[14,dt,2],[16,crc,4],[20,sz,4],[24,sz,4],[28,nm.length,2],[30,0,2],[32,0,2],[34,0,2],[36,0,2],[38,0,4],[42,off,4]]);
parts.push(lh,nm,f.data);central.push(cd,nm);off+=30+nm.length+sz;
}
const cdSize=central.reduce((a,p)=>a+(p.byteLength),0),eo=new DataView(new ArrayBuffer(22));
put(eo,[[0,0x06054b50,4],[4,0,2],[6,0,2],[8,files.length,2],[10,files.length,2],[12,cdSize,4],[16,off,4],[20,0,2]]);
return new Blob([...parts,...central,eo]);
}
const safeName=s=>(s||'layer').replace(/[\\/:*?"<>|]+/g,'').trim().slice(0,40)||'layer';
const stampNow=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds());};
let downloads=null;
async function getDownloads(){if(downloads)return downloads;try{if(window.claude&&window.claude.use)downloads=await window.claude.use('downloads');}catch(e){downloads=null;}return downloads;}
async function saveFile(name,blob){
const dl=await getDownloads();
if(dl){try{await dl.save({filename:name,data:blob});stMsg('Saved '+name+' — the WAVs are inside the zip.');return;}
catch(err){const c=err&&err.code;if(c==='declined'){stMsg('Save cancelled.');return;}if(c==='rate_limited'){stMsg('One moment, then try again.');return;}if(c==='too_large'){stMsg('That export is too large to save here — try fewer or shorter layers.');return;}}}
try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();stMsg('Download started — the WAVs are inside the zip.');}
catch(e){stMsg('Saving isn\'t available in this view.');}
}
let exporting=false;
async function exportStudio(stems){
if(!ctx||exporting)return;
if(!S.tracks.length){stMsg('Record a layer first.');return;}
if(S.recording){stMsg('Stop recording first.');return;}
const list=stems?S.tracks:S.tracks.filter(audible);
if(!list.length){stMsg('Every layer is muted.');return;}
exporting=true;stMsg('Rendering…');
try{
const len=projLen(),stamp=stampNow(),files=[];
if(stems){for(let i=0;i<list.length;i++){const b=await renderTracks([list[i]],len,false);files.push({name:String(i+1).padStart(2,'0')+' '+safeName(list[i].name)+'.wav',data:wavBytes(b)});}}
else{const b=await renderTracks(list,len,true);files.push({name:'heresy-mix-'+stamp+'.wav',data:wavBytes(b)});}
await saveFile('heresy-'+(stems?'stems':'mix')+'-'+stamp+'.zip',zipFiles(files));
}catch(e){stMsg('Export failed: '+e.message);}
exporting=false;
}
document.getElementById('expMix').onclick=()=>exportStudio(false);
document.getElementById('expStems').onclick=()=>exportStudio(true);
getDownloads();
/* ============ MIDI ============ */
function initMidi(){
if(!navigator.requestMIDIAccess)return;
navigator.requestMIDIAccess().then(m=>{const hook=i=>i.onmidimessage=ev=>{const [st,d1,d2]=ev.data,c=st&0xf0;
if(c===0x90&&d2>0)noteOn(d1);else if(c===0x80||(c===0x90&&d2===0))noteOff(d1);
else if(c===0xB0){if(d1===1)setParam('torment',d2/127);else if(d1===74)setParam('cutoff',denorm(PARAMS.cutoff,d2/127));else if(d1===71)setParam('crush',d2/127);else if(d1===64){if((d2>=64)!==hold)holdBtn.click();}}};
m.inputs.forEach(hook);m.onstatechange=e=>{if(e.port.type==='input'&&e.port.state==='connected')hook(e.port);};}).catch(()=>{});
}
/* ============ START ============ */
function unlockIOS(){
try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}
try{const sr=8000,n=800,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
const a=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));a.loop=true;a.volume=.01;a.play().catch(()=>{});}catch(e){}
}
function ensureAudio(){
if(!ctx){unlockIOS();try{initAudio();}catch(e){console.warn('Heresy: audio could not start',e);return;}initMidi();setTimeout(resize,0);}
if(ctx.state!=='running'){try{ctx.resume().catch(()=>{});}catch(e){}}
}
const APPROOT=document.querySelector('.app')||window;
['pointerdown','pointerup','touchend','keydown'].forEach(ev=>APPROOT.addEventListener(ev,ensureAudio,true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ctx&&ctx.state!=='running')ctx.resume();});
renderStudio();loadPreset('f1');refreshDim();requestAnimationFrame(drawScope);setTimeout(resize,0);
(function(){const nav=SR.getElementById('stepnav');if(!nav)return;nav.addEventListener('click',e=>{const b=e.target.closest('button[data-go]');if(!b)return;const t=SR.getElementById(b.dataset.go);if(!t)return;t.open=true;window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-20,behavior:'smooth'});});})();
/* ---- Sequencer ---- */
const SQKEY='cdmc-heresy-seq';
const sqBlank=()=>({len:16,rate:4,base:48,swing:0,gate:.6,steps:Array.from({length:32},()=>({n:[],acc:false,ch:1}))});
const sqDemo=()=>{const p=sqBlank();const put=(i,n,acc,ch)=>{p.steps[i].n=n;p.steps[i].acc=!!acc;p.steps[i].ch=ch||1;};put(0,[0],1);put(3,[1]);put(6,[6]);put(8,[0,12],1);put(10,[3]);put(12,[1],0,.5);put(14,[6],0,.75);p.gate=.5;return p;};
let sqS={slots:{A:sqDemo(),B:sqBlank(),C:sqBlank(),D:sqBlank()},cur:'A',chain:false,follow:false};
try{const sv=JSON.parse(localStorage.getItem(SQKEY)||'null');if(sv&&sv.slots){for(const k of 'ABCD'){const o=sv.slots[k];if(!o)continue;const b=sqBlank();b.len=[4,8,12,16,24,32].includes(+o.len)?+o.len:16;b.rate=[2,3,4,6,8].includes(+o.rate)?+o.rate:4;b.base=clamp(+o.base||48,24,72);b.swing=clamp(+o.swing||0,0,.6);b.gate=clamp(+o.gate||.6,.1,2);(o.steps||[]).slice(0,32).forEach((s,i)=>{b.steps[i]={n:Array.isArray(s.n)?s.n.filter(x=>x>=0&&x<=12):[],acc:!!s.acc,ch:[1,.75,.5,.25].includes(+s.ch)?+s.ch:1};});sqS.slots[k]=b;}sqS.cur='ABCD'.includes(sv.cur)?sv.cur:'A';sqS.chain=!!sv.chain;sqS.follow=!!sv.follow;}}catch(e){}
let sqSaveT=0;const sqSave=()=>{clearTimeout(sqSaveT);sqSaveT=setTimeout(()=>{try{localStorage.setItem(SQKEY,JSON.stringify(sqS))}catch(e){}},300);};
const sqQ={on:false,byStudio:false,step:0,next:0,timer:null,slot:'A',edit:0,stepRec:false,visT:[]};
const sqPat=()=>sqS.slots[sqS.cur];
const sqHas=p=>p.steps.slice(0,p.len).some(s=>s.n.length);
const sqEl=id=>SR.getElementById(id);
const sqGrid=sqEl('sqGrid');let sqCols=[],sqPhCol=-1;
if(sqGrid){
const sqBaseSel=sqEl('sqBase');for(let m=24;m<=60;m++){const o=D.createElement('option');o.value=m;o.textContent=NAMES[m%12]+(Math.floor(m/12)-1);sqBaseSel.appendChild(o);}
function sqRender(){
  const p=sqPat();sqGrid.style.setProperty('--len',p.len);let h='';
  for(let r=0;r<=12;r++){const s=12-r,m=p.base+s,nm=NAMES[m%12]+(Math.floor(m/12)-1),root=s%12===0;
    h+='<div class="sq-l'+(root?' root':'')+'">'+nm+'</div>';
    for(let i=0;i<p.len;i++)h+='<div class="sq-c'+(root?' rootrow':'')+((i+1)%4===0?' sqb':'')+(p.steps[i].n.includes(s)?' on':'')+'" data-i="'+i+'" data-s="'+s+'"></div>';}
  h+='<div class="sq-l sq-lane">Accent</div>';for(let i=0;i<p.len;i++)h+='<div class="sq-c sq-acc'+((i+1)%4===0?' sqb':'')+(p.steps[i].acc?' on':'')+'" data-i="'+i+'" data-acc="1"></div>';
  h+='<div class="sq-l sq-lane">Chance</div>';for(let i=0;i<p.len;i++){const c=p.steps[i].ch;h+='<div class="sq-c sq-ch'+((i+1)%4===0?' sqb':'')+(c<1?' lo':'')+'" data-i="'+i+'" data-ch="1">'+Math.round(c*100)+'</div>';}
  sqGrid.innerHTML=h;sqPhCol=-1;
  sqCols=Array.from({length:p.len},(_,i)=>sqGrid.querySelectorAll('[data-i="'+i+'"]'));
  sqSync();sqMarkEdit();
}
function sqSync(){const p=sqPat();sqEl('sqLen').value=p.len;sqEl('sqRate').value=p.rate;sqEl('sqBase').value=p.base;sqEl('sqSwing').value=p.swing;sqEl('sqGate').value=p.gate;sqEl('sqBpm').value=S.bpm;
  SR.querySelectorAll('[data-slot]').forEach(b=>{const k=b.dataset.slot;b.setAttribute('aria-pressed',k===sqS.cur);b.classList.toggle('has',sqHas(sqS.slots[k]));});
  sqEl('sqChain').setAttribute('aria-pressed',sqS.chain);sqEl('sqFollow').setAttribute('aria-pressed',sqS.follow);sqEl('sqStepRec').setAttribute('aria-pressed',sqQ.stepRec);sqEl('sqRest').hidden=!sqQ.stepRec;}
function sqMarkEdit(){sqGrid.querySelectorAll('.sqed').forEach(c=>c.classList.remove('sqed'));if(sqQ.stepRec&&sqCols[sqQ.edit])sqCols[sqQ.edit].forEach(c=>c.classList.add('sqed'));}
function sqPH(i){if(sqPhCol>=0&&sqCols[sqPhCol])sqCols[sqPhCol].forEach(c=>c.classList.remove('sqph'));sqPhCol=i;if(i>=0&&sqCols[i])sqCols[i].forEach(c=>c.classList.add('sqph'));}
function sqPlayUI(){const b=sqEl('sqPlay');b.textContent=sqQ.on?'■ Stop':'▶ Run';b.classList.toggle('hot',sqQ.on);}
function sqFire(p,i,t,dur){const st=p.steps[i];if(!st.n.length)return;if(st.ch<1&&Math.random()>st.ch)return;
  const iv=VOICINGS[P.voicing].iv,tot=st.n.length*iv.length,sc=(1/Math.sqrt(tot))*(st.acc?1.5:1),off=t+Math.max(.03,dur*p.gate);
  for(const s of st.n)for(const k of iv){const v=startVoice(p.base+s+k,sc,t);releaseVoice(v,off);}}
function sqTick(){if(!sqQ.on||!ctx)return;const ahead=ctx.currentTime+.12;let guard=0;
  while(sqQ.next<ahead&&guard++<64){const p=sqS.slots[sqQ.slot],dur=60/S.bpm/p.rate,i=sqQ.step,t=sqQ.next+(i%2?p.swing*dur:0);
    if(i<p.len)sqFire(p,i,t,dur);
    const slot=sqQ.slot;const id=setTimeout(()=>{if(sqQ.on&&slot===sqS.cur)sqPH(i);},Math.max(0,(t-ctx.currentTime)*1000));sqQ.visT.push(id);if(sqQ.visT.length>64)sqQ.visT.shift();
    sqQ.next+=dur;sqQ.step++;
    if(sqQ.step>=p.len){sqQ.step=0;let nx=sqS.cur;
      if(sqS.chain){const order='ABCD',k=order.indexOf(sqQ.slot);nx=sqQ.slot;for(let j=1;j<=4;j++){const c=order[(k+j)%4];if(sqHas(sqS.slots[c])){nx=c;break;}}
        const to=nx;sqQ.visT.push(setTimeout(()=>{if(sqQ.on&&sqS.chain&&sqS.cur!==to){sqS.cur=to;sqRender();}},Math.max(0,(sqQ.next-ctx.currentTime)*1000)));}
      sqQ.slot=nx;}}}
function sqStart(at,byStudio){ensureAudio();if(!ctx)return;sqQ.on=true;sqQ.byStudio=!!byStudio;sqQ.step=0;sqQ.slot=sqS.cur;sqQ.next=Math.max(at||0,ctx.currentTime+.05);clearInterval(sqQ.timer);sqQ.timer=setInterval(sqTick,25);sqTick();sqPlayUI();}
function sqStop(){sqQ.on=false;sqQ.byStudio=false;clearInterval(sqQ.timer);sqQ.timer=null;sqQ.visT.forEach(clearTimeout);sqQ.visT=[];sqPH(-1);sqPlayUI();}
function sqPreview(n){if(!ctx||sqQ.on)return;const v=startVoice(n,.6);releaseVoice(v,ctx.currentTime+.25);}
let sqPaint=null;
function sqApply(c){if(c===sqPaint.last)return;sqPaint.last=c;const st=sqPat().steps[+c.dataset.i];
  if(c.dataset.acc){st.acc=sqPaint.mode;c.classList.toggle('on',st.acc);sqSave();return;}
  const s=+c.dataset.s,has=st.n.includes(s);if(sqPaint.mode&&!has){st.n.push(s);sqPreview(sqPat().base+s);}else if(!sqPaint.mode&&has){st.n=st.n.filter(x=>x!==s);}
  c.classList.toggle('on',sqPaint.mode);sqSave();SR.querySelectorAll('[data-slot]').forEach(b=>b.classList.toggle('has',sqHas(sqS.slots[b.dataset.slot])));}
sqGrid.addEventListener('pointerdown',e=>{const c=e.target.closest('.sq-c');if(!c)return;e.preventDefault();
  if(c.dataset.ch){const st=sqPat().steps[+c.dataset.i],seq=[1,.75,.5,.25];st.ch=seq[(seq.indexOf(st.ch)+1)%4];c.textContent=Math.round(st.ch*100);c.classList.toggle('lo',st.ch<1);sqSave();return;}
  if(sqQ.stepRec){sqQ.edit=+c.dataset.i;sqMarkEdit();}
  sqPaint={mode:!c.classList.contains('on'),last:null};sqApply(c);try{sqGrid.setPointerCapture(e.pointerId);}catch(_){}});
sqGrid.addEventListener('pointermove',e=>{if(!sqPaint)return;const el=SR.elementFromPoint?SR.elementFromPoint(e.clientX,e.clientY):null;const c=el&&el.closest&&el.closest('.sq-c');if(c&&!c.dataset.ch&&c.parentNode===sqGrid)sqApply(c);});
const sqEnd=()=>{sqPaint=null;};sqGrid.addEventListener('pointerup',sqEnd);sqGrid.addEventListener('pointercancel',sqEnd);
sqEl('sqPlay').onclick=()=>{sqQ.on?sqStop():sqStart(0,false);};
SR.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{sqS.cur=b.dataset.slot;sqSave();sqRender();});
sqEl('sqChain').onclick=()=>{sqS.chain=!sqS.chain;sqSave();sqSync();};
sqEl('sqFollow').onclick=()=>{sqS.follow=!sqS.follow;sqSave();sqSync();};
sqEl('sqStepRec').onclick=()=>{sqQ.stepRec=!sqQ.stepRec;sqQ.edit=0;sqSync();sqMarkEdit();};
sqEl('sqRest').onclick=()=>{const p=sqPat();sqQ.edit=(sqQ.edit+1)%p.len;sqMarkEdit();};
sqEl('sqLen').onchange=e=>{sqPat().len=+e.target.value;if(sqQ.edit>=sqPat().len)sqQ.edit=0;sqSave();sqRender();};
sqEl('sqRate').onchange=e=>{sqPat().rate=+e.target.value;sqSave();};
sqEl('sqBase').onchange=e=>{sqPat().base=+e.target.value;sqSave();sqRender();};
sqEl('sqSwing').oninput=e=>{sqPat().swing=+e.target.value;sqSave();};
sqEl('sqGate').oninput=e=>{sqPat().gate=+e.target.value;sqSave();};
sqEl('sqBpm').onchange=e=>{S.bpm=clamp(+e.target.value||90,30,240);e.target.value=S.bpm;const sb=SR.getElementById('bpm');if(sb)sb.value=S.bpm;layoutStudio();};
const sqStudioBpm=SR.getElementById('bpm');if(sqStudioBpm)sqStudioBpm.addEventListener('change',()=>{sqEl('sqBpm').value=S.bpm;});
sqEl('sqClear').onclick=()=>{const p=sqPat();p.steps=sqBlank().steps;sqSave();sqRender();};
sqEl('sqShiftL').onclick=()=>{const p=sqPat(),a=p.steps.slice(0,p.len);a.push(a.shift());p.steps=a.concat(p.steps.slice(p.len));sqSave();sqRender();};
sqEl('sqShiftR').onclick=()=>{const p=sqPat(),a=p.steps.slice(0,p.len);a.unshift(a.pop());p.steps=a.concat(p.steps.slice(p.len));sqSave();sqRender();};
sqEl('sqSummon').onclick=()=>{const p=sqPat(),pool=[0,0,0,1,1,6,6,12,12,3,8,7,5,10,11],pk=()=>pool[Math.floor(Math.random()*pool.length)],dens=.25+Math.random()*.35;
  for(let i=0;i<32;i++){const st=p.steps[i];st.n=[];st.acc=false;st.ch=1;const down=i%4===0;
    if(Math.random()<(down?dens+.3:dens)){st.n=[pk()];if(Math.random()<.15){const x=pk();if(!st.n.includes(x))st.n.push(x);}st.acc=down&&Math.random()<.5;if(Math.random()<.22)st.ch=[.25,.5,.75][Math.floor(Math.random()*3)];}}
  p.gate=+(.25+Math.random()*.9).toFixed(2);p.swing=Math.random()<.3?+(Math.random()*.35).toFixed(2):0;if(!sqHas(p))p.steps[0].n=[0];sqSave();sqRender();};
const sqPlay0=play;play=function(){const was=S.playing;sqPlay0();if(!was&&S.playing&&sqS.follow&&!sqQ.on)sqStart(S.t0,true);};
const sqStop0=stopT;stopT=function(){const was=S.playing;sqStop0();if(was&&sqQ.on&&sqQ.byStudio)sqStop();};
const sqNoteOn0=noteOn;noteOn=function(n){sqNoteOn0(n);if(sqQ.stepRec){const p=sqPat();let s=n-p.base;while(s<0)s+=12;while(s>12)s-=12;const st=p.steps[sqQ.edit%p.len];if(!st.n.includes(s))st.n.push(s);sqQ.edit=(sqQ.edit+1)%p.len;sqSave();sqRender();}};
const sqPanic=SR.getElementById('panicBtn');if(sqPanic)sqPanic.addEventListener('click',()=>sqStop());
D.addEventListener('visibilitychange',()=>{if(D.hidden&&sqQ.on&&!sqQ.byStudio)sqStop();});
sqRender();sqPlayUI();
}

/* ============ COMMUNITY PRESETS ============ */
(function(){
  const CFG={rest:H.getAttribute('data-rest')||'/wp-json/heresy/v1/',review:H.getAttribute('data-review')||'',nonce:H.getAttribute('data-nonce')||'',user:H.getAttribute('data-user')||''};
  const keepSel=()=>{const v=presetSel.value;return v&&v!=='x'?v:null;};
  fetch(CFG.rest+'presets',{credentials:'omit'}).then(r=>r.ok?r.json():[]).then(list=>{
    if(!Array.isArray(list)||!list.length)return;
    communityPresets=list.filter(p=>p&&p.name&&p.params&&typeof p.params==='object');factoryExtra=communityPresets.filter(p=>p.factory);communityPresets=communityPresets.filter(p=>!p.factory);
    const v=keepSel();buildPresetSel(v||undefined);if(!v)presetSel.value='x';
  }).catch(()=>{});
  const rid=new URLSearchParams(location.search).get('heresy_review');
  if(rid&&/^\d+$/.test(rid)&&CFG.review){
    fetch(CFG.rest+'presets/'+rid,{credentials:'same-origin',headers:{'X-WP-Nonce':CFG.review}}).then(r=>r.ok?r.json():null).then(p=>{
      if(!p||!p.params)return;reviewPreset=p;buildPresetSel('r0');loadPreset('r0');
      const st=document.getElementById('stPlay');if(st)st.open=true;
    }).catch(()=>{});
  }
})();

/* ============ SHARE: sharing is saving. Sounds you share are kept in your account under My sounds,
   and appear for everyone under Community once approved. ============ */
(function(){
 const g=id=>document.getElementById(id),rest=(H.getAttribute('data-rest')||'/wp-json/heresy/v1/'),AKEY='cdmc-heresy-author',RQ=null;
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
 ok.onclick=async()=>{const name=nm.value.trim(),author=au.value.trim();if(!name){msg.textContent='Give it a name first.';nm.focus();return}if(!author){msg.textContent='Add your name so we can credit you.';au.focus();return}if(cat&&!cat.value){msg.textContent='Pick a category so it goes to the right player.';cat.focus();return}const PL=PLN[cat?cat.value:'']||'Shriek';
   ok.disabled=true;msg.textContent='Sharing…';
   try{const j=await call('presets',{method:'POST',body:JSON.stringify({name,author,description:de.value.trim(),cat:cat?cat.value:'',params:(()=>{const p={...P};delete p.master;return p})(),website:web.value,elapsed:Date.now()-t0})});try{localStorage.setItem(AKEY,author)}catch(e){}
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
 const g=id=>document.getElementById(id),rest=(H.getAttribute('data-rest')||'/wp-json/heresy/v1/'),GROUPS=null;const btn=g('promoBtn'),sel=g('promoGrp'),msg=g('saveMsg');if(!btn)return;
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


/* ============ EXPORT SOUND (for Conjure and any sampler) ============
   Renders the current preset offline, note by note, with every effect,
   and packs the notes as WAVs plus a heresy-sound.json manifest in one .zip. */
(function(){
  const ex=document.getElementById('hxExport'),sendB=document.getElementById('hxSend');if(!ex&&!sendB)return;
  const SNAP=()=>({ctx,voicesBus,trem,driveWS,crushWS,driveMake,wIn,wDelay,wLfo,wLfoG,wDry,wWet,wOut,dIn,dDelay,dTone,dFb,dWet,dOut,rIn,conv,rDry,rWet,master,limiter,analyser,lfoSrc,tracksBus,clickBus,outBus,finalLim,lfoOut,lfoPitchG,lfoFiltG,lfoAmpG,noiseBuf,recNode,lastRev,lastDrive,lastBits,lfoSplitP,lfoSplitN,dDelay2,dFb2,dPL,dPR,rTone,preCurve,preKey,preMake,voices:allVoices.splice(0)});
  const LOAD=s=>{({ctx,voicesBus,trem,driveWS,crushWS,driveMake,wIn,wDelay,wLfo,wLfoG,wDry,wWet,wOut,dIn,dDelay,dTone,dFb,dWet,dOut,rIn,conv,rDry,rWet,master,limiter,analyser,lfoSrc,tracksBus,clickBus,outBus,finalLim,lfoOut,lfoPitchG,lfoFiltG,lfoAmpG,noiseBuf,recNode,lastRev,lastDrive,lastBits,lfoSplitP,lfoSplitN,dDelay2,dFb2,dPL,dPR,rTone,preCurve,preKey,preMake}=s);allVoices.length=0;allVoices.push(...s.voices);};
  const NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  const noteName=m=>NN[m%12]+(Math.floor(m/12)-1);
  // Build the whole Heresy graph on an offline context, play one note, switch back at once.
  function renderNote(note,hold,len,sr){
    const oc=new OfflineAudioContext(2,Math.ceil(len*sr),sr);
    const snap=SNAP();let job;
    try{
      lfoSrc=null;noiseBuf={};
      initAudio(oc);
      const iv=VOICINGS[P.voicing].iv,sc=1/Math.sqrt(iv.length);
      iv.forEach(i=>{const v=startVoice(note+i,sc,.01);releaseVoice(v,.01+hold);});
      job=oc.startRendering();
    }finally{LOAD(snap);}
    return job;
  }
  function wav16(chs,n,sr,gain){
    const C=chs.length,buf=new ArrayBuffer(44+n*2*C),v=new DataView(buf),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
    w(0,'RIFF');v.setUint32(4,36+n*2*C,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,C,true);
    v.setUint32(24,sr,true);v.setUint32(28,sr*2*C,true);v.setUint16(32,2*C,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2*C,true);
    let o=44;for(let i=0;i<n;i++){for(const c of chs){const s=Math.max(-1,Math.min(1,c[i]*gain));v.setInt16(o,s<0?s*0x8000:s*0x7fff,true);o+=2}}
    return new Uint8Array(buf);
  }
  const CRC=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[i]=c>>>0}return d=>{let c=0xFFFFFFFF;for(let i=0;i<d.length;i++)c=t[(c^d[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}})();
  function zip(files){
    const enc=new TextEncoder(),parts=[],cen=[];let off=0;
    for(const [name,data] of files){const nb=enc.encode(name),c=CRC(data);
      const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint32(14,c,true);lh.setUint32(18,data.length,true);lh.setUint32(22,data.length,true);lh.setUint16(26,nb.length,true);
      parts.push(new Uint8Array(lh.buffer),nb,data);
      const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint32(16,c,true);ch.setUint32(20,data.length,true);ch.setUint32(24,data.length,true);ch.setUint16(28,nb.length,true);ch.setUint32(42,off,true);
      cen.push(new Uint8Array(ch.buffer),nb);off+=30+nb.length+data.length}
    const cs=cen.reduce((a,x)=>a+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
    return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:'application/zip'});
  }
  const clean=s=>String(s||'Heresy sound').replace(/[\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim().slice(0,40)||'Heresy sound';
  let busy=false;
    /* Send to Conjure: same browser, same site, so the sound goes straight into Conjure's storage. */
  const sendModal=document.getElementById('sendModal'),sendMsg=document.getElementById('sendMsg'),sendOpen=document.getElementById('sendOpen');
  if(sendModal){
    if(sendOpen)sendOpen.onclick=()=>{window.open(H.getAttribute('data-conjure')||'/project/conjure/','cdm-conjure');sendModal.classList.remove('show')};
    sendModal.addEventListener('pointerdown',e=>{if(e.target===sendModal)sendModal.classList.remove('show')});
    const ok=document.getElementById('sendOk');if(ok)ok.onclick=()=>sendModal.classList.remove('show');
  }
  async function sendToConjure(name,blob){
    const bytes=await blob.arrayBuffer(),key='Heresy · '+name;
    if(!window.indexedDB)throw new Error('storage');
    let had=false;
    await new Promise((res,rej)=>{const r=indexedDB.open('cdm-conjure',1);
      r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('heresySounds'))r.result.createObjectStore('heresySounds',{keyPath:'key'})};
      r.onerror=()=>rej(r.error);
      r.onsuccess=()=>{const db=r.result,t=db.transaction('heresySounds','readwrite'),st=t.objectStore('heresySounds'),g=st.get(key);
        g.onsuccess=()=>{had=!!g.result;st.put({key,bytes,from:'heresy',added:Date.now()})};
        t.oncomplete=()=>{db.close();res()};t.onerror=()=>{db.close();rej(t.error)}}});
    try{const bc=new BroadcastChannel('cdm-conjure');bc.postMessage({type:'heresy-sound',key});bc.close()}catch(e){}
    if(sendModal){
      sendMsg.textContent='"'+name+'" is in Conjure'+(had?' (it replaced the earlier version)':'')+'. Open Conjure and pick it as your keyboard sound or for any track under Heresy sounds. If you like it there, press Submit to send it to the Castle Danger Music Company sound library.';
      sendModal.classList.add('show');
    }
  }
  const run=async(btn,mode)=>{
    if(busy)return;busy=true;btn.disabled=true;const label=btn.textContent;
    try{
      const name=clean(patchName.textContent);
      const sr=44100;
      const hold=Math.min(5,Math.max(1.5,P.atk+Math.min(P.dec,2)+.8));
      const tail=Math.min(4.5,P.rel*1.25+(P.rmix>.05?Math.min(P.rsize,8)*.6:0)+(P.dmix>.05?Math.min(P.dtime*6,3):0)+.2);
      const len=Math.min(9.5,hold+tail+.05);
      const step=len>7.5?6:len>5?4:3,roots=[];for(let m=24;m<=84;m+=step)roots.push(m);if(roots[roots.length-1]<84)roots.push(84);roots.push(90,96);
      const bufs=new Array(roots.length);let done=0;btn.textContent='Rendering 0/'+roots.length+'…';
      for(let i=0;i<roots.length;i+=3){await Promise.all([i,i+1,i+2].filter(k=>k<roots.length).map(k=>renderNote(roots[k],hold,len,sr).then(b=>{bufs[k]=b;btn.textContent='Rendering '+(++done)+'/'+roots.length+'…'})));}
      btn.textContent='Packing…';
      let peak=0,last=0;
      for(const b of bufs){const L=b.getChannelData(0),R=b.getChannelData(1);let end=0;
        for(let i=0;i<b.length;i++){const a=Math.max(Math.abs(L[i]),Math.abs(R[i]));if(a>peak)peak=a;if(a>.0003)end=i}
        b._end=end;if(end>last)last=end}
      if(peak<1e-5)throw new Error('This preset is silent. Turn something up and try again.');
      const gain=.89/peak,n=Math.min(Math.ceil(len*sr),last+Math.round(.05*sr));let dmax=0;for(const b of bufs){const L=b.getChannelData(0),R=b.getChannelData(1);for(let i=0;i<b.length;i++){const d=Math.abs(L[i]-R[i]);if(d>dmax)dmax=d}}const mono=dmax*gain<1/32768;
      const files=[],samples=[];
      bufs.forEach((b,i)=>{const f=name+' '+noteName(roots[i])+'.wav';samples.push({file:f,midi:roots[i]});files.push([f,wav16(mono?[b.getChannelData(0)]:[b.getChannelData(0),b.getChannelData(1)],Math.min(b.length,n),sr,gain)])});
      const sus=P.sus>=.25&&hold>=1.5;
      const ls=Math.min(P.atk+Math.min(P.dec,2)*.8+.1,hold*.6),le=hold-.05;
      const manifest={format:'cdm-heresy-sound',version:1,name,app:'Heresy',created:new Date().toISOString(),sampleRate:sr,length:+(n/sr).toFixed(3),hold:+hold.toFixed(3),
        sustain:sus,loop:sus&&le-ls>=.3?[+ls.toFixed(3),+le.toFixed(3)]:null,release:+Math.min(P.rel,4).toFixed(3),samples,params:(()=>{const p={...P};delete p.master;return p})()};
      files.unshift(['heresy-sound.json',new TextEncoder().encode(JSON.stringify(manifest,null,1))]);
      const blob=zip(files);if(mode==='send'){await sendToConjure(name,blob);btn.textContent='Sent ✓';setTimeout(()=>{btn.textContent=label},2500);return;}
      const url=URL.createObjectURL(blob),a=D.createElement('a');a.href=url;a.download=name+' - Heresy sound.zip';D.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
      btn.textContent='Exported ✓';setTimeout(()=>{btn.textContent=label},2500);
    }catch(e){console.warn('Heresy export:',e);btn.textContent=/silent/.test(e&&e.message||'')?'Preset is silent':(mode==='send'?'Send failed':'Export failed');setTimeout(()=>{btn.textContent=label},3000)}
    finally{busy=false;btn.disabled=false}
  };
  if(ex)ex.addEventListener('click',()=>run(ex,'file'));
  if(sendB)sendB.addEventListener('click',()=>run(sendB,'send'));
})();

/* ---- Castle Danger Studio connection: heresy runs inside the studio. Standalone-only parts (recording, export, Send to Conjure, its own layer studio) are hidden; the studio does those. ---- */
(function(){
 const SNAP=()=>({ctx,voicesBus,trem,driveWS,crushWS,driveMake,wIn,wDelay,wLfo,wLfoG,wDry,wWet,wOut,dIn,dDelay,dTone,dFb,dWet,dOut,rIn,conv,rDry,rWet,master,limiter,analyser,lfoSrc,tracksBus,clickBus,outBus,finalLim,lfoOut,lfoPitchG,lfoFiltG,lfoAmpG,noiseBuf,recNode,lastRev,lastDrive,lastBits,lfoSplitP,lfoSplitN,dDelay2,dFb2,dPL,dPR,rTone,preCurve,preKey,preMake,voices:allVoices.splice(0)});
 const LOAD=s=>{({ctx,voicesBus,trem,driveWS,crushWS,driveMake,wIn,wDelay,wLfo,wLfoG,wDry,wWet,wOut,dIn,dDelay,dTone,dFb,dWet,dOut,rIn,conv,rDry,rWet,master,limiter,analyser,lfoSrc,tracksBus,clickBus,outBus,finalLim,lfoOut,lfoPitchG,lfoFiltG,lfoAmpG,noiseBuf,recNode,lastRev,lastDrive,lastBits,lfoSplitP,lfoSplitN,dDelay2,dFb2,dPL,dPR,rTone,preCurve,preKey,preMake}=s);allVoices.length=0;allVoices.push(...s.voices);};
 const __cdsOn=noteOn,__cdsOff=noteOff;
 noteOn=function(n){{const s0=H.__studio;if(s0&&s0.map)n=s0.map(n)}__cdsOn(n);const s=H.__studio;if(s&&s.onNote)try{s.onNote("on",n,.85)}catch(e){}};
 noteOff=function(n){{const s0=H.__studio;if(s0&&s0.map)n=s0.map(n)}__cdsOff(n);const s=H.__studio;if(s&&s.onNote)try{s.onNote("off",n)}catch(e){}};
 const st=D.createElement("style");st.textContent=".lead,.vol-warn,.soundgate,.js-rec,.js-play,#takes,.hazard,#hxSend,#sendModal,#stStudio,#recInd,#sqFollow,#stepnav>button[data-go=stStudio]{display:none!important}main.app{z-index:2}";SR.appendChild(st);

 /* compact studio layout: everything fits the editor pane, sections fold like an accordion */
 (function(){
  const A=SR.querySelector('main.app');if(!A||A.__hxc)return;A.__hxc=1;A.classList.add('hx-c');
  const q=s=>SR.querySelector(s),mk=(t,c)=>{const e=D.createElement(t);if(c)e.className=c;return e;};
  const css=[
  "main.app.hx-c{display:flex!important;flex-direction:column!important;height:var(--hxh,620px)!important;min-height:0!important;padding:6px 10px 6px!important;gap:6px!important;box-sizing:border-box!important;overflow:hidden!important}",
  ".hx-c>header.plug-hd,.hx-c>#stepnav,.hx-c>details.step,.hx-c>p,.hx-c>.lead{display:none!important}",
  ".hx-wrap{display:flex;flex-direction:column;gap:6px;flex:1 1 auto;min-height:0}",
  ".hx-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;flex:0 0 auto}",
  ".hx-top .bar.presets{margin:0!important;padding:0!important;flex-wrap:nowrap!important;gap:6px!important;display:flex!important;align-items:center!important}",
  ".hx-top .bar.presets .btn,.hx-top .bar.presets select{height:32px!important;min-height:0!important;padding:0 10px!important;font-size:13px!important;margin:0!important}",
  ".hx-top .bar.presets select{width:240px!important}",
  ".hx-top .sel{flex-direction:row!important;display:flex!important;align-items:center!important;gap:8px!important;margin:0!important;padding:0!important;width:auto!important}",
  ".hx-top .sel label{margin:0!important;font-size:11px!important}",
  ".hx-top .sel select{height:32px!important;padding:0 10px!important;font-size:13px!important;width:210px!important;margin:0!important}",
  ".hx-top .srcStat{display:inline!important;margin:0!important;max-width:none!important;white-space:nowrap}",
  ".hx-acc{display:flex;flex-direction:column;gap:4px;flex:1 1 auto;min-height:0}",
  ".hx-sec{display:flex;flex-direction:column;min-height:0;flex:0 0 auto;border:1px solid rgba(255,96,44,.2);border-radius:6px;background:rgba(0,0,0,.28)}",
  ".hx-sec.open{flex:1 1 auto}",
  ".hx-h{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;padding:5px 12px;font:600 12px/1.25 Oswald,'Arial Narrow',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#f3dccb}",
  ".hx-h small{font:400 11px/1.2 'Courier Prime',monospace;letter-spacing:0;text-transform:none;opacity:.6}",
  ".hx-h i{margin-left:auto;font-style:normal;color:#ff6a2b;transition:transform .2s}",
  ".hx-sec.open>.hx-h i{transform:rotate(180deg)}",
  ".hx-h:focus-visible{outline:2px solid #ff6a2b;outline-offset:-2px}",
  "@media (hover:hover){.hx-h:hover{background:rgba(255,96,44,.09)}}",
  ".hx-b{display:none;flex:1 1 auto;min-height:0;padding:4px 8px 8px;gap:8px;overflow:auto}",
  ".hx-sec.open>.hx-b{display:flex}",
  ".hx-b>.panel{flex:1 1 0!important;min-width:0!important;width:auto!important;height:auto!important;margin:0!important;padding:6px 10px 8px!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}",
  ".hx-b>.panel .ttl{font-size:12px!important;height:auto!important;line-height:1.25!important;margin:0 0 6px!important;padding:0!important}",
  ".hx-b .ctrls,.hx-b #macroRow{display:flex!important;flex-wrap:wrap!important;gap:4px 6px!important;align-content:flex-start!important;justify-content:flex-start!important;margin:0!important;padding:0!important}",
  ".hx-b .knob{width:54px!important;padding:0!important;margin:0!important}",
  ".hx-b .knob .kring{width:38px!important;height:38px!important;margin:0 auto!important}",
  ".hx-b .knob .kv{font-size:10px!important;line-height:1.2!important;margin:2px 0 0!important}",
  ".hx-b .knob .kl{font-size:9.5px!important;line-height:1.2!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".hx-b .knob.big{width:66px!important}.hx-b .knob.big .kring{width:50px!important;height:50px!important}",
  ".hx-b .sel{width:92px!important;flex:0 0 92px!important;min-width:0!important;margin:0!important;padding:0!important}",".hx-b .sel select{width:100%!important}",
  ".hx-b .sel label{font-size:9.5px!important;margin:0 0 2px!important}",
  ".hx-b .sel select{font-size:12px!important;padding:3px 6px!important;height:28px!important;margin:0!important}",
  ".hx-b>.box.screen{flex:1.3 1 0!important;min-width:0!important;height:auto!important;margin:0!important}",
  ".hx-b>.panel.macros{flex:0 0 auto!important;width:auto!important}",
  ".hx-b>.box.xy{flex:1 1 0!important;min-width:0!important;height:auto!important;min-height:0!important;margin:0!important}",
  ".hx-b>.box canvas{width:100%!important;height:100%!important}",
  ".hx-c .dock{position:static!important;flex:0 0 auto!important;margin:0!important;padding:0!important;bottom:auto!important;box-shadow:none!important}",
  ".hx-c .dock .inner{display:flex!important;align-items:stretch!important;gap:8px!important;padding:0!important;margin:0!important}",
  ".hx-c .dock .bar{display:grid!important;grid-template-columns:1fr 1fr 1fr;align-content:center;gap:4px!important;margin:0!important;padding:0!important;flex:0 0 auto!important;width:auto!important}",
  ".hx-c .dock .bar .btn,.hx-c .dock .bar .oct{height:28px!important;min-height:0!important;padding:0 8px!important;font-size:11px!important;margin:0!important;line-height:28px!important}",
  ".hx-c .dock #kb{flex:1 1 auto!important;height:72px!important;margin:0!important}",
  ".hx-c .kb .wk{height:72px!important}.hx-c .kb .bk{height:44px!important}",
  ".hx-c .kb .wk span,.hx-c .kb .wk small{font-size:9px!important}",
  ".hx-c .cds-dot{bottom:8px!important;width:7px!important;height:7px!important}.hx-c .bk .cds-dot{bottom:5px!important}",".hx-tight .hx-b{padding:3px 6px 4px!important}",".hx-tight .hx-b>.panel{padding:4px 8px 2px!important}",".hx-tight .hx-b>.panel .ttl{margin:0 0 2px!important}",".hx-tight .hx-b .knob .kv{margin-top:1px!important}",".hx-b>.panel:not(.macros) .ctrls{flex-wrap:nowrap!important}",".hx-b>.panel:not(.macros) .knob{flex:1 1 0!important;width:auto!important;min-width:38px!important;max-width:62px!important}",".hx-b>.panel:not(.macros) .knob .kring{width:min(38px,100%)!important;height:auto!important;aspect-ratio:1}",".hx-b>.panel:not(.macros) .sel{flex:1.6 1 0!important;width:auto!important;min-width:62px!important;max-width:110px!important}",".hx-tight .hx-acc{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:auto minmax(0,1fr);gap:4px}",".hx-tight .hx-sec{display:contents!important}",".hx-tight .hx-h{border:1px solid rgba(255,96,44,.2);border-radius:6px;background:rgba(0,0,0,.28);padding:4px 10px;justify-content:center}",".hx-tight .hx-h small,.hx-tight .hx-h i{display:none}",".hx-tight .hx-sec.open>.hx-h{background:rgba(255,96,44,.22);color:#fff;border-color:rgba(255,96,44,.6)}",".hx-tight .hx-sec.open>.hx-b{grid-column:1/-1;grid-row:2;border:1px solid rgba(255,96,44,.2);border-radius:6px;background:rgba(0,0,0,.28)}",".hx-tight .dock #kb,.hx-tight .kb .wk{height:60px!important}.hx-tight .kb .bk{height:36px!important}",".hx-tight .dock .bar .btn,.hx-tight .dock .bar .oct{height:24px!important;line-height:24px!important}"
  ].join('');
  const st2=mk('style');st2.id='hx-compact';st2.textContent=css;SR.appendChild(st2);
  const wrap=mk('div','hx-wrap'),top=mk('div','hx-top'),acc=mk('div','hx-acc');wrap.append(top,acc);
  const dock=q('.dock');if(dock)A.insertBefore(wrap,dock);else A.appendChild(wrap);
  if(ui.src&&ui.src.el){const ip=ui.src.el.closest('.panel');top.appendChild(ui.src.el);if(ip)ip.style.display='none';}
  const pb=q('.bar.presets');if(pb)top.appendChild(pb);
  const panel=t=>[...SR.querySelectorAll('#panels .panel')].find(p=>{const x=p.querySelector('.ttl');return x&&x.textContent.trim()===t;});
  const SECS=[
   ['perf','Perform','scope, macros, XY pads',[q('.box.screen'),q('.panel.macros'),q('#padFear'),q('#padSpace'),q('#padMotion')]],
   ['src','Source','oscillators, dissonance, pitch',[panel('Oscillators'),panel('Dissonance'),panel('Pitch')]],
   ['shape','Shape','filter, amp envelope, LFO',[panel('Filter'),panel('Amp Envelope'),panel('LFO')]],
   ['fx','Damage & Space','drive, crush, warble, delay, reverb',[panel('Damage'),panel('Space')]]];
  let open='perf';try{open=localStorage.getItem('cds-hx-acc')||'perf';}catch(e){}
  const secs=[];
  const show=k=>{secs.forEach(s=>{const on=s.k===k;s.el.classList.toggle('open',on);s.h.setAttribute('aria-expanded',on?'true':'false');});open=k;try{localStorage.setItem('cds-hx-acc',k);}catch(e){}requestAnimationFrame(()=>{try{resize();}catch(e){}});};
  SECS.forEach(([k,name,sub,els])=>{
   const s=mk('section','hx-sec'),h=mk('button','hx-h'),b=mk('div','hx-b');h.type='button';
   h.innerHTML=name+' <small>'+sub+'</small><i>&#9662;</i>';
   els.forEach(e=>{if(!e)return;b.appendChild(e);if(e.classList.contains('panel')&&!e.classList.contains('macros')){const n=e.querySelectorAll('.knob').length+1.7*e.querySelectorAll('.sel').length;e.style.setProperty('flex',n+' 1 0','important');}});s.append(h,b);acc.appendChild(s);
   h.addEventListener('click',()=>show(k));
   secs.push({k,el:s,h});
  });
  if(!secs.some(s=>s.k===open))open='perf';show(open);
  let obs=null,obsBox=null;
  const fit=()=>{const ci=H.parentElement,slot=ci&&ci.assignedSlot,box=slot&&slot.parentElement;
   if(box&&box!==obsBox&&window.ResizeObserver){try{if(obs)obs.disconnect();obs=new ResizeObserver(()=>fit());obs.observe(box);obsBox=box;}catch(e){}}
   const h=box?box.clientHeight:0;if(h>120){A.classList.toggle('hx-tight',h<390);const v=(h-2)+'px';if(A.style.getPropertyValue('--hxh')!==v){A.style.setProperty('--hxh',v);try{resize();}catch(e){}}}};
  fit();setTimeout(fit,60);setTimeout(fit,400);setInterval(()=>{if(H.isConnected)fit();},1500);
  window.addEventListener('resize',fit);
 })();

SR.addEventListener("pointerdown",()=>{try{ensureAudio()}catch(e){}},true);
 H.__studio={id:"heresy",
  factoryList:function(){return FGROUPS.map(([g,ix])=>[g,ix.map(i=>FACTORY[i][0])]);},
  presetPatch:function(n){const f=FACTORY.find(p=>p[0]===n);if(!f)return null;const p={...DEFAULTS,...JSON.parse(JSON.stringify(f[1]))};delete p.master;return {params:p,name:f[0]};},
  getPatch:function(){const p={...P};delete p.master;return {params:JSON.parse(JSON.stringify(p)),name:patchName.textContent||"Heresy"};},
  setPatch:function(x){if(!x||!x.params)return;const keep={master:P.master};P={...DEFAULTS,...x.params,...keep};for(const k in P)if(!(k in PARAMS))delete P[k];
   patchName.textContent=x.name||"Studio patch";try{presetSel.value="x";}catch(e){}refreshAll();},
  noteOn:function(n,v){ensureAudio();VEL=v==null?100:(v<=1?Math.round(v*127):Math.round(v));__cdsOn(n);},noteOff:function(n){__cdsOff(n);},allOff:function(){releaseAll();},
  render:function(notes,secs){const __go=()=>{
   const sr=48000,len=Math.min(900,secs+Math.min(P.rel||1,8)*1.4+6);
   const oc=new OfflineAudioContext(2,Math.ceil(len*sr),sr);const snap=SNAP();let job;
   try{lfoSrc=null;noiseBuf={};initAudio(oc);const iv=VOICINGS[P.voicing].iv,sc=1/Math.sqrt(iv.length);
    notes.forEach(n=>{VEL=n.v==null?100:Math.round(Math.min(1,n.v)*127);const g=sc*(n.v==null?1:.35+.65*n.v);iv.forEach(i=>{const v=startVoice(n.m+i,g,.01+n.t);const k=allVoices.indexOf(v);if(k>=0)allVoices.splice(k,1);releaseVoice(v,.01+n.t+Math.max(.02,n.d));});});
    job=oc.startRendering();}finally{LOAD(snap);}
   return job;};if(SAMP.isSample(P.src))return SAMP.load(P.src).then(__go,__go);return __go();}
 };
})();
}
function all(){Array.prototype.forEach.call(window.document.querySelectorAll(".cdm-heresy"),boot)}
all();
if(window.document.readyState==="loading")window.document.addEventListener("DOMContentLoaded",all);
})();
