/* Songbook core: song format, parsing, fingering and checks. Shared by the app and the admin screen. */
(function(){
"use strict";
const LEVELS=['','Beginner','Intermediate','Advanced'];
const KEYNAMES={'-7':'C♭ major / A♭ minor','-6':'G♭ major / E♭ minor','-5':'D♭ major / B♭ minor','-4':'A♭ major / F minor','-3':'E♭ major / C minor','-2':'B♭ major / G minor','-1':'F major / D minor','0':'C major / A minor','1':'G major / E minor','2':'D major / B minor','3':'A major / F♯ minor','4':'E major / C♯ minor','5':'B major / G♯ minor','6':'F♯ major / D♯ minor','7':'C♯ major / A♯ minor'};
const CATS={classical:'Classical',folk:'Folk & Traditional',holiday:'Hymns & Holiday',kids:'Children’s Songs'};

const DUR={w:4,h:2,q:1,e:.5,s:.25};
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const LI={C:0,D:1,E:2,F:3,G:4,A:5,B:6};
const OPEN=[64,59,55,50,45,40];              // sounding MIDI, string 1 (high E) .. string 6 (low E)
const NAMES=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];

function keyAccs(k){
  const a={C:0,D:0,E:0,F:0,G:0,A:0,B:0};
  if(k>0)'FCGDAEB'.slice(0,k).split('').forEach(l=>a[l]=1);
  if(k<0)'BEADGCF'.slice(0,-k).split('').forEach(l=>a[l]=-1);
  return a;
}
function beatUnit(ts){return ts[1]===8?(ts[0]%3===0&&ts[0]>3?1.5:.5):4/ts[1];}
function barLen(ts){return ts[0]*4/ts[1];}

/* Note format
   Tokens are Pitch/Length. A "3" after the length makes it a triplet (E4/e3: three in the time of two). Chords join pitches with "+": E3+B3+G4/q. "r" is a rest, "x" a hidden rest
   (used to fill space in the second voice). "|" between bars. A lone "&" starts a second voice
   (bass, stems down), written with the same bars as the first. */
function parsePitch(p,tok){
  const m=/^([A-G])(#|b|n)?(\d)$/.exec(p);if(!m)throw new Error('bad pitch '+tok);
  const o={letter:m[1],acc:m[2]==='#'?1:m[2]==='b'?-1:0,oct:+m[3]};
  o.wm=(o.oct+1)*12+PC[o.letter]+o.acc;o.sm=o.wm-12;o.step=o.oct*7+LI[o.letter];return o;
}
function parseVoice(txt,v){
  const bars=[[]];
  txt.trim().split(/\s+/).filter(Boolean).forEach(tok=>{
    if(tok==='|'){bars.push([]);return;}
    const sl=tok.lastIndexOf('/');if(sl<1)throw new Error('bad note '+tok);
    const p=tok.slice(0,sl);let d=tok.slice(sl+1),tie=false;
    if(d.endsWith('~')){tie=true;d=d.slice(0,-1);}
    let trip=false;if(d.endsWith('3')){trip=true;d=d.slice(0,-1);}
    const dot=d.endsWith('.');const code=d.replace('.','');
    if(!(code in DUR)||d.length>2||(dot&&trip))throw new Error('bad duration '+tok);
    const e={voice:v,dur:DUR[code]*(dot?1.5:1)*(trip?2/3:1),code,dot,tie,trip,ps:[]};
    if(p==='r')e.rest=true;
    else if(p==='x'){e.rest=true;e.hidden=true;}
    else{
      const seen={};
      p.split('+').forEach(q=>{const o=parsePitch(q,tok);if(!seen[o.wm]){seen[o.wm]=1;e.ps.push(o);}});
      if(e.ps.length>6)throw new Error('more than six notes at once: '+tok);
      e.ps.sort((a,b)=>a.step-b.step||a.wm-b.wm);
    }
    bars[bars.length-1].push(e);
  });
  if(bars.length>1&&!bars[bars.length-1].length)bars.pop();
  return bars;
}
function parseSong(song){
  const parts=String(song.n||'').split(/(?:^|\s)&(?:\s|$)/);
  if(parts.length>2)throw new Error('only two voices are supported');
  const vb=parts.map((t,v)=>parseVoice(t,v)).filter((b,v)=>v===0||b.some(x=>x.length));
  if(!vb[0].some(b=>b.length))throw new Error('No notes.');
  const nb=Math.max(...vb.map(b=>b.length));
  const warnings=[];
  if(vb[1]&&vb[1].length!==vb[0].length)warnings.push(`Voice 2 has ${vb[1].length} bars and voice 1 has ${vb[0].length}.`);
  vb.forEach(b=>{while(b.length<nb)b.push([]);});
  const blen=b=>b.reduce((a,e)=>a+e.dur,0);
  const barLens=[];for(let i=0;i<nb;i++)barLens.push(Math.max(...vb.map(b=>blen(b[i]))));
  const barStarts=[];{let p=0;barLens.forEach(l=>{barStarts.push(p);p+=l;});}
  const total=barStarts[nb-1]+barLens[nb-1];
  const events=[];
  vb.forEach((bars,v)=>{let prev=null;bars.forEach((b,bi)=>{let pos=barStarts[bi];b.forEach(e=>{
    e.bar=bi;e.start=pos;pos+=e.dur;e.idx=events.length;events.push(e);
    e.ps.forEach(p=>{const q=prev&&prev.tie&&!prev.rest?prev.ps.find(x=>x.wm===p.wm):null;p.tc=!!q;p.prev=q||null;if(q)q.next=p;});
    e.prev=prev;if(prev)prev.nextE=e;prev=e;e.solo=b.length===1;});});});
  // triplet groups: consecutive triplet notes in a voice that add up to a plain value (3 in the time of 2)
  const tups=[];
  vb.forEach(bars=>bars.forEach(b=>{let g=[],cum=0,mn=9;const close=()=>{if(g.length){tups.push(g);g.forEach(x=>x.tup=g);}g=[];cum=0;mn=9;};
    b.forEach(e=>{if(!e.trip){close();return;}g.push(e);cum+=e.dur;mn=Math.min(mn,e.dur);
      if([.5,1,2,4].some(x=>Math.abs(cum-x)<1e-6)&&cum>=3*mn-1e-6)close();});close();}));
  // columns: one per onset in each bar
  const cols=[];
  for(let bi=0;bi<nb;bi++){
    const evs=events.filter(e=>e.bar===bi&&!e.hidden);const ts=[...new Set(evs.map(e=>+e.start.toFixed(6)))].sort((a,b)=>a-b);
    if(!ts.length)ts.push(+barStarts[bi].toFixed(6));
    ts.forEach((t,k)=>cols.push({t,bar:bi,end:k+1<ts.length?ts[k+1]:barStarts[bi]+barLens[bi],ev:evs.filter(e=>Math.abs(e.start-t)<1e-6)}));
  }
  cols.forEach((c,i)=>{c.i=i;c.ev.forEach(e=>e.col=i);c.attack=[].concat(...c.ev.map(e=>e.ps.filter(p=>!p.tc)));});
  // accidentals in time order, shared by both voices
  const ka=keyAccs(song.key);
  for(let bi=0;bi<nb;bi++){const st={};cols.filter(c=>c.bar===bi).forEach(c=>{
    const ps=[].concat(...c.ev.map(e=>e.ps));
    ps.forEach(p=>{const k=p.letter+p.oct,cur=(k in st)?st[k]:ka[p.letter];p.showAcc=(!p.tc&&p.acc!==cur)?p.acc:null;});
    ps.forEach(p=>{st[p.letter+p.oct]=p.acc;});});}
  // full sounding length of each attacked note (through ties)
  events.forEach(e=>e.ps.forEach(p=>{if(p.tc)return;let d=e.dur,q=p,ee=e;while(q.next){ee=ee.nextE;d+=ee.dur;q=q.next;}p.len=d;}));
  // legacy-shaped bars (event indexes) for counting
  const bars=[];for(let bi=0;bi<nb;bi++)bars.push(events.filter(e=>e.bar===bi&&e.voice===0).map(e=>e.idx));
  return {events,notes:events,cols,bars,barStarts,barLens,total,nv:vb.length,warnings,tups};
}

/* Choose a string and fret for every note. Notes sounding together get different strings and a
   shape the hand can hold; between shapes, low frets and small hand shifts are preferred. */
function finger(P){
  if(Array.isArray(P))throw new Error('finger() now takes the parsed song');
  const ev=P.events;let uid=0;
  ev.forEach(e=>e.ps.forEach(p=>{p.root=p.tc&&p.prev?p.prev.root:++uid;}));
  P.events.forEach(e=>e.ps.forEach(p=>{if(p.sm<40||p.sm>OPEN[0]+19)throw new Error('note out of guitar range: '+p.wm);}));
  // what sounds at each column: attacks plus notes still held from earlier
  const steps=P.cols.map(c=>{
    const set=[];ev.forEach(e=>{if(e.rest||e.start>c.t+1e-6||e.start+e.dur<=c.t+1e-6)return;e.ps.forEach(p=>set.push(p));});
    const by={};set.forEach(p=>{if(!by[p.sm])by[p.sm]=p;});   // unison in two voices = one string
    return {c,ps:Object.values(by).sort((a,b)=>b.sm-a.sm)};
  }).filter(x=>x.ps.length);
  P.fingerWarn=[];
  const node=a=>{let v=0,fr=a.filter(x=>x.f>0).map(x=>x.f);a.forEach(x=>{v+=x.f*.18+(x.f>12?2:0);});
    if(fr.length){const sp=Math.max(...fr)-Math.min(...fr);v+=sp*.3+(sp>4?3:0);}return v;};
  const shapes=(ps,maxSpan,maxF)=>{
    const out=[],cur=[];
    (function go(i,minS){
      if(out.length>400)return;
      if(i===ps.length){out.push(cur.slice());return;}
      for(let s=minS;s<6;s++){const f=ps[i].sm-OPEN[s];if(f<0||f>maxF)continue;
        cur.push({s,f,root:ps[i].root});
        const fr=cur.filter(x=>x.f>0).map(x=>x.f);
        if(!fr.length||Math.max(...fr)-Math.min(...fr)<=maxSpan)go(i+1,s+1);
        cur.pop();}
    })(0,0);
    return out;
  };
  const cand=steps.map(st=>{
    let c=shapes(st.ps,4,15);if(!c.length)c=shapes(st.ps,6,19);
    if(!c.length){P.fingerWarn.push(`Bar ${st.c.bar+1}: these notes can’t all be held at once on a guitar.`);
      c=[st.ps.map(p=>{let best=null;OPEN.forEach((o,s)=>{const f=p.sm-o;if(f>=0&&f<=19&&(!best||f<best.f))best={s,f,root:p.root};});return best;})];}
    return c.map(a=>({a,v:node(a)})).sort((x,y)=>x.v-y.v).slice(0,40);
  });
  const pos=a=>{const fr=a.filter(x=>x.f>0).map(x=>x.f);return fr.length?Math.min(...fr):null;};
  const trans=(A,B)=>{
    let cost=0;
    B.forEach(b=>{const o=A.find(x=>x.root===b.root);if(o&&(o.s!==b.s))cost+=30;});
    cost+=Math.abs(A[0].s-B[0].s)*.06;
    const pa=pos(A),pb=pos(B);if(pa==null||pb==null)return cost+.15;
    const d=Math.abs(pa-pb);return cost+(d<=3?d*.25:1+(d-3)*1.1);
  };
  if(!cand.length)return;
  const best=[cand[0].map(c=>({v:c.v,p:-1}))];
  for(let k=1;k<cand.length;k++)best.push(cand[k].map(c=>{let bv=1e9,bp=0;cand[k-1].forEach((pc,j)=>{const v=best[k-1][j].v+trans(pc.a,c.a);if(v<bv){bv=v;bp=j;}});return {v:bv+c.v,p:bp};}));
  let k=cand.length-1,j=best[k].reduce((a,c,i,arr)=>c.v<arr[a].v?i:a,0);
  const pick={};
  for(;k>=0;k--){cand[k][j].a.forEach(x=>{pick[x.root]=x;});j=best[k][j].p;}
  // a note keeps the string chosen where it was struck (the earliest column wins)
  ev.forEach(e=>e.ps.forEach(p=>{const x=pick[p.root];if(x){p.s=x.s;p.f=x.f;}else{OPEN.forEach((o,s)=>{const f=p.sm-o;if(p.s==null&&f>=0&&f<=19){p.s=s;p.f=f;}});}}));
}
/* Drop "~" when the next sound in that voice shares no pitch (a slur written as a tie). */
function fixTies(txt){
  return String(txt).split(/(\s&\s)/).map(part=>{
    const t=part.split(/(\s+)/);const idx=[];t.forEach((x,i)=>{if(/\//.test(x))idx.push(i);});
    idx.forEach((i,k)=>{if(!t[i].endsWith('~'))return;const nx=idx[k+1];
      const ps=x=>x.slice(0,x.lastIndexOf('/')).split('+');
      if(nx==null||!ps(t[nx]).some(p=>ps(t[i]).includes(p)))t[i]=t[i].slice(0,-1);});
    return t.join('');}).join('');
}

/* Check a song record. Returns {ok, errors[], warnings[], stats} */
function checkSong(s){
  const res={ok:false,errors:[],warnings:[],stats:null};
  let P;
  try{P=parseSong(s);finger(P);}catch(e){res.errors.push(e.message);return res;}
  res.warnings.push(...P.warnings,...P.fingerWarn);
  const L=barLen(s.ts);
  P.barLens.forEach((len,i)=>{
    if(Math.abs(len-L)>1e-6&&!(i===0&&len<L)&&!(i===P.barLens.length-1&&len<L))res.warnings.push(`Bar ${i+1} has ${+(len/L*s.ts[0]).toFixed(2)} beats instead of ${s.ts[0]}.`);});
  if(P.nv>1)P.barLens.forEach((len,i)=>{[0,1].forEach(v=>{const l=P.events.filter(e=>e.voice===v&&e.bar===i).reduce((a,e)=>a+e.dur,0);
    if(l&&Math.abs(l-len)>1e-6)res.warnings.push(`Bar ${i+1}: voice ${v+1} is ${+(l/L*s.ts[0]).toFixed(2)} beats long.`);});});
  const pl=[].concat(...P.events.map(e=>e.ps));
  if(!pl.length){res.errors.push('No notes.');return res;}
  const frets=pl.map(n=>n.f),wm=pl.map(n=>n.wm),evs=P.events.filter(e=>!e.hidden);
  res.stats={bars:P.barLens.length,notes:pl.filter(n=>!n.tc).length,maxFret:Math.max(...frets),
    low:Math.min(...wm),high:Math.max(...wm),voices:P.nv,
    chords:P.cols.filter(c=>c.attack.length>1).length/Math.max(1,P.cols.length),
    triplets:evs.filter(n=>n.trip).length,
    sixteenths:evs.filter(n=>n.dur<.5&&!n.trip).length/Math.max(1,evs.length),
    eighths:evs.filter(n=>n.dur<1).length/Math.max(1,evs.length),
    accidentals:pl.filter(n=>n.showAcc!=null).length};
  res.ok=true;return res;
}
/* Suggested level from the notes */
function guessLevel(s,stats){
  if(!stats)return 2;
  if(stats.sixteenths>.15||stats.maxFret>7||stats.bars>40||Math.abs(s.key)>3)return 3;
  if(stats.voices>1&&(stats.maxFret>5||stats.chords>.4))return 3;
  if(stats.eighths<.5&&stats.sixteenths===0&&stats.maxFret<=4&&stats.accidentals<=2&&Math.abs(s.key)<=1&&stats.voices<2&&stats.chords<.1)return 1;
  return 2;
}
function midiName(m){return ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][m%12]+(Math.floor(m/12)-1);}
/* Song record (database row) -> app song object */
function fromRow(r){return {id:r.slug,t:r.title,c:r.composer||'',y:r.year||'',lvl:+r.level||1,cat:r.style||'folk',key:+r.key_fifths||0,
  ts:String(r.ts||'4/4').split('/').map(Number),bpm:+r.bpm||80,about:r.about||'',n:r.notes||''};}
window.CDMSongbookCore={LEVELS,KEYNAMES,CATS,DUR,NAMES,OPEN,keyAccs,beatUnit,barLen,parseSong,finger,checkSong,fixTies,guessLevel,midiName,fromRow};
})();
