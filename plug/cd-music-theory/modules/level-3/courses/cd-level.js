/* CD Music Theory · Level 2 helpers (loaded after cd-course.js) */
const NAT={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const MAJ=[0,2,4,5,7,9,11,12], NMIN=[0,2,3,5,7,8,10,12], HMIN=[0,2,3,5,7,8,11,12], MMIN=[0,2,3,5,7,9,11,12];
const INT_NAMES=['Unison','minor 2nd','Major 2nd','minor 3rd','Major 3rd','Perfect 4th','Tritone','Perfect 5th','minor 6th','Major 6th','minor 7th','Major 7th','Octave'];
const INT_NUM=[1,2,2,3,3,4,4,5,6,6,7,7,8];
const accStr=a=>a>0?'♯'.repeat(a):a<0?'♭'.repeat(-a):'';
function parseName(s){const L=s[0];let a=0;for(const ch of s.slice(1)){if(ch==='♯'||ch==='#')a++;if(ch==='♭'||ch==='b')a--}return{L,li:LET7.indexOf(L),a,pc:((NAT[L]+a)%12+12)%12}}
/* spell a scale from a root name; returns [{name,m,dn,acc}] starting near C4 */
function spell(root,pattern,baseOct){
  const r=parseName(root);let rootMidi=(baseOct==null?60:12*(baseOct+1))+r.pc;
  if(r.L==='C'&&r.a<0)rootMidi+=12;if(r.L==='B'&&r.a>0)rootMidi-=12;
  const letterOct=Math.round((rootMidi-r.a-NAT[r.L])/12)-1,rootDn=letterOct*7+r.li;
  return pattern.map((st,i)=>{const L=LET7[(r.li+i)%7],m=rootMidi+st,dn=rootDn+i;const lo=Math.floor(dn/7),nat=12*(lo+1)+NAT[L];const a=m-nat;return{name:L+accStr(a),m,dn,acc:a?accStr(a):'',L,a}});
}
const KEYS=[{k:'C',n:0,t:'',min:'A'},{k:'G',n:1,t:'♯',min:'E'},{k:'D',n:2,t:'♯',min:'B'},{k:'A',n:3,t:'♯',min:'F♯'},{k:'E',n:4,t:'♯',min:'C♯'},{k:'B',n:5,t:'♯',min:'G♯'},{k:'F♯',n:6,t:'♯',min:'D♯'},{k:'C♯',n:7,t:'♯',min:'A♯'},
  {k:'F',n:1,t:'♭',min:'D'},{k:'B♭',n:2,t:'♭',min:'G'},{k:'E♭',n:3,t:'♭',min:'C'},{k:'A♭',n:4,t:'♭',min:'F'},{k:'D♭',n:5,t:'♭',min:'B♭'},{k:'G♭',n:6,t:'♭',min:'E♭'},{k:'C♭',n:7,t:'♭',min:'A♭'}];
const SHARP_ORDER=['F','C','G','D','A','E','B'],FLAT_ORDER=['B','E','A','D','G','C','F'];
const sigText=k=>k.n===0?'no sharps or flats':`${k.n} ${k.t==='♯'?'sharp':'flat'}${k.n>1?'s':''} (${(k.t==='♯'?SHARP_ORDER:FLAT_ORDER).slice(0,k.n).map(x=>x+k.t).join(' ')})`;
const keyOf=name=>KEYS.find(k=>k.k===name);
/* key-signature staff: makeStaff + accidentals drawn after the clef */
function makeKeyStaff(host,o){
  const ks={t:'',n:0};const S=o.S||17;
  const st=makeStaff(host,Object.assign({},o,{clefW:70+7*S*1.05}));
  const raw=st.render;
  function sig(){if(!ks.n)return'';const sharpDn=[38,35,39,36,33,37,34],flatDn=[34,37,33,36,32,35,31];const ref=CLEF[o.clef].ref;
    const off=o.clef==='bass'?-14:0;let g='';for(let i=0;i<ks.n;i++){const dn=(ks.t==='♯'?sharpDn:flatDn)[i]+off,y=st.ty((ref-dn)/2);
      g+=`<text x="${72+i*S*1.05}" y="${y+S*.62}" font-size="${S*1.9}" fill="var(--bone)" text-anchor="middle" font-family="'Segoe UI Symbol','Apple Symbols','Noto Sans Symbols 2','DejaVu Sans',serif">${ks.t}</text>`}return g}
  st.render=function(list,opts){raw(list,opts);const svg=host.querySelector('svg');if(svg)svg.insertAdjacentHTML('beforeend',sig())};
  st.setKey=function(k){ks.t=k?k.t:'';ks.n=k?k.n:0};
  return st;
}
function chord(ms,dur,when){ms.forEach(m=>tone(m,dur||1.2,when||0,.2))}
/* staff note from a spelled note; hide accidental when the key signature covers it */
const sNote=(n,extra)=>Object.assign({m:n.m,dn:n.dn,acc:n.acc},extra||{});
function X(){if(!S.x)S.x={};return S.x}
function playStatus(items){const done=items.every(i=>i[1]);if(!S.play&&done)S.play=true;
  $('#playStatus').innerHTML=S.play?'<span class="ok">✓ Play complete</span> · keep exploring, or head to the test':'To complete: '+items.map(i=>`${i[0]} <span class="${i[1]?'ok':''}">(${i[2]||(i[1]?'done':'not yet')})</span>`).join(' · ');save()}
function applyStatus(el,items){const done=items.every(i=>i[1]);if(!S.apply&&done)S.apply=true;
  $(el).innerHTML=S.apply?'<span class="ok">✓ Apply complete</span>':items.map(i=>`${i[0]} <span class="${i[1]?'ok':''}">(${i[2]||(i[1]?'done':'not yet')})</span>`).join(' · ');save()}
/* simple tap-the-notes exercise on a keyboard: target list of midi, onDone */
function tapExercise(kb,targets,onStep,onDone,onMiss){let i=0;return{press(m){if(i>=targets.length)return;if(m===targets[i]){kb.mark(m,'good');setTimeout(()=>kb.mark(m,null),300);i++;onStep&&onStep(i);if(i>=targets.length)onDone&&onDone()}else{kb.mark(m,'bad');setTimeout(()=>kb.mark(m,null),350);onMiss&&onMiss(m,targets[i])}},get i(){return i},reset(){i=0}}}
/* blues backing: loops 12 bars; returns stop() */
function bluesBacking(rootMidi,bpm,onBar){
  const c=ac();if(!c)return()=>{};let stop=false,bar=0;const spb=60/bpm;const prog=[0,0,0,0,5,5,0,0,7,5,0,7];
  function playBar(){if(stop)return;const deg=prog[bar%12],r=rootMidi+deg;onBar&&onBar(bar%12,deg);
    for(let b=0;b<4;b++){const t=b*spb;tone(r-12,spb*.9,t,.22);if(b%2===1)tone(r-12+7,spb*.5,t+spb*.5,.12);click(t,b===0);chord([r,r+4,r+7,r+10].map(x=>x),spb*.35,t+spb*.5)}
    bar++;setTimeout(playBar,spb*4*1000)}
  playBar();return()=>{stop=true};
}
/* level styles */
document.head.insertAdjacentHTML('beforeend','<style>.staffbox{overflow-x:auto;-webkit-overflow-scrolling:touch}.cd-button.right{background:var(--good);border-color:var(--good);color:#000}.cd-button.wrong{background:var(--bad);border-color:var(--bad);color:#000}</style>');

/* CD Music Theory · Level 3 helpers: chords and harmony (loaded after the Level 2 helpers) */
/* chord formulas: [semitones above root, letter steps above root] */
const Q={
  maj:{n:'major',sym:'',f:[[0,0],[4,2],[7,4]]},
  min:{n:'minor',sym:'m',f:[[0,0],[3,2],[7,4]]},
  dim:{n:'diminished',sym:'°',f:[[0,0],[3,2],[6,4]]},
  aug:{n:'augmented',sym:'+',f:[[0,0],[4,2],[8,4]]},
  maj7:{n:'major 7th',sym:'maj7',f:[[0,0],[4,2],[7,4],[11,6]]},
  dom7:{n:'dominant 7th',sym:'7',f:[[0,0],[4,2],[7,4],[10,6]]},
  min7:{n:'minor 7th',sym:'m7',f:[[0,0],[3,2],[7,4],[10,6]]},
  hdim7:{n:'half-diminished 7th',sym:'m7♭5',f:[[0,0],[3,2],[6,4],[10,6]]},
  dim7:{n:'diminished 7th',sym:'°7',f:[[0,0],[3,2],[6,4],[9,6]]},
  mmaj7:{n:'minor-major 7th',sym:'m(maj7)',f:[[0,0],[3,2],[7,4],[11,6]]},
  augmaj7:{n:'augmented major 7th',sym:'+maj7',f:[[0,0],[4,2],[8,4],[11,6]]},
  sus2:{n:'suspended 2nd',sym:'sus2',f:[[0,0],[2,1],[7,4]]},
  sus4:{n:'suspended 4th',sym:'sus4',f:[[0,0],[5,3],[7,4]]},
  add9:{n:'add 9',sym:'add9',f:[[0,0],[4,2],[7,4],[14,8]]},
  six:{n:'major 6th',sym:'6',f:[[0,0],[4,2],[7,4],[9,5]]},
  min6:{n:'minor 6th',sym:'m6',f:[[0,0],[3,2],[7,4],[9,5]]},
  dom9:{n:'dominant 9th',sym:'9',f:[[0,0],[4,2],[7,4],[10,6],[14,8]]},
  maj9:{n:'major 9th',sym:'maj9',f:[[0,0],[4,2],[7,4],[11,6],[14,8]]},
  min9:{n:'minor 9th',sym:'m9',f:[[0,0],[3,2],[7,4],[10,6],[14,8]]},
  dom11:{n:'dominant 11th',sym:'11',f:[[0,0],[7,4],[10,6],[14,8],[17,10]]},
  dom13:{n:'dominant 13th',sym:'13',f:[[0,0],[4,2],[10,6],[14,8],[21,12]]},
  d7b9:{n:'7 flat 9',sym:'7♭9',f:[[0,0],[4,2],[7,4],[10,6],[13,8]]},
  d7s9:{n:'7 sharp 9',sym:'7♯9',f:[[0,0],[4,2],[7,4],[10,6],[15,8]]}
};
const ROMAN=['I','II','III','IV','V','VI','VII'];
const FUNC=['T','PD','T','PD','D','T','D'];
const FUNC_NAME={T:'Tonic',PD:'Predominant',D:'Dominant'};
/* spell any interval stack from a root name; baseOct like spell() */
function spellIv(root,pairs,baseOct){
  const r=parseName(root);let rootMidi=(baseOct==null?60:12*(baseOct+1))+r.pc;
  if(r.L==='C'&&r.a<0)rootMidi+=12;if(r.L==='B'&&r.a>0)rootMidi-=12;
  const letterOct=Math.round((rootMidi-r.a-NAT[r.L])/12)-1,rootDn=letterOct*7+r.li;
  return pairs.map(([st,ls])=>{const L=LET7[(r.li+ls)%7],m=rootMidi+st,dn=rootDn+ls;const lo=Math.floor(dn/7),nat=12*(lo+1)+NAT[L];const a=m-nat;return{name:L+accStr(a),m,dn,acc:a?accStr(a):'',L,a}});
}
const spellChord=(root,q,baseOct)=>spellIv(root,Q[q].f,baseOct);
const cname=(root,q)=>root+Q[q].sym;
const octFor=root=>parseName(root).pc>=7?3:4; /* keep chords around middle C */
/* quality of a stack of midis (root first) */
function qualityOf(ms){const iv=ms.slice(1).map(m=>((m-ms[0])%12+12)%12).join(',');
  return({'4,7':'maj','3,7':'min','3,6':'dim','4,8':'aug','4,7,11':'maj7','4,7,10':'dom7','3,7,10':'min7','3,6,10':'hdim7','3,6,9':'dim7','3,7,11':'mmaj7','4,8,11':'augmaj7'})[iv]||'?'}
function romanOf(deg,q){const up=['maj','aug','maj7','dom7','augmaj7'].includes(q);let r=up?ROMAN[deg]:ROMAN[deg].toLowerCase();
  return r+({dim:'°',aug:'+',maj7:'maj7',dom7:'7',min7:'7',hdim7:'ø7',dim7:'°7',mmaj7:'(maj7)',augmaj7:'+maj7'}[q]||'')}
/* the chords of a key. mode: 'maj' | 'min' (natural) | 'hmin' (harmonic) */
function diatonic(key,mode,sevenths){
  const pat=mode==='maj'?MAJ:mode==='hmin'?HMIN:NMIN;const sc=spell(key,pat,octFor(key)).slice(0,7);
  const two=sc.concat(sc.map(n=>Object.assign({},n,{m:n.m+12,dn:n.dn+7})),sc.map(n=>Object.assign({},n,{m:n.m+24,dn:n.dn+14})));
  return sc.map((n,i)=>{const notes=[two[i],two[i+2],two[i+4]].concat(sevenths?[two[i+6]]:[]);const q=qualityOf(notes.map(x=>x.m));
    return{deg:i,root:n.name,q,roman:romanOf(i,q),sym:cname(n.name,q),notes,fn:FUNC[i]}});
}
/* sound */
function strum(ms,dur,when,gap){(ms||[]).slice().sort((a,b)=>a-b).forEach((m,i)=>tone(m,dur||1.4,(when||0)+i*(gap==null?.03:gap),.2))}
function bassChord(ms,dur,when){const lo=Math.min.apply(null,ms);let b=lo;while(b>=48)b-=12;tone(b,dur||1.2,when||0,.24);strum(ms,dur,when)}
/* play a list of voicings [[midis],...]; onStep(i) and onStep(-1) at the end */
function playVoicings(list,beat,onStep,opts){const tk=++playToken;const d=beat||.9;opts=opts||{};
  list.forEach((ms,j)=>{const go=()=>{if(tk!==playToken)return;onStep&&onStep(j);opts.bass===false?strum(ms,d*.95):bassChord(ms,d*.95)};setTimeout(go,j*d*1000)});
  setTimeout(()=>{if(tk===playToken)onStep&&onStep(-1)},list.length*d*1000);return tk}
/* close voicing near a target, and smooth voice leading from a previous voicing */
function closeVoicing(pcs,low){low=low==null?55:low;const r=[];let m=low+((pcs[0]-low)%12+12)%12;r.push(m);for(let i=1;i<pcs.length;i++){let n=m+((pcs[i]-m)%12+12)%12;if(n===m)n+=12;r.push(n);m=n}return r}
function perms(a){if(a.length<2)return[a];const o=[];a.forEach((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).forEach(p=>o.push([x].concat(p))));return o}
function leadTo(prev,pcs){let best=null,bc=1e9;if(pcs.length>prev.length){const top=Math.max.apply(null,prev);prev=prev.concat(pcs.slice(prev.length).map((_,i)=>top+3*(i+1)))}
  const need=pcs.length===prev.length?pcs:prev.map((_,i)=>pcs[i%pcs.length]);
  perms(need).forEach(p=>{const v=prev.map((m,i)=>{let n=m+((p[i]-m)%12+12)%12;if(n-m>6)n-=12;return n});
    if(new Set(v).size<new Set(need).size)return;const c=v.reduce((s,n,i)=>s+Math.abs(n-prev[i]),0);if(c<bc){bc=c;best=v}});
  return best.slice().sort((a,b)=>a-b)}
const pcsOf=notes=>notes.map(n=>((n.m%12)+12)%12);
/* staff notes for a chord (stacked; seconds pushed right) */
function chordStaffNotes(notes,x,extra){const out=[];const sorted=notes.slice().sort((a,b)=>a.dn-b.dn);let prev=null;
  sorted.forEach(n=>{const shift=prev&&n.dn-prev.dn===1&&!prev.shifted;const o=Object.assign({m:n.m,dn:n.dn,acc:n.acc,x:x+(shift?20:0),shifted:shift},extra||{});out.push(o);prev=o});return out}
/* guitar: find a compact shape for notes (low to high) on consecutive strings ending at string s0 */
function shapeOn(pcsLowHigh,strings,minF,maxF){minF=minF||0;maxF=maxF||15;
  for(let f0=minF;f0<=maxF;f0++){const fr=strings.map((s,i)=>{for(let f=f0;f<=f0+4;f++)if(((OPEN[s]+f)%12)===pcsLowHigh[i])return f;return -1});
    if(fr.every(f=>f>=0)&&Math.max.apply(null,fr)-Math.min.apply(null,fr)<=4)return strings.map((s,i)=>({s,f:fr[i],m:OPEN[s]+fr[i]}))}
  return null}
/* level styles: paper cards, stat boxes, roman strips (CD Apps 2 recipes) */
document.head.insertAdjacentHTML('beforeend',`<style>
.pcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:14px;margin:8px 0}
.pcard{position:relative;color:#140d0b;background:var(--cdm-grime-tex,none) 0 0/420px auto,linear-gradient(160deg,#efe7d0,#d8ccae 60%,#c9bb9c);background-blend-mode:multiply,normal;border:0;padding:14px 10px 12px;box-shadow:0 14px 22px rgba(0,0,0,.5),0 0 0 1px rgba(0,0,0,.4);rotate:-1deg;text-align:center;font:inherit;cursor:pointer;transition:transform .2s,box-shadow .2s}
.pcard:nth-child(3n+2){rotate:.8deg}.pcard:nth-child(3n){rotate:-.4deg}
.pcard .rn{display:block;font:400 30px/1 var(--font-head);text-transform:none;color:#140d0b}
.pcard .sy{display:block;margin-top:6px;font:600 17px/1.1 var(--font-sans);color:#140d0b}
.pcard small{display:block;margin-top:6px;font:700 10px/1.4 var(--font-mono);letter-spacing:.14em;text-transform:uppercase;color:#5b4a3e}
.pcard.on{box-shadow:0 0 0 3px var(--rust),0 14px 22px rgba(0,0,0,.5)}
.pcard.fn-T small{color:#5b4a3e}.pcard.good{box-shadow:0 0 0 3px var(--good),0 14px 22px rgba(0,0,0,.5)}.pcard.bad{box-shadow:0 0 0 3px #e8452c,0 14px 22px rgba(0,0,0,.5)}
.pcard:disabled{cursor:default}
@media (hover:hover){.pcard:not(:disabled):hover{transform:translateY(-3px)}}
.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:8px 0}
.stat{background:var(--card);border:1px solid var(--border);padding:12px 8px;text-align:center}
.stat span{display:block;font:400 34px/1 var(--font-head);color:var(--bone)}
.stat i{display:block;margin-top:6px;font:700 10px/1.3 var(--font-mono);font-style:normal;letter-spacing:.16em;text-transform:uppercase;color:var(--mut)}
.slots{display:flex;gap:8px;flex-wrap:wrap}
.slot{min-width:84px;min-height:64px;border:1px dashed rgba(233,226,208,.4);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px 8px;font:400 26px/1 var(--font-head);color:var(--bone);background:rgba(11,10,9,.45)}
.slot small{font:700 10px/1.4 var(--font-mono);letter-spacing:.14em;color:var(--mut);margin-top:4px;text-transform:uppercase}
.slot.on{border:1px solid var(--rust);background:rgba(200,32,42,.25)}
.slot.good{border:1px solid var(--good)}.slot.bad{border:1px solid #e8452c}
.deeper{margin-top:16px;border-left:3px solid var(--rust);padding:6px 0 6px 14px;color:var(--mut)}
.deeper b{color:var(--bone)}
.deeper .k{display:block;font:700 10px/1.4 var(--font-mono);letter-spacing:.18em;text-transform:uppercase;color:#ff4a3d;margin-bottom:4px}
@container (max-width:600px){.pcards{grid-template-columns:repeat(2,minmax(0,1fr))}.stats{gap:6px}.stat span{font-size:28px}.slot{min-width:64px}}
</style>`);
/* paper chord cards: items [{rn,sy,sub,fn}] */
function paperCards(host,items,onTap){host.innerHTML=items.map((c,i)=>`<button class="pcard${c.fn?' fn-'+c.fn:''}" data-i="${i}"${onTap?'':' disabled'}><span class="rn">${c.rn||''}</span>${c.sy?`<span class="sy">${c.sy}</span>`:''}${c.sub?`<small>${c.sub}</small>`:''}</button>`).join('');
  if(onTap)host.querySelectorAll('.pcard').forEach(b=>b.addEventListener('click',()=>onTap(+b.dataset.i,b)));
  return{mark(i,cls){host.querySelectorAll('.pcard').forEach((b,j)=>{['on','good','bad'].forEach(c=>b.classList.remove(c));if(i!=null&&(Array.isArray(i)?i.includes(j):j===i)&&cls)b.classList.add(cls)})},flash(i,cls){const b=host.querySelectorAll('.pcard')[i];if(!b)return;b.classList.add(cls);setTimeout(()=>b.classList.remove(cls),500)},el:i=>host.querySelectorAll('.pcard')[i]}}
function stats(host,items){host.innerHTML=items.map(x=>`<div class="stat"><span>${x[1]}</span><i>${x[0]}</i></div>`).join('')}
/* spell a list of midis using a chord's spelled notes (for staff drawing) */
function toNotes(ms,sp){return ms.map(m=>{const n=sp.find(x=>((x.m-m)%12+12)%12===0);const L=n?n.L:nm(m,false)[0],a=n?n.a:(isBlack(m)?1:0);const lo=Math.round((m-a-NAT[L])/12)-1;return{m,name:L+accStr(a),L,a,acc:a?accStr(a):'',dn:lo*7+LET7.indexOf(L)}})}
const moveOf=(a,b)=>a.slice().sort((x,y)=>x-y).reduce((s,m,i)=>s+Math.abs(m-b.slice().sort((x,y)=>x-y)[i]),0);

