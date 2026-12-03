/* Songbook admin screen */
(function(){
"use strict";
const C=window.CDMSongbookCore,ABC=window.CDMSongbookABC,MIDI=window.CDMSongbookMIDI,D=window.CDM_SB;
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let songs=D.songs||[];

/* ---------- helpers ---------- */
function ajax(action,data){
  const fd=new FormData();fd.append('action',action);fd.append('nonce',D.nonce);
  Object.keys(data||{}).forEach(k=>fd.append(k,data[k]));
  return fetch(D.ajax,{method:'POST',body:fd,credentials:'same-origin'}).then(r=>r.json()).then(j=>{if(!j||!j.success)throw new Error(j&&j.data&&j.data.message||'Something went wrong.');return j.data;});
}
const norm=t=>String(t||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\(.*?\)/g,'').replace(/^(the|a|an)\s+/,'').replace(/[^a-z0-9]+/g,' ').trim();
function libMatch(name,aliases){
  const keys=[name].concat(aliases||[]).map(norm).filter(Boolean);
  return songs.find(s=>keys.includes(norm(s.title)));
}
const keyName=k=>(C.KEYNAMES[String(k)]||'').split(' / ')[0];

/* ---------- tabs ---------- */
function showTab(t){
  document.querySelectorAll('#sb-tabs .nav-tab').forEach(a=>a.classList.toggle('nav-tab-active',a.dataset.tab===t));
  document.querySelectorAll('.sb-tab').forEach(s=>s.hidden=s.id!=='tab-'+t);
}
document.querySelectorAll('#sb-tabs .nav-tab').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();showTab(a.dataset.tab);history.replaceState(null,'','#'+a.dataset.tab);}));
if(['find','abc'].includes(location.hash.slice(1)))showTab(location.hash.slice(1));

/* ---------- library ---------- */
function renderLib(){
  const f=norm($('sb-filter').value),fl=$('sb-f-level').value,fs=$('sb-f-style').value,fo=$('sb-f-source').value,fh=$('sb-f-shown').value;
  const list=songs.filter(s=>(!f||norm(s.title+' '+s.composer).includes(f))&&(!fl||String(s.level)===fl)&&(!fs||s.style===fs)&&(!fo||s.source===fo)&&(!fh||s.status===fh));
  $('sb-libcount').textContent=`${songs.filter(s=>s.status==='publish').length} shown in the app · ${songs.length} total`;
  $('sb-lib').innerHTML=list.map(s=>{
    const bars=(s.notes.match(/\|/g)||[]).length+1;
    const src=s.source==='thesession'?`<a href="${esc(s.source_ref)}" target="_blank" rel="noopener">The Session</a>`:s.source==='mutopia'?`<a href="${esc(s.source_ref)}" target="_blank" rel="noopener">Mutopia</a>`:s.source==='castle-danger'?'Starter set':s.source==='abc'?'Pasted ABC':'By hand';
    return `<tr data-id="${s.id}">
      <td><strong><a href="#" class="sb-edit">${esc(s.title)}</a></strong></td>
      <td>${esc(s.composer)}</td><td><span class="sb-lv sb-lv${s.level}">${esc(D.levels[s.level])}</span></td>
      <td>${esc(D.styles[s.style]||s.style)}</td><td>${esc(keyName(s.key_fifths))} · ${esc(s.ts)}</td><td>${bars}</td><td>${src}</td>
      <td><button type="button" class="button-link sb-toggle" aria-pressed="${s.status==='publish'}">${s.status==='publish'?'Yes':'Hidden'}</button></td>
      <td class="sb-actions"><button type="button" class="button button-small sb-edit">Edit</button> <button type="button" class="button-link sb-del">Delete</button></td></tr>`;
  }).join('')||`<tr><td colspan="9">No songs match.</td></tr>`;
}
$('sb-filter').addEventListener('input',renderLib);
$('sb-f-level').insertAdjacentHTML('beforeend',Object.keys(D.levels).map(k=>`<option value="${k}">${esc(D.levels[k])}</option>`).join(''));
$('sb-f-style').insertAdjacentHTML('beforeend',Object.keys(D.styles).map(k=>`<option value="${k}">${esc(D.styles[k])}</option>`).join(''));
['sb-f-level','sb-f-style','sb-f-source','sb-f-shown'].forEach(id=>$(id).addEventListener('change',renderLib));
$('sb-lib').addEventListener('click',e=>{
  const tr=e.target.closest('tr[data-id]');if(!tr)return;const id=+tr.dataset.id,s=songs.find(x=>+x.id===id);
  if(e.target.closest('.sb-edit')){e.preventDefault();openEditor(s);}
  else if(e.target.closest('.sb-toggle')){ajax('cdm_sb_status',{id,status:s.status==='publish'?'hidden':'publish'}).then(d=>{songs=d.songs;renderLib();}).catch(err=>alert(err.message));}
  else if(e.target.closest('.sb-del')){if(confirm(`Delete “${s.title}” from the Songbook? This can’t be undone.`))ajax('cdm_sb_delete',{id}).then(d=>{songs=d.songs;renderLib();}).catch(err=>alert(err.message));}
});

/* ---------- sources ---------- */
document.querySelectorAll('.sb-src').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.sb-src').forEach(x=>x.setAttribute('aria-pressed',x===b));
  document.querySelectorAll('.sb-srcpane').forEach(p=>p.hidden=p.id!=='src-'+b.dataset.src);
  if(b.dataset.src==='session'&&!sessLoaded)$('sb-search').dispatchEvent(new Event('submit'));
}));

/* ---------- The Session: browse popular, by type, or by name ---------- */
let results=[],sessPage=1,sessPages=1,sessLoaded=false;
function sessionLoad(page){
  const q=$('sb-q').value.trim(),type=$('sb-type').value;sessLoaded=true;
  $('sb-searchstat').textContent='Loading…';
  const mine=q?songs.filter(s=>norm(s.title).includes(norm(q))):[];
  $('sb-inlib').innerHTML=mine.length?`<div class="notice notice-info inline"><p>Already in your library: ${mine.map(s=>`<a href="#" data-id="${s.id}" class="sb-open">${esc(s.title)}</a>`).join(', ')}</p></div>`:'';
  ajax('cdm_sb_search',{q,type,page}).then(d=>{
    sessPage=d.page||page;sessPages=d.pages||1;
    results=d.tunes;renderSession();
    const what=q||type?'':'Most popular tunes · ';
    $('sb-searchstat').textContent=results.length?`${what}${d.total} tunes · page ${sessPage} of ${sessPages}`:'No tunes found.';
    $('sb-prev').hidden=sessPage<=1;$('sb-next').hidden=sessPage>=sessPages;
  }).catch(err=>{$('sb-searchstat').textContent=err.message;});
}
function renderSession(){
  const hide=$('sb-hide').checked;
  $('sb-results-wrap').hidden=!results.length;
  $('sb-results').innerHTML=results.map((t,i)=>{const m=libMatch(t.name);if(hide&&m)return '';
    return `<tr data-i="${i}"><td><strong>${esc(t.name)}</strong> <a href="${esc(t.url)}" target="_blank" rel="noopener" class="sb-muted">view ↗</a></td><td>${esc(t.type)}</td>
      <td>${m?`<span class="sb-have">Yes: <a href="#" data-id="${m.id}" class="sb-open">${esc(m.title)}</a></span>`:'<span class="sb-muted">No</span>'}</td>
      <td><button type="button" class="button ${m?'':'button-primary'} sb-import">${m?'Import anyway':'Import'}</button></td></tr>`;}).join('');
}
$('sb-search').addEventListener('submit',e=>{e.preventDefault();sessionLoad(1);});
$('sb-type').addEventListener('change',()=>sessionLoad(1));
$('sb-hide').addEventListener('change',renderSession);
$('sb-prev').addEventListener('click',()=>sessionLoad(sessPage-1));
$('sb-next').addEventListener('click',()=>sessionLoad(sessPage+1));

/* ---------- Mutopia: cached guitar catalog, filtered here ---------- */
let mu=null,muShown=50;
const muLic=i=>/public domain/i.test(i.license)?'pd':'cc';
function muMatch(i){
  const byRef=songs.find(s=>s.source==='mutopia'&&s.source_ref===i.info);if(byRef)return byRef;
  const sur=norm(i.composer.replace(/\(.*\)/,'')).split(' ').pop();
  return songs.find(s=>norm(s.title)===norm(i.title)&&norm(s.composer).includes(sur));
}
function muLoad(){
  ajax('cdm_sb_mutopia_get',{}).then(d=>{mu=d.catalog;muSetup();}).catch(err=>{$('mu-stat').textContent=err.message;});
}
function muSetup(){
  if(!mu||!mu.items){$('mu-stat').textContent='The catalog isn’t loaded yet. Loading reads Mutopia’s guitar listing once (about a minute) and keeps it on your site.';$('mu-refresh').textContent='Load catalog';return;}
  $('mu-refresh').textContent='Refresh catalog';
  $('mu-stat').textContent=`${mu.items.length} solo guitar pieces · updated ${mu.updated}`;
  const comps=[...new Set(mu.items.map(i=>i.composer))].sort((a,b)=>a.split(' ').pop().localeCompare(b.split(' ').pop()));
  $('mu-composer').innerHTML='<option value="">All composers</option>'+comps.map(c=>`<option>${esc(c)}</option>`).join('');
  const st=[...new Set(mu.items.map(i=>i.style).filter(Boolean))].sort();
  $('mu-style').innerHTML='<option value="">All periods</option>'+st.map(c=>`<option>${esc(c)}</option>`).join('');
  $('mu-filters').hidden=false;muShown=50;muRender();
}
function muFiltered(){
  const q=norm($('mu-q').value),c=$('mu-composer').value,st=$('mu-style').value,l=$('mu-license').value,hide=$('mu-hide').checked;
  return mu.items.map((it,i)=>Object.assign({i},it)).filter(it=>(!q||norm(it.title+' '+it.composer+' '+it.opus).includes(q))&&(!c||it.composer===c)&&(!st||it.style===st)&&(!l||muLic(it)===l)&&(!hide||!muMatch(it)));
}
function muRender(){
  const list=muFiltered();
  $('mu-count').textContent=`${list.length} pieces`;
  $('mu-wrap').hidden=!list.length;
  $('mu-list').innerHTML=list.slice(0,muShown).map(it=>{const m=muMatch(it);
    return `<tr data-i="${it.i}"><td><strong>${esc(it.title)}</strong> ${it.info?`<a href="${esc(it.info)}" target="_blank" rel="noopener" class="sb-muted">view ↗</a>`:''}</td><td>${esc(it.composer)}</td><td>${esc(it.opus==='n/a'?'':it.opus.replace(/^O\s*(\d)/,'Op. $1'))}</td><td>${esc(it.style)}</td>
      <td>${muLic(it)==='pd'?'Public domain':'<span title="'+esc(it.license)+'">Creative Commons</span>'}</td>
      <td>${m?`<span class="sb-have">Yes: <a href="#" data-id="${m.id}" class="sb-open">${esc(m.title)}</a></span>`:'<span class="sb-muted">No</span>'}</td>
      <td><button type="button" class="button ${m?'':'button-primary'} mu-import">${m?'Import anyway':'Import'}</button></td></tr>`;}).join('');
  $('mu-more').hidden=list.length<=muShown;
}
['mu-q'].forEach(id=>$(id).addEventListener('input',()=>{muShown=50;muRender();}));
['mu-composer','mu-style','mu-license','mu-hide'].forEach(id=>$(id).addEventListener('change',()=>{muShown=50;muRender();}));
$('mu-more').addEventListener('click',()=>{muShown+=50;muRender();});
$('mu-refresh').addEventListener('click',()=>{
  const b=$('mu-refresh');b.disabled=true;
  const step=startat=>ajax('cdm_sb_mutopia_build',{startat}).then(d=>{
    if(d.done){mu=d.catalog;b.disabled=false;muSetup();return;}
    $('mu-stat').textContent=`Reading Mutopia’s guitar listing… ${d.count} pieces so far`;step(d.next);
  }).catch(err=>{b.disabled=false;$('mu-stat').textContent=err.message+' You can press the button again to retry.';});
  $('mu-stat').textContent='Reading Mutopia’s guitar listing…';step(0);
});
$('mu-list').addEventListener('click',e=>{
  const b=e.target.closest('.mu-import');if(!b)return;const it=mu.items[+b.closest('tr').dataset.i];
  const m=muMatch(it);if(m&&!confirm(`You already have “${m.title}”. Import another copy?`))return;
  b.disabled=true;b.textContent='Loading…';
  ajax('cdm_sb_midi',{url:it.midi}).then(d=>{b.disabled=false;b.textContent='Import';openMidi(it,MIDI.fromBase64(d.midi),{});})
    .catch(err=>{b.disabled=false;b.textContent='Import';alert(err.message);});
});
function openMidi(it,bytes,o){
  let r;try{r=MIDI.convert(bytes,o);}catch(err){alert('This MIDI file couldn’t be read: '+err.message);return;}
  if(!r.ok){alert(r.error);return;}
  const yr=/^\d{4}/.test(it.year)?it.year:((it.composer.match(/\(([^)]+)\)/)||[])[1]||it.year||'');
  const lic=muLic(it)==='pd'?'public domain':it.license;
  const d=draftFromConvert(r,{title:it.title,composer:it.composer.replace(/\s*\(.*\)/,''),year:yr,source:'mutopia',source_ref:it.info||it.midi,
    about:`${it.opus&&it.opus!=='n/a'?it.opus.replace(/^O\s*(\d)/,'Op. $1')+'. ':''}${r.mode==='melody'?'Top line of the guitar part':r.voices>1?'Full guitar part, melody and bass':'Full guitar part'}. From the Mutopia Project (${lic}).`});
  d.style='classical';
  openEditor(null,d,{kind:'midi',item:it,bytes,opts:Object.assign({mode:'two',track:'all',pickup:0},o,{mode:r.mode,shift:r.shift}),tracks:r.tracks});
}

document.addEventListener('click',e=>{const a=e.target.closest('.sb-open');if(!a)return;e.preventDefault();openEditor(songs.find(s=>+s.id===+a.dataset.id));});
$('sb-results').addEventListener('click',e=>{
  const b=e.target.closest('.sb-import');if(!b)return;const t=results[+b.closest('tr').dataset.i];
  b.disabled=true;b.textContent='Loading…';
  ajax('cdm_sb_tune',{id:t.id}).then(d=>{
    b.disabled=false;b.textContent='Import';
    if(!d.settings.length)throw new Error('That tune has no settings to import.');
    const m=libMatch(d.name,d.aliases);
    if(m&&!confirm(`You already have “${m.title}”. Import another copy?`))return;
    openImport(d,0);
  }).catch(err=>{b.disabled=false;b.textContent='Import';alert(err.message);});
});

/* ---------- paste ABC ---------- */
$('sb-abc-go').addEventListener('click',()=>{
  const txt=$('sb-abc').value;if(!txt.trim())return;
  const r=ABC.convert(txt,{});
  if(!r.ok){$('sb-abcstat').textContent=r.error;return;}
  $('sb-abcstat').textContent='';
  const m=libMatch(r.title);
  if(m&&!confirm(`You already have “${m.title}”. Import another copy?`))return;
  openEditor(null,draftFromConvert(r,{title:r.title||'Untitled tune',composer:r.composer||'Traditional',source:'abc'}),{kind:'abc',abc:txt,shift:r.shift});
});

/* ---------- editor ---------- */
let edId=0,edSrc=null,edDraft=null;
function fillSelects(){
  $('ed-level').innerHTML=Object.keys(D.levels).map(k=>`<option value="${k}">${esc(D.levels[k])}</option>`).join('');
  $('ed-style').innerHTML=Object.keys(D.styles).map(k=>`<option value="${k}">${esc(D.styles[k])}</option>`).join('');
  $('ed-key').innerHTML=[...Array(15)].map((_,i)=>i-7).map(k=>`<option value="${k}">${k>0?k+' ♯':k<0?(-k)+' ♭':'None'} · ${esc(C.KEYNAMES[String(k)])}</option>`).join('');
}
fillSelects();
function draftFromConvert(r,base){
  const s={title:base.title,composer:base.composer||'Traditional',year:base.year||'',level:2,style:'folk',key_fifths:r.key,ts:r.ts.join('/'),
    bpm:r.bpm||80,about:base.about||'',notes:r.notes,source:base.source,source_ref:base.source_ref||'',status:'publish'};
  const c=C.checkSong(C.fromRow(s));if(c.ok)s.level=C.guessLevel(C.fromRow(s),c.stats);
  s._warnings=r.warnings;
  return s;
}
function openImport(tune,si){
  const st=tune.settings[si];
  const type=(tune.type||'').toLowerCase();
  const r=ABC.convert(st.abc,{title:tune.name,type,meter:ABC.TYPE_METER[type]||'4/4',unit:'1/8',key:st.key,shift:edSrc&&edSrc.kind==='session'&&edSrc.tune.id===tune.id?edSrc.shift:undefined});
  if(!r.ok){alert(r.error);return;}
  const typeName=type?type.replace(/^\w/,c=>c.toUpperCase()):'Tune';
  const d=draftFromConvert(r,{title:tune.name,composer:'Traditional',year:'',source:'thesession',source_ref:tune.url,
    about:`${typeName} from The Session${tune.settings.length>1?` (setting ${si+1} of ${tune.settings.length})`:''}.`});
  openEditor(null,d,{kind:'session',tune,si,shift:r.shift});
}
function openEditor(row,draft,src){
  edId=row?+row.id:0;edSrc=src||null;
  const s=row||draft||{title:'',composer:'',year:'',level:1,style:'folk',key_fifths:0,ts:'4/4',bpm:80,about:'',notes:'',status:'publish',source:'manual'};
  edDraft=s;
  $('sb-ed-title').textContent=row?'Edit song':draft?'Import song':'Add song';
  $('ed-title').value=s.title;$('ed-composer').value=s.composer;$('ed-year').value=s.year;
  $('ed-level').value=s.level;$('ed-style').value=s.style;$('ed-status').value=s.status;
  $('ed-key').value=s.key_fifths;$('ed-ts').value=s.ts;$('ed-bpm').value=s.bpm;$('ed-about').value=s.about;$('ed-notes').value=s.notes;
  $('ed-octrow').hidden=!(src&&(src.kind==='session'||src.kind==='abc'||src.kind==='midi'));
  $('ed-midirow').hidden=!(src&&src.kind==='midi');
  if(src&&src.kind==='midi'){
    $('ed-mode').value=src.opts.mode;$('ed-pickup').value=String(src.opts.pickup);
    $('ed-track').innerHTML='<option value="all">All parts</option>'+src.tracks.map(t=>`<option value="${t.i}">${esc(t.name.replace(/:$/,''))} (${t.count} notes)</option>`).join('');
    $('ed-track').value=String(src.opts.track);$('ed-track').parentNode.hidden=src.tracks.length<2;
  }
  let srcHtml='';
  if(src&&src.kind==='session'){
    srcHtml=`From <a href="${esc(src.tune.url)}" target="_blank" rel="noopener">The Session</a>`;
    if(src.tune.settings.length>1)srcHtml+=` · Setting <select id="ed-setting">${src.tune.settings.map((x,i)=>`<option value="${i}"${i===src.si?' selected':''}>${i+1} (${esc(x.key)})</option>`).join('')}</select>`;
  }else if(src&&src.kind==='midi'){srcHtml=`From the <a href="${esc(src.item.info||src.item.midi)}" target="_blank" rel="noopener">Mutopia Project</a> · ${esc(src.item.license)}`;
  }else if(row&&row.source==='thesession'&&row.source_ref)srcHtml=`From <a href="${esc(row.source_ref)}" target="_blank" rel="noopener">The Session</a>`;
  else if(row&&row.source==='mutopia'&&row.source_ref)srcHtml=`From the <a href="${esc(row.source_ref)}" target="_blank" rel="noopener">Mutopia Project</a>`;
  $('ed-src').innerHTML=srcHtml;
  const sel=$('ed-setting');if(sel)sel.onchange=()=>{edSrc.shift=undefined;openImport(src.tune,+sel.value);};
  $('sb-editor').hidden=false;document.body.classList.add('sb-modal-open');
  $('ed-title').focus();
  refresh(draft&&draft._warnings);
}
function readForm(){
  return {title:$('ed-title').value.trim(),composer:$('ed-composer').value.trim(),year:$('ed-year').value.trim(),level:+$('ed-level').value,style:$('ed-style').value,
    key_fifths:+$('ed-key').value,ts:$('ed-ts').value,bpm:+$('ed-bpm').value||80,about:$('ed-about').value.trim(),notes:$('ed-notes').value.trim().replace(/\s+/g,' '),
    status:$('ed-status').value,source:edDraft&&edDraft.source||'manual',source_ref:edDraft&&edDraft.source_ref||''};
}
let previewHost=null;
function refresh(extraWarnings){
  const f=readForm(),song=C.fromRow(Object.assign({slug:'preview'},f));
  const c=f.notes?C.checkSong(song):{ok:false,errors:['Add some notes.'],warnings:[]};
  const warns=(extraWarnings||[]).concat(c.warnings||[]);
  let h='';
  if(!c.ok)h+=`<div class="notice notice-error inline"><p>${c.errors.map(esc).join('<br>')}</p></div>`;
  else{
    const st=c.stats,g=C.guessLevel(song,st);
    h+=`<div class="sb-stats"><span><b>${st.bars}</b> bars</span><span><b>${st.notes}</b> notes</span>${st.voices>1?'<span><b>2</b> voices</span>':''}${st.chords?`<span><b>${Math.round(st.chords*100)}%</b> chords</span>`:''}<span>Range <b>${esc(C.midiName(st.low))}–${esc(C.midiName(st.high))}</b> (written)</span><span>Up to fret <b>${st.maxFret}</b></span><span>Suggested level <b>${esc(D.levels[g])}</b></span></div>`;
  }
  if(warns.length)h+=`<div class="notice notice-warning inline"><p>${warns.slice(0,6).map(esc).join('<br>')}${warns.length>6?`<br>…and ${warns.length-6} more`:''}</p></div>`;
  $('ed-check').innerHTML=h;
  $('ed-save').disabled=!c.ok||!f.title;
  if(previewHost){previewHost.remove();previewHost=null;}
  if(c.ok){
    previewHost=document.createElement('div');previewHost.className='cdm-songbook';
    previewHost.dataset.cdmApp='songbook';previewHost.dataset.title='no';previewHost.dataset.preview='1';
    previewHost.innerHTML='<template>'+$('cdm-sb-markup').textContent+'</template>';
    $('ed-preview').appendChild(previewHost);
    window.CDMSongbook.mount(previewHost,[song]);window.CDMSongbookTheme.apply();
  }
}
$('ed-refresh').addEventListener('click',()=>refresh());
let rt=0;['ed-notes','ed-key','ed-ts','ed-bpm','ed-title'].forEach(id=>$(id).addEventListener('change',()=>refresh()));
$('ed-notes').addEventListener('input',()=>{clearTimeout(rt);rt=setTimeout(()=>refresh(),700);});
function midiRedo(change){
  const o=Object.assign({},edSrc.opts,change);
  openMidi(edSrc.item,edSrc.bytes,o);
}
['ed-mode','ed-track','ed-pickup'].forEach(id=>$(id).addEventListener('change',()=>{if(edSrc&&edSrc.kind==='midi')midiRedo({mode:$('ed-mode').value,track:$('ed-track').value,pickup:+$('ed-pickup').value});}));
function shiftOct(d){
  if(edSrc&&edSrc.kind==='midi'){midiRedo({shift:(edSrc.opts.shift||0)+12*d});return;}
  $('ed-notes').value=$('ed-notes').value.replace(/([A-G][#bn]?)(\d)(?=[+\/])/g,(m,p,o)=>p+Math.max(0,Math.min(9,+o+d)));
  if(edSrc)edSrc.shift=(edSrc.shift||0)+12*d;refresh();
}
$('ed-down').addEventListener('click',()=>shiftOct(-1));$('ed-up').addEventListener('click',()=>shiftOct(1));
function closeEditor(){$('sb-editor').hidden=true;document.body.classList.remove('sb-modal-open');if(previewHost){previewHost.remove();previewHost=null;}}
document.querySelector('#sb-editor .sb-close').addEventListener('click',closeEditor);
$('sb-editor').addEventListener('click',e=>{if(e.target===$('sb-editor'))closeEditor();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sb-editor').hidden)closeEditor();});
$('ed-save').addEventListener('click',()=>{
  const f=readForm();if(!f.title){alert('Add a title.');return;}
  const b=$('ed-save');b.disabled=true;b.textContent='Saving…';
  ajax('cdm_sb_save',{id:edId,song:JSON.stringify(f)}).then(d=>{
    songs=d.songs;renderLib();if(mu&&mu.items)muRender();if(results.length)renderSession();closeEditor();showTab('library');
    const tr=document.querySelector(`#sb-lib tr[data-id="${d.id}"]`);if(tr){tr.classList.add('sb-flash');tr.scrollIntoView({block:'center'});}
  }).catch(err=>alert(err.message)).finally(()=>{b.disabled=false;b.textContent='Save song';});
});
$('sb-new').addEventListener('click',()=>openEditor(null,null,null));

renderLib();
muLoad();
})();
