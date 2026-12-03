/* CD Music Theory - guided lesson engine (beginner format).
 * A lesson is a list of steps shown one at a time: explain, listen, your turn, quick check, recap,
 * then optional practice, a test and a real-music task. Runs inside the course shadow root
 * (document points at the shadow root, see assets/cdc-runtime.js in cd-music-theory).
 */
var G=(function(){
"use strict";
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
function h(tag,attrs,html){var e=document.createElement(tag);if(attrs)for(var k in attrs){if(k==="class")e.className=attrs[k];else if(k.slice(0,2)==="on")e.addEventListener(k.slice(2),attrs[k]);else e.setAttribute(k,attrs[k])}if(html!=null)e.innerHTML=html;return e}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}

/* ---------- sound ---------- */
var AC=null,OUT=null;
function ac(){if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();OUT=AC.createGain();OUT.gain.value=.8;OUT.connect(AC.destination)}if(AC.state==="suspended")AC.resume();return AC}
var hz=function(m){return 440*Math.pow(2,(m-69)/12)};
function tone(f,dur,when,vol){var c=ac();if(!c)return;dur=dur||.7;vol=vol==null?.3:vol;var t=c.currentTime+(when||0)+.01;
 var g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(vol*.5,t+.2);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 var lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=Math.min(9000,f*6);
 var o=c.createOscillator();o.type="triangle";o.frequency.value=f;var o2=c.createOscillator();o2.type="sine";o2.frequency.value=f*2;var g2=c.createGain();g2.gain.value=.2;
 o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(OUT);o.start(t);o2.start(t);o.stop(t+dur+.05);o2.stop(t+dur+.05)}
function note(m,dur,when,vol){tone(hz(m),dur,when,vol)}
function pluck(f,dur){var c=ac();if(!c)return;dur=dur||2.2;var t=c.currentTime+.01;
 var o=c.createOscillator();o.type="sawtooth";o.frequency.value=f;var lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(f*10,t);lp.frequency.exponentialRampToValueAtTime(f*1.5,t+dur*.6);
 var g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(lp);lp.connect(g);g.connect(OUT);o.start(t);o.stop(t+dur+.05)}
var seqToken=0;
function playNotes(list,beat,onStep){var my=++seqToken;beat=beat||.45;ac();
 return(async function(){for(var i=0;i<list.length;i++){if(my!==seqToken)return false;var n=list[i];if(n!=null)note(n,Math.max(.5,beat*1.2));onStep&&onStep(i);await sleep(beat*1000)}if(my===seqToken&&onStep)onStep(-1);return true})()}
function stopAll(){seqToken++;if(held)held.stop();if(typeof stopMetros==='function')stopMetros()}
/* a held tone whose pitch can change (for sliders) */
var held=null;
function holdTone(){var c=ac();if(!c)return null;var o=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter();o.type="triangle";lp.type="lowpass";lp.frequency.value=4000;g.gain.value=0;o.connect(lp);lp.connect(g);g.connect(OUT);o.start();
 var api={set:function(f){o.frequency.setTargetAtTime(f,c.currentTime,.03)},start:function(f){if(f)o.frequency.setValueAtTime(f,c.currentTime);g.gain.setTargetAtTime(.22,c.currentTime,.03)},stop:function(){g.gain.setTargetAtTime(0,c.currentTime,.04)},kill:function(){try{o.stop(c.currentTime+.2)}catch(e){}}};return api}

/* ---------- widgets ---------- */
var WHITE=[0,2,4,5,7,9,11],NAMES=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
function isBlack(m){return[1,3,6,8,10].indexOf(((m%12)+12)%12)>=0}
/* Keyboard from lo to hi (MIDI). Uses the theme's .kb/.key look. */
function keyboard(host,o){o=o||{};var lo=o.lo||48,hi=o.hi||72,whites=[];for(var m=lo;m<=hi;m++)if(!isBlack(m))whites.push(m);
 var wrap=h("div",{class:"kb-scroll g-kbs"}),kb=h("div",{class:"kb g-kb"+(o.wide?" wide":"")});wrap.appendChild(kb);host.appendChild(wrap);
 var W=100/whites.length,keys={};
 whites.forEach(function(m,i){var b=h("button",{class:"key white",type:"button","aria-label":NAMES[m%12]+(Math.floor(m/12)-1)});b.style.left=(i*W)+"%";b.style.width=W+"%";if(o.labels)b.innerHTML='<span class="kl">'+NAMES[m%12]+"</span>";kb.appendChild(b);keys[m]=b});
 for(var m2=lo;m2<=hi;m2++)if(isBlack(m2)){var i2=whites.indexOf(m2-1);var b2=h("button",{class:"key black",type:"button","aria-label":NAMES[m2%12]+(Math.floor(m2/12)-1)});b2.style.left=((i2+1)*W-W*.31)+"%";b2.style.width=(W*.62)+"%";kb.appendChild(b2);keys[m2]=b2}
 Object.keys(keys).forEach(function(k){var m=+k,b=keys[k];b.addEventListener("pointerdown",function(e){e.preventDefault();note(m,.9);b.classList.add("down");setTimeout(function(){b.classList.remove("down")},160);o.onKey&&o.onKey(m,b)})});
 return{keys:keys,mark:function(m,c,ms){var b=keys[m];if(!b)return;b.classList.add(c);if(ms)setTimeout(function(){b.classList.remove(c)},ms)},clear:function(){Object.keys(keys).forEach(function(k){keys[k].classList.remove("mk-good","mk-bad","mk-note","mk-root")})},lo:lo,hi:hi}}
/* Multiple-choice question. q={q, choices:[...], answer, why, play?} */
function question(host,q,onDone){var box=h("div",{class:"g-q"});host.appendChild(box);
 box.appendChild(h("p",{class:"g-qq"},q.q));
 if(q.play){var pb=h("button",{class:"cd-button g-play",type:"button"},"▶ "+(q.playLabel||"Play"));pb.addEventListener("click",q.play);box.appendChild(pb);setTimeout(q.play,250)}
 var ch=h("div",{class:"choices"}),msg=h("div",{class:"msg g-msg","aria-live":"polite"});box.appendChild(ch);box.appendChild(msg);msg.hidden=true;
 var tries=0;(q.shuffle===false?q.choices:shuffle(q.choices)).forEach(function(c){var b=h("button",{class:"cd-button",type:"button"},c);b.addEventListener("click",function(){if(box.dataset.done)return;tries++;var ok=c===q.answer;b.classList.add(ok?"right":"wrong");
  msg.hidden=false;msg.className="msg g-msg "+(ok?"good":"bad");msg.innerHTML='<div class="v">'+(ok?pick(["Right","Correct","Nice","Yes"]):"Not quite")+"</div><p>"+(ok?q.why:(q.hint||"Try another answer.")+"")+"</p>";
  if(ok||q.once){box.dataset.done=1;$$("button",ch).forEach(function(x){if(x.textContent===q.answer&&!ok)x.classList.add("right");x.disabled=x!==b&&x.textContent!==q.answer});if(!ok)msg.innerHTML='<div class="v">Not quite</div><p>The answer is <b>'+q.answer+"</b>. "+q.why+"</p>";onDone&&onDone(ok&&tries===1)}});ch.appendChild(b)});
 return box}

/* ---------- shared lesson tools ---------- */
var LET=["C","D","E","F","G","A","B"],STEP=[0,2,4,5,7,9,11];
function midiOf(l,o,a){return(o+1)*12+STEP[LET.indexOf(l)]+(a||0)}
function dnOf(l,o){return o*7+LET.indexOf(l)}
function accSym(a){return a===1?"♯":a===-1?"♭":a===0?"♮":""}
function noteName(m,flat){var p=((m%12)+12)%12;return flat&&isBlack(m)?NAMES[(p+1)%12].charAt(0)+"♭":NAMES[p]}
/* Draw a melody's shape as an SVG line with dots. */
function contour(ms,o){o=o||{};var W=o.w||240,H=o.h||90,lo=Math.min.apply(null,ms),hi=Math.max.apply(null,ms),r=Math.max(1,hi-lo),n=ms.length;
 var pts=ms.map(function(m,i){return[18+i*(W-36)/Math.max(1,n-1),H-14-(m-lo)/r*(H-28)]});
 var line=pts.map(function(p,i){return(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)}).join(" ");
 return'<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="melody shape"><path d="'+line+'" fill="none" stroke="#c1121f" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>'+pts.map(function(p,i){return'<circle class="cdot" data-i="'+i+'" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="7" fill="#E9E2D0" stroke="#000" stroke-width="2"/>'}).join("")+"</svg>"}

/* intervals, scales and key signatures */
var IVN=["Unison","Minor 2nd","Major 2nd","Minor 3rd","Major 3rd","Perfect 4th","Tritone","Perfect 5th","Minor 6th","Major 6th","Minor 7th","Major 7th","Octave"];
function accName(a){return a===1?"♯":a===-1?"♭":a===2?"𝄪":a===-2?"𝄫":""}
/* Spell a scale: tonic letter l, accidental a, octave o, semitone offsets per note, letter-steps per note (defaults 0,1,2...). */
function spell(l,a,o,semis,degs){var i0=LET.indexOf(l),base=midiOf(l,o,a||0);return semis.map(function(s,d){var dg=degs?degs[d]:d,li=(i0+dg)%7,oo=o+Math.floor((i0+dg)/7),L=LET[li],acc=base+s-midiOf(L,oo,0);return{l:L,o:oo,a:acc,m:base+s,name:L+accName(acc)}})}
var MAJ=[0,2,4,5,7,9,11,12],NMIN=[0,2,3,5,7,8,10,12],HMIN=[0,2,3,5,7,8,11,12],MMIN=[0,2,3,5,7,9,11,12];
var KS_SH={treble:[["F",5],["C",5],["G",5],["D",5],["A",4],["E",5],["B",4]],bass:[["F",3],["C",3],["G",3],["D",3],["A",2],["E",3],["B",2]]};
var KS_FL={treble:[["B",4],["E",5],["A",4],["D",5],["G",4],["C",5],["F",4]],bass:[["B",2],["E",3],["A",2],["D",3],["G",2],["C",3],["F",2]]};
var MAJKEYS={"C":0,"G":1,"D":2,"A":3,"E":4,"B":5,"F♯":6,"C♯":7,"F":-1,"B♭":-2,"E♭":-3,"A♭":-4,"D♭":-5,"G♭":-6,"C♭":-7};
var MINKEYS={"A":0,"E":1,"B":2,"F♯":3,"C♯":4,"G♯":5,"D♯":6,"A♯":7,"D":-1,"G":-2,"C":-3,"F":-4,"B♭":-5,"E♭":-6,"A♭":-7};

/* Staff. notes: [{l:"C",o:4,a:0|1|-1,cls:"cur|good|bad|dim",label}] */
var TREBLE='M1.15 3C.62 3 .62 2.3 1.15 2.3C1.95 2.3 2.05 3.45 1.15 3.55C.2 3.65-.15 2.6.4 1.9C.9 1.2 1.75.6 1.72-.6C1.7-1.45 1.28-1.6 1.08-1C.88-.4 1 2 1.22 4.6C1.32 5.4.62 5.6.5 5';
function clefSVG(type,x,y,S){if(type==="treble")return'<g transform="translate('+x+" "+y+") scale("+S+')"><path d="'+TREBLE+'" fill="none" stroke="#E9E2D0" stroke-width=".17" stroke-linecap="round" stroke-linejoin="round"/><circle cx=".6" cy="5" r=".24" fill="#E9E2D0"/></g>';
 return'<g transform="translate('+x+" "+y+") scale("+S+')"><circle cx=".45" cy="1" r=".32" fill="#E9E2D0"/><path d="M.45 1C.4.1 1.9-.25 2.02 1C2.12 2.3 1 3.35.1 3.9" fill="none" stroke="#E9E2D0" stroke-width=".22" stroke-linecap="round"/><circle cx="2.55" cy=".5" r=".15" fill="#E9E2D0"/><circle cx="2.55" cy="1.5" r=".15" fill="#E9E2D0"/></g>'}
function staff(host,o){o=o||{};var clef=o.clef||"treble",S=o.S||16,top=clef==="bass"?26:38,lines=clef==="grand"?[0,1,2,3,4,6,7,8,9,10]:[0,1,2,3,4];
 var minY=o.minY!=null?o.minY:-3,maxY=o.maxY!=null?o.maxY:(clef==="grand"?13:7),X0=clef==="grand"?62:58,step=o.step||52;
 function draw(notes){notes=notes||[];var W=o.w||Math.max(300,X0+40+Math.abs(o.ks||0)*S*.85+notes.length*step),pad=(-minY)*S+S*.6,H=(maxY-minY)*S+S*1.4,ty=function(y){return pad+y*S},s='<svg viewBox="0 0 '+W+" "+H+'" style="width:100%;max-width:'+W+'px;height:auto;display:block" role="img" aria-label="'+clef+' staff">';
  lines.forEach(function(l){s+='<line x1="10" x2="'+(W-6)+'" y1="'+ty(l)+'" y2="'+ty(l)+'" stroke="#E9E2D0" stroke-width="1.4"/>'});
  if(clef==="grand"){s+='<line x1="10" x2="10" y1="'+ty(0)+'" y2="'+ty(10)+'" stroke="#E9E2D0" stroke-width="2"/>'+clefSVG("treble",18,ty(0),S)+clefSVG("bass",20,ty(6),S)}else s+=clefSVG(clef,18,ty(0),S);
  var ks=o.ks||0;if(ks&&clef!=="grand"){var L=(ks>0?KS_SH:KS_FL)[clef];for(var q=0;q<Math.abs(ks);q++){var y0=(top-dnOf(L[q][0],L[q][1]))/2;s+='<text x="'+(X0-4+q*S*.85)+'" y="'+(ty(y0)+S*.5)+'" font-size="'+(S*1.4)+'" fill="#E9E2D0" text-anchor="middle" font-family="serif">'+(ks>0?"♯":"♭")+'</text>'}}
  var KX=Math.abs(o.ks||0)*S*.85;notes.forEach(function(n,i){var x=n.x||(o.single?Math.max(X0+70+KX,W*.55):X0+34+KX+i*step),y=(top-dnOf(n.l,n.o))/2,led=[],k;
   if(clef==="grand"){if(y===5)led.push(5);for(k=-1;k>=y;k--)led.push(k);for(k=11;k<=y;k++)led.push(k)}else{for(k=5;k<=y;k++)led.push(k);for(k=-1;k>=y;k--)led.push(k)}
   led.forEach(function(k){s+='<line x1="'+(x-S*1.15)+'" x2="'+(x+S*1.15)+'" y1="'+ty(k)+'" y2="'+ty(k)+'" stroke="#E9E2D0" stroke-width="1.4"/>'});
   var col={cur:"#e5303a",good:"#7bd389",bad:"#ff6b6b",dim:"#8a8170"}[n.cls]||"#E9E2D0";
   s+='<ellipse cx="'+x+'" cy="'+ty(y)+'" rx="'+(S*.72)+'" ry="'+(S*.52)+'" transform="rotate(-22 '+x+" "+ty(y)+')" fill="'+col+'"/>';
   if(n.a!=null&&n.a!==undefined&&(accSym(n.a)||accName(n.a)))s+='<text x="'+(x-S*1.6)+'" y="'+(ty(y)+S*.5)+'" font-size="'+(S*1.4)+'" fill="'+col+'" text-anchor="middle" font-family="serif">'+(accSym(n.a)||accName(n.a))+"</text>";
   if(n.label)s+='<text x="'+x+'" y="'+(H-4)+'" font-size="'+S+'" fill="'+col+'" text-anchor="middle" font-family="Anton,Impact,sans-serif">'+n.label+"</text>"});
  host.innerHTML='<div class="panel g-staff">'+s+"</svg></div>"}
 draw(o.notes);return{draw:draw}}

/* Guitar fretboard. strings: indexes 0..5 (0 = high E, 5 = low E). */
var OPEN=[64,59,55,50,45,40],SNAME=["E","B","G","D","A","E"];
function fretboard(host,o){o=o||{};var strs=o.strings||[0,1,2,3,4,5],N=o.frets||12,SP=strs.length<3?48:34,NUT=44,W=N>8?720:560,END=W-30,H=strs.length*SP+16,LL=(END-NUT)/(1-Math.pow(2,-N/12));
 function fx(k){return NUT+LL*(1-Math.pow(2,-k/12))}function mx(k){return k?(fx(k-1)+fx(k))/2:NUT/2}
 var marks={},wrap=h("div",{class:"panel g-fbw"}),HH=H+26;
 function draw(){var s='<svg viewBox="0 0 '+W+" "+HH+'" style="width:100%;min-width:'+(o.minW||(N>8?600:440))+'px;display:block" role="img" aria-label="Guitar fretboard"><rect x="'+NUT+'" y="4" width="'+(END-NUT)+'" height="'+H+'" fill="#3e2619"/><rect x="0" y="4" width="'+NUT+'" height="'+H+'" fill="#1f1a16"/>';
  [3,5,7,9].forEach(function(f){if(f<=N)s+='<circle cx="'+mx(f)+'" cy="'+(4+H/2)+'" r="7" fill="#d9cfb6" opacity=".55"/>'});if(N>=12)s+='<circle cx="'+mx(12)+'" cy="'+(4+H/2-14)+'" r="7" fill="#d9cfb6" opacity=".55"/><circle cx="'+mx(12)+'" cy="'+(4+H/2+14)+'" r="7" fill="#d9cfb6" opacity=".55"/>';
  for(var k=1;k<=N;k++)s+='<rect x="'+(fx(k)-1.5)+'" y="4" width="3" height="'+H+'" fill="#b9b2a4"/>';s+='<rect x="'+(NUT-6)+'" y="4" width="8" height="'+H+'" fill="#e9e2d0"/>';
  strs.forEach(function(st,j){var y=4+16/2+j*SP+SP/2-8,w=[1.2,1.6,2,2.6,3.2,3.8][st];s+='<line x1="4" x2="'+(END)+'" y1="'+y+'" y2="'+y+'" stroke="'+(st>=3?"#c79a52":"#d4d7db")+'" stroke-width="'+w+'"/><text x="'+(W-8)+'" y="'+(y+5)+'" font-size="13" text-anchor="end" fill="#a39c8e" font-family="monospace">'+SNAME[st]+"</text>"});
  for(k=0;k<=N;k++)s+='<text x="'+mx(k)+'" y="'+(HH-6)+'" font-size="13" text-anchor="middle" fill="#a39c8e" font-family="monospace">'+k+"</text>";
  strs.forEach(function(st,j){var y=4+16/2+j*SP+SP/2-8;for(var f=0;f<=N;f++){var key=st+":"+f,mk=marks[key];if(mk)s+='<circle cx="'+mx(f)+'" cy="'+y+'" r="13" fill="'+(mk.c||"#e5303a")+'" stroke="#000"/><text x="'+mx(f)+'" y="'+(y+4.5)+'" font-size="12" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">'+(mk.t||"")+"</text>";
   s+='<rect class="fz" data-s="'+st+'" data-f="'+f+'" x="'+(f?fx(f-1):0)+'" y="'+(y-SP/2)+'" width="'+((f?fx(f):NUT)-(f?fx(f-1):0))+'" height="'+SP+'" fill="transparent" style="cursor:pointer"/>'}});
  wrap.innerHTML=s+"</svg>";
  $$(".fz",wrap).forEach(function(r){r.addEventListener("pointerdown",function(e){e.preventDefault();var st=+r.dataset.s,f=+r.dataset.f,m=OPEN[st]+f;note(m,1);o.onTap&&o.onTap(st,f,m)})})}
 host.appendChild(wrap);draw();
 return{mark:function(st,f,c,t,ms){marks[st+":"+f]={c:c,t:t};draw();if(ms)setTimeout(function(){delete marks[st+":"+f];draw()},ms)},clear:function(){marks={};draw()},el:wrap}}

/* Metronome click and a running beat. */
function click(when,accent){var c=ac();if(!c)return;var t=c.currentTime+(when||0)+.005,o=c.createOscillator(),g=c.createGain();o.type="square";o.frequency.value=accent?1800:1100;g.gain.setValueAtTime(accent?.32:.2,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+.06)}
function metro(o){var c=ac();if(!c)return{stop:function(){},set:function(){}};var bpm=o.bpm||90,beats=o.beats||4,next=c.currentTime+.15,n=0,on=true,timer;
 function tick(){if(!on)return;while(next<c.currentTime+.12){var b=n%beats,acc=o.accent!==false&&b===0,at=next;if(o.click!==false)click(at-c.currentTime,acc);if(o.onSchedule)o.onSchedule(b,at,n);(function(b,at,n){setTimeout(function(){if(on&&o.onBeat)o.onBeat(b,n,at)},Math.max(0,(at-c.currentTime)*1000))})(b,at,n);n++;next+=60/bpm}timer=setTimeout(tick,25)}
 tick();var api={stop:function(){on=false;clearTimeout(timer)},set:function(v){bpm=v},get bpm(){return bpm},now:function(){return c.currentTime},period:function(){return 60/bpm},nextAt:function(){return next}};metros.push(api);return api}
var metros=[];function stopMetros(){metros.forEach(function(m){m.stop()});metros=[]}

/* Repeated practice: o.make() -> {q, play?, visual?(el), choices[], answer, why, hint}. Needs o.need right answers. */
function drill(c,o){var need=o.need||4,score=c.isDone()?need:0,cur=null,answered=false;
 var box=h("div",{class:"g-drill"});c.el.appendChild(box);
 box.innerHTML='<p class="g-qq dq"></p><div class="g-row dp"></div><div class="dv"></div><div class="choices dc"></div><div class="g-stats"><div class="g-stat"><b class="sc">'+score+'</b><small>right of '+need+"</small></div></div>";
 function round(){cur=o.make();answered=false;$(".dq",box).innerHTML=cur.q;var dp=$(".dp",box);dp.innerHTML="";
  if(cur.play){var pb=h("button",{class:"cd-button is-on",type:"button"},"▶ "+(cur.playLabel||"Play"));pb.addEventListener("click",function(){cur.play();pb.textContent="▶ Hear it again"});dp.appendChild(pb);if(o.autoplay!==false&&score>0)setTimeout(cur.play,300)}
  var dv=$(".dv",box);dv.innerHTML="";if(cur.visual)cur.visual(dv);
  var dc=$(".dc",box);dc.innerHTML="";(cur.keep?cur.choices:shuffle(cur.choices)).forEach(function(ch){var b=h("button",{class:"cd-button",type:"button"},ch);b.addEventListener("click",function(){if(answered)return;var ok=ch===cur.answer;b.classList.add(ok?"right":"wrong");
   if(ok){answered=true;score++;$(".sc",box).textContent=Math.min(score,need);$$(".dc .cd-button",box).forEach(function(x){x.disabled=true});
    if(score>=need&&!c.isDone()){c.say("<div class='v'>"+(o.doneTitle||"Nice work")+"</div><p>"+(cur.why?cur.why+" ":"")+(o.doneText||"Press <b>Next</b> to go on.")+"</p>","good");c.done();if(o.after)o.after()}
    else{c.say("<div class='v'>Right</div><p>"+(cur.why||"")+"</p>","good");setTimeout(function(){c.say("");round()},o.wait||1500)}}
   else c.say("<div class='v'>Not quite</div><p>"+(cur.hint||o.hint||"Try another answer.")+"</p>","bad")});dc.appendChild(b)})}
 round();return{round:round}}
/* Questions that must all be answered (quick checks). */
function checks(c,qs,doneText){var n=0;qs.forEach(function(q){question(c.el,q,function(){n++;if(n===qs.length){c.say("<div class='v'>All right</div><p>"+(doneText||"On to the recap.")+"</p>","good");c.done()}})})}
/* Lesson test: o.bank (fixed questions), o.gen (array of generator fns), n, pass. Items may be {custom:function(host,finish)}. */
function test(c,o){var n=o.n||8,pass=o.pass||6,Q,i,right;
 function start(){var fixed=shuffle(o.bank).slice(0,n-(o.gen||[]).length);Q=shuffle(fixed.concat((o.gen||[]).map(function(g){return g()})));i=0;right=0;show()}
 function nextBtn(host){var nb=h("button",{class:"cd-button is-on",type:"button",style:"margin-top:14px"},i<Q.length-1?"Next question →":"See my score");nb.addEventListener("click",function(){i++;if(i<Q.length)show();else finish()});host.appendChild(nb)}
 function show(){c.el.innerHTML='<div class="g-meta"><span>Question '+(i+1)+" of "+Q.length+"</span><span>"+right+" right so far</span></div>";var host=h("div",{class:"g-qh"});c.el.appendChild(host);var q=Q[i];
  if(q.custom){q.custom(host,function(ok){if(ok)right++;nextBtn(host)});return}
  question(host,{q:q.q,choices:q.choices,answer:q.answer,why:q.why,once:true,play:q.play,playLabel:q.playLabel,shuffle:q.shuffle},function(first){if(first)right++;nextBtn(host)});if(q.visual){var v=h("div");host.insertBefore(v,host.firstChild.nextSibling);q.visual(v)}}
 function finish(){var ok=right>=pass;c.el.innerHTML='<div class="g-done"><div class="scorebig">'+right+"/"+Q.length+"</div><div><h3>"+(ok?"Passed":"Not yet")+"</h3><p>"+(ok?"Nice work. Only first-try answers count, so that's a real score.":"You need "+pass+". Look back over the Learn steps if you like, then retake it. The questions change each time.")+'</p></div></div><div class="g-row"><button class="cd-button rt" type="button">Retake the test</button></div>';
  $(".rt",c.el).addEventListener("click",start);if(ok)c.done()}
 start()}
/* Ordered tapping task: play a sequence of targets on a keyboard. */
function sequenceOn(kb,targets,o){var i=0;o=o||{};return function(m){var t=targets[i],ok=o.match?o.match(m,t):m===t;if(ok){kb.mark(m,"mk-good",400);i++;o.onStep&&o.onStep(i);if(i>=targets.length){o.onDone&&o.onDone();i=0}}else{kb.mark(m,"mk-bad",400);o.onMiss&&o.onMiss(i,m)}}}

/* ---------- the stepper ---------- */
var STYLE='<style>'+
'.g{max-width:860px;margin:0 auto}'+
'.g-top{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin:4px 0 14px}'+
'.g-secs{display:flex;gap:6px;flex:1 1 auto;flex-wrap:wrap}'+
'.g-sec{font:700 11px/1 var(--font-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--mut);border:1px solid var(--border);background:rgba(11,10,9,.45);padding:9px 11px;cursor:pointer}'+
'.g-sec.is-cur{color:var(--bone);border-color:var(--bone);background:rgba(233,226,208,.08)}'+
'.g-sec.is-done::after{content:" ✓";color:var(--good)}'+
'.g-sec:disabled{opacity:.4;cursor:default}'+
'.g-gl{font:700 11px/1 var(--font-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--bone);background:transparent;border:1px solid rgba(233,226,208,.55);padding:9px 12px;cursor:pointer}'+
'.g-meta{display:flex;justify-content:space-between;gap:12px;font:700 11px/1.4 var(--font-mono);letter-spacing:.16em;text-transform:uppercase;color:var(--mut)}'+
'.g-card{margin-top:14px;padding:28px 30px 24px}'+
'.g-kind{display:inline-block;font:700 11px/1 var(--font-mono);letter-spacing:.2em;text-transform:uppercase;color:#ff4a3d;margin-bottom:12px}'+
'.g-card h3{font:400 clamp(30px,4.4vw,46px)/.95 var(--font-head);margin:0 0 16px}'+
'.g-body p{font:400 18px/1.6 var(--font-sans);max-width:62ch}'+
'.g-body ul{margin:0 0 14px;padding-left:22px;font:400 18px/1.55 var(--font-sans)}.g-body li{margin:4px 0}'+
'.g-body b{color:var(--bone);font-weight:600}'+
'.g-terms{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;margin:18px 0 6px}'+
'.g-term{position:relative;color:#1a120d;background:linear-gradient(160deg,#efe7d0,#ded2b4 60%,#cdbf9f);padding:14px 16px 14px;box-shadow:0 10px 18px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.4)}'+
'.g-term small{display:block;font:700 10px/1 var(--font-mono);letter-spacing:.2em;text-transform:uppercase;color:#8a1a14;margin-bottom:6px}'+
'.g-term b{display:block;font:400 26px/1 var(--font-head);text-transform:uppercase;color:#140d0b;margin-bottom:6px}'+
'.g-term span{display:block;font:400 16px/1.45 var(--font-sans);color:#2a1d15}'+
'.g-term em{display:block;margin-top:6px;font:400 15px/1.4 var(--font-sans);color:#4a382b}'+
'.g-w{margin:18px 0 4px}.g-w .cd-button{white-space:normal;text-align:left}'+
'.g-task{margin:20px 0 4px;border:1px solid var(--border);border-left:4px solid var(--rust);background:rgba(11,10,9,.55);padding:14px 16px}'+
'.g-task>small{display:block;font:700 11px/1 var(--font-mono);letter-spacing:.2em;text-transform:uppercase;color:#ff4a3d;margin-bottom:8px}'+
'.g-task p{margin:0;font:400 17px/1.55 var(--font-sans)}'+
'.g-todo{list-style:none;padding:0;margin:8px 0 0}.g-todo li{padding:5px 0 5px 28px;position:relative;font:400 17px/1.45 var(--font-sans)}'+
'.g-todo li::before{content:"";position:absolute;left:2px;top:9px;width:14px;height:14px;border:2px solid var(--mut)}'+
'.g-todo li.ok{color:var(--good)}.g-todo li.ok::before{border-color:var(--good);background:var(--good)}'+
'.g-todo li.cur{color:var(--bone)}.g-todo li.cur::before{border-color:var(--bone)}'+
'.g-msg{margin-top:12px}.g-msg p{margin:6px 0 0;font:400 16px/1.5 var(--font-sans)}'+
'.g-nav{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:22px;padding-top:18px;border-top:1px dashed var(--border)}'+
'.g-nav .g-next{font-size:14px;padding:14px 22px}'+
'.g-why{font:400 15px/1.4 var(--font-sans);color:var(--mut);text-align:right;flex:1}'+
'.g-skip{background:none;border:0;color:var(--mut);font:700 11px/1 var(--font-mono);letter-spacing:.14em;text-transform:uppercase;cursor:pointer;padding:6px 0;text-decoration:underline}'+
'.g-glp{margin-top:14px;padding:20px 22px}'+
'.g-glp h4{font:400 24px/1 var(--font-head);text-transform:uppercase;margin:0 0 12px;color:var(--bone)}'+
'.g-glp dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:8px 18px}.g-glp dt{font:400 20px/1.2 var(--font-head);text-transform:uppercase;color:var(--bone)}.g-glp dd{margin:0;font:400 16px/1.45 var(--font-sans)}'+
'.g-kbs{margin-top:6px;overflow-x:auto;-webkit-overflow-scrolling:touch}.g-kb{height:150px}.g-kb.wide{min-width:640px}'+
'.g-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}'+
'.g-qq{font:400 19px/1.45 var(--font-sans);color:var(--bone);margin:0 0 10px}'+
'.g-q+.g-q{margin-top:26px;padding-top:20px;border-top:1px dashed var(--border)}'+
'.g-cap{font:700 11px/1.5 var(--font-mono);letter-spacing:.16em;text-transform:uppercase;color:var(--mut);margin-top:8px}'+
'.g-stats{display:flex;gap:12px;flex-wrap:wrap;margin:14px 0 0}.g-stat{min-width:110px;border:1px solid var(--border);background:rgba(11,10,9,.55);padding:10px 14px}.g-stat b{display:block;font:400 34px/1 var(--font-head);color:var(--bone)}.g-stat small{font:700 10px/1.3 var(--font-mono);letter-spacing:.16em;text-transform:uppercase;color:var(--mut)}'+
'.g-tbl{width:100%;border-collapse:collapse;margin:10px 0;font-size:15px}.g-tbl th,.g-tbl td{border:1px solid rgba(233,226,208,.25);padding:6px 8px;text-align:left}.g-tbl th{font-weight:700}.g-staff{overflow-x:auto}.g-fbw{overflow-x:auto;-webkit-overflow-scrolling:touch;padding:10px}.g-drill .dv{margin:6px 0 4px}.g-tiles{display:flex;flex-wrap:wrap;gap:8px}'+
'.g-done{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:10px}'+
'@container (max-width:600px){.g-card{padding:22px 16px 18px}.g-body p,.g-body ul{font-size:17px}.g-nav{flex-wrap:wrap}.g-nav .g-next{flex:1 1 100%;order:-1;text-align:center}.g-why{text-align:left}.g-kb{height:130px}.g-glp dl{grid-template-columns:1fr;gap:2px 0}.g-glp dd{margin-bottom:10px}}'+
'@media (hover:hover){.g-sec:hover:not(:disabled),.g-gl:hover{border-color:var(--bone);color:var(--bone)}}'+
'</style>';

var KIND={explain:"Learn",listen:"Watch & listen",try:"Your turn",check:"Quick check",recap:"Recap",practice:"Practice · optional",test:"Lesson test",apply:"Real music",intro:"Start here",finish:"Lesson complete"};
var SECN={learn:"Learn",practice:"Practice",test:"Test",apply:"Apply"};

/* Touch screens keep :hover on the last tapped spot, so a new button appearing there looks "pressed".
   On devices without real hover, strip hover-only style rules (site skin, theme base, ours). */
function noStickyHover(el){try{if(!window.matchMedia||!matchMedia("(hover:none)").matches)return;var R=el.getRootNode?el.getRootNode():document;if(!R||!R.querySelectorAll)return;
 function clean(rules,owner){for(var i=rules.length-1;i>=0;i--){var r=rules[i];if(r.selectorText!==undefined){if(/:hover/.test(r.selectorText))owner.deleteRule(i)}else if(r.cssRules&&!(r.conditionText&&/hover/.test(r.conditionText)))clean(r.cssRules,r)}}
 function run(){var ss=R.styleSheets||[];for(var i=0;i<ss.length;i++){try{clean(ss[i].cssRules,ss[i])}catch(e){}}}
 run();setTimeout(run,0);setTimeout(run,700);window.addEventListener("load",function(){setTimeout(run,0);setTimeout(run,700)});
 if(window.MutationObserver)new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i],t=m.target;if((t&&(t.nodeName==="STYLE"||(t.parentNode&&t.parentNode.nodeName==="STYLE")))||[].some.call(m.addedNodes||[],function(n){return n.nodeName==="STYLE"})){setTimeout(run,0);return}}}).observe(R,{childList:true,subtree:true,characterData:true})}catch(e){}}

function lesson(L){
 var root=$("#g");root.innerHTML=STYLE;noStickyHover(root);
 var KEY="cdg-"+L.id,st={i:0,done:{},seen:{},sec:{}};try{var sv=JSON.parse(localStorage.getItem(KEY)||"null");if(sv&&sv.v===L.v)st=sv}catch(e){}
 st.v=L.v;function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
 var secs=[];L.steps.forEach(function(s){if(secs.indexOf(s.sec)<0)secs.push(s.sec)});
 var top=h("div",{class:"g-top"}),sb=h("div",{class:"g-secs",role:"tablist","aria-label":"Lesson parts"}),gl=h("button",{class:"g-gl",type:"button","aria-expanded":"false"},"Glossary");
 secs.forEach(function(s){var b=h("button",{class:"g-sec",type:"button","data-s":s},SECN[s]+(s==="practice"?"<span class=\"g-opt\"> · optional</span>":""));b.addEventListener("click",function(){var i=L.steps.findIndex(function(x){return x.sec===s});if(i>=0)go(i,true)});sb.appendChild(b)});
 top.appendChild(sb);top.appendChild(gl);root.appendChild(top);
 var meta=h("div",{class:"g-meta"});root.appendChild(meta);
 var meter=h("div",{class:"meter"},"<i></i>");root.appendChild(meter);
 var glp=h("div",{class:"card g-glp"});glp.hidden=true;root.appendChild(glp);
 gl.addEventListener("click",function(){glp.hidden=!glp.hidden;gl.setAttribute("aria-expanded",String(!glp.hidden));if(!glp.hidden)renderGloss()});
 var card=h("div",{class:"card g-card"});root.appendChild(card);
 var cleanup=null;

 function renderGloss(){var ks=[];L.steps.forEach(function(s,i){if(st.seen[i]||i<=st.i)(s.terms||[]).forEach(function(k){if(ks.indexOf(k)<0)ks.push(k)})});
  glp.innerHTML="<h4>Words you've met</h4>"+(ks.length?"<dl>"+ks.map(function(k){var t=L.terms[k];return"<dt>"+t.t+"</dt><dd>"+t.d+"</dd>"}).join("")+"</dl>":"<p>New words show up here as you meet them.</p>")}
 function header(){var s=L.steps[st.i],inSec=L.steps.filter(function(x){return x.sec===s.sec}),k=inSec.indexOf(s)+1;
  meta.innerHTML="<span>"+SECN[s.sec]+" · step "+k+" of "+inSec.length+"</span><span>"+Math.round(100*st.i/(L.steps.length-1))+"% through the lesson</span>";
  $("i",meter).style.width=(100*st.i/(L.steps.length-1))+"%";
  $$(".g-sec",sb).forEach(function(b){var sec=b.dataset.s,first=L.steps.findIndex(function(x){return x.sec===sec});b.classList.toggle("is-cur",sec===s.sec);b.disabled=!(first<=st.i||st.sec[sec]||reachedSec(first));b.classList.toggle("is-done",!!st.sec[sec])})}
 function reachedSec(first){return first<=maxReached()}
 function maxReached(){var m=0;for(var i=0;i<L.steps.length;i++){if(st.seen[i])m=i}return m}
 function go(i,fromTop){if(i<0||i>=L.steps.length)return;if(cleanup){try{cleanup()}catch(e){}cleanup=null}stopAll();
  var prev=L.steps[st.i];if(i>st.i&&prev&&!L.steps.slice(st.i+1,i+1).some(function(x){return x.sec===prev.sec}))st.sec[prev.sec]=1;
  st.i=i;st.seen[i]=1;save();render();if(!glp.hidden)renderGloss();
  var y=card.getBoundingClientRect().top;if(fromTop||y<0||y>innerHeight*.6){var bar=window.document.getElementById("wpadminbar"),ab=bar&&getComputedStyle(bar).position==="fixed"?bar.offsetHeight:0;scrollTo({top:Math.max(0,root.getBoundingClientRect().top+scrollY-ab-16),behavior:"smooth"})}}
 function render(){var s=L.steps[st.i];header();card.innerHTML="";
  card.appendChild(h("span",{class:"g-kind"},KIND[s.kind]||s.kind));
  card.appendChild(h("h3",null,s.title));
  var body=h("div",{class:"g-body"},s.html||"");card.appendChild(body);
  if(s.terms&&s.terms.length&&s.showTerms!==false){var tg=h("div",{class:"g-terms"});s.terms.forEach(function(k){var t=L.terms[k];tg.appendChild(h("div",{class:"g-term"},"<small>New word</small><b>"+t.t+"</b><span>"+t.d+"</span>"+(t.e?"<em>"+t.e+"</em>":"")))});card.appendChild(tg)}
  var task=null,msgEl=null;
  if(s.task!=null){task=h("div",{class:"g-task"},"<small>"+(s.kind==="practice"?"Things to try":"What to do")+"</small>");task.appendChild(h("div",{class:"g-taskb"},!s.task?"":s.task.charAt(0)==="<"?s.task:"<p>"+s.task+"</p>"));card.appendChild(task)}
  var w=h("div",{class:"g-w"});card.appendChild(w);
  msgEl=h("div",{class:"msg g-msg","aria-live":"polite"});msgEl.hidden=true;card.appendChild(msgEl);
  var nav=h("div",{class:"g-nav"}),back=h("button",{class:"cd-button g-back",type:"button"},"← Back"),why=h("span",{class:"g-why"}),next=h("button",{class:"cd-button big g-next",type:"button"},s.nextLabel||(st.i===L.steps.length-1?"Back to the top":"Next →"));
  back.disabled=st.i===0;if(st.i===L.steps.length-1)next.hidden=true;back.addEventListener("click",function(){go(st.i-1)});
  next.addEventListener("click",function(){if(st.i===L.steps.length-1){go(0,true);return}go(st.i+1)});
  nav.appendChild(back);nav.appendChild(why);nav.appendChild(next);card.appendChild(nav);
  function lock(){var need=s.need&&!st.done[st.i];next.disabled=!!need;why.innerHTML=need?(s.needText||"Finish “What to do” above to go on.")+' <button class="g-skip" type="button">Skip</button>':"";var sk=$(".g-skip",why);if(sk)sk.addEventListener("click",function(){st.done[st.i]=2;save();lock()})}
  var ctx={el:w,body:body,
   done:function(){if(!st.done[st.i]){st.done[st.i]=1;save()}lock()},
   isDone:function(){return!!st.done[st.i]},
   task:function(html){if(task)$(".g-taskb",task).innerHTML=html},
   todo:function(items,cur){if(!task)return;$(".g-taskb",task).innerHTML='<ul class="g-todo">'+items.map(function(t,i){return'<li class="'+(i<cur?"ok":i===cur?"cur":"")+'">'+t+"</li>"}).join("")+"</ul>"},
   say:function(html,kind){msgEl.hidden=!html;msgEl.className="msg g-msg"+(kind?" "+kind:"");msgEl.innerHTML=html||""},
   onLeave:function(f){cleanup=f},state:st,save:save,lesson:L};
  if(s.build){try{s.build(ctx)}catch(e){console.error("CD guided step",e)}}
  lock()}
 render();st.seen[st.i]=1;save();
 return{go:go}
}
return{IVN:IVN,accName:accName,spell:spell,MAJ:MAJ,NMIN:NMIN,HMIN:HMIN,MMIN:MMIN,MAJKEYS:MAJKEYS,MINKEYS:MINKEYS,LET:LET,STEP:STEP,midiOf:midiOf,dnOf:dnOf,accSym:accSym,noteName:noteName,contour:contour,staff:staff,fretboard:fretboard,OPEN:OPEN,SNAME:SNAME,click:click,metro:metro,stopMetros:stopMetros,drill:drill,checks:checks,test:test,sequenceOn:sequenceOn,lesson:lesson,tone:tone,note:note,pluck:pluck,playNotes:playNotes,stopAll:stopAll,holdTone:holdTone,keyboard:keyboard,question:question,h:h,$:$,$$:$$,shuffle:shuffle,pick:pick,sleep:sleep,hz:hz,ac:ac,NAMES:NAMES,isBlack:isBlack}
})();
