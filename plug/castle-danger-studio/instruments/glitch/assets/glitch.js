/* Glitch Rig for Castle Danger Studio. Castle Danger Music Company.
   Defines the glitch types; the sound work happens in glitch-worklet.js on the studio's master bus. */
(function () {
  'use strict';
  var me = document.currentScript && document.currentScript.src || '';
  var q = me.indexOf('?') >= 0 ? me.slice(me.indexOf('?')) : '';
  var base = me.replace(/glitch\.js(\?.*)?$/, '');
  var SL = [[4, '1/4'], [2, '1/8'], [1, '1/16'], [0.5, '1/32'], [0.25, '1/64']];
  var types = {
    tapestop: { name: 'Tape Stop', len: 8, desc: 'The tape slows down and grinds to a halt.',
      params: [{ id: 'curve', label: 'Curve', min: 0, max: 1, def: 0.5 }] },
    tapestart: { name: 'Tape Start', len: 8, desc: 'Spins up from silence to full speed.',
      params: [{ id: 'curve', label: 'Curve', min: 0, max: 1, def: 0.5 }] },
    stutter: { name: 'Stutter', len: 8, desc: 'Repeats a slice. Speed it up, bend its pitch, fade it out.',
      params: [{ id: 'slice', label: 'Slice', choices: SL, def: 1 }, { id: 'accel', label: 'Speed up', min: 0, max: 1, def: 0 },
        { id: 'pitch', label: 'Pitch', min: -24, max: 24, def: 0, step: 1, unit: 'st' }, { id: 'decay', label: 'Fade', min: 0, max: 1, def: 0 }] },
    reverse: { name: 'Reverse', len: 8, desc: 'Plays what just happened backwards.', params: [] },
    gate: { name: 'Chopper', len: 16, desc: 'Chops the sound on and off in rhythm.',
      params: [{ id: 'rate', label: 'Rate', choices: [[4, '1/4'], [2, '1/8'], [1, '1/16'], [0.5, '1/32']], def: 1 },
        { id: 'duty', label: 'Length', min: 0.1, max: 0.9, def: 0.5 }, { id: 'depth', label: 'Depth', min: 0, max: 1, def: 1 }] },
    crush: { name: 'Crush Burst', len: 8, desc: 'Turns the mix into a broken digital signal.',
      params: [{ id: 'bits', label: 'Bits', min: 2, max: 12, def: 5, step: 1 }, { id: 'down', label: 'Downsample', min: 1, max: 40, def: 10, step: 1 },
        { id: 'mix', label: 'Mix', min: 0, max: 1, def: 1 }] },
    scramble: { name: 'Scramble', len: 16, desc: 'Jumps around the last few bars in random slices.',
      params: [{ id: 'slice', label: 'Slice', choices: SL, def: 1 }, { id: 'chaos', label: 'Chaos', min: 0, max: 1, def: 0.6 },
        { id: 'rev', label: 'Reverse', min: 0, max: 1, def: 0.2 }, { id: 'range', label: 'Look back', min: 1, max: 4, def: 1, step: 1, unit: 'bars' }] },
    dropout: { name: 'Dropout', len: 16, desc: 'Random gaps, like a dying tape or a bad signal.',
      params: [{ id: 'amount', label: 'Amount', min: 0, max: 1, def: 0.4 }] },
    wow: { name: 'Warped Tape', len: 16, desc: 'Pitch sags and wobbles like stretched tape.',
      params: [{ id: 'depth', label: 'Depth', min: 0.005, max: 0.15, def: 0.04 }, { id: 'rate', label: 'Rate', min: 0.2, max: 8, def: 2, unit: 'Hz' }] }
  };
  if (window.CDStudio) window.CDStudio.defineModule('glitch', { params: [], presets: {}, types: types, worklet: base + 'glitch-worklet.js' + q });
})();
