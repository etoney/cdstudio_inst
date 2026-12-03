/* Castle Danger Studio Bridge 1.2.0. Castle Danger Music Company.
   Loads Castle Danger instruments into Castle Danger Studio on demand and gives the studio one way to talk to all of them.

   Every instrument, once loaded, exposes host.__studio:
     getPatch() -> {params, name}       the current sound, as plain JSON
     setPatch({params, name})            load a sound
     noteOn(midi, velocity0to1) / noteOff(midi) / allOff()   live playing
     render(notes, seconds) -> Promise<AudioBuffer>
        notes: [{t: startSec, d: lengthSec, m: midi, v: 0..1}], rendered offline with the instrument's own engine and effects

   Each instrument plugin builds host.__studio into its own code. */
(function () {
'use strict';
if (window.CDStudioBridge) return;
var LIST = window.CDStudioInstruments || [];
var REST = window.CDStudioREST || '/wp-json/cdstudio/v1/';
var NONCE = window.CDStudioNonce || '';

var state = {};
var home = null;

function loadCss(href) {
  if (!href || document.querySelector('link[data-cds-css="' + href + '"]')) return;
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.setAttribute('data-cds-css', href);
  document.head.appendChild(l);
}
function runScript(src) {
  return new Promise(function (res, rej) {
    var s = document.createElement('script');
    s.src = src;
    s.onload = function () { res(); };
    s.onerror = function () { rej(new Error('Could not load ' + src.split('?')[0].split('/').pop())); };
    document.body.appendChild(s);
  });
}
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function load(id) {
  if (state[id]) return state[id].promise;
  var man = LIST.filter(function (m) { return m.id === id; })[0];
  if (!man) return Promise.reject(new Error('Unknown instrument: ' + id));
  var st = state[id] = {};
  st.promise = (async function () {
    var r = await fetch(REST + 'instrument/' + encodeURIComponent(id), { credentials: 'same-origin', headers: NONCE ? { 'X-WP-Nonce': NONCE } : {} });
    if (!r.ok) throw new Error(man.name + ' could not be loaded (' + r.status + ').');
    var j = await r.json();
    var wrap = document.createElement('div');
    wrap.className = 'cds-inst'; wrap.setAttribute('data-instrument', id); wrap.innerHTML = j.html;
    (home || document.body).appendChild(wrap);
    st.wrap = wrap;
    (j.styles || []).forEach(loadCss);
    for (var k = 0; k < (j.scripts || []).length; k++) {
      await runScript(j.scripts[k].src);
    }
    var host = wrap.querySelector(man.host);
    var t0 = Date.now();
    while (!(host && host.__studio)) {
      if (Date.now() - t0 > 15000) throw new Error(man.name + ' did not start.');
      await wait(50); host = wrap.querySelector(man.host);
    }
    st.host = host; st.api = host.__studio;
    return st.api;
  })();
  st.promise.catch(function () { if (st.wrap) st.wrap.remove(); delete state[id]; });
  return st.promise;
}

window.CDStudioBridge = {
  version: '1.2.0',
  list: function () { return LIST.slice(); },
  /* where loaded instruments live: a light-DOM element (the studio's host, so slots can place them) */
  setHome: function (el) { home = el; Object.keys(state).forEach(function (k) { if (state[k].wrap) el.appendChild(state[k].wrap); }); },
  load: load,
  api: function (id) { return state[id] && state[id].api || null; },
  /* show one instrument in the studio's "synth" slot, hide the rest */
  show: function (id) { Object.keys(state).forEach(function (k) { var w = state[k].wrap; if (w) { if (k === id) w.setAttribute('slot', 'synth'); else w.removeAttribute('slot'); } }); },
  hide: function () { Object.keys(state).forEach(function (k) { var w = state[k].wrap; if (w) w.removeAttribute('slot'); }); }
};
})();
