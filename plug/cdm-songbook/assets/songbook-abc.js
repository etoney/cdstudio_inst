/* Songbook ABC import: converts a single-line ABC tune into Songbook note codes.
   Handles header fields (T C M L K Q R), notes, accidentals, octaves, lengths, rests, ties,
   broken rhythm (> <), bar lines, repeats (|: :| ::) and first/second endings.
   Chords [CEG] and triplets (3abc) are kept; grace notes and decorations are dropped. */
(function(){
"use strict";
const TONIC={C:0,G:1,D:2,A:3,E:4,B:5,'F#':6,'C#':7,F:-1,Bb:-2,Eb:-3,Ab:-4,Db:-5,Gb:-6,Cb:-7,'G#':8,'D#':9,'A#':10,Fb:-8};
const MODE={'':0,maj:0,ion:0,mix:-1,dor:-2,m:-3,min:-3,aeo:-3,phr:-4,loc:-5,lyd:1};
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const ORDER_SH='FCGDAEB',ORDER_FL='BEADGCF';
const ALLOWED=[[4,'w'],[3,'h.'],[2,'h'],[1.5,'q.'],[1,'q'],[.75,'e.'],[.5,'e'],[.375,'s.'],[.25,'s']];
const TYPE_METER={reel:'4/4',hornpipe:'4/4',barndance:'4/4',strathspey:'4/4',jig:'6/8',slide:'12/8','slip jig':'9/8',polka:'2/4',waltz:'3/4',mazurka:'3/4','three-two':'3/2',march:'4/4'};
const TYPE_BPM={reel:70,hornpipe:66,barndance:70,strathspey:56,jig:72,slide:80,'slip jig':66,polka:84,waltz:110,mazurka:110,'three-two':60,march:80};

function parseKey(k){
  k=String(k||'C').trim();
  const m=/^([A-G])([#b]?)\s*([A-Za-z]*)/.exec(k);if(!m)return {fifths:0,minor:false};
  const t=m[1]+m[2],mode=m[3].toLowerCase(),mk=mode.startsWith('maj')?'maj':mode.startsWith('min')?'min':mode.slice(0,3)==='m'?'m':mode.slice(0,3);
  let f=(TONIC[t]||0)+(MODE[mk in MODE?mk:(mode==='m'?'m':'')]||0);
  if(f>7)f-=12;if(f<-7)f+=12;
  return {fifths:f,minor:['m','min','aeo'].includes(mk)};
}
function keyAcc(f){const a={C:0,D:0,E:0,F:0,G:0,A:0,B:0};if(f>0)ORDER_SH.slice(0,f).split('').forEach(l=>a[l]=1);if(f<0)ORDER_FL.slice(0,-f).split('').forEach(l=>a[l]=-1);return a;}
function frac(s){if(!s)return null;const m=/^(\d+)\/(\d+)$/.exec(s.trim());return m?+m[1]/+m[2]:null;}

function convert(abc,opt){
  opt=opt||{};
  const warn=new Set(),info={title:opt.title||'',composer:'',meter:opt.meter||'',unit:opt.unit||'',key:opt.key||'',rhythm:opt.type||'',bpm:null};
  let body=[];
  String(abc).replace(/\r/g,'').split('\n').forEach(line=>{
    const h=/^([A-Za-z]):\s*(.*)$/.exec(line);
    if(h&&!/^[a-gA-G]:\|/.test(line)&&'|'!==h[2][0]){
      const f=h[1],v=h[2].trim();
      if(f==='T'&&!info.title)info.title=v;else if(f==='C'&&!info.composer)info.composer=v;
      else if(f==='M'&&!opt.meter)info.meter=v;else if(f==='L'&&!opt.unit)info.unit=v;
      else if(f==='K'&&!opt.key)info.key=v;else if(f==='R'&&!info.rhythm)info.rhythm=v;
      else if(f==='Q'){const q=/(\d+)\s*$/.exec(v);if(q)info.bpm=+q[1];}
      return;
    }
    body.push(line.replace(/%.*$/,''));
  });
  let meter=info.meter||TYPE_METER[(info.rhythm||'').toLowerCase()]||'4/4';
  if(meter==='C')meter='4/4';if(meter==='C|')meter='2/2';
  const mf=frac(meter)||1;
  const unit=frac(info.unit)||(mf<.75?1/16:1/8);
  const key=parseKey(info.key);
  let kacc=keyAcc(key.fifths);
  const src=body.join('\n');

  const bars=[];let cur={notes:[],startRep:false,endRep:false,ending:0},curEnding=0;
  let carry={},last=null,broken=0,tuplet=null;
  const closeBar=(tok)=>{
    const endRep=/^:/.test(tok),startRep=/:$/.test(tok)||/:\d*$/.test(tok)&&false,dbl=/\|\||\|\]|\[\|/.test(tok);
    const sr=/:$/.test(tok.replace(/\d+$/,''))&&!/^:+$/.test(tok)||tok==='::'||/\|:/.test(tok);
    if(cur.notes.length){cur.endRep=cur.endRep||endRep;bars.push(cur);}
    else if(endRep&&bars.length)bars[bars.length-1].endRep=true;
    const keepStart=!cur.notes.length&&cur.startRep;
    const d=/(\d)$/.exec(tok);
    if(endRep||dbl||sr)curEnding=0;
    if(d)curEnding=+d[1];
    cur={notes:[],startRep:sr||keepStart,endRep:false,ending:curEnding};carry={};
  };
  const pushNote=(n)=>{
    if(tuplet&&tuplet.left>0){n.dur*=tuplet.ratio;if(tuplet.p===3)n.trip=true;tuplet.notes.push(n);tuplet.left--;
      if(!tuplet.left)tuplet=null;}
    if(broken&&last){const r=broken>0?broken:-broken;const big=r===1?1.5:1.75,small=r===1?.5:.25;
      if(broken>0){last.dur*=big;n.dur*=small;}else{last.dur*=small;n.dur*=big;}broken=0;}
    cur.notes.push(n);last=n;
  };
  const readLen=(s,i)=>{
    let m=/^(\d*)(\/*)(\d*)/.exec(s.slice(i));let num=m[1]?+m[1]:1,den=1;
    if(m[2]){den=m[3]?+m[3]:Math.pow(2,m[2].length);if(m[2].length>1&&!m[3])den=Math.pow(2,m[2].length);}
    return {len:num/den,next:i+m[0].length};
  };
  let i=0,tid=0;
  while(i<src.length){
    const c=src[i];
    if(c===' '||c==='\n'||c==='\t'||c==='\\'||c==='`'||c==='$'||c==='y'){i++;continue;}
    if(c==='"'){const j=src.indexOf('"',i+1);i=j<0?src.length:j+1;continue;}
    if(c==='!'||c==='+'){const j=src.indexOf(c,i+1),nl=src.indexOf('\n',i+1);if(j>0&&(nl<0||j<nl)&&/^[\w.<>()\-]+$/.test(src.slice(i+1,j))){i=j+1;}else i++;continue;}
    if(c==='{'){const j=src.indexOf('}',i);i=j<0?src.length:j+1;continue;}
    if(c==='('){if(/\d/.test(src[i+1]||'')){const m=/^\((\d)(?::(\d*))?(?::(\d*))?/.exec(src.slice(i));const p=+m[1];const q={2:3,3:2,4:3,6:2,8:3}[p]||2;
        tuplet={id:++tid,p,left:+(m[3]||p),ratio:q/p,notes:[]};if(p!==3&&p!==2)warn.add('Tuplets other than triplets were written as the nearest plain lengths.');i+=m[0].length;}else i++;continue;}
    if(c===')'||c==='.'||c==='~'||/[HIJLMNOPQRSTUVWuv]/.test(c)&&!/[A-G]/.test(c)){i++;continue;}
    if(c==='-'){if(last)last.tie=true;i++;continue;}
    if(c==='>'||c==='<'){let n=0;while(src[i]===c){n++;i++;}broken=c==='>'?n:-n;continue;}
    if(c==='['&&/[A-Za-z]:/.test(src.slice(i+1,i+3))){const j=src.indexOf(']',i);const f=src[i+1],v=src.slice(i+3,j).trim();
      if(f==='K'){const k=parseKey(v);if(k.fifths!==key.fifths)warn.add('The key changes partway through; the app shows one key signature.');kacc=keyAcc(k.fifths);}
      if(f==='M'&&v!==meter)warn.add('The time signature changes partway through.');
      i=j<0?src.length:j+1;continue;}
    if(c==='|'||c===':'||(c==='['&&/[|\d]/.test(src[i+1]||''))){
      const m=/^[\[|:\]]+(\s*\d([,-]\d)*)?|^\[\d/.exec(src.slice(i));let tok=m?m[0]:c;
      if(tok.length>1&&tok.endsWith('[')&&!/[|\d]/.test(src[i+tok.length]||''))tok=tok.slice(0,-1);
      if(tok==='['){i++;continue;}
      if(/^\[\d/.test(tok)&&!/\|/.test(tok)){curEnding=+tok[1];cur.ending=curEnding;i+=tok.length;continue;}
      closeBar(tok.replace(/\s+/g,''));i+=tok.length;continue;}
    if(c==='['){ // chord
      const j=src.indexOf(']',i);const inner=src.slice(i+1,j);const ch=[];let il='';
      const re=/([_^=]*)([A-Ga-g])([',]*)(\d*\/*\d*)/g;let mm;
      while((mm=re.exec(inner))){const n=mkNote(mm[1],mm[2],mm[3]);applyAcc(n);ch.push(n);if(ch.length===1)il=mm[4];}
      i=j+1;const L=readLen(src,i);i=L.next;
      if(ch.length){const f=il?readLen(il,0).len:1;const n=ch.length===1?ch[0]:{chord:ch,midi:Math.max(...ch.map(x=>x.midi))};n.dur=unit*4*f*L.len;pushNote(n);}
      continue;}
    if(c==='^'||c==='_'||c==='='||/[A-Ga-g]/.test(c)){
      const m=/^([_^=]*)([A-Ga-g])([',]*)/.exec(src.slice(i));if(!m){i++;continue;}
      i+=m[0].length;const L=readLen(src,i);i=L.next;
      const n=mkNote(m[1],m[2],m[3]);n.dur=unit*4*L.len;applyAcc(n);pushNote(n);continue;}
    if(c==='z'||c==='x'){i++;const L=readLen(src,i);i=L.next;pushNote({rest:true,dur:unit*4*L.len});continue;}
    if(c==='Z'||c==='X'){i++;const m=/^\d*/.exec(src.slice(i));i+=m[0].length;const n=+(m[0]||1);
      for(let k=0;k<n;k++){cur.notes.push({rest:true,dur:mf*4});if(k<n-1)closeBar('|');}continue;}
    i++;
  }
  if(cur.notes.length)bars.push(cur);
  function mkNote(acc,letter,oct){
    const up=letter===letter.toLowerCase();const L=letter.toUpperCase();
    let o=up?5:4;for(const ch of oct)o+=ch==="'"?1:-1;
    let a=null;if(acc){a=0;for(const ch of acc)a+=ch==='^'?1:ch==='_'?-1:0;}
    return {letter:L,oct:o,expl:a};
  }
  function applyAcc(n){const k=n.letter+n.oct;
    if(n.expl!=null){carry[k]=n.expl;n.acc=n.expl;}else n.acc=(k in carry)?carry[k]:kacc[n.letter];
    n.midi=(n.oct+1)*12+PC[n.letter]+n.acc;}

  // unroll repeats and endings
  const seq=[];let start=0,pass=1;const jumped=new Set();
  for(let b=0,guard=0;b<bars.length&&guard<5000;guard++){
    const bar=bars[b];
    if(bar.startRep&&pass===1)start=b;
    const skip=bar.ending>0&&bar.ending!==pass;
    if(!skip)seq.push(bar);
    if(!skip&&bar.endRep&&!jumped.has(b)){jumped.add(b);pass=2;b=start;continue;}
    if(pass===2){const leaving=bar.ending===2&&!(bars[b+1]&&bars[b+1].ending===2);
      if((!skip&&bar.endRep&&jumped.has(b)&&!bar.ending)||leaving){pass=1;start=b+1;}}
    b++;
  }

  // octave placement for guitar (sounding range E2=40 .. about E5=76 for comfort)
  const all=[].concat(...[].concat(...seq.map(b=>b.notes)).filter(n=>!n.rest).map(n=>n.chord||[n]));
  if(!all.length)return {ok:false,error:'No notes found in the ABC.',warnings:[...warn]};
  const lo=Math.min(...all.map(n=>n.midi)),hi=Math.max(...all.map(n=>n.midi));
  let shift=0;
  if(opt.shift!=null)shift=opt.shift;
  else{if(hi>72&&lo-12>=40)shift=-12;else if(lo<40&&hi+12<=84)shift=12;}
  if(lo+shift<40||hi+shift>88)warn.add('Some notes are outside the guitar’s range; try another octave.');

  // durations -> codes (split into tied pieces when needed)
  const pieces=d=>{const out=[];let r=d;let g=0;
    while(r>1e-6&&g++<16){let p=ALLOWED.find(a=>a[0]<=r+1e-6);if(!p){warn.add('Very short notes (32nds) were lengthened.');p=ALLOWED[ALLOWED.length-1];out.push(p);break;}out.push(p);r-=p[0];}
    return out;};
  const spell=n=>{const m=n.midi+shift;let oct=Math.floor(m/12)-1,letter=n.letter,acc=n.acc;
    if(Math.abs(acc)>1){const names=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];const nm=names[((m%12)+12)%12];letter=nm[0];acc=nm[1]==='#'?1:nm[1]==='b'?-1:0;}
    else{oct=n.oct+shift/12;}
    return letter+(acc===1?'#':acc===-1?'b':'')+(oct+1);};   // +1: guitar music is written an octave above sounding pitch
  const TRI=[[4/3,'h3'],[2/3,'q3'],[1/3,'e3'],[1/6,'s3']];
  const out=seq.map(bar=>bar.notes.map(n=>{
    const tc=n.trip&&TRI.find(t=>Math.abs(t[0]-n.dur)<1e-6);
    const ps=tc?[[tc[0],tc[1]]]:pieces(n.dur);
    if(n.rest)return ps.map(p=>'r/'+p[1]).join(' ');
    const pn=n.chord?n.chord.slice().sort((a,b)=>a.midi-b.midi).map(spell).filter((x,k,arr)=>arr.indexOf(x)===k).join('+'):spell(n);
    return ps.map((p,k)=>pn+'/'+p[1]+((k<ps.length-1||n.tie)?'~':'')).join(' ');
  }).join(' ')).filter(Boolean);
  // a tie to a different pitch (slur written as tie) is dropped
  const notes=window.CDMSongbookCore.fixTies(out.join(' | '));
  const [mn,md]=meter.split('/').map(Number);
  return {ok:true,notes,ts:[mn,md],key:key.fifths,minor:key.minor,title:info.title,composer:info.composer,
    bpm:info.bpm||TYPE_BPM[(info.rhythm||'').toLowerCase()]||null,shift,warnings:[...warn]};
}
window.CDMSongbookABC={convert,parseKey,TYPE_METER,TYPE_BPM};
})();
