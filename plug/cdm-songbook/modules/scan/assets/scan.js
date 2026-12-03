/* Songbook Scan: "From a photo" tab on the Songbook admin screen */
(function(){
"use strict";
const S=window.CDM_SBS,C=window.CDMSongbookCore;
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(!S||!C||!$('sb-tabs'))return;

function ajax(action,data){
  const fd=new FormData();fd.append('action',action);fd.append('nonce',S.nonce);
  Object.keys(data||{}).forEach(k=>fd.append(k,data[k]));
  return fetch(S.ajax,{method:'POST',body:fd,credentials:'same-origin'}).then(r=>r.text()).then(t=>{
    let j;try{j=JSON.parse(t);}catch(e){throw new Error(/timeout|timed out|504|502/i.test(t)?'The server stopped waiting for Claude. Try fewer pages at a time.':'The server sent back an unexpected answer.');}
    if(!j||!j.success)throw new Error(j&&j.data&&j.data.message||'Something went wrong.');return j.data;});
}

/* ---------- tab ---------- */
$('sb-tabs').insertAdjacentHTML('beforeend','<a href="#photo" class="nav-tab" data-tab="photo">From a photo</a>');
const models=Object.keys(S.models).map(k=>`<option value="${esc(k)}"${k===S.model?' selected':''}>${esc(S.models[k])}</option>`).join('');
$('tab-abc').insertAdjacentHTML('afterend',`
<section class="sb-tab" id="tab-photo" hidden>
  <p class="description">Photograph a page of public-domain guitar music (or pick photos or scans you already have). Claude reads the notes, and the Songbook editor opens with a playable preview so you can check it against the page before saving. Use one piece at a time, up to ${S.maxPages} pages.</p>
  <details class="sbs-settings" id="sbs-settings"${S.hasKey?'':' open'}>
    <summary>API settings <span class="sb-muted" id="sbs-keystat">${S.hasKey?'· key saved ('+esc(S.keyMasked)+')':'· no key yet'}</span></summary>
    <div class="sbs-row">
      ${S.keyConst?'<p class="description">The key is set in wp-config.php (CDM_SBS_API_KEY).</p>':`<label>Anthropic API key<input type="password" id="sbs-key" class="regular-text" autocomplete="off" placeholder="${S.hasKey?'Saved. Paste a new key to replace it':'sk-ant-…'}"></label>`}
      <label>Model<select id="sbs-model">${models}</select></label>
      <button type="button" class="button" id="sbs-savekey">Save</button>
      ${S.hasKey&&!S.keyConst?'<button type="button" class="button-link sbs-danger" id="sbs-clearkey">Remove key</button>':''}
      <span class="sb-muted" id="sbs-setstat"></span>
    </div>
    <p class="description">Get a key at console.anthropic.com → API keys. It stays on your server and is only sent to Anthropic. Each page read costs a few cents.</p>
  </details>
  <div class="sbs-pick">
    <label class="button button-primary sbs-file"><input type="file" id="sbs-camera" accept="image/*" capture="environment">Take a photo</label>
    <label class="button sbs-file"><input type="file" id="sbs-files" accept="image/*" multiple>Choose images</label>
    <span class="sb-muted" id="sbs-count"></span>
  </div>
  <ol class="sbs-pages" id="sbs-pages"></ol>
  <div class="sbs-opts">
    <label>Notes to keep<select id="sbs-voices"><option value="both">Melody and bass (two voices)</option><option value="melody">Top line only</option></select></label>
    <label class="sbs-hint">Anything Claude should know? <span class="sb-muted">(optional)</span><input type="text" id="sbs-hint" class="widefat" placeholder="e.g. Only the first 16 bars · Title is Lágrima, Tárrega · Ignore the second guitar part"></label>
  </div>
  <p><button type="button" class="button button-primary button-hero" id="sbs-go" disabled>Read the music</button></p>
  <div id="sbs-status" class="sbs-status" aria-live="polite"></div>
  <p class="sbs-tips sb-muted">Tips: shoot straight down in even light with the whole width of the staff in frame; one page per photo; avoid shadows across the staff. Fingerings, dynamics and ornaments are left out; repeats are written out in playing order.</p>
</section>`);
const tabs=document.querySelectorAll('#sb-tabs .nav-tab');
function showPhoto(){
  tabs.forEach(a=>a.classList.toggle('nav-tab-active',a.dataset.tab==='photo'));
  document.querySelectorAll('.sb-tab').forEach(s=>s.hidden=s.id!=='tab-photo');
}
document.querySelector('#sb-tabs [data-tab="photo"]').addEventListener('click',e=>{e.preventDefault();showPhoto();history.replaceState(null,'','#photo');});
if(location.hash==='#photo')showPhoto();

/* ---------- settings ---------- */
$('sbs-savekey').addEventListener('click',()=>{
  const d={model:$('sbs-model').value};const k=$('sbs-key');if(k&&k.value.trim())d.key=k.value.trim();
  $('sbs-setstat').textContent='Saving…';
  ajax('cdm_sbs_settings',d).then(r=>{
    S.hasKey=r.hasKey;S.keyMasked=r.keyMasked;if(k)k.value='';
    $('sbs-setstat').textContent='Saved.';$('sbs-keystat').textContent=r.hasKey?'· key saved ('+r.keyMasked+')':'· no key yet';
    if(r.hasKey)$('sbs-settings').open=false;updateGo();
  }).catch(err=>{$('sbs-setstat').textContent=err.message;});
});
const clr=$('sbs-clearkey');
if(clr)clr.addEventListener('click',()=>{if(!confirm('Remove the saved API key?'))return;
  ajax('cdm_sbs_settings',{key:'clear'}).then(r=>{S.hasKey=r.hasKey;$('sbs-keystat').textContent='· no key yet';clr.remove();updateGo();}).catch(err=>alert(err.message));});

/* ---------- pages ---------- */
let pages=[];   // {name, type, data(base64), url}
const MAX_EDGE=2400;
function loadImage(file){
  return new Promise((res,rej)=>{const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>res({img,url});img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error(file.name+' isn’t an image this browser can open (iPhone HEIC photos: set the camera to “Most Compatible”, or use Take a photo).'));};img.src=url;});
}
async function prepare(file){
  const {img,url}=await loadImage(file);   // browsers apply the photo's EXIF rotation here
  const sc=Math.min(1,MAX_EDGE/Math.max(img.naturalWidth,img.naturalHeight));
  const cv=document.createElement('canvas');cv.width=Math.round(img.naturalWidth*sc);cv.height=Math.round(img.naturalHeight*sc);
  const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(img,0,0,cv.width,cv.height);
  URL.revokeObjectURL(url);
  let q=.88,data=cv.toDataURL('image/jpeg',q);
  while(data.length>4.5*1024*1024&&q>.5){q-=.1;data=cv.toDataURL('image/jpeg',q);}
  return {name:file.name||'Photo',type:'image/jpeg',data:data.split(',')[1],url:data};
}
async function addFiles(list){
  const files=[...list].filter(f=>/^image\//.test(f.type)||/\.(heic|jpe?g|png|webp)$/i.test(f.name));
  for(const f of files){
    if(pages.length>=S.maxPages){status(`Up to ${S.maxPages} pages at a time. Scan longer pieces in parts.`,'warning');break;}
    try{pages.push(await prepare(f));}catch(err){status(err.message,'error');}
  }
  renderPages();
}
['sbs-camera','sbs-files'].forEach(id=>$(id).addEventListener('change',e=>{addFiles(e.target.files);e.target.value='';}));
function renderPages(){
  $('sbs-pages').innerHTML=pages.map((p,i)=>`<li data-i="${i}"><img src="${p.url}" alt="Page ${i+1}"><span>Page ${i+1}</span>
    <span class="sbs-pbtns">${i?'<button type="button" class="button button-small sbs-up" aria-label="Move earlier">↑</button>':''}${i<pages.length-1?'<button type="button" class="button button-small sbs-down" aria-label="Move later">↓</button>':''}<button type="button" class="button-link sbs-danger sbs-rm">Remove</button></span></li>`).join('');
  $('sbs-count').textContent=pages.length?`${pages.length} page${pages.length>1?'s':''}`:'';
  updateGo();
}
$('sbs-pages').addEventListener('click',e=>{
  const li=e.target.closest('li[data-i]');if(!li)return;const i=+li.dataset.i;
  if(e.target.closest('.sbs-rm'))pages.splice(i,1);
  else if(e.target.closest('.sbs-up'))[pages[i-1],pages[i]]=[pages[i],pages[i-1]];
  else if(e.target.closest('.sbs-down'))[pages[i+1],pages[i]]=[pages[i],pages[i+1]];
  else return;
  renderPages();
});
let busy=false;
function updateGo(){$('sbs-go').disabled=busy||!pages.length||!S.hasKey;$('sbs-go').title=!S.hasKey?'Add your API key first':'';}
let timer=0;
function status(msg,kind,spin){
  clearInterval(timer);
  const box=$('sbs-status');
  if(!msg){box.innerHTML='';return;}
  box.innerHTML=`<div class="notice notice-${kind||'info'} inline"><p>${spin?'<span class="spinner is-active"></span>':''}<span class="sbs-msg">${msg}</span>${spin?' <span class="sb-muted sbs-time"></span>':''}</p></div>`;
  if(spin){const t0=Date.now();timer=setInterval(()=>{const s=Math.round((Date.now()-t0)/1000),el=box.querySelector('.sbs-time');if(el)el.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;},1000);}
}

/* ---------- read ---------- */
function problemsOf(song,invalid){
  if(invalid)return [invalid];
  const c=C.checkSong(C.fromRow(Object.assign({slug:'scan'},song)));
  if(!c.ok)return c.errors;
  return c.warnings.filter(w=>/beats|bars and voice|can’t all be held/.test(w));
}
$('sbs-go').addEventListener('click',async()=>{
  if(busy||!pages.length)return;
  busy=true;updateGo();
  const base={images:JSON.stringify(pages.map(p=>({type:p.type,data:p.data}))),voices:$('sbs-voices').value,hint:$('sbs-hint').value.trim()};
  try{
    status(`Claude is reading ${pages.length>1?pages.length+' pages':'the page'}. This usually takes a minute or two; keep this screen open.`,'info',true);
    let r=await ajax('cdm_sbs_read',base);
    let probs=problemsOf(r.song,r.invalid);
    if(probs.length){
      status(`Checking the bar lengths… found ${probs.length} problem${probs.length>1?'s':''}; asking Claude to look again.`,'info',true);
      try{
        const r2=await ajax('cdm_sbs_read',Object.assign({},base,{previous:r.raw,problems:probs.slice(0,25).join('\n')}));
        const p2=problemsOf(r2.song,r2.invalid);
        if(p2.length<=probs.length){r=r2;probs=p2;}
      }catch(err){/* keep the first reading */}
    }
    busy=false;updateGo();
    if(r.invalid){status(`Claude’s reading had a code the Songbook can’t use (${esc(r.invalid)}). It’s in the editor so you can fix it by hand.`,'warning');}
    else status(`Read “${esc(r.song.title)}”. The editor is open: play the preview and compare it with the page before saving.`,'success');
    openInEditor(r.song,r.warnings,probs);
  }catch(err){
    busy=false;updateGo();status(esc(err.message),'error');
  }
});

/* ---------- hand the song to the Songbook editor ---------- */
function setVal(id,v){const el=$(id);if(el)el.value=v;}
function openInEditor(song,warnings,probs){
  $('sb-new').click();   // opens an empty editor
  $('sb-ed-title').textContent='Read from a photo';
  setVal('ed-title',song.title);setVal('ed-composer',song.composer);setVal('ed-year',song.year);
  setVal('ed-level',String(song.level));setVal('ed-style',song.style);setVal('ed-status','hidden');
  setVal('ed-key',String(song.key_fifths));setVal('ed-ts',song.ts);setVal('ed-bpm',song.bpm);
  setVal('ed-about',song.about);setVal('ed-notes',song.notes);
  if($('ed-ts').value!==song.ts){$('ed-ts').insertAdjacentHTML('beforeend',`<option>${esc(song.ts)}</option>`);setVal('ed-ts',song.ts);}
  $('ed-octrow').hidden=false;   // octave buttons, in case the reading came out an octave off
  $('ed-refresh').click();
  // level suggestion from the notes, like the other imports
  try{const s=C.fromRow(Object.assign({slug:'scan'},song)),c=C.checkSong(s);if(c.ok){setVal('ed-level',String(C.guessLevel(s,c.stats)));}}catch(e){}
  const old=document.getElementById('sbs-ednote');if(old)old.remove();
  const items=(warnings||[]).slice(0,8);
  const pv=pages.map((p,i)=>`<a href="${p.url}" target="_blank" rel="noopener"><img src="${p.url}" alt="Page ${i+1}"></a>`).join('');
  const html=`<div id="sbs-ednote" class="sbs-ednote">
    <div class="sbs-edpages">${pv}</div>
    <p><strong>Shown in app is set to “No”</strong> so you can check it first. Switch it to Yes when you’re happy.</p>
    ${items.length?`<div class="notice notice-warning inline"><p><strong>Claude wasn’t sure about:</strong><br>${items.map(esc).join('<br>')}${warnings.length>8?`<br>…and ${warnings.length-8} more`:''}</p></div>`:''}
    ${probs&&probs.length?`<p class="sb-muted">${probs.length} bar-length problem${probs.length>1?'s are':' is'} listed above the preview.</p>`:''}
  </div>`;
  document.querySelector('#sb-editor .sb-ed-side').insertAdjacentHTML('afterbegin',html);
}
// tidy the note away when the editor closes
new MutationObserver(()=>{if($('sb-editor').hidden){const n=document.getElementById('sbs-ednote');if(n)n.remove();}}).observe($('sb-editor'),{attributes:true,attributeFilter:['hidden']});
// opening any other song clears it too
$('sb-new').addEventListener('click',()=>{const n=document.getElementById('sbs-ednote');if(n)n.remove();},true);
document.addEventListener('click',e=>{if(e.target.closest('.sb-edit,.sb-open,.sb-import,.mu-import,#sb-abc-go')){const n=document.getElementById('sbs-ednote');if(n)n.remove();}},true);

updateGo();
})();
