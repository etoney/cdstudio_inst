/* Exhume for Castle Danger Studio 1.3.0 - granular synthesizer. Castle Danger Music Company.
   Built-in sources: MusyngKite (Gleitz, CC BY-SA 3.0), VSCO 2 Community Edition (CC0), the conjure_sounds library, and sounds generated here. */
(function(){
"use strict";
function coreFactory(){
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
return ExCore}
var WINS=['Hann','Triangle','Tukey','Percussive','Swell','Gaussian','Square'];
var QN=['Off','Octaves','Fifths','Minor','Major','Tritone','Minor 2nds'];var CLN=['Off','Minor 2nd','Tritone','Major 7th','Minor 9th'];
var LS=['Sine','Triangle','Saw','Square','Sample & hold','Smooth random'];
var DEST=['None','Position','Spray','Size','Density','Pitch','Cutoff','Pan','Level','Scan'];
var FT=['Low pass','High pass','Band pass','Notch'];
/* id, label, min, max, default, kind, unit, options */
var SPECL=[
 ['pos','Position',0,1,.3,'pct'],['scan','Scan',-2,2,.08,'x'],['spray','Spray',0,1,.1,'pct'],['size','Size',5,2000,120,'log','ms'],['sizeR','Size ±',0,1,.2,'pct'],
 ['dens','Density',.5,200,24,'log','/s'],['densR','Timing ±',0,1,.3,'pct'],['win','Window',0,6,0,'enum',0,WINS],['rev','Reverse',0,1,0,'pct'],['width','Stereo',0,1,.5,'pct'],
 ['gainR','Jitter',0,1,.2,'pct'],['keyPos','Key pos',0,1,0,'pct'],['frz','Freeze',0,1,0,'tog'],
 ['pitch','Pitch',-24,24,0,'int','st'],['fine','Fine',-100,100,0,'int','ct'],['pRand','Scatter',0,24,0,'lin','st'],['pQ','Quantize',0,6,0,'enum',0,QN],['kt','Keytrack',0,1,1,'tog'],
 ['clash','Clash',0,4,0,'enum',0,CLN],['clashL','Clash amt',0,1,.3,'pct'],['opp','Opposite LFO',0,1,0,'tog'],['ring','Ring mod',0,1,0,'pct'],['ringR','Ring pitch',-24,24,7,'int','st'],
 ['air','Breath',0,1,0,'pct'],['body','Body',0,1,0,'pct'],['bodyW','Body wave',0,1,0,'enum',0,['Sine','Triangle']],
 ['glide','Glide',0,2,0,'lin','s'],['poly','Voices',1,8,6,'int',''],
 ['atk','Attack',.001,8,.05,'log','s'],['dec','Decay',.01,8,.6,'log','s'],['sus','Sustain',0,1,.85,'pct'],['rel','Release',.01,12,1.5,'log','s'],
 ['ftype','Filter',0,3,0,'enum',0,FT],['cut','Cutoff',20,18000,14000,'log','Hz'],['res','Resonance',0,1,.1,'pct'],['fenv','Amount',-1,1,0,'bi'],
 ['fatk','Attack',.001,8,.01,'log','s'],['fdec','Decay',.01,8,.8,'log','s'],['fkey','Key',0,1,0,'pct'],
 ['l1s','Shape',0,5,0,'enum',0,LS],['l1r','Rate',.005,20,.25,'log','Hz'],['l1d','Target',0,9,1,'enum',0,DEST],['l1a','Amount',-1,1,.15,'bi'],
 ['l2s','Shape',0,5,5,'enum',0,LS],['l2r','Rate',.005,20,1.5,'log','Hz'],['l2d','Target',0,9,0,'enum',0,DEST],['l2a','Amount',-1,1,0,'bi'],
 ['vd','Vel target',0,9,8,'enum',0,DEST],['va','Amount',-1,1,.4,'bi'],
 ['dtype','Drive type',0,3,0,'enum',0,['Soft','Tape','Hard clip','Fuzz']],['drive','Drive',0,1,0,'pct'],['crush','Crush',0,1,0,'pct'],['dt','Time',.02,2,.38,'log','s'],['dfb','Feedback',0,.95,.35,'pct'],['dpp','Ping-pong',0,1,0,'pct'],['dmix','Mix',0,1,0,'pct'],
 ['rsize','Size',.3,20,3.5,'log','s'],['rtone','Tone',300,18000,18000,'log','Hz'],['rmix','Mix',0,1,.3,'pct'],['rrev','Reverse',0,1,0,'tog'],['level','Level',0,3,.8,'pct']];
var SPEC={};SPECL.forEach(function(a){SPEC[a[0]]={id:a[0],l:a[1],min:a[2],max:a[3],def:a[4],k:a[5],u:a[6]||'',o:a[7]||null}});
var TABS=[['Grains',[['Cloud',['pos','scan','spray','size','sizeR','dens','densR']],['Shape',['win','rev','width','gainR','keyPos']]]],
 ['Pitch',[['Pitch',['pitch','fine','pRand','pQ','kt']],['Play',['glide','poly']]]],
 ['Amp & filter',[['Amp envelope',['atk','dec','sus','rel']],['Filter',['ftype','cut','res','fkey']],['Filter envelope',['fenv','fatk','fdec']]]],
 ['Mod',[['LFO 1',['l1s','l1r','l1d','l1a']],['LFO 2',['l2s','l2r','l2d','l2a']],['Velocity',['vd','va']]]],
 ['FX',[['Grit',['drive','crush']],['Delay',['dt','dfb','dmix']],['Reverb',['rsize','rmix','rrev']],['Output',['level']]]]];
var GM='https://gleitz.github.io/midi-js-soundfonts/MusyngKite/',NF=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
var SOURCES=[
 ['Voices',[['gm:choir_aahs:60','Choir · aah'],['gm:voice_oohs:60','Voices · ooh'],['gm:synth_choir:60','Synth choir'],['gm:pad_4_choir:57','Choir pad'],['gm:breath_noise:72','Breath'],['gen:whisper','Whisper noise']]],
 ['Strings',[['gm:string_ensemble_1:48','String section'],['gm:tremolo_strings:48','Tremolo strings'],['gm:cello:48','Cello'],['gm:contrabass:36','Contrabass'],['gm:violin:72','Violin'],['gm:pizzicato_strings:60','Pizzicato'],['gm:orchestral_harp:60','Harp']]],
 ['Keys & bells',[['gm:church_organ:48','Church organ'],['gm:music_box:72','Music box'],['gm:celesta:72','Celesta'],['gm:glockenspiel:84','Glockenspiel'],['gm:tubular_bells:60','Tubular bells'],['gm:tinkle_bell:72','Tinkle bell'],['gm:kalimba:72','Kalimba'],['gen:glass','Glass partials'],['gen:metal','Bowed metal']]],
 ['Winds & brass',[['gm:shakuhachi:72','Shakuhachi'],['gm:blown_bottle:72','Blown bottle'],['gm:pan_flute:72','Pan flute'],['gm:french_horn:53','French horn'],['gm:tuba:36','Tuba'],['gm:brass_section:60','Brass section']]],
 ['Pads & atmospheres',[['gm:pad_5_bowed:48','Bowed pad'],['gm:pad_7_halo:48','Halo pad'],['gm:pad_8_sweep:48','Sweep pad'],['gm:fx_3_crystal:60','Crystal'],['gm:fx_4_atmosphere:48','Atmosphere'],['gm:fx_6_goblins:48','Goblins'],['gm:fx_7_echoes:48','Echoes'],['gm:fx_8_scifi:48','Sci-fi']]],
 ['Noise & world',[['gm:seashore:60','Seashore'],['gm:reverse_cymbal:60','Reverse cymbal'],['gm:helicopter:60','Rotor'],['gm:bird_tweet:72','Birds'],['gm:applause:60','Crowd'],['gm:telephone_ring:72','Old phone'],['gen:pink','Pink noise'],['gen:brown','Brown rumble']]],
 ['Percussion',[['gm:timpani:41','Timpani'],['gm:taiko_drum:48','Taiko'],['gm:steel_drums:60','Steel drum'],['gm:woodblock:72','Woodblock'],['vs:snare-roll-f','Snare roll (VSCO)'],['vs:snare-hit-v9-rr1','Snare hit (VSCO)'],['gen:pulse','Heart pulse']]]];
var SRCNAME={};SOURCES.forEach(function(g){g[1].forEach(function(s){SRCNAME[s[0]]=s[1]})});
var VS=['https://cdn.jsdelivr.net/gh/etoney/cdstudio_inst@main/percussion/','https://raw.githubusercontent.com/etoney/cdstudio_inst/main/percussion/'];
var CSREPO={owner:'etoney',repo:'conjure_sounds'};
function D(o){var p={src:'gm:choir_aahs:60'};SPECL.forEach(function(a){p[a[0]]=a[4]});for(var k in o)p[k]=o[k];return p}
var FACTORY=[
 ['Dead Choir Cloud',D({src:'gm:choir_aahs:60',pos:.35,scan:.05,spray:.2,size:220,sizeR:.3,dens:30,width:.8,atk:1.2,rel:3,cut:7000,rmix:.5,rsize:5,l1d:1,l1a:.15,l1r:.07})],
 ['Reverse Seance',D({src:'gm:voice_oohs:60',rev:1,rrev:1,win:4,size:400,dens:12,spray:.25,atk:.6,rel:3,rmix:.6,rsize:6,width:.9})],
 ['Frozen Breath',D({src:'gm:breath_noise:72',frz:1,pos:.4,spray:.06,size:300,dens:18,atk:2,rel:4,cut:3500,rmix:.6,rsize:7,width:.9})],
 ['Whispering Halls',D({src:'gen:whisper',dens:40,size:90,spray:.6,pRand:2,width:1,rev:.3,rmix:.55,rsize:6,atk:.8,rel:3})],
 ['Choir Freeze Stab',D({src:'gm:choir_aahs:60',frz:1,pos:.3,atk:.004,dec:.4,sus:0,rel:.6,size:80,dens:60,width:.7,rmix:.4,poly:8})],
 ['Catacomb Drone',D({src:'gm:contrabass:36',pitch:-12,size:600,sizeR:.2,dens:10,scan:.02,spray:.05,atk:3,rel:6,cut:900,res:.3,l1d:6,l1a:.3,l1r:.05,rmix:.45,drive:.3})],
 ['Bowed Iron',D({src:'gen:metal',size:400,dens:12,spray:.3,pRand:.3,scan:.1,atk:1.5,rel:4,rmix:.5,rsize:6,l1d:5,l1a:.03,l1r:.2})],
 ['Time-Stretched Mass',D({src:'gm:church_organ:48',scan:.03,size:250,dens:28,spray:.02,atk:.8,rel:4,rmix:.55,rsize:7})],
 ['Sea of Ghosts',D({src:'gm:seashore:60',size:500,dens:14,spray:.5,width:1,l1d:6,l1a:.25,l1r:.06,cut:2500,rmix:.5,rsize:8,atk:2,rel:5})],
 ['Rotting Strings',D({src:'gm:tremolo_strings:48',size:140,dens:35,spray:.15,pRand:.25,fine:-15,rev:.15,crush:.2,cut:5000,rmix:.4})],
 ['Swarm',D({src:'gm:violin:72',size:35,dens:120,spray:.3,pRand:1.5,width:1,l1d:4,l1a:.4,l1r:.2,cut:6000,rmix:.3})],
 ['Granular Bass',D({src:'gm:cello:48',pitch:-12,size:120,dens:45,spray:.01,cut:600,res:.4,fenv:.5,fdec:.3,poly:1,glide:.08,atk:.01,rel:.4,rmix:.1})],
 ['Shattered Music Box',D({src:'gm:music_box:72',size:60,dens:14,densR:.8,spray:.6,pRand:12,pQ:1,rev:.4,rmix:.45,dmix:.3,dt:.45,dfb:.5,width:1})],
 ['Glass Rain',D({src:'gen:glass',size:25,dens:60,densR:.9,spray:1,pRand:24,pQ:2,width:1,win:3,rmix:.5,rsize:5})],
 ['Bell Tomb',D({src:'gm:tubular_bells:60',size:900,sizeR:.4,dens:5,spray:.4,pRand:12,pQ:1,rmix:.6,rsize:8,atk:.02,rel:6})],
 ['Goblin Chatter',D({src:'gm:fx_6_goblins:48',size:50,dens:25,densR:1,spray:.8,pRand:7,width:1,rmix:.35})],
 ['Sci-fi Spores',D({src:'gm:fx_8_scifi:48',size:20,dens:90,densR:.7,spray:1,pRand:5,width:1,l2d:4,l2a:.5,l2r:.4,rmix:.4})],
 ['Heartbeat Smear',D({src:'gen:pulse',size:180,dens:8,scan:1,spray:.02,pitch:-5,cut:1200,rmix:.35,atk:.3,rel:2})],
 ['Stutter Snare',D({src:'vs:snare-roll-f',size:30,dens:50,scan:1,spray:0,win:6,rev:.2,cut:9000,rmix:.2,atk:.005,rel:.3})],
 ['Rusted Rotor',D({src:'gm:helicopter:60',size:70,dens:30,scan:.5,pitch:-12,crush:.4,drive:.5,cut:3000,rmix:.3})],
 ['Minor Second Mass',D({src:'gm:choir_aahs:60',clash:1,clashL:.45,opp:1,l1s:5,l1r:.05,l1d:5,l1a:.08,air:.25,size:260,dens:26,spray:.25,width:.9,atk:1.5,rel:4,cut:3500,res:.55,dt:.6,dfb:.5,dpp:.7,dmix:.2,rsize:14,rtone:3000,rmix:.55})],
 ['Breath in the Walls',D({src:'gen:whisper',air:.6,body:.35,bodyW:1,ftype:2,cut:1200,res:.5,l1s:5,l1r:.02,l1d:6,l1a:.3,size:150,dens:20,spray:.5,width:1,atk:2,rel:5,level:.95,rsize:10,rtone:2500,rmix:.5})],
 ['Ringing Wound',D({src:'gm:voice_oohs:60',ring:.6,ringR:6,poly:1,glide:.5,size:120,dens:40,spray:.1,dtype:2,drive:.35,dt:.33,dfb:.5,dpp:1,dmix:.22,rsize:4,rmix:.3,atk:.05,rel:1.5})],
 ['Tritone Ash',D({src:'gm:choir_aahs:60',pQ:5,pRand:8,clash:2,clashL:.3,size:200,dens:22,spray:.4,rev:.3,dtype:1,drive:.3,rrev:1,rsize:8,rmix:.6,atk:1,rel:4,cut:5000})],
 ['Claustral Tape',D({src:'gm:breath_noise:72',ftype:2,cut:700,res:.9,dtype:1,drive:.5,crush:.3,size:90,dens:35,spray:.3,l1s:5,l1r:.01,l1d:6,l1a:.2,rsize:1,rmix:.2,atk:.4,rel:2})],
 ['Cluster Tomb',D({src:'gm:voice_oohs:60',pQ:6,pRand:10,l1s:5,l1r:.01,l1d:1,l1a:.2,l2s:5,l2r:.007,l2d:5,l2a:.05,air:.15,size:300,dens:18,spray:.3,width:1,atk:2.5,rel:6,cut:2500,res:.4,rsize:16,rtone:2000,rmix:.6})]];
var FGROUPS=[['Choirs & voices',['Dead Choir Cloud','Reverse Seance','Frozen Breath','Whispering Halls','Choir Freeze Stab','Minor Second Mass','Tritone Ash']],['Drones & textures',['Catacomb Drone','Bowed Iron','Time-Stretched Mass','Sea of Ghosts','Breath in the Walls','Cluster Tomb','Claustral Tape']],['Strings & bass',['Rotting Strings','Swarm','Granular Bass']],['Bells & glass',['Shattered Music Box','Glass Rain','Bell Tomb']],['FX & rhythm',['Goblin Chatter','Sci-fi Spores','Heartbeat Smear','Stutter Snare','Rusted Rotor','Ringing Wound']]];
var LEVEL={"Dead Choir Cloud":1.5,"Reverse Seance":7.5,"Frozen Breath":6.5,"Whispering Halls":5,"Choir Freeze Stab":23.5,"Minor Second Mass":2,"Tritone Ash":-3,"Catacomb Drone":-13,"Bowed Iron":-2,"Time-Stretched Mass":2.5,"Sea of Ghosts":4.5,"Breath in the Walls":3.5,"Cluster Tomb":3.5,"Claustral Tape":8,"Rotting Strings":1,"Swarm":-3,"Granular Bass":-5,"Shattered Music Box":11,"Glass Rain":4,"Bell Tomb":5,"Goblin Chatter":-4.5,"Sci-fi Spores":1.5,"Stutter Snare":3,"Rusted Rotor":-14,"Ringing Wound":-8};FACTORY.forEach(function(p){var t=LEVEL[p[0]];if(t!=null){var l=p[1].level==null?.8:p[1].level;p[1].level=Math.round(Math.min(3,Math.max(.05,l*Math.pow(10,t/20)))*1000)/1000}});

var ExCore=coreFactory();
var WORKLET='var ExCore=('+coreFactory.toString()+')();\nclass ExProc extends AudioWorkletProcessor{constructor(){super();this.c=new ExCore(sampleRate,m=>this.port.postMessage(m));this.port.onmessage=e=>this.c.msg(e.data)}process(i,o){const out=o[0];if(out&&out[0])this.c.process(out[0],out[1]||out[0]);return true}}\nregisterProcessor("exhume-core",ExProc);\n';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* ---------- sources ---------- */
var SRC={},DOC=null;
function decoder(){return DOC||(DOC=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100))}
function decode(ab){return new Promise(function(res,rej){var q=decoder().decodeAudioData(ab,res,rej);if(q&&q.then)q.then(res,rej)})}
function trimNorm(d){var a=0,e=d.length-1,th=.003;while(a<e&&Math.abs(d[a])<th)a++;while(e>a&&Math.abs(d[e])<th)e--;d=d.slice(Math.max(0,a-32),Math.min(d.length,e+256));var pk=0,i;for(i=0;i<d.length;i++)pk=Math.max(pk,Math.abs(d[i]));if(pk>0){var k=.9/pk;for(i=0;i<d.length;i++)d[i]*=k}return d}
function mono(b){var n=b.length,d=new Float32Array(n),ch=b.numberOfChannels;for(var c=0;c<ch;c++){var s=b.getChannelData(c);for(var i=0;i<n;i++)d[i]+=s[i]/ch}return trimNorm(d)}
function gen(k){var sr=44100,n=sr*6,d=new Float32Array(n),i,j,t,s,rs=12345,root=60;function rnd(){rs=(rs*16807)%2147483647;return rs/2147483647*2-1}
 if(k==='pink'){var b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(i=0;i<n;i++){var w=rnd();b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=b0+b1+b2+b3+b4+b5+b6+w*.5362;b6=w*.115926}}
 else if(k==='brown'){var l=0,l2=0;for(i=0;i<n;i++){l=(l+.02*rnd())/1.02;l2+=(l-l2)*.05;t=i/sr;d[i]=l2*(.55+.45*Math.sin(t*1.3)*Math.sin(t*.37))}}
 else if(k==='metal'){root=57;var R=[1,2.76,5.4,8.93,13.34,1.5,3.9],A=[1,.6,.4,.25,.15,.3,.2];for(i=0;i<n;i++){t=i/sr;s=0;for(j=0;j<R.length;j++)s+=A[j]*Math.sin(2*Math.PI*220*R[j]*t*(1+.0015*Math.sin(t*(.7+j*.31))))*(.6+.4*Math.sin(t*(.4+j*.23)+j));d[i]=s+rnd()*.06*(.5+.5*Math.sin(t*3))}}
 else if(k==='glass'){root=72;var R2=[1,2.32,4.25,6.63,9.38],A2=[1,.5,.35,.2,.12];for(i=0;i<n;i++){t=i/sr;var tt=t%1.5,nt=Math.floor(t/1.5);s=0;for(j=0;j<R2.length;j++)s+=A2[j]*Math.sin(2*Math.PI*523.25*(1+nt*.0007)*R2[j]*tt)*Math.exp(-tt*(1+j*.6));d[i]=s}}
 else if(k==='whisper'){var V=[[700,1220],[300,2300],[450,800],[350,1900],[600,1000]],st=[[0,0,0,0],[0,0,0,0]];for(i=0;i<n;i++){t=i/sr;var ph=t*1.7,vi=Math.floor(ph)%V.length,vj=(vi+1)%V.length,f=ph-Math.floor(ph);var x=rnd(),y=0;
   for(j=0;j<2;j++){var fc=V[vi][j]+(V[vj][j]-V[vi][j])*f,w0=2*Math.PI*fc/sr,al=Math.sin(w0)/(2*8),a0=1+al,S=st[j];var out=(al*x-al*S[1]-(-2*Math.cos(w0))*S[2]-(1-al)*S[3])/a0;S[1]=S[0];S[0]=x;S[3]=S[2];S[2]=out;y+=out}
   d[i]=y*Math.pow(Math.max(0,Math.sin(Math.PI*ph)),.6)}}
 else if(k==='pulse'){root=48;for(i=0;i<n;i++){t=i/sr;var bt=t%1.0,e1=bt<.18?Math.exp(-bt*30):0,b2t=bt-.28,e2=b2t>0&&b2t<.2?Math.exp(-b2t*26)*.75:0;d[i]=Math.sin(2*Math.PI*(52-bt*40)*bt)*e1+Math.sin(2*Math.PI*(44-b2t*30)*Math.max(0,b2t))*e2+rnd()*.02*(e1+e2)}}
 return {data:trimNorm(d),sr:sr,root:root}}
function loadSrc(id){if(SRC[id])return SRC[id];var p=(async function(){var m,i,x,b;
 if((m=/^gm:([a-z0-9_]+):(\d+)$/.exec(id))){var r=+m[2];x=await fetch(GM+m[1]+'-mp3/'+NF[r%12]+(Math.floor(r/12)-1)+'.mp3');if(!x.ok)throw new Error('Source missing');b=await decode(await x.arrayBuffer());return {data:mono(b),sr:b.sampleRate,root:r}}
 if((m=/^vs:([a-z0-9-]+)$/.exec(id))){for(i=0;i<VS.length;i++){try{x=await fetch(VS[i]+m[1]+'.wav');if(!x.ok)continue;b=await decode(await x.arrayBuffer());return {data:mono(b),sr:b.sampleRate,root:60}}catch(e){}}throw new Error('Source missing')}
 if((m=/^cs:(.+)$/.exec(id))){var path=m[1].split('/').map(encodeURIComponent).join('/'),U=['https://cdn.jsdelivr.net/gh/'+CSREPO.owner+'/'+CSREPO.repo+'@main/'+path,'https://raw.githubusercontent.com/'+CSREPO.owner+'/'+CSREPO.repo+'/main/'+path];
  for(i=0;i<U.length;i++){try{x=await fetch(U[i]);if(!x.ok)continue;b=await decode(await x.arrayBuffer());var dd=mono(b);if(dd.length>b.sampleRate*30)dd=dd.slice(0,b.sampleRate*30);return {data:dd,sr:b.sampleRate,root:60}}catch(e){}}throw new Error('Source missing')}
 if((m=/^gen:(\w+)$/.exec(id)))return gen(m[1]);
 throw new Error('Unknown source')})();SRC[id]=p;p.catch(function(){delete SRC[id]});return p}
var CSLIST=null;
function listCS(){if(CSLIST)return CSLIST;CSLIST=(async function(){for(var br of ['main','master']){try{var r=await fetch('https://api.github.com/repos/'+CSREPO.owner+'/'+CSREPO.repo+'/git/trees/'+br+'?recursive=1');if(!r.ok)continue;var j=await r.json();
  return (j.tree||[]).filter(function(x){return x.type==='blob'&&/\.(wav|mp3|ogg|flac|m4a)$/i.test(x.path)&&x.path.length<=44}).map(function(x){return ['cs:'+x.path,x.path.split('/').pop().replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ')]})}catch(e){}}return []})();return CSLIST}
/* ---------- effects ---------- */
function irBuf(ctx,sec,rev){var sr=ctx.sampleRate,n=Math.max(64,Math.floor(sr*sec)),b=ctx.createBuffer(2,n,sr);for(var c=0;c<2;c++){var d=b.getChannelData(c),s=c*7919+17;for(var i=0;i<n;i++){s=(s*16807)%2147483647;d[rev?n-1-i:i]=(s/2147483647*2-1)*Math.pow(1-i/n,2.6)}}return b}
function driveCurve(a,t){var n=2048,c=new Float32Array(n),k=1+a*24;for(var i=0;i<n;i++){var x=i/(n-1)*2-1,y;if(t===1){var q=1+a*7,b=.2*a;y=.85*Math.tanh(q*x+b*x*x)/Math.tanh(q+b)}else if(t===2){y=.55*Math.max(-1,Math.min(1,x*(1+a*30)))}else if(t===3){var z=x*(1+a*90);y=.5*(Math.sign(z)*(1-Math.exp(-Math.abs(z)))*.85+.15*Math.max(-1,Math.min(1,z)))}else y=Math.tanh(k*x)/Math.tanh(k);c[i]=y}return c}
function buildFX(ctx,input,P){var o={ctx:ctx};o.pre=ctx.createGain();o.sh=ctx.createWaveShaper();o.dc=ctx.createBiquadFilter();o.dc.type='highpass';o.dc.frequency.value=16;o.dc.Q.value=.6;input.connect(o.dc);o.dc.connect(o.pre);o.pre.connect(o.sh);
 o.dry=ctx.createGain();o.sh.connect(o.dry);
 o.dl=ctx.createDelay(2.5);o.fb=ctx.createGain();o.dw=ctx.createGain();o.dlf=ctx.createBiquadFilter();o.dlf.type='lowpass';o.dlf.frequency.value=5200;o.dl2=ctx.createDelay(2.5);o.fb2=ctx.createGain();o.pl=ctx.createStereoPanner();o.pr=ctx.createStereoPanner();o.sh.connect(o.dl);o.dl.connect(o.dlf);o.dlf.connect(o.fb);o.fb.connect(o.dl2);o.dl2.connect(o.fb2);o.fb2.connect(o.dl);o.dlf.connect(o.pl);o.pl.connect(o.dw);o.dl2.connect(o.pr);o.pr.connect(o.dw);
 o.cv=ctx.createConvolver();o.rw=ctx.createGain();o.sh.connect(o.cv);o.dw.connect(o.cv);o.rt=ctx.createBiquadFilter();o.rt.type='lowpass';o.rt.frequency.value=18000;o.cv.connect(o.rt);o.rt.connect(o.rw);
 o.sum=ctx.createGain();o.dry.connect(o.sum);o.dw.connect(o.sum);o.rw.connect(o.sum);
 o.lim=ctx.createDynamicsCompressor();o.lim.threshold.value=-2;o.lim.knee.value=2;o.lim.ratio.value=20;o.lim.attack.value=.002;o.lim.release.value=.12;o.sum.connect(o.lim);o.out=o.lim;o.ir='';o.drv=-1;setFX(o,P,true);return o}
function setFX(o,P,now){var t=o.ctx.currentTime,set=function(a,v){if(now)a.value=v;else a.setTargetAtTime(v,t,.03)};
 var dk=P.drive+'|'+(P.dtype|0);if(o.drv!==dk){o.drv=dk;o.sh.curve=P.drive>0?driveCurve(P.drive,P.dtype|0):null;}set(o.pre.gain,1/(1+(P.drive||0)*.6));
 set(o.dl.delayTime,P.dt);set(o.fb.gain,P.dfb);set(o.dl2.delayTime,P.dt);set(o.fb2.gain,P.dfb);set(o.pl.pan,-.9*(P.dpp||0));set(o.pr.pan,.9*(P.dpp||0));set(o.rt.frequency,P.rtone||18000);set(o.dw.gain,P.dmix);set(o.dry.gain,1-(P.rmix||0)*.45);set(o.rw.gain,(P.rmix||0)*1.1);
 var key=(+P.rsize).toFixed(2)+'|'+(P.rrev?1:0);if(o.ir!==key){o.ir=key;o.cv.buffer=irBuf(o.ctx,P.rsize,!!P.rrev)}}
function tailLen(P){var t=(P.rel||0)+(P.rmix>0?P.rsize:0)+.3;if(P.dmix>0&&P.dfb>0)t+=Math.min(8,P.dt*Math.log(.001)/Math.log(Math.max(.05,P.dfb)));return Math.min(20,t)}
function cleanPatch(p){var q=D({});if(p&&typeof p==='object'){SPECL.forEach(function(a){var v=+p[a[0]];if(isFinite(v)&&p[a[0]]!==null&&p[a[0]]!==''){v=Math.min(a[3],Math.max(a[2],v));if(a[5]==='int'||a[5]==='enum'||a[5]==='tog')v=Math.round(v);q[a[0]]=v}});if(typeof p.src==='string'&&/^(gm|vs|gen|cs):[\w\-.\/: ]+$/.test(p.src))q.src=p.src}return q}

/* ---------- the instrument ---------- */
function boot(H){
if(H.shadowRoot)return;var tpl=H.querySelector('template');if(!tpl)return;
var SR=H.attachShadow({mode:'open'});SR.appendChild(tpl.content.cloneNode(true));
var $=function(i){return SR.getElementById(i)},mk=function(t,c){var e=document.createElement(t);if(c)e.className=c;return e};
var rest=H.getAttribute('data-rest')||'/wp-json/exhume/v1/';
var P=JSON.parse(JSON.stringify(FACTORY[0][1])),pname=FACTORY[0][0],review=null;
var ctx=null,node=null,fx=null,ready=null,cur=null,srcTok=0,viz=null,vizT=0,raf=0,peaks=null,base=48,held={},UI={},DRAW=[],hold=false,latched={};
function toast(t,ms){var e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('show')},ms||2200)}
/* audio */
function ensureAudio(){if(ready)return ready;ready=(async function(){var AC=window.AudioContext||window.webkitAudioContext;ctx=new AC({latencyHint:'interactive'});var ok=false;
  try{var u=URL.createObjectURL(new Blob([WORKLET],{type:'application/javascript'}));await ctx.audioWorklet.addModule(u);ok=true}catch(e){}
  if(!ok)await ctx.audioWorklet.addModule(H.getAttribute('data-worklet'));
  node=new AudioWorkletNode(ctx,'exhume-core',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});
  node.port.onmessage=function(e){if(e.data&&e.data.t==='viz'){viz=e.data;vizT=performance.now();kick()}};
  fx=buildFX(ctx,node,P);fx.out.connect(ctx.destination);sendParams(true);if(cur)sendSrc(cur)})();ready.catch(function(){ready=null});return ready}
function sendParams(now){if(node)node.port.postMessage({t:'params',P:JSON.parse(JSON.stringify(P))});if(fx)setFX(fx,P,now)}
function sendSrc(s){if(node)node.port.postMessage({t:'src',data:s.data,sr:s.sr,root:s.root})}
function engOn(n,v){ensureAudio().then(function(){if(ctx.state!=='running')ctx.resume();node.port.postMessage({t:'on',note:n,vel:v})}).catch(function(e){toast('Audio could not start: '+e.message,4000)})}
function engOff(n){if(ready)ready.then(function(){node.port.postMessage({t:'off',note:n})}).catch(function(){})}
SR.addEventListener('pointerdown',function(){ensureAudio().then(function(){if(ctx.state!=='running')ctx.resume()}).catch(function(){})},true);
/* source */
function setSource(id){P.src=id;var tok=++srcTok;$('srcStat').textContent='Loading…';syncSrcSel();peaks=null;drawWave();
 return loadSrc(id).then(function(s){if(tok!==srcTok)return;cur=s;cur.id=id;peaks=null;sendSrc(s);$('srcStat').textContent=(s.data.length/s.sr).toFixed(1)+' s';drawWave()})
  .catch(function(){if(tok!==srcTok)return;$('srcStat').textContent='Could not load this source';drawWave()})}
function buildSrcSel(extra){var s=$('srcSel'),h='';SOURCES.forEach(function(g){h+='<optgroup label="'+esc(g[0])+'">'+g[1].map(function(x){return '<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>'}).join('')+'</optgroup>'});
 if(extra&&extra.length)h+='<optgroup label="conjure_sounds library">'+extra.map(function(x){return '<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>'}).join('')+'</optgroup>';s.innerHTML=h;syncSrcSel()}
function syncSrcSel(){var s=$('srcSel');s.value=P.src;if(s.value!==P.src){var o=document.createElement('option');o.value=P.src;o.textContent=SRCNAME[P.src]||P.src.replace(/^cs:/,'').split('/').pop();s.appendChild(o);s.value=P.src}}
$('srcSel').onchange=function(){setSource($('srcSel').value);markCustom()};
$('srcSel').addEventListener('focus',function(){listCS().then(function(l){if(l.length&&!$('srcSel').querySelector('optgroup[label="conjure_sounds library"]'))buildSrcSel(l)})});
/* params + controls (same look as Heresy and Abyss) */
function norm(s,v){if(s.k==='log')return Math.log(v/s.min)/Math.log(s.max/s.min);return (v-s.min)/(s.max-s.min)}
function den(s,n){n=Math.min(1,Math.max(0,n));if(s.k==='log')return s.min*Math.pow(s.max/s.min,n);return s.min+(s.max-s.min)*n}
function fmt(s,v){switch(s.k){case 'pct':return Math.round(v*100)+'%';case 'bi':return (v>0?'+':'')+Math.round(v*100)+'%';case 'x':return v.toFixed(2)+'x';case 'int':return (s.u==='st'&&v>0?'+':'')+Math.round(v)+(s.u?' '+s.u:'');case 'enum':return s.o[Math.round(v)];case 'tog':return v?'On':'Off'}
 if(s.u==='Hz')return v>=1000?(v/1000).toFixed(1)+' kHz':Math.round(v)+' Hz';if(s.u==='ms')return v>=1000?(v/1000).toFixed(2)+' s':Math.round(v)+' ms';if(s.u==='s')return v<1?Math.round(v*1000)+' ms':v.toFixed(2)+' s';if(s.u==='/s')return (v<10?v.toFixed(1):Math.round(v))+'/s';if(s.u==='st')return v.toFixed(1)+' st';return v.toFixed(2)}
function reg(id,f){(UI[id]=UI[id]||[]).push(f)}
function upd(id){(UI[id]||[]).forEach(function(f){try{f()}catch(e){}})}
function setParam(id,v,silent){var s=SPEC[id];if(!s)return;v=+v;if(!isFinite(v))v=s.def;v=Math.min(s.max,Math.max(s.min,v));if(s.k==='int'||s.k==='enum'||s.k==='tog')v=Math.round(v);if(P[id]===v&&!silent)return;P[id]=v;
 upd(id);if(id==='frz')$('frzBtn').setAttribute('aria-pressed',v?'true':'false');if(!silent){sendParams();markCustom()}if(id==='pos'||id==='spray')kick()}
function refreshUI(){Object.keys(UI).forEach(upd);$('frzBtn').setAttribute('aria-pressed',P.frz?'true':'false');drawPads()}
function markCustom(){var s=$('presetSel');if(s.value!=='x'){s.value='x';if(!/\(edited\)$/.test(pname))pname=pname+' (edited)';$('patchName').textContent=pname}}
function polar(r,deg){var a=(deg-90)*Math.PI/180;return [30+r*Math.cos(a),30+r*Math.sin(a)]}
function arc(r,a0,a1){if(a1-a0<.5)a1=a0+.5;var p0=polar(r,a0),p1=polar(r,a1);return 'M'+p0[0].toFixed(2)+' '+p0[1].toFixed(2)+' A'+r+' '+r+' 0 '+(a1-a0>180?1:0)+' 1 '+p1[0].toFixed(2)+' '+p1[1].toFixed(2)}
function knob(id,big){var s=SPEC[id],el=mk('div','knob'+(big?' big':''));el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-label',s.l);
 el.innerHTML='<div class="kring"><svg viewBox="0 0 60 60"><path d="'+arc(26.5,-135,135)+'" fill="none" stroke="#1c120d" stroke-width="6" stroke-linecap="butt"/><path class="val" fill="none" stroke="#e8452c" stroke-width="6" stroke-linecap="butt"/></svg><i class="cap"><b></b></i></div><div class="kv"></div><div class="kl"></div>';
 el.querySelector('.kl').textContent=s.l;el.title=s.l+': drag up or down (Shift for fine), double-tap to reset';
 var valP=el.querySelector('.val'),ptr=el.querySelector('.cap b'),kv=el.querySelector('.kv');
 reg(id,function(){var v=P[id],ang=-135+270*norm(s,v),a0=-135,a1=ang;if(s.min<0&&s.max>0){var z=-135+270*norm(s,0);a0=Math.min(z,ang);a1=Math.max(z,ang)}valP.setAttribute('d',arc(26.5,a0,a1));ptr.style.transform='rotate('+ang.toFixed(1)+'deg)';kv.textContent=fmt(s,v);el.setAttribute('aria-valuetext',fmt(s,v))});
 var y0=0,n0=0,drag=false,lastTap=0;
 el.addEventListener('pointerdown',function(e){e.preventDefault();var now=performance.now();if(now-lastTap<300){setParam(id,s.def);lastTap=0;return}lastTap=now;try{el.setPointerCapture(e.pointerId)}catch(x){}drag=true;y0=e.clientY;n0=norm(s,P[id])});
 el.addEventListener('pointermove',function(e){if(drag)setParam(id,den(s,n0+(y0-e.clientY)/(e.shiftKey?700:170)))});
 el.addEventListener('pointerup',function(){drag=false});el.addEventListener('pointercancel',function(){drag=false});
 el.addEventListener('wheel',function(e){e.preventDefault();setParam(id,den(s,norm(s,P[id])-Math.sign(e.deltaY)*(e.shiftKey?.005:.025)))},{passive:false});
 el.addEventListener('keydown',function(e){var d=e.key==='ArrowUp'||e.key==='ArrowRight'?1:e.key==='ArrowDown'||e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();e.stopPropagation();setParam(id,den(s,norm(s,P[id])+d*.02))}});
 upd(id);return el}
function choice(id){var s=SPEC[id],o=s.o||['Off','On'],el=mk('div','sel'),l=mk('label'),sel=document.createElement('select');l.textContent=s.l;o.forEach(function(t,i){var op=document.createElement('option');op.value=i;op.textContent=t;sel.appendChild(op)});
 sel.onchange=function(){setParam(id,+sel.value)};sel.addEventListener('keydown',function(e){e.stopPropagation()});el.append(l,sel);reg(id,function(){sel.value=String(Math.round(P[id]))});upd(id);return el}
function panel(title,ids){var p=mk('div','panel'),t=mk('div','ttl'),c=mk('div','ctrls');t.textContent=title;p.append(t,c);var n=0;ids.forEach(function(id){var s=SPEC[id];if(s.k==='enum'||s.k==='tog'){c.appendChild(choice(id));n+=1.7}else{c.appendChild(knob(id));n+=1}});p.style.setProperty('flex',(n+1)+' 1 0','important');return p}
/* XY pads, drawn like Heresy's */
var PADS=[];
function pad(name,px,py,nx,ny){var el=mk('div','box xy'),cv=mk('canvas'),pn=mk('div','padname'),lx=mk('div','lab lx'),ly=mk('div','lab ly');pn.textContent=name;el.append(cv,pn,lx,ly);
 var p={el:el,cv:cv,g:cv.getContext('2d'),lx:lx,ly:ly,px:px,py:py,nx:nx,ny:ny};PADS.push(p);
 var down=false;function at(e){var r=cv.getBoundingClientRect();setParam(px,den(SPEC[px],(e.clientX-r.left)/r.width));setParam(py,den(SPEC[py],1-(e.clientY-r.top)/r.height))}
 el.addEventListener('pointerdown',function(e){e.preventDefault();down=true;try{el.setPointerCapture(e.pointerId)}catch(x){}at(e)});el.addEventListener('pointermove',function(e){if(down)at(e)});el.addEventListener('pointerup',function(){down=false});el.addEventListener('pointercancel',function(){down=false});
 reg(px,drawPads);reg(py,drawPads);return el}
function drawPad(p){var r=p.cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1,w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(!r.width)return;if(p.cv.width!==w||p.cv.height!==h){p.cv.width=w;p.cv.height=h}
 var W=w,Hh=h,g=p.g;g.clearRect(0,0,W,Hh);g.strokeStyle='rgba(255,170,120,.07)';g.lineWidth=1;
 for(var i=1;i<8;i++){g.beginPath();g.moveTo(i*W/8,0);g.lineTo(i*W/8,Hh);g.stroke();g.beginPath();g.moveTo(0,i*Hh/8);g.lineTo(W,i*Hh/8);g.stroke()}
 var x=Math.min(1,Math.max(0,norm(SPEC[p.px],P[p.px])))*W,y=(1-Math.min(1,Math.max(0,norm(SPEC[p.py],P[p.py]))))*Hh;
 var gr=g.createRadialGradient(x,y,0,x,y,Math.max(W,Hh)*.3);gr.addColorStop(0,'rgba(255,90,46,.55)');gr.addColorStop(1,'rgba(255,90,46,0)');g.fillStyle=gr;g.fillRect(0,0,W,Hh);
 g.strokeStyle='rgba(232,69,44,.45)';g.beginPath();g.moveTo(x,0);g.lineTo(x,Hh);g.moveTo(0,y);g.lineTo(W,y);g.stroke();
 g.shadowColor='#ff5a2e';g.shadowBlur=16;g.fillStyle='#ffd8bc';g.beginPath();g.arc(x,y,6*dpr,0,Math.PI*2);g.fill();g.shadowBlur=0;
 p.lx.textContent='← '+p.nx+' →';p.ly.textContent=p.ny+' ↑';p.el.title=p.nx+' '+fmt(SPEC[p.px],P[p.px])+' · '+p.ny+' '+fmt(SPEC[p.py],P[p.py])}
var padRaf=0;function drawPads(){if(padRaf)return;padRaf=requestAnimationFrame(function(){padRaf=0;PADS.forEach(drawPad)})}
/* waveform screen */
var cv=null,screen=null;
function sizeCv(){var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1,w=Math.max(10,Math.round(r.width*dpr)),h=Math.max(10,Math.round(r.height*dpr));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;peaks=null}}
function mkPeaks(){var w=cv.width,d=cur.data,n=d.length,a=new Float32Array(w*2);for(var x=0;x<w;x++){var i0=Math.floor(x*n/w),i1=Math.max(i0+1,Math.floor((x+1)*n/w)),mn=0,mx=0,st=Math.max(1,(i1-i0)>>5);for(var i=i0;i<i1;i+=st){var v=d[i];if(v<mn)mn=v;if(v>mx)mx=v}a[2*x]=mn;a[2*x+1]=mx}peaks=a}
function drawWave(){if(!cv||!cv.getClientRects().length)return;sizeCv();var g=cv.getContext('2d'),W=cv.width,Hh=cv.height,dpr=window.devicePixelRatio||1;g.clearRect(0,0,W,Hh);
 g.fillStyle='rgba(255,170,120,.06)';for(var q=1;q<8;q++)g.fillRect(Math.round(W*q/8),0,1,Hh);
 if(!cur||cur.id!==P.src){g.fillStyle='rgba(232,214,189,.5)';g.font=(11*dpr)+'px "Courier Prime",monospace';g.fillText('Loading source…',8*dpr,Hh-8*dpr);return}
 if(!peaks)mkPeaks();var mid=Hh/2,amp=Hh*.44,px=P.pos*W,sw=P.spray*W*.5;
 if(sw>0){g.fillStyle='rgba(232,69,44,.16)';g.fillRect(px-sw,0,sw*2,Hh);if(px-sw<0)g.fillRect(W+px-sw,0,sw-px,Hh);if(px+sw>W)g.fillRect(0,0,px+sw-W,Hh)}
 var gr=g.createLinearGradient(0,0,0,Hh);gr.addColorStop(0,'rgba(255,176,112,.75)');gr.addColorStop(.5,'rgba(184,54,29,.75)');gr.addColorStop(1,'rgba(255,176,112,.75)');g.fillStyle=gr;
 for(var x=0;x<W;x++){var mn=peaks[2*x],mx=peaks[2*x+1];g.fillRect(x,mid-mx*amp,1,Math.max(1,(mx-mn)*amp))}
 g.fillStyle='#fff1c4';g.fillRect(px-dpr,0,2*dpr,Hh);
 if(viz&&performance.now()-vizT<250){g.fillStyle='rgba(255,244,214,.9)';viz.g.forEach(function(p,i){g.beginPath();g.arc(p*W,Hh*(.12+.76*((i*.618034)%1)),2*dpr,0,6.2832);g.fill()});
  g.fillStyle='rgba(140,220,255,.85)';viz.h.forEach(function(p){g.fillRect(p*W-dpr,0,2*dpr,Hh)})}}
function kick(){if(raf)return;raf=requestAnimationFrame(function loop(){raf=0;drawWave();if(viz&&performance.now()-vizT<250&&H.isConnected)raf=requestAnimationFrame(loop)})}
function mkScreen(){screen=mk('div','box screen');cv=mk('canvas');cv.id='wave';var ovl=mk('div','ovl');ovl.innerHTML='Preset<b id="patchName"></b>';screen.append(cv,ovl);
 var down=false,shift=false;function at(e){var r=cv.getBoundingClientRect();return Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))}
 function mv(e){if(!down)return;var x=at(e);if(shift){var d=Math.abs(x-P.pos);d=Math.min(d,1-d);setParam('spray',Math.min(1,d*2))}else setParam('pos',x)}
 screen.addEventListener('pointerdown',function(e){e.preventDefault();down=true;shift=e.shiftKey;try{screen.setPointerCapture(e.pointerId)}catch(x){}mv(e)});screen.addEventListener('pointermove',mv);screen.addEventListener('pointerup',function(){down=false});screen.addEventListener('pointercancel',function(){down=false});
 screen.title='Drag: playhead position. Shift-drag: spray';return screen}
/* accordion, laid out like Heresy and Abyss */
function buildAcc(){var acc=$('acc');var mac=mk('div','panel macros'),mt=mk('div','ttl'),mr=mk('div','row');mt.textContent='Macros';mr.id='macroRow';mac.append(mt,mr);['scan','pRand','level'].forEach(function(id){mr.appendChild(knob(id,true))});
 var SECS=[['perf','Perform','waveform, macros, XY pads',[mkScreen(),mac,pad('Cloud','pos','spray','Position','Spray'),pad('Grain','size','dens','Size','Density'),pad('Space','rmix','dmix','Reverb','Echo')]],
  ['grain','Grains','cloud, grain shape',[panel('Cloud',['pos','scan','spray','size','sizeR','dens','densR']),panel('Grain Shape',['win','rev','width','gainR','keyPos'])]],
  ['pitch','Pitch','pitch, dissonance, voices',[panel('Pitch',['pitch','fine','pRand','pQ','kt']),panel('Dissonance',['clash','clashL','opp','ring','ringR']),panel('Breath & Body',['air','body','bodyW']),panel('Voices',['poly','glide'])]],
  ['shape','Shape','amp envelope, filter',[panel('Amp Envelope',['atk','dec','sus','rel']),panel('Filter',['ftype','cut','res','fkey']),panel('Filter Envelope',['fenv','fatk','fdec'])]],
  ['mod','Mod','LFOs, velocity',[panel('LFO 1',['l1s','l1r','l1d','l1a']),panel('LFO 2',['l2s','l2r','l2d','l2a']),panel('Velocity',['vd','va'])]],
  ['fx','Damage & Space','drive, crush, echo, reverb',[panel('Damage',['dtype','drive','crush','level']),panel('Echo',['dt','dfb','dpp','dmix']),panel('Space',['rsize','rtone','rmix','rrev'])]]];
 var open='perf';try{open=localStorage.getItem('cds-ex-acc')||'perf'}catch(e){}var secs=[];
 function show(k){secs.forEach(function(s){var on=s.k===k;s.el.classList.toggle('open',on);s.h.setAttribute('aria-expanded',on?'true':'false')});open=k;try{localStorage.setItem('cds-ex-acc',k)}catch(e){}requestAnimationFrame(function(){peaks=null;drawWave();drawPads()})}
 SECS.forEach(function(S){var s=mk('section','hx-sec'),h=mk('button','hx-h'),b=mk('div','hx-b');h.type='button';h.innerHTML=S[1]+' <small>'+S[2]+'</small><i>&#9662;</i>';S[3].forEach(function(e){b.appendChild(e)});s.append(h,b);acc.appendChild(s);h.addEventListener('click',function(){show(S[0])});secs.push({k:S[0],el:s,h:h})});
 if(!secs.some(function(s){return s.k===open}))open='perf';show(open)}
if(window.ResizeObserver)new ResizeObserver(function(){peaks=null;drawWave();drawPads()}).observe($('acc'));
/* keyboard and dock, same as Heresy and Abyss */
var keyEls=[];
function buildKb(){var kb=$('kb'),isB=function(i){return [1,3,6,8,10].indexOf(i%12)>=0},N=25,whites=0,i,wi=0;for(i=0;i<N;i++)if(!isB(i))whites++;kb.innerHTML='';keyEls=[];
 for(i=0;i<N;i++){var k=document.createElement('div');k.dataset.off=i;if(isB(i)){k.className='bk';var w=100/whites*.62;k.style.width=w+'%';k.style.left=(wi*100/whites-w/2)+'%'}else{k.className='wk';if(i%12===0)k.innerHTML='<span></span>';wi++}kb.appendChild(k);keyEls[i]=k}
 var ptr=new Map();
 kb.addEventListener('pointerdown',function(e){var k=e.target.closest('[data-off]');if(!k)return;e.preventDefault();var o=+k.dataset.off;ptr.set(e.pointerId,o);press('p'+e.pointerId,o,.85);try{kb.setPointerCapture(e.pointerId)}catch(x){}});
 kb.addEventListener('pointermove',function(e){if(!ptr.has(e.pointerId))return;var el=SR.elementFromPoint?SR.elementFromPoint(e.clientX,e.clientY):null,k=el&&el.closest&&el.closest('[data-off]');if(!k)return;var o=+k.dataset.off;if(o!==ptr.get(e.pointerId)){release('p'+e.pointerId);ptr.set(e.pointerId,o);press('p'+e.pointerId,o,.85)}});
 var up=function(e){if(!ptr.has(e.pointerId))return;ptr.delete(e.pointerId);release('p'+e.pointerId)};kb.addEventListener('pointerup',up);kb.addEventListener('pointercancel',up);labelKeys()}
function labelKeys(){keyEls.forEach(function(k,i){var s=k.querySelector('span');if(s)s.textContent='C'+(base/12-1+i/12)});$('octLbl').textContent='C'+(base/12-1)}
function oct(d){base=Math.min(84,Math.max(12,base+d));labelKeys()}
$('octDn').onclick=function(){oct(-12)};$('octUp').onclick=function(){oct(12)};
function light(o,on){if(keyEls[o])keyEls[o].classList.toggle('on',on)}
function press(key,o,v){var n=base+o;if(hold&&latched[n]!=null){var m=latched[n];delete latched[n];engOff(m);light(o,false);var s0=H.__studio;if(s0&&s0.onNote)try{s0.onNote('off',m)}catch(e){}return}
 var s=H.__studio;if(s&&s.map)try{n=s.map(n)}catch(e){}if(held[key])release(key);held[key]={n:n,o:o,raw:base+o};engOn(n,v);light(o,true);if(s&&s.onNote)try{s.onNote('on',n,v)}catch(e){}}
function release(key){var h=held[key];if(!h)return;delete held[key];if(hold){latched[h.raw]=h.n;return}engOff(h.n);light(h.o,false);var s=H.__studio;if(s&&s.onNote)try{s.onNote('off',h.n)}catch(e){}}
function unlatch(){Object.keys(latched).forEach(function(r){var m=latched[r];engOff(m);light(r-base,false);var s=H.__studio;if(s&&s.onNote)try{s.onNote('off',m)}catch(e){}});latched={}}
$('holdBtn').onclick=function(){hold=!hold;$('holdBtn').setAttribute('aria-pressed',hold?'true':'false');if(!hold)unlatch()};
$('frzBtn').onclick=function(){setParam('frz',P.frz?0:1)};
$('panicBtn').onclick=function(){Object.keys(held).forEach(function(k){delete held[k]});latched={};keyEls.forEach(function(k){k.classList.remove('on')});if(node)node.port.postMessage({t:'panic'})};
$('helpBtn').onclick=function(){$('helpModal').classList.add('show')};$('helpOk').onclick=function(){$('helpModal').classList.remove('show')};
var KEYS="awsedftgyhujkolp;'";
function visible(){return H.isConnected&&H.getClientRects().length>0}
window.addEventListener('keydown',function(e){if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||!visible())return;var t=SR.activeElement||e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='SELECT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
 if(!SR.activeElement&&e.target!==document.body&&e.target!==document.documentElement&&e.target!==H)return;if(SR.querySelector('.modal.show'))return;var k=(e.key||'').toLowerCase();
 if(k==='z'){oct(-12);return}if(k==='x'){oct(12);return}var i=KEYS.indexOf(k);if(i<0)return;e.preventDefault();press('k'+k,i,.85)});
window.addEventListener('keyup',function(e){var k=(e.key||'').toLowerCase();if(KEYS.indexOf(k)<0)return;release('k'+k)});
window.addEventListener('blur',function(){Object.keys(held).forEach(release)});
/* presets */
function buildPresetSel(){var s=$('presetSel'),h='<option value="x" hidden>Custom</option>';FGROUPS.forEach(function(g){h+='<optgroup label="'+esc(g[0])+'">'+g[1].map(function(n){return '<option value="f:'+esc(n)+'">'+esc(n)+'</option>'}).join('')+'</optgroup>'});
 if(review)h+='<optgroup label="Under review"><option value="r0">'+esc(review.name)+'</option></optgroup>';s.innerHTML=h}
function applyPatch(p,name,sel){P=cleanPatch(p);pname=name||'Exhume';$('patchName').textContent=pname;$('presetSel').value=sel||'x';refreshUI();sendParams(true);if(!cur||cur.id!==P.src)setSource(P.src);else{syncSrcSel();drawWave()}}
function loadPreset(v){if(v.indexOf('f:')===0){var n=v.slice(2),f=FACTORY.filter(function(x){return x[0]===n})[0];if(f)applyPatch(f[1],f[0],v)}else if(v==='r0'&&review)applyPatch(review.params,review.name,v)}
$('presetSel').onchange=function(){loadPreset($('presetSel').value)};
$('presetSel').addEventListener('keydown',function(e){e.stopPropagation()});$('srcSel').addEventListener('keydown',function(e){e.stopPropagation()});
var FLAT=[];FGROUPS.forEach(function(g){g[1].forEach(function(n){FLAT.push(n)})});
function step(d){var v=$('presetSel').value,i=v.indexOf('f:')===0?FLAT.indexOf(v.slice(2)):-1;i=i<0?(d>0?0:FLAT.length-1):(i+d+FLAT.length)%FLAT.length;loadPreset('f:'+FLAT[i])}
$('prev').onclick=function(){step(-1)};$('next').onclick=function(){step(1)};
$('rndBtn').onclick=function(){var r=Math.random,pick=function(a){return a[Math.floor(r()*a.length)]},all=[];SOURCES.forEach(function(g){g[1].forEach(function(s){all.push(s[0])})});
 var p={src:pick(all),pos:r(),scan:r()<.35?0:(r()<.8?r()*.4:r()*2-1),spray:r()*r(),size:Math.exp(Math.log(15)+r()*Math.log(60)),sizeR:r()*.6,dens:Math.exp(Math.log(3)+r()*Math.log(40)),densR:r(),win:Math.floor(r()*7),rev:r()<.4?r()*.7:0,
  width:.3+r()*.7,gainR:r()*.5,keyPos:r()<.2?r()*.5:0,frz:r()<.15?1:0,pitch:r()<.25?pick([-12,-7,-5,5,7,12]):0,pRand:r()<.35?pick([.3,1,12,7,24]):0,pQ:r()<.5?Math.floor(r()*6):0,
  atk:Math.exp(Math.log(.005)+r()*Math.log(400)),dec:.2+r()*2,sus:r(),rel:.3+r()*5,ftype:r()<.7?0:Math.floor(r()*4),cut:Math.exp(Math.log(600)+r()*Math.log(25)),res:r()*.6,fenv:r()<.4?r()*2-1:0,
  l1s:Math.floor(r()*6),l1r:Math.exp(Math.log(.03)+r()*Math.log(200)),l1d:Math.floor(r()*10),l1a:(r()*2-1)*.5,l2s:Math.floor(r()*6),l2r:Math.exp(Math.log(.03)+r()*Math.log(200)),l2d:r()<.5?Math.floor(r()*10):0,l2a:(r()*2-1)*.4,
  drive:r()<.3?r()*.6:0,crush:r()<.15?r()*.5:0,dmix:r()<.35?r()*.4:0,dt:.1+r()*.7,dfb:r()*.7,rsize:1.5+r()*7,rmix:.15+r()*.55,rrev:r()<.15?1:0};
 applyPatch(p,'Dug up #'+Math.floor(1000+r()*9000))};
/* share: sharing is saving */
(function(){var modal=$('saveModal'),nm=$('saveName'),au=$('cmAuthor'),de=$('cmDesc'),cat=$('cmCat'),web=$('cmWebsite'),msg=$('saveMsg'),ok=$('cmSubmit'),AKEY='cdmc-exhume-author',nonce=null,t0=0,
  PLN={strings:'Shriek',brass:'Shriek',choir:'Requiem',basslead:'Limbo',pads:'Limbo',drone:'Limbo',perc:'Ossuary',fx:'Graveyard'};
 var getNonce=async function(force){if(nonce!==null&&!force)return nonce;try{var r=await fetch('/wp-admin/admin-ajax.php?action=rest-nonce',{credentials:'same-origin',cache:'no-store'});var t=(await r.text()).trim();nonce=r.ok&&/^[a-f0-9]{10}$/i.test(t)?t:''}catch(e){nonce=''}return nonce};
 var call=async function(path,opt,retry){var n=await getNonce();if(!n){var er=new Error('login');er.login=true;throw er}
  var r=await fetch(rest+path,Object.assign({credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-WP-Nonce':n}},opt||{}));var j=await r.json().catch(function(){return {}});
  if(r.status===403&&j.code==='rest_cookie_invalid_nonce'&&!retry){await getNonce(true);return call(path,opt,true)}if(r.status===401){var e2=new Error('login');e2.login=true;throw e2}if(!r.ok)throw new Error(j.message||'Could not reach the server. Try again later.');return j};
 try{au.value=localStorage.getItem(AKEY)||''}catch(e){}
 [nm,au,de,cat].forEach(function(el){el.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'&&el!==cat)ok.click()})});
 $('saveBtn').onclick=async function(){t0=Date.now();nm.value=/^(Init|Exhume|Studio patch)$|^Dug up|\(edited\)$/.test(pname)?'':pname;msg.textContent='';modal.classList.add('show');setTimeout(function(){nm.focus()},50);
  var n=await getNonce();[nm,au,de,ok,cat].forEach(function(x){x.disabled=!n});if(!n)msg.innerHTML='<a href="/wp-login.php?redirect_to='+encodeURIComponent(location.href)+'" style="color:inherit;text-decoration:underline">Log in</a> to share and keep your sounds.'};
 $('saveCancel').onclick=function(){modal.classList.remove('show')};
 ok.onclick=async function(){var name=nm.value.trim(),author=au.value.trim();if(!name){msg.textContent='Give it a name first.';nm.focus();return}if(!cat.value){msg.textContent='Pick a category so it goes to the right player.';cat.focus();return}if(!author){msg.textContent='Add your name so we can credit you.';au.focus();return}
  var PL=PLN[cat.value];ok.disabled=true;msg.textContent='Sharing…';
  try{var j=await call('presets',{method:'POST',body:JSON.stringify({name:name,author:author,description:de.value.trim(),cat:cat.value,params:JSON.parse(JSON.stringify(P)),website:web.value,elapsed:Date.now()-t0})});try{localStorage.setItem(AKEY,author)}catch(e){}
   pname=name;$('patchName').textContent=name;msg.textContent=j.status==='publish'?'Shared! "'+name+'" is live in the '+PL+' library for everyone.':j.updated?'Updated "'+name+'". It is in the '+PL+' library under My sounds, and the change goes back for review before everyone hears it.':'Shared! "'+name+'" is saved in the '+PL+' library under My sounds. Once it is approved, everyone can play it there.';
   setTimeout(function(){modal.classList.remove('show')},2800)}catch(e){msg.textContent=e.login?'Your login has expired. Reload the page and log in again.':e.message}ok.disabled=false};
 var rid=null;try{rid=new URL(location.href).searchParams.get('exhume_review')}catch(e){}
 if(rid)getNonce().then(function(n){if(!n)return;return call('presets/'+parseInt(rid,10)).then(function(p){if(p&&p.params){review={name:p.name,params:p.params};buildPresetSel();loadPreset('r0');toast('Loaded "'+p.name+'" for review',3000)}})}).catch(function(){})})();
/* fit the studio's editor slot */
(function(){var A=$('ex'),obs=null,obsBox=null;function fit(){var ci=H.parentElement,slot=ci&&ci.assignedSlot,box=slot&&slot.parentElement;
  if(box&&box!==obsBox&&window.ResizeObserver){try{if(obs)obs.disconnect();obs=new ResizeObserver(fit);obs.observe(box);obsBox=box}catch(e){}}
  var h=box?box.clientHeight:0;if(h>120){A.classList.toggle('hx-tight',h<390);var v=(h-2)+'px';if(A.style.getPropertyValue('--hxh')!==v){A.style.setProperty('--hxh',v);requestAnimationFrame(function(){peaks=null;drawWave();drawPads()})}}}
 fit();setTimeout(fit,60);setTimeout(fit,400);setInterval(function(){if(H.isConnected)fit()},1500);window.addEventListener('resize',fit)})();
/* Castle Danger Studio */
H.__studio={id:'exhume',
 factoryList:function(){return FGROUPS.map(function(g){return [g[0],g[1].slice()]})},
 presetPatch:function(n){var f=FACTORY.filter(function(x){return x[0]===n})[0];return f?{params:JSON.parse(JSON.stringify(f[1])),name:f[0]}:null},
 getPatch:function(){return {params:JSON.parse(JSON.stringify(P)),name:pname}},
 setPatch:function(x){if(!x||!x.params)return;var n=x.name||'Studio patch',f=FACTORY.filter(function(y){return y[0]===n})[0];applyPatch(x.params,n,f?'f:'+n:'x')},
 noteOn:function(n,v){engOn(n,v==null?.85:v)},noteOff:function(n){engOff(n)},allOff:function(){if(node)node.port.postMessage({t:'alloff'})},
 render:async function(notes,secs){var OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OAC)throw new Error('This browser cannot render audio.');
  var PP=JSON.parse(JSON.stringify(P)),s=await loadSrc(PP.src),sr=48000,total=Math.ceil(sr*Math.min(900,secs+tailLen(PP)+.2)/128)*128;
  var c=new ExCore(sr,null);c.msg({t:'seed',s:20261127});c.msg({t:'params',P:PP});c.msg({t:'src',data:s.data,sr:s.sr,root:s.root});
  var ev=[];notes.forEach(function(n){ev.push([Math.round(n.t*sr),1,n.m,n.v==null?.85:n.v]);ev.push([Math.round((n.t+Math.max(.01,n.d))*sr),0,n.m,0])});ev.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
  var DL=new Float32Array(total),DR=new Float32Array(total),t0=performance.now(),ei=0;
  for(var o=0;o<total;o+=128){while(ei<ev.length&&ev[ei][0]<o+128){var e=ev[ei++];c.msg(e[1]?{t:'on',note:e[2],vel:e[3]}:{t:'off',note:e[2]})}c.process(DL.subarray(o,o+128),DR.subarray(o,o+128));if(performance.now()-t0>40){await new Promise(function(r){setTimeout(r,0)});t0=performance.now()}}
  var oc=new OAC(2,total,sr),ab=oc.createBuffer(2,total,sr);ab.getChannelData(0).set(DL);ab.getChannelData(1).set(DR);var src=oc.createBufferSource();src.buffer=ab;var f=buildFX(oc,src,PP);f.out.connect(oc.destination);src.start(0);return await oc.startRendering()}};
H.__exhume={get P(){return P},setParam:setParam,loadPreset:loadPreset,ensureAudio:ensureAudio,get ctx(){return ctx},FACTORY:FACTORY,loadSrc:loadSrc};
/* start */
buildSrcSel();buildPresetSel();buildKb();buildAcc();applyPatch(FACTORY[0][1],FACTORY[0][0],'f:'+FACTORY[0][0]);
}
function bootErr(H,e){try{var b=document.createElement('div');b.setAttribute('role','alert');b.style.cssText='margin:10px;padding:12px 14px;border:1px solid #e0582f;background:#1a0b07;color:#f2d79c;font:14px/1.45 system-ui,sans-serif';b.textContent='Exhume hit a problem while starting: '+(e&&e.message||e)+'. Please send this message to Castle Danger.';(H.shadowRoot||H).insertBefore(b,(H.shadowRoot||H).firstChild)}catch(_){}}
function init(){Array.prototype.forEach.call(document.querySelectorAll('.cdm-exhume'),function(H){try{boot(H)}catch(e){bootErr(H,e)}})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
