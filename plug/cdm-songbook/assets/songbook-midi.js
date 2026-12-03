/* Songbook MIDI import: turns a Standard MIDI File (such as Mutopia's) into Songbook note codes.
   Modes: "two" (default) keeps everything as two voices, the bass line with stems down and the rest
   (melody and chords) with stems up; "chords" keeps every note in one voice; "melody" keeps only the
   top line. Timing is snapped to sixteenths or, beat by beat, to triplets; notes that cross a bar line are tied. */
(function(){
"use strict";
const SH=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FL=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];

function read(bytes){
  let p=0;const u8=()=>bytes[p++],u16=()=>(bytes[p++]<<8)|bytes[p++],u32=()=>((bytes[p++]<<24)|(bytes[p++]<<16)|(bytes[p++]<<8)|bytes[p++])>>>0;
  const str=n=>{let s='';for(let i=0;i<n;i++)s+=String.fromCharCode(bytes[p++]);return s;};
  const vlq=()=>{let v=0,b;do{b=bytes[p++];v=(v<<7)|(b&127);}while(b&128&&p<bytes.length);return v;};
  if(str(4)!=='MThd')throw new Error('Not a MIDI file.');
  const hl=u32(),fmt=u16(),ntr=u16(),div=u16();p+=hl-6;
  if(div&0x8000)throw new Error('SMPTE-timed MIDI files are not supported.');
  const tracks=[],meta={ts:null,key:null,tempo:null};
  for(let t=0;t<ntr&&p<bytes.length;t++){
    if(str(4)!=='MTrk'){break;}
    const len=u32(),end=p+len;let tick=0,run=0,name='';const on={},notes=[];
    while(p<end){
      tick+=vlq();let st=bytes[p];
      if(st&0x80)p++;else st=run;
      if(st===0xFF){const ty=u8(),l=vlq(),d=bytes.slice(p,p+l);p+=l;
        if(ty===0x03)name=String.fromCharCode(...d);
        else if(ty===0x58&&!meta.ts)meta.ts=[d[0],Math.pow(2,d[1])];
        else if(ty===0x59&&meta.key==null){meta.key=(d[0]>127?d[0]-256:d[0]);meta.minor=!!d[1];}
        else if(ty===0x51&&!meta.tempo)meta.tempo=(d[0]<<16)|(d[1]<<8)|d[2];
        continue;}
      if(st===0xF0||st===0xF7){const l=vlq();p+=l;continue;}
      run=st;const hi=st&0xF0;
      if(hi===0x90||hi===0x80){const n=u8(),v=u8(),k=(st&15)+':'+n;
        if(hi===0x90&&v>0){(on[k]=on[k]||[]).push(tick);}
        else{const s=(on[k]||[]).shift();if(s!=null&&tick>s)notes.push({s,e:tick,m:n,ch:st&15});}}
      else if(hi===0xC0||hi===0xD0)p+=1;else p+=2;
    }
    p=end;
    if(notes.length)tracks.push({name:name||('Track '+(tracks.length+1)),notes});
  }
  return {div,fmt,tracks,meta};
}

function convert(bytes,opt){
  opt=opt||{};
  const M=read(bytes),warn=[];
  if(!M.tracks.length)return {ok:false,error:'No notes in this MIDI file.'};
  const use=opt.track!=null&&opt.track!=='all'?[M.tracks[+opt.track]].filter(Boolean):M.tracks;
  let notes=[].concat(...use.map(t=>t.notes)).sort((a,b)=>a.s-b.s||b.m-a.m);
  // Timing grid: 12 steps per quarter. Each beat uses straight sixteenths (step 3), eighth-note
  // triplets (step 4) or sixteenth-note triplets (step 2), whichever fits its notes best.
  const Q=M.div,G=new Map();
  {const by=new Map();notes.forEach(n=>{const b=Math.floor(n.s/Q+1e-9);(by.get(b)||by.set(b,[]).get(b)).push(n.s/Q-b);});
   const err=(offs,st)=>offs.reduce((a,o)=>{const u=o*12/st;return a+Math.abs(u-Math.round(u))*st;},0);
   by.forEach((offs,b)=>{const e3=err(offs,3),e4=err(offs,4),e2=err(offs,2),mn=Math.min(e3,e4,e2);
     G.set(b,e3<=mn+.2?3:e4<=mn+.2?4:2);});}
  const stepAt=u=>G.get(Math.floor(u/12+1e-9))||3;
  const q=t=>{const b=Math.floor(t/Q+1e-9),st=G.get(b)||3;return b*12+Math.round((t/Q-b)*12/st)*st;};
  let offGrid=false;
  notes=notes.map(n=>{const s=q(n.s);if(Math.abs((n.s/Q)*12-s)>.6)offGrid=true;return {s,e:Math.max(s+stepAt(s),q(n.e)),m:n.m};}).filter(n=>n.e>n.s);
  if(offGrid)warn.push('Some ornaments or very short notes were moved to the nearest beat division.');
  if([...G.values()].some(v=>v!==3))warn.push('Triplets were found and written as triplets.');
  {const seen=new Set();notes=notes.filter(n=>{const k=n.s+':'+n.m;if(seen.has(k))return false;seen.add(k);return true;});}
  let mode=opt.mode||'two';if(mode==='all')mode='chords';
  // group notes into sequential events: [{s,d,ms:[midi..]}]
  const chordsOf=list=>{
    const by=new Map();list.forEach(n=>{(by.get(n.s)||by.set(n.s,[]).get(n.s)).push(n);});
    const on=[...by.keys()].sort((a,b)=>a-b);
    return on.map((t,i)=>{let g=by.get(t).sort((a,b)=>a.m-b.m);if(g.length>6)g=g.slice(-6);
      const nx=on[i+1],end=Math.max(...g.map(n=>n.e));return {s:t,d:Math.min(end,nx!=null?nx:end)-t,ms:g.map(n=>n.m)};});
  };
  let voices;
  if(mode==='melody'){
    const byOn=new Map();notes.forEach(n=>{const c=byOn.get(n.s);if(!c||n.m>c.m)byOn.set(n.s,n);});
    let line=[...byOn.values()].sort((a,b)=>a.s-b.s);
    const keep=line.filter(n=>!notes.some(o=>o.m>n.m&&o.s<n.s&&o.e>n.s));
    if(keep.length>=line.length*.3)line=keep;
    voices=[line.map((n,i)=>{const nx=line[i+1];return {s:n.s,d:Math.min(n.e,nx?nx.s:n.e)-n.s,ms:[n.m]};})];
  }else{
    let bass=[];
    if(mode==='two'){
      const byOn=new Map();notes.forEach(n=>{const c=byOn.get(n.s);if(!c||n.m<c.m)byOn.set(n.s,n);});
      bass=[...byOn.values()].filter(L=>!notes.some(o=>o.m<L.m&&o.s<L.s&&o.e>L.s)&&notes.some(o=>o!==L&&o.m>L.m&&o.s<L.e&&o.e>L.s));
      if(bass.length<Math.max(3,notes.length*.04))bass=[];
    }
    const bs=new Set(bass),upper=notes.filter(n=>!bs.has(n));
    bass.sort((a,b)=>a.s-b.s);
    voices=[chordsOf(upper)];
    if(bass.length)voices.push(bass.map((n,i)=>{const nx=bass[i+1];return {s:n.s,d:Math.min(n.e,nx?nx.s:n.e)-n.s,ms:[n.m]};}));
  }
  voices=voices.map(v=>v.filter(e=>e.d>0)).filter((v,i)=>i===0||v.length);
  const ts=opt.ts||M.meta.ts||[4,4];
  const barU=Math.round(ts[0]*48/ts[1]);              // bar length in twelfths of a quarter
  const pick=Math.max(0,Math.round((opt.pickup||0)*12)); // pickup in twelfths of a quarter
  const all=[].concat(...voices);
  const first=Math.min(...all.map(e=>e.s)),last=Math.max(...all.map(e=>e.s+e.d));
  const origin=pick?first:first-(first%barU);
  const toBars=(v,hide)=>{
    const ev=[];let t=origin;
    v.forEach(e=>{if(e.s>t)ev.push({s:t,d:e.s-t,rest:true});const s0=Math.max(e.s,t);ev.push({s:s0,d:e.s+e.d-s0,ms:e.ms});t=e.s+e.d;});
    if(last>t)ev.push({s:t,d:last-t,rest:true});
    const bars=[];let cur=[],barEnd=origin+(pick||barU);
    ev.forEach(e=>{let s=e.s,left=e.d;
      while(left>0){while(s>=barEnd){bars.push(cur);cur=[];barEnd+=barU;}
        const take=Math.min(left,barEnd-s);cur.push({s,d:take,ms:e.ms,rest:e.rest,hide,tie:!e.rest&&left>take});s+=take;left-=take;}});
    if(cur.length)bars.push(cur);
    return bars;
  };
  const vbars=voices.map((v,i)=>toBars(v,i===1));
  const bars=vbars[0];
  // key + octave
  let key=opt.key!=null?+opt.key:(M.meta.key!=null?M.meta.key:0);
  key=Math.max(-7,Math.min(7,key));
  const pitches=[].concat(...all.map(e=>e.ms));
  const lo=Math.min(...pitches),hi=Math.max(...pitches);
  let shift=opt.shift!=null?opt.shift:0;
  if(opt.shift==null){if(hi>84&&lo-12>=40)shift=-12;else if(lo<40&&hi+12<=88)shift=12;}
  if(lo+shift<40||hi+shift>88)warn.push('Some notes are outside the guitar’s range; try another octave.');
  const names=key<0?FL:SH;
  const spell=m=>{const s=m+shift,nm=names[s%12];return nm+(Math.floor(s/12)-1+1);}; // +1: written an octave above sounding
  // note lengths: straight beats use plain values, triplet beats use triplet values (e3, q3, s3)
  const STR=[[48,'w'],[36,'h.'],[24,'h'],[18,'q.'],[12,'q'],[9,'e.'],[6,'e'],[3,'s']],TRI=[[12,'q'],[8,'q3'],[4,'e3'],[2,'s3']];
  const greedy=(L,tab,out)=>{let g=0;while(L>0&&g++<32){const p=tab.find(a=>a[0]<=L)||tab[tab.length-1];out.push(p[1]);L-=p[0];}};
  const pieces=(s,d)=>{const out=[],end=s+d;let t=s,g=0;
    // a beat is "plain" if it uses the straight grid or the note fills all of it
    const plain=bb=>(G.get(bb)||3)===3||(t<=bb*12&&(bb+1)*12<=end);
    while(t<end&&g++<200){const b=Math.floor(t/12+1e-9);
      if(!plain(b)){const stop=Math.min(end,(b+1)*12);greedy(stop-t,TRI,out);t=stop;}
      else{let stop=end;for(let bb=b+1;bb*12<end;bb++)if(!plain(bb)){stop=bb*12;break;}greedy(stop-t,STR,out);t=stop;}}
    return out;};
  const txt=vbars.map(vb=>vb.map(b=>b.map(e=>{
    const ps=pieces(e.s,e.d);
    if(e.rest)return ps.map(p=>(e.hide?'x/':'r/')+p).join(' ');
    const pn=e.ms.map(spell).join('+');
    return ps.map((p,k)=>pn+'/'+p+((k<ps.length-1||e.tie)?'~':'')).join(' ');
  }).join(' ')).join(' | ')).join(' & ');
  const usPerQ=M.meta.tempo||500000;let bpm=Math.round(60000000/usPerQ);
  const unit=ts[1]===8?(ts[0]%3===0&&ts[0]>3?1.5:.5):4/ts[1];bpm=Math.round(bpm/unit);
  if(bars.length>120)warn.push('This piece is long ('+bars.length+' bars). You may want to keep just a section.');
  return {ok:true,notes:txt,voices:vbars.length,mode,ts,key,bpm:Math.max(30,Math.min(200,Math.round(bpm*.75))),shift,warnings:warn,
    tracks:M.tracks.map((t,i)=>({i,name:t.name,count:t.notes.length})),bars:bars.length};
}
function fromBase64(b64){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
window.CDMSongbookMIDI={convert,read,fromBase64};
})();
