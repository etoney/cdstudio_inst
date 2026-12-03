/* Chord Explorer 3.0.0. Guitar edition, phone first. Draws inside the shadow root of the .cdm-ce host; its look comes from chord-explorer-theme.js. */
(function(){
"use strict";
var HOST=document.querySelector(".cdm-ce");if(!HOST||HOST.shadowRoot||!HOST.attachShadow)return;var TP=HOST.querySelector("template");if(!TP)return;var SR=HOST.attachShadow({mode:"open"});SR.appendChild(TP.content.cloneNode(true));
/* ---------- helpers ---------- */
function h(tag,attrs){var e=document.createElement(tag);attrs=attrs||{};
  Object.keys(attrs).forEach(function(k){var v=attrs[k];if(v==null||v===false)return;
    if(k==="class")e.className=v;else if(k.slice(0,2)==="on")e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?"":v);});
  for(var i=2;i<arguments.length;i++)add(e,arguments[i]);return e;}
function add(e,c){if(c==null||c===false)return;if(Array.isArray(c)){c.forEach(function(x){add(e,x)});return;}e.append(c.nodeType?c:document.createTextNode(c));}
function store(k,v){try{if(v===undefined){return localStorage.getItem(k);}localStorage.setItem(k,v);}catch(e){return null;}}
var $=function(id){return SR.getElementById(id)};

/* ---------- theory ---------- */
var SHARP=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
var FLAT=["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"];
var FLATKEYS={1:1,3:1,5:1,8:1,10:1};
function mod(n){return((n%12)+12)%12;}
function prefersFlats(t,mode){return !!FLATKEYS[mod(mode==="minor"?t+3:t)];}
function pcName(pc,flats){return(flats?FLAT:SHARP)[mod(pc)];}
function keyLabel(pc){return pc===6?"F♯":pcName(pc,prefersFlats(pc,"major"));}
function keyName(t,mode){return(mode==="minor"?pcName(t,prefersFlats(t,mode)):keyLabel(t))+(mode==="minor"?" minor":" major");}
var QUAL={maj:{iv:[0,4,7],s:""},min:{iv:[0,3,7],s:"m"},dim:{iv:[0,3,6],s:"°"},aug:{iv:[0,4,8],s:"+"},
  maj7:{iv:[0,4,7,11],s:"maj7"},m7:{iv:[0,3,7,10],s:"m7"},dom7:{iv:[0,4,7,10],s:"7"},m7b5:{iv:[0,3,6,10],s:"m7♭5"}};
/* token: [semitones above tonic, quality, function] — t tonic, p predominant, d dominant, b borrowed, s secondary dominant */
var TOK={
 "I":[0,"maj","t"],"ii":[2,"min","p"],"iii":[4,"min","t"],"IV":[5,"maj","p"],"V":[7,"maj","d"],"vi":[9,"min","t"],"vii°":[11,"dim","d"],
 "Imaj7":[0,"maj7","t"],"ii7":[2,"m7","p"],"iii7":[4,"m7","t"],"IVmaj7":[5,"maj7","p"],"V7":[7,"dom7","d"],"vi7":[9,"m7","t"],"viiø7":[11,"m7b5","d"],
 "i":[0,"min","t"],"ii°":[2,"dim","p"],"III":[3,"maj","t"],"iv":[5,"min","p"],"v":[7,"min","d"],"VI":[8,"maj","t"],"VII":[10,"maj","d"],
 "iv*":[5,"min","b"],"♭III":[3,"maj","b"],"♭VI":[8,"maj","b"],"♭VII":[10,"maj","b"],"iiø7*":[2,"m7b5","b"],"I*":[0,"maj","b"],
 "V/ii":[9,"dom7","s"],"V/iii":[11,"dom7","s"],"V/IV":[0,"dom7","s"],"V/V":[2,"dom7","s"],"V/vi":[4,"dom7","s"]
};
function makeChord(root,q,flats,fn,num,bassPc,kt,mode){
  var Q=QUAL[q];var pcs=Q.iv.map(function(i){return mod(root+i)});
  if(bassPc==null)bassPc=root;
  var name=pcName(root,flats)+Q.s;if(bassPc!==root)name+="/"+pcName(bassPc,flats);
  return{num:num,name:name,fn:fn,keyTonic:kt,mode:mode,root:root,q:q,bassPc:bassPc,pcs:pcs,flats:flats};
}
/* "V7", "V|11" (bass note 11 semitones above tonic), "@7:I" (in the key 7 semitones up), "@9m:i" (minor key) */
function resolve(str,tonic,mode){
  var s=str,kOff=0,m=mode||"major";
  var km=s.match(/^@(-?\d+)(m?):(.*)$/);if(km){kOff=+km[1];m=km[2]?"minor":"major";s=km[3];}
  var bassOff=null,bi=s.indexOf("|");if(bi>=0){bassOff=+s.slice(bi+1);s=s.slice(0,bi);}
  var t=TOK[s];var kt=mod(tonic+kOff);var root=mod(kt+t[0]);
  var flats=t[2]==="b"||prefersFlats(kt,m);
  var c=makeChord(root,t[1],flats,t[2],s.replace("*",""),bassOff==null?null:mod(kt+bassOff),kt,m);
  c.tok=str;return c;
}
var FNNAME={t:"Tonic",p:"Predominant",d:"Dominant",b:"Borrowed",s:"Secondary dominant"};
var FNVAR={t:"var(--tonic)",p:"var(--pre)",d:"var(--dom)",b:"var(--bor)",s:"var(--sec)"};

/* ---------- guitar voicings ---------- */
var OPEN_PC=[4,9,2,7,11,4],OPEN_MIDI=[40,45,50,55,59,64];
/* frets low E to high e; -1 = muted */
var OPEN={
 maj:{0:[-1,3,2,0,1,0],2:[-1,-1,0,2,3,2],4:[0,2,2,1,0,0],7:[3,2,0,0,0,3],9:[-1,0,2,2,2,0]},
 min:{9:[-1,0,2,2,1,0],2:[-1,-1,0,2,3,1],4:[0,2,2,0,0,0]},
 dom7:{0:[-1,3,2,3,1,0],2:[-1,-1,0,2,1,2],4:[0,2,0,1,0,0],7:[3,2,0,0,0,1],9:[-1,0,2,0,2,0],11:[-1,2,1,2,0,2]},
 maj7:{0:[-1,3,2,0,0,0],2:[-1,-1,0,2,2,2],4:[0,2,1,1,0,0],7:[3,2,0,0,0,2],9:[-1,0,2,1,2,0],5:[-1,-1,3,2,1,0]},
 m7:{9:[-1,0,2,0,1,0],2:[-1,-1,0,2,1,1],4:[0,2,0,0,0,0]}
};
/* movable shapes: offsets from the root fret r; null = muted. bar = strings covered by a barre at r */
var SHAPES={
 maj:[{s:0,o:[0,2,2,1,0,0],bar:[0,5]},{s:1,o:[null,0,2,2,2,0],bar:[1,5]}],
 min:[{s:0,o:[0,2,2,0,0,0],bar:[0,5]},{s:1,o:[null,0,2,2,1,0],bar:[1,5]}],
 dom7:[{s:0,o:[0,2,0,1,0,0],bar:[0,5]},{s:1,o:[null,0,2,0,2,0],bar:[1,5]}],
 maj7:[{s:0,o:[0,null,1,1,0,null]},{s:1,o:[null,0,2,1,2,0],bar:[1,5]}],
 m7:[{s:0,o:[0,2,0,0,0,0],bar:[0,5]},{s:1,o:[null,0,2,0,1,0],bar:[1,5]}],
 m7b5:[{s:0,o:[0,null,0,0,-1,null]},{s:1,o:[null,0,1,0,1,null]}],
 dim:[{s:1,o:[null,0,1,2,1,null]},{s:0,o:[0,1,2,0,null,null]}],
 aug:[{s:1,o:[null,0,-1,-2,-2,null]},{s:0,o:[0,null,2,1,1,null]}]
};
function fretSpan(f){var a=f.filter(function(x){return x>0});return a.length?Math.max.apply(null,a)-Math.min.apply(null,a):0;}
function voicing(root,q,bassPc){
  var v=null,bar=null;
  if(OPEN[q]&&OPEN[q][root])v=OPEN[q][root].slice();
  else{var best=null;
    SHAPES[q].forEach(function(sh){var r=mod(root-OPEN_PC[sh.s]);var mn=Math.min.apply(null,sh.o.filter(function(x){return x!=null}));
      if(r+mn<1)r+=12;
      var f=sh.o.map(function(x){return x==null?-1:r+x});var hi=Math.max.apply(null,f);
      var score=hi+(sh.s===1?0.5:0);if(!best||score<best.score)best={f:f,score:score,bar:sh.bar?{fret:r,from:sh.bar[0],to:sh.bar[1]}:null};});
    v=best.f;bar=best.bar;}
  if(bassPc!=null&&bassPc!==root){
    for(var s=0;s<2;s++){
      var f0=mod(bassPc-OPEN_PC[s]);
      var others=v.filter(function(x,i){return i>s&&x>0});
      var lo=others.length?Math.min.apply(null,others):0,hi2=others.length?Math.max.apply(null,others):0;
      var ok=null;[f0,f0+12].forEach(function(f){if(ok!=null)return;if(f===0||(Math.max(hi2,f)-Math.min(lo||f,f)<=3))ok=f;});
      if(ok==null){/* drop high strings that break the span */
        if(f0>0&&f0<=12){var w=v.slice();for(var k=s+1;k<6;k++){if(w[k]>0&&Math.abs(w[k]-f0)>3)w[k]=-1;if(w[k]===0&&f0>4)w[k]=-1;}
          if(w.filter(function(x){return x>=0}).length>=4){v=w;ok=f0;}}}
      if(ok!=null){v[s]=ok;for(var j=0;j<s;j++)v[j]=-1;
        if(bar&&(bar.from<=s))bar=null;break;}
    }
  }
  if(bar){var cover=v.slice(bar.from,bar.to+1);if(cover.some(function(x){return x>=0&&x<bar.fret}))bar=null;}
  var base=1,hiF=Math.max.apply(null,v);var pos=v.filter(function(x){return x>0});
  if(hiF>4)base=Math.min.apply(null,pos);
  var midi=v.map(function(f,i){return f<0?null:OPEN_MIDI[i]+f});
  return{frets:v,bar:bar,base:base,midi:midi};
}

function shape(c){if(!c.v)c.v=voicing(c.root,c.q,c.bassPc);return c.v;}

/* ---------- chord box diagrams ---------- */
var NS="http://www.w3.org/2000/svg";
function sv(tag,a){var e=document.createElementNS(NS,tag);for(var k in a)e.setAttribute(k,a[k]);return e;}
function box(c,big){
  var v=shape(c),L=14,SX=10,TOP=14,FY=12,FR=5,W=70,H=TOP+FY*FR+(big?15:4);
  var s=sv("svg",{viewBox:"0 0 "+W+" "+H,"class":"box"+(big?" big":""),"aria-hidden":"true",focusable:"false"});
  var top=v.base===1;
  if(top)s.appendChild(sv("rect",{x:L-1,y:TOP-3,width:SX*5+2,height:3.5,"class":"nut"}));
  else{var t=sv("text",{x:L-4,y:TOP+FY*.5+3,"class":"fr"});t.textContent=v.base+"fr";s.appendChild(t);}
  for(var i=top?1:0;i<=FR;i++)s.appendChild(sv("line",{x1:L,x2:L+SX*5,y1:TOP+i*FY,y2:TOP+i*FY,"class":"fl"}));
  for(var j=0;j<6;j++)s.appendChild(sv("line",{x1:L+j*SX,x2:L+j*SX,y1:TOP,y2:TOP+FY*FR,"class":"sl"}));
  if(v.bar){var by=TOP+(v.bar.fret-v.base+.5)*FY;s.appendChild(sv("rect",{x:L+v.bar.from*SX-4.2,y:by-4.2,width:(v.bar.to-v.bar.from)*SX+8.4,height:8.4,rx:4.2,"class":"bar"}));}
  v.frets.forEach(function(f,j){var x=L+j*SX;
    if(f<0){var t=sv("text",{x:x,y:TOP-5,"class":"mx"});t.textContent="×";s.appendChild(t);}
    else if(f===0)s.appendChild(sv("circle",{cx:x,cy:TOP-7,r:2.6,"class":"op"}));
    else{var rt=mod(v.midi[j])===c.root,onBar=v.bar&&f===v.bar.fret&&j>=v.bar.from&&j<=v.bar.to;
      if(!onBar||rt)s.appendChild(sv("circle",{cx:x,cy:TOP+(f-v.base+.5)*FY,r:onBar?3.2:4.1,"class":"dot"+(rt?" rt":"")}));}
    if(big&&f>=0){var n=sv("text",{x:x,y:H-3,"class":"nn"});n.textContent=pcName(v.midi[j],c.flats);s.appendChild(n);}
  });
  return s;
}

/* ---------- state ---------- */
var state={key:7,sevenths:false,harmonic:true,lesson:0};
var savedKey=parseInt(store("pl-key"),10);if(savedKey>=0&&savedKey<12)state.key=savedKey;
var registry=[];
function onKey(fn){registry.push(fn);fn();}

/* ---------- audio: plucked strings (Karplus-Strong) ---------- */
var AC=null,master=null,BUF={};
function audio(){
  if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();
    var comp=AC.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;
    var body=AC.createBiquadFilter();body.type="peaking";body.frequency.value=180;body.Q.value=1;body.gain.value=4;
    var air=AC.createBiquadFilter();air.type="lowpass";air.frequency.value=5200;
    master=AC.createGain();master.gain.value=.9;master.connect(body);body.connect(air);air.connect(comp);comp.connect(AC.destination);}
  if(AC.state==="suspended")AC.resume();return AC;
}
function pluck(midi){
  if(BUF[midi])return BUF[midi];
  var sr=AC.sampleRate,f=440*Math.pow(2,(midi-69)/12),T=Math.max(1.6,4.2-(midi-40)*.06),len=Math.floor(sr*Math.min(T,3.4));
  var b=AC.createBuffer(1,len,sr),d=b.getChannelData(0),N=Math.max(2,Math.round(sr/f-.5)),ring=new Float32Array(N),p=0,i;
  for(i=0;i<N;i++){p+=.55*((Math.random()*2-1)-p);ring[i]=p;}
  var rho=Math.pow(.001,1/(f*T)),k=0,pk=0;
  for(i=0;i<len;i++){var a=ring[k],n=ring[(k+1)%N];d[i]=a;ring[k]=rho*.5*(a+n);k=(k+1)%N;if(Math.abs(a)>pk)pk=Math.abs(a);}
  var g=.5/(pk||1);for(i=0;i<len;i++)d[i]*=g;
  for(i=0;i<Math.min(len,64);i++)d[i]*=i/64;
  return BUF[midi]=b;
}
function note(bus,midi,t,vel){var src=AC.createBufferSource();src.buffer=pluck(midi);var g=AC.createGain();g.gain.value=vel;src.connect(g);g.connect(bus);src.start(t);}
function strum(bus,c,t,dir,vel){
  var m=shape(c).midi.filter(function(x){return x!=null});
  if(dir==="u")m=m.slice(-4).reverse();
  var gap=dir==="u"?.009:.013;
  m.forEach(function(x,i){note(bus,x,t+i*gap,vel*(dir==="u"?.6:1)*(i===0&&dir!=="u"?1.1:1)*.32)});
}
var FOLK=[[0,"d",1],[1,"d",.8],[1.5,"u",.7],[2.5,"u",.7],[3,"d",.85],[3.5,"u",.7]];
function chordAt(bus,c,t,dur,pattern,beat,ringOut){
  var cg=AC.createGain();cg.connect(bus);var beats=Math.max(1,Math.round(dur/beat)),b;
  if(pattern==="down"){for(b=0;b<beats;b++)strum(cg,c,t+b*beat,"d",b%4===0?1:.75);}
  else if(pattern==="folk"){for(b=0;b<beats;b+=4)FOLK.forEach(function(e){if(b+e[0]<beats-.01)strum(cg,c,t+(b+e[0])*beat,e[1],e[2])});}
  else if(pattern==="pick"){var m=shape(c).midi.filter(function(x){return x!=null}),n=m.length,ord=[0,n-3,n-2,n-1,n-2,n-3,n-2,n-1];
    for(b=0;b<beats*2;b++)note(cg,m[Math.max(0,Math.min(n-1,ord[b%8]))],t+b*beat/2,(b%8===0?.42:.3));}
  else{for(b=0;b<beats;b+=4)strum(cg,c,t+b*beat,"d",1);}
  if(!ringOut)cg.gain.setTargetAtTime(0,t+dur,.045);
}
var session=null;
function stopAll(){var s=session;if(!s)return;session=null;s.timers.forEach(clearTimeout);
  try{s.bus.gain.setTargetAtTime(0,AC.currentTime,.03);setTimeout(function(){s.bus.disconnect()},600);}catch(e){}
  if(s.onStop)s.onStop();}
function newSession(onStop){stopAll();var bus=AC.createGain();bus.connect(master);session={bus:bus,timers:[],onStop:onStop};return session;}
function playOne(c){show(c);if(!audio())return;var s=newSession(null);strum(s.bus,c,AC.currentTime+.03,"d",1);
  s.timers.push(setTimeout(function(){if(session===s)session=null},3500));}
function playSeq(chords,opt){
  if(!audio())return null;var s=newSession(opt.onStop);
  var beat=60/(+tempoEl.value),pattern=patternEl.value;
  var lens=chords.map(function(c,i){return(Array.isArray(opt.beats)?opt.beats[i]:(opt.beats||4))*beat});
  var total=lens.reduce(function(a,b){return a+b},0);
  function pass(start){if(session!==s)return;var t=start;
    chords.forEach(function(c,i){var last=!opt.loop&&i===chords.length-1;chordAt(s.bus,c,t,lens[i],last?"ring":pattern,beat,last);var tt=t;
      s.timers.push(setTimeout(function(){if(session===s){if(opt.onStep)opt.onStep(i);show(c);}},Math.max(0,(tt-AC.currentTime)*1000)));t+=lens[i];});
    if(opt.loop)s.timers.push(setTimeout(function(){pass(start+total)},Math.max(0,(start+total-AC.currentTime-.3)*1000)));
    else s.timers.push(setTimeout(function(){if(session===s)stopAll()},Math.max(0,(start+total-AC.currentTime)*1000)+900));}
  pass(AC.currentTime+.06);return s;
}

/* ---------- player ---------- */
var tempoEl=$("ce-tempo"),patternEl=$("ce-pattern"),tv=$("ce-tempoVal");
var sp=store("ce-strum");if(sp&&patternEl.querySelector('option[value="'+sp+'"]'))patternEl.value=sp;
var st=parseInt(store("ce-tempo"),10);if(st>=56&&st<=150){tempoEl.value=st;}
tv.textContent=tempoEl.value+" bpm";
tempoEl.addEventListener("input",function(){tv.textContent=tempoEl.value+" bpm";store("ce-tempo",tempoEl.value)});
patternEl.addEventListener("change",function(){store("ce-strum",patternEl.value)});
$("ce-stopAll").addEventListener("click",stopAll);
var feelBtn=$("ce-feelBtn"),playerEl=$("ce-player");
feelBtn.addEventListener("click",function(){var o=feelBtn.getAttribute("aria-expanded")!=="true";feelBtn.setAttribute("aria-expanded",String(o));playerEl.classList.toggle("open",o);});
function show(c){
  playerEl.style.setProperty("--lit",FNVAR[c.fn]||"var(--tonic)");
  $("ce-npNum").textContent=c.num;$("ce-npName").textContent=c.name;
  $("ce-npKey").textContent=c.keyTonic==null?"":(keyName(c.keyTonic,c.mode)+(c.fn&&FNNAME[c.fn]?" · "+FNNAME[c.fn]:""));
  $("ce-box").replaceChildren(box(c,true));
}

/* ---------- components ---------- */
function chip(c,onclick,extra){
  var b=h("button",{class:"chip fn-"+c.fn,type:"button","aria-label":c.num+", "+c.name},h("span",{class:"num"},c.num),box(c),h("span",{class:"nm"},c.name));
  if(extra)b.appendChild(h("span",{class:"ex"},extra));
  if(onclick)b.addEventListener("click",onclick);return b;
}
function prog(p){
  var row=h("div",{class:"strip"}),btn=h("button",{class:"play",type:"button"},"Play"),chords=[];
  var title=h("h4",{}),sub=p.sub?h("p",{},p.sub):null,note2=p.note?h("p",{class:"note"}):null;
  function mark(i){row.querySelectorAll(".chip").forEach(function(c){c.classList.toggle("now",+c.dataset.i===i)})}
  function reset(){btn.classList.remove("stop");btn.textContent="Play";mark(-1);}
  btn.addEventListener("click",function(){
    if(btn.classList.contains("stop")){stopAll();return;}
    var s=playSeq(chords,{beats:p.beats||4,loop:p.loop!==false,onStep:mark,onStop:reset});
    if(s){btn.classList.add("stop");btn.textContent="Stop";}
  });
  onKey(function(){
    var tonic=mod(state.key+(p.off||0));
    chords=p.toks.map(function(tk){return resolve(tk,tonic,p.mode||"major")});
    row.replaceChildren();var last=null;
    chords.forEach(function(c,i){var k=c.keyTonic+c.mode;
      if(p.showKeys&&k!==last)row.appendChild(h("span",{class:"keytag"},(last?"→ ":"")+keyName(c.keyTonic,c.mode)));
      last=k;var el=chip(c,function(){playOne(c)},p.marks&&p.marks[i]);el.dataset.i=i;row.appendChild(el);});
    title.textContent=p.title||chords.map(function(c){return c.num}).join("–");
    if(note2)note2.textContent=typeof p.note==="function"?p.note(chords):p.note;
  });
  return h("div",{class:"prog"},h("div",{class:"prog-head"},h("div",{},title,sub),btn),row,note2);
}
function para(){var d=h("div",{class:"prose"});for(var i=0;i<arguments.length;i++){var p=h("p");p.innerHTML=arguments[i];d.appendChild(p);}return d;}
function legend(list){return h("div",{class:"legend"},list.map(function(f){return h("span",{class:"fn-"+f},h("i"),FNNAME[f])}))}

/* ---------- lessons ---------- */
var SECTIONS=[];
function section(id,group,title,build){SECTIONS.push({id:id,group:group,title:title,build:build});}

section("ce-basics","The basics","Scales and triads",function(s){
  s.appendChild(para(
    "Every key gives you seven chords, one built on each note of its scale. The <b>major scale</b> follows a fixed pattern of whole steps (W) and half steps (H). On guitar, a whole step is two frets and a half step is one.",
    "A <b>triad</b> stacks three notes: a root, the note two scale steps up (the third), and two steps above that (the fifth). Tap any scale degree to build its triad and see the chord shape in the player below."));
  var scale=h("div",{class:"scale"}),readout=h("div",{class:"readout"}),MAJ=[0,2,4,5,7,9,11],STEPS=["W","W","H","W","W","W","H"],NUMS=["I","ii","iii","IV","V","vi","vii°"];
  var sel=0;
  function draw(){
    var flats=prefersFlats(state.key,"major");scale.replaceChildren();
    MAJ.forEach(function(iv,d){
      var cls="deg";var rel=mod(d-sel+7)%7;if(rel===0)cls+=" r";else if(rel===2)cls+=" t3";else if(rel===4)cls+=" t5";
      scale.appendChild(h("button",{class:cls,type:"button","aria-label":"Degree "+(d+1),onclick:function(){sel=d;draw();playOne(resolve(NUMS[d],state.key,"major"))}},
        h("b",{},pcName(state.key+iv,flats)),h("small",{},String(d+1))));
      if(d<6)scale.appendChild(h("span",{class:"step"+(STEPS[d]==="H"?" h":"")},STEPS[d]));
    });
    var c=resolve(NUMS[sel],state.key,"major");var ns=[0,2,4].map(function(k){return pcName(state.key+MAJ[(sel+k)%7],flats)});
    var q={maj:"major",min:"minor",dim:"diminished"}[TOK[NUMS[sel]][1]];
    readout.replaceChildren(ns.join(" – ")+" = ",h("b",{},c.name)," ("+q+" triad, ",h("b",{},c.num),")");
  }
  onKey(draw);s.append(scale,readout);
  s.appendChild(h("h3",{},"The four triad qualities"));
  s.appendChild(para("The size of the two thirds sets the chord's quality. Hear each one built on the key's root."));
  var quals=h("div",{class:"quals"});
  [["maj","Major","Root, major 3rd, perfect 5th. Bright and stable."],["min","Minor","Root, minor 3rd, perfect 5th. Darker, sadder."],
   ["dim","Diminished","Two minor 3rds. Tense and unstable."],["aug","Augmented","Two major 3rds. Eerie and unresolved."]].forEach(function(q){
    var btn=h("button",{class:"qual",type:"button"},h("b",{}),h("span",{},q[2]));
    btn.addEventListener("click",function(){var fl=prefersFlats(state.key,"major");
      var c=makeChord(state.key,q[0],fl,"t",q[0]==="maj"?"I":q[0]==="min"?"i":q[0]==="dim"?"i°":"I+",null,state.key,"major");playOne(c);});
    onKey(function(){btn.firstChild.textContent=q[1]+" · "+keyLabel(state.key)+QUAL[q[0]].s;});
    quals.appendChild(btn);});
  s.appendChild(quals);
});

section("ce-functions","The basics","Numerals and functions",function(s){
  s.appendChild(para(
    "Roman numerals name chords by their position in the key, so one progression works in every key. Uppercase is major, lowercase is minor, ° is diminished. Change the key at the top and the numerals stay put while the chord names and shapes move.",
    "Each chord also has a <b>function</b>. Tonic chords feel like home, predominant chords move away, and dominant chords build tension that wants to resolve home."));
  s.appendChild(legend(["t","p","d"]));
  var seg=h("div",{class:"seg",role:"group","aria-label":"Chord size"});
  var b1=h("button",{class:"btn",type:"button","aria-pressed":"true"},"Triads"),b2=h("button",{class:"btn",type:"button","aria-pressed":"false"},"Seventh chords");
  seg.append(b1,b2);
  var row=h("div",{class:"row7"});
  function draw(){var toks=state.sevenths?["Imaj7","ii7","iii7","IVmaj7","V7","vi7","viiø7"]:["I","ii","iii","IV","V","vi","vii°"];
    row.replaceChildren();toks.forEach(function(t){var c=resolve(t,state.key,"major");row.appendChild(chip(c,function(){playOne(c)},FNNAME[c.fn]))});
    b1.setAttribute("aria-pressed",String(!state.sevenths));b2.setAttribute("aria-pressed",String(state.sevenths));}
  b1.onclick=function(){state.sevenths=false;draw()};b2.onclick=function(){state.sevenths=true;draw()};
  onKey(draw);s.append(h("div",{class:"segwrap"},seg),row);
  s.appendChild(h("h3",{},"Hear the pull"));
  s.appendChild(para("Most progressions travel home → away → tension → home. The V-to-I move is the strongest pull in tonal music."));
  var g=h("div",{class:"progs"});
  g.appendChild(prog({toks:["I","IV","V","I"],sub:"Home, away, tension, home",loop:false}));
  g.appendChild(prog({toks:["I","IV","V"],sub:"Stopping on V leaves you hanging",loop:false}));
  s.appendChild(g);
});

section("ce-common","The basics","Progressions to learn first",function(s){
  s.appendChild(para("These progressions cover a huge share of popular music. Play each one, then switch keys to hear the same shape somewhere else."));
  s.appendChild(h("p",{class:"tip"},"In the open-chord keys (E, A, D, G and C) most of these chords are open shapes. Switch to F or B♭ to practise your barre chords."));
  var g=h("div",{class:"progs"});
  [{toks:["I","IV","V","I"],sub:"Simple and complete · folk, early rock, country"},
   {toks:["I","V","vi","IV"],sub:"Uplifting, anthemic · countless pop songs"},
   {toks:["vi","IV","I","V"],sub:"Same four chords, more wistful"},
   {toks:["I","vi","IV","V"],sub:"The 1950s doo-wop progression"},
   {toks:["ii","V","I"],sub:"The core move of jazz",beats:[4,4,8]}].forEach(function(p){g.appendChild(prog(p))});
  s.appendChild(g);
  s.appendChild(h("div",{class:"progs wide"},prog({title:"12-bar blues",sub:"Four bars of I, two of IV, two of I, then V, IV, I, V to turn around. Each chord is one bar.",
    toks:["I","I","I","I","IV","IV","I","I","V","IV","I","V"]})));
  s.appendChild(h("p",{class:"tip"},"Starting the same loop on a different chord changes the mood without changing the chords. Compare I–V–vi–IV with vi–IV–I–V."));
});

section("ce-minor","Going further","Minor keys",function(s){
  var intro=para("");s.appendChild(intro);
  onKey(function(){intro.firstChild.innerHTML="Every major key has a <b>relative minor</b> on its sixth degree. <b>"+keyName(mod(state.key+9),"minor")+"</b> uses the same notes as <b>"+keyName(state.key,"major")+"</b>, but treats a different chord as home, which makes it sound darker.";});
  var seg=h("div",{class:"seg",role:"group","aria-label":"Minor scale"});
  var b1=h("button",{class:"btn",type:"button"},"Natural minor (v)"),b2=h("button",{class:"btn",type:"button"},"Raised 7th (V)");
  seg.append(b1,b2);var row=h("div",{class:"row7"});
  function draw(){var toks=["i","ii°","III","iv",state.harmonic?"V":"v","VI","VII"];row.replaceChildren();
    toks.forEach(function(t){var c=resolve(t,mod(state.key+9),"minor");row.appendChild(chip(c,function(){playOne(c)},FNNAME[c.fn]))});
    b1.setAttribute("aria-pressed",String(!state.harmonic));b2.setAttribute("aria-pressed",String(state.harmonic));}
  b1.onclick=function(){state.harmonic=false;draw()};b2.onclick=function(){state.harmonic=true;draw()};
  onKey(draw);s.append(h("div",{class:"segwrap"},seg),row);
  s.appendChild(h("p",{class:"tip"},"In natural minor, v is minor and pulls home only weakly. Raising the 7th note (harmonic minor) turns it major and brings back the strong V-to-i pull. On guitar that's the move from Em to E in A minor."));
  var g=h("div",{class:"progs"});
  [{toks:["i","iv","V","i"],sub:"The minor version of I–IV–V–I"},
   {toks:["i","VI","III","VII"],sub:"Epic and moody · rock and film music"},
   {toks:["i","VII","VI","V"],sub:"The Andalusian cadence, with a Spanish flavor"},
   {toks:["i","VI","VII","i"],sub:"A rock staple that climbs back home"}].forEach(function(p){p.mode="minor";p.off=9;g.appendChild(prog(p))});
  s.appendChild(g);
});

section("ce-color","Going further","Sevenths, inversions, cadences",function(s){
  s.appendChild(para("Three tools make a progression sound richer without changing its shape."));
  s.appendChild(h("h3",{},"Seventh chords"));
  s.appendChild(para("Add one more third on top of a triad. The most important is <b>V7</b>: two of its notes clash, and that tension resolves neatly into I. Compare the plain and seventh versions of ii–V–I. Notice how little your fingers move between the shapes."));
  var g1=h("div",{class:"progs"});
  g1.appendChild(prog({toks:["ii","V","I"],sub:"Triads",beats:[4,4,8]}));
  g1.appendChild(prog({toks:["ii7","V7","Imaj7"],sub:"Seventh chords · the classic jazz sound",beats:[4,4,8]}));
  s.appendChild(g1);
  s.appendChild(h("h3",{},"Inversions and slash chords"));
  s.appendChild(para("An inversion puts a note other than the root in the bass. Guitarists write it as a <b>slash chord</b>: the chord, a slash, then the bass note. Watch the lowest string in each box: in the second version the bass walks down by step instead of leaping."));
  var g2=h("div",{class:"progs"});
  g2.appendChild(prog({toks:["I","V","vi","IV"],sub:"Root position · the bass leaps"}));
  g2.appendChild(prog({toks:["I","V|11","vi","IV"],title:"I–V/7–vi–IV",sub:"V with its third in the bass · the bass walks down"}));
  s.appendChild(g2);
  s.appendChild(h("h3",{},"Cadences"));
  s.appendChild(para("A cadence is how a phrase ends, like punctuation at the end of a sentence."));
  var g3=h("div",{class:"progs"});
  [{toks:["IV","V","I"],title:"Authentic · V–I",sub:"A full stop"},
   {toks:["I","IV","I"],title:"Plagal · IV–I",sub:"The gentle “amen” ending"},
   {toks:["I","IV","V"],title:"Half · ends on V",sub:"A comma or a question"},
   {toks:["IV","V","vi"],title:"Deceptive · V–vi",sub:"A surprise that delays the ending"}].forEach(function(p){p.loop=false;p.beats=[4,4,8];g3.appendChild(prog(p))});
  s.appendChild(g3);
});

section("ce-borrowed","Advanced","Borrowed chords",function(s){
  var intro=para("");s.appendChild(intro);
  onKey(function(){intro.firstChild.innerHTML="A borrowed chord comes from the <b>parallel minor</b>, the minor key with the same root. In "+keyName(state.key,"major")+" you can borrow from "+keyName(state.key,"minor")+". These chords sit outside the key but still sound like they belong. The ♭ means the root is a half step (one fret) lower than in the major key.";});
  s.appendChild(legend(["t","p","d","b"]));
  var row=h("div",{class:"row7"});
  onKey(function(){row.replaceChildren();["iv*","♭III","♭VI","♭VII","iiø7*"].forEach(function(t){var c=resolve(t,state.key,"major");row.appendChild(chip(c,function(){playOne(c)},"Borrowed"))})});
  s.appendChild(row);
  var g=h("div",{class:"progs"});
  [{toks:["I","IV","iv*","I"],sub:"Minor iv: a bittersweet sigh before home"},
   {toks:["I","♭VII","IV","I"],sub:"♭VII: a bold rock sound"},
   {toks:["I","♭VI","♭VII","I"],sub:"The “Mario cadence” · cinematic lift"},
   {toks:["I","♭III","IV","I"],sub:"♭III: heavy rock-anthem color"},
   {toks:["I","iiø7*","V7","I"],sub:"A darker setup for V"},
   {toks:["@9m:i","@9m:iv","@9m:V","@9m:I*"],title:"i–iv–V–I",sub:"Picardy third · a minor song ends on major",loop:false,beats:[4,4,4,8],showKeys:true}].forEach(function(p){g.appendChild(prog(p))});
  s.appendChild(g);
  s.appendChild(h("p",{class:"tip"},"Swap one chord for its borrowed cousin, usually IV for iv or V for ♭VII. One borrowed chord adds color; several in a row start to sound like a new key."));
});

section("ce-secondary","Advanced","Secondary dominants",function(s){
  s.appendChild(para(
    "A secondary dominant is the V chord of a chord other than I. It aims V-to-I pull at another chord in the key, briefly treating that chord as home. It's written V/x, read “five of x.”",
    "The giveaway is a major or dominant 7 chord where the key would normally have a minor one, like E7 in the key of G. Tap a pair to hear the push and landing."));
  var pairs=h("div",{class:"pairs"});
  onKey(function(){pairs.replaceChildren();
    [["V/ii","ii"],["V/iii","iii"],["V/IV","IV"],["V/V","V"],["V/vi","vi"]].forEach(function(pr){
      var a=resolve(pr[0],state.key,"major"),b=resolve(pr[1],state.key,"major");
      var btn=h("button",{class:"pair",type:"button","aria-label":"Play "+a.name+" to "+b.name},chip(a),h("span",{class:"arrow"},"→"),chip(b));
      btn.addEventListener("click",function(){playSeq([a,b],{beats:[2,4],loop:false})});pairs.appendChild(btn);});});
  s.appendChild(pairs);
  var g=h("div",{class:"progs"});
  [{toks:["I","V/vi","vi","IV"],sub:"V/vi makes the move to vi feel inevitable"},
   {toks:["I","V/V","V7","I"],sub:"V/V pushes harder into the dominant"},
   {toks:["I","V/ii","ii","V7"],sub:"Lift into the ii chord"}].forEach(function(p){g.appendChild(prog(p))});
  s.appendChild(g);
  s.appendChild(h("div",{class:"progs wide"},prog({toks:["V/vi","V/ii","V/V","V7","I"],title:"Ragtime circle",sub:"A chain of dominants, each resolving into the next, until it lands home",beats:[4,4,4,4,8]})));
});

section("ce-modulation","Advanced","Key changes",function(s){
  s.appendChild(para("A key change, or modulation, moves home to a new root, and the music settles there. Watch the key tags in each progression: the numerals restart in the new key."));
  s.appendChild(h("h3",{},"Closely related keys"));
  s.appendChild(para("The smoothest moves are to neighbors on the circle of fifths, keys that differ by one sharp or flat. Tap the circle to change key."));
  var svg=sv("svg",{viewBox:"0 0 300 300","class":"cof",role:"group","aria-label":"Circle of fifths"});
  var nodes=[];
  for(var i=0;i<12;i++){(function(i){var pc=mod(i*7),a=(i/12)*Math.PI*2-Math.PI/2;
    function mk(r,rad,cls,label){var g=sv("g",{"class":"node "+cls});
      var c=sv("circle",{cx:150+Math.cos(a)*r,cy:150+Math.sin(a)*r,r:rad});
      var t=sv("text",{x:150+Math.cos(a)*r,y:150+Math.sin(a)*r});t.textContent=label;
      var ti=sv("title",{});ti.textContent="Set key to "+keyName(pc,"major");
      g.append(c,t,ti);g.addEventListener("click",function(){setKey(pc)});svg.appendChild(g);return g;}
    var maj=mk(118,22,"ma",keyLabel(pc));
    var min=mk(74,17,"mi",pcName(pc+9,prefersFlats(pc,"major"))+"m");
    nodes.push({pc:pc,i:i,maj:maj,min:min});})(i);}
  var list=h("ul",{class:"related"});
  onKey(function(){var ci=0;nodes.forEach(function(n){if(n.pc===state.key)ci=n.i});
    nodes.forEach(function(n){var d=Math.min(mod(n.i-ci),mod(ci-n.i));
      n.maj.classList.toggle("cur",d===0);n.maj.classList.toggle("near",d===1);n.min.classList.toggle("near",d<=1);n.min.classList.remove("cur");});
    var k=state.key;list.replaceChildren();
    [[keyName(mod(k+9),"minor"),"Relative minor · same notes"],[keyName(mod(k+7),"major"),"Up a fifth · one note changes"],
     [keyName(mod(k+5),"major"),"Up a fourth · one note changes"],[keyName(k,"minor"),"Parallel minor · same root, darker color"]].forEach(function(r){
      list.appendChild(h("li",{},h("b",{},r[0]),h("span",{},r[1])))});});
  s.appendChild(h("div",{class:"cofwrap"},svg,list));
  s.appendChild(h("h3",{},"Four ways to change key"));
  var g=h("div",{class:"progs wide"});
  [{toks:["I","V","vi","IV","@1:I","@1:V","@1:vi","@1:IV"],title:"Direct: up a half step",sub:"The pop “truck driver” lift for a final chorus. On guitar, every shape slides up one fret."},
   {toks:["I","V","vi","IV","@2:I","@2:V","@2:vi","@2:IV"],title:"Direct: up a whole step",sub:"A bigger, brighter jump · up two frets"},
   {toks:["I","IV","vi","@7:V7","@7:I","@7:IV","@7:V7","@7:I"],title:"Pivot chord: to the key a fifth up",sub:"A chord that belongs to both keys bridges the gap",marks:{2:"Pivot"},
    note:function(c){return c[2].name+" is vi in "+keyName(state.key,"major")+" and ii in "+keyName(mod(state.key+7),"major")+", so it belongs to both. "+c[3].name+" then confirms the new key."}},
   {toks:["I","IV","V","I","@3:V7","@3:I","@3:IV","@3:V7"],title:"Dominant setup: up a minor third",sub:"Play the new key's V7 right before you arrive",marks:{4:"New V7"}},
   {toks:["I","vi","IV","V","@9m:i","@9m:iv","@9m:V7","@9m:i"],title:"Relative shift: major to minor",sub:"The gentlest change, using the same notes"}].forEach(function(p){p.showKeys=true;g.appendChild(prog(p))});
  s.appendChild(g);
  s.appendChild(h("p",{class:"tip"},"Spotting a key change by ear: a new chord keeps sounding like home, and the old I chord now sounds like it is going somewhere."));
});

section("ce-builder","Practice","Build your own",function(s){
  s.appendChild(para("Tap chords to add them to your progression, then loop it and strum along. Mix diatonic chords with borrowed chords and secondary dominants to hear what each one does."));
  var DEFAULT=["I","V/vi","vi","IV","iv*","I"];
  var seq=DEFAULT.slice();try{var svq=JSON.parse(store("pl-seq")||"null");if(Array.isArray(svq)&&svq.every(function(t){return TOK[t]}))seq=svq;}catch(e){}
  var pal=h("div");
  var groups=[["Diatonic",["I","ii","iii","IV","V","vi","vii°","V7"]],["Borrowed from minor",["iv*","♭III","♭VI","♭VII","iiø7*"]],["Secondary dominants",["V/ii","V/iii","V/IV","V/V","V/vi"]]];
  var seqRow=h("div",{class:"strip"}),out=h("div",{class:"out"}),btn=h("button",{class:"play",type:"button"},"Play loop");
  function save(){store("pl-seq",JSON.stringify(seq))}
  function mark(i){seqRow.querySelectorAll(".chip").forEach(function(c){c.classList.toggle("now",+c.dataset.i===i)})}
  function reset(){btn.classList.remove("stop");btn.textContent="Play loop";mark(-1);}
  function drawSeq(){if(btn.classList.contains("stop"))stopAll();seqRow.replaceChildren();
    if(!seq.length){seqRow.appendChild(h("span",{class:"empty"},"Your progression is empty. Tap a chord above to add it."));out.textContent="";return;}
    var cs=seq.map(function(t){return resolve(t,state.key,"major")});
    cs.forEach(function(c,i){var el=chip(c,function(){playOne(c)});el.dataset.i=i;
      var x=h("button",{class:"x",type:"button","aria-label":"Remove "+c.name},"×");x.addEventListener("click",function(){seq.splice(i,1);save();drawSeq()});
      seqRow.appendChild(h("span",{class:"seqitem"},el,x));});
    out.textContent=keyName(state.key,"major")+": "+cs.map(function(c){return c.name}).join(" – ")+"   ("+cs.map(function(c){return c.num}).join("–")+")";}
  function drawPal(){pal.replaceChildren();groups.forEach(function(g){var r=h("div",{class:"strip"});
    g[1].forEach(function(t){var c=resolve(t,state.key,"major");r.appendChild(chip(c,function(){playOne(c);if(seq.length<16){seq.push(t);save();drawSeq();}}))});
    pal.appendChild(h("div",{class:"palette"},h("div",{class:"label"},g[0]),r));});}
  onKey(function(){drawPal();drawSeq();});
  btn.addEventListener("click",function(){if(btn.classList.contains("stop")){stopAll();return;}if(!seq.length)return;
    var cs=seq.map(function(t){return resolve(t,state.key,"major")});var s2=playSeq(cs,{beats:4,loop:true,onStep:mark,onStop:reset});
    if(s2){btn.classList.add("stop");btn.textContent="Stop";}});
  var copyBtn=h("button",{class:"btn",type:"button"},"Copy chords");
  copyBtn.addEventListener("click",function(){var txt=out.textContent;function fb(){var r=document.createRange();r.selectNodeContents(out);var sel=getSelection();sel.removeAllRanges();sel.addRange(r);copyBtn.textContent="Selected · press Copy";}
    try{navigator.clipboard.writeText(txt).then(function(){copyBtn.textContent="Copied";setTimeout(function(){copyBtn.textContent="Copy chords"},1500)},fb);}catch(e){fb();}});
  var tools=h("div",{class:"tools"},btn,
    h("button",{class:"btn",type:"button",onclick:function(){seq.pop();save();drawSeq()}},"Undo"),
    h("button",{class:"btn",type:"button",onclick:function(){seq=[];save();drawSeq()}},"Clear"),
    h("button",{class:"btn",type:"button",onclick:function(){seq=DEFAULT.slice();save();drawSeq()}},"Example"),copyBtn);
  s.append(legend(["t","p","d","b","s"]),pal,h("div",{class:"seqbox"},h("div",{class:"label"},"Your progression"),seqRow),tools,out);
  s.appendChild(h("h3",{},"Practice plan"));
  var checks=h("ul",{class:"checks"});var done={};try{done=JSON.parse(store("pl-checks")||"{}")||{};}catch(e){}
  ["Play the seven chords of G, C and D major, saying each numeral out loud.","Loop I–IV–V–I and I–V–vi–IV in all three keys, changing chords on beat 1 without stopping.","Learn three songs you like and write their progressions in numerals.",
   "Play i–iv–V–i and i–VI–III–VII in A minor and E minor.","Replace each chord in ii–V–I with its seventh-chord shape.","Add one borrowed chord (iv or ♭VII) to a progression you know.",
   "Insert a secondary dominant (V/vi or V/V) before its target chord.","Write an eight-bar progression that moves from G to D with a pivot chord."].forEach(function(t,i){
    var cb=h("input",{type:"checkbox",id:"ce-chk"+i});cb.checked=!!done[i];cb.addEventListener("change",function(){done[i]=cb.checked;store("pl-checks",JSON.stringify(done))});
    checks.appendChild(h("li",{},h("label",{for:"ce-chk"+i},cb,h("span",{},t))));});
  s.appendChild(checks);
});

/* ---------- render: one lesson at a time ---------- */
var main=$("ce-main"),rail=$("ce-rail"),menu=$("ce-menu"),menuBtn=$("ce-menuBtn"),lastGroup=null,railLinks=[],menuLinks=[],secs=[];
SECTIONS.forEach(function(sec,i){
  if(sec.group!==lastGroup){rail.appendChild(h("li",{class:"grp"},sec.group));menu.appendChild(h("li",{class:"grp"},sec.group));lastGroup=sec.group;}
  function link(){var b=h("button",{type:"button","class":"lk"},h("span",{},String(i+1)),sec.title);b.addEventListener("click",function(){go(i,true)});return b;}
  var a=link(),m=link();railLinks.push(a);menuLinks.push(m);rail.appendChild(h("li",{},a));menu.appendChild(h("li",{},m));
  var s=h("section",{id:sec.id,hidden:true},h("div",{class:"eyebrow"},sec.group+" · Lesson "+(i+1)+" of "+SECTIONS.length),h("h2",{},sec.title));
  sec.build(s);main.appendChild(s);secs.push(s);
});
function setMenu(o){menuBtn.setAttribute("aria-expanded",String(o));menu.hidden=!o;}
menuBtn.addEventListener("click",function(){setMenu(menu.hidden)});
var prevBtn=$("ce-prev"),nextBtn=$("ce-next");
prevBtn.addEventListener("click",function(){go(state.lesson-1,true)});
nextBtn.addEventListener("click",function(){go(state.lesson+1,true)});
function go(i,scroll){
  if(i<0||i>=SECTIONS.length)return;stopAll();state.lesson=i;store("ce-lesson",String(i));setMenu(false);
  secs.forEach(function(s,k){s.hidden=k!==i});
  railLinks.forEach(function(a,k){a.classList.toggle("active",k===i);if(k===i)a.setAttribute("aria-current","step");else a.removeAttribute("aria-current")});
  menuLinks.forEach(function(a,k){a.classList.toggle("active",k===i)});
  $("ce-menuNow").textContent="Lesson "+(i+1)+" of "+SECTIONS.length+" · "+SECTIONS[i].title;
  prevBtn.hidden=i===0;nextBtn.hidden=i===SECTIONS.length-1;
  if(i>0)prevBtn.lastChild.textContent=SECTIONS[i-1].title;
  if(i<SECTIONS.length-1)nextBtn.lastChild.textContent=SECTIONS[i+1].title;
  if(scroll){var y=$("ce-main").getBoundingClientRect().top+window.scrollY-90;if(y<window.scrollY)window.scrollTo({top:Math.max(0,y),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});else if($("ce-main").getBoundingClientRect().top>window.innerHeight*.5)window.scrollTo({top:y,behavior:"smooth"});}
}

/* ---------- key picker ---------- */
var OPENKEYS=[4,9,2,7,0],BARREKEYS=[5,10,3,8,1,6,11],keyBtns={};
function keyButtons(el,list){list.forEach(function(pc){var b=h("button",{type:"button","aria-pressed":"false",onclick:function(){setKey(pc)}},keyLabel(pc));keyBtns[pc]=b;el.appendChild(b);});}
keyButtons($("ce-keysOpen"),OPENKEYS);keyButtons($("ce-keysBarre"),BARREKEYS);
function drawKeys(){Object.keys(keyBtns).forEach(function(pc){keyBtns[pc].setAttribute("aria-pressed",String(+pc===state.key))});$("ce-keyname").textContent=keyName(state.key,"major");}
function setKey(pc){stopAll();state.key=pc;store("pl-key",String(pc));registry.forEach(function(f){f()});drawKeys();
  show(resolve("I",pc,"major"));$("ce-npKey").textContent=keyName(pc,"major")+" · Tap a chord to hear it";}
drawKeys();
var sl=parseInt(store("ce-lesson"),10);go(sl>=0&&sl<SECTIONS.length?sl:0,false);
show(resolve("I",state.key,"major"));$("ce-npKey").textContent=keyName(state.key,"major")+" · Tap a chord to hear it";
})();
