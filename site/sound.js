/* Opt-in sound for the hero staff. Loaded only after the visitor presses "Sound on".
   Pitch follows the pointer's height over the hero (about two octaves, quarter-tone steps,
   a nod to Rdza for quarter-tone accordion); stereo position follows its x. */
(function () {
  'use strict';
  var ctx = null, master = null, delay = null, fb = null, area = null, lastStep = null, lastT = 0, lastX = 0, lastY = 0, lastMove = 0;
  var BASE = 196; // G3
  var STEPS = 48; // 2 octaves in quarter tones

  function tone(step, pan, bright) {
    if (!ctx) return;
    var now = ctx.currentTime;
    var f = BASE * Math.pow(2, step / 24);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(1, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 4; lp.frequency.value = 1200 + bright * 1400;
    var p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (p) p.pan.value = pan;
    [-6, 6].forEach(function (det) {
      var o = ctx.createOscillator();
      o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
      var og = ctx.createGain(); og.gain.value = 0.5;
      o.connect(og); og.connect(lp);
      o.start(now); o.stop(now + 0.7);
    });
    lp.connect(g);
    if (p) { g.connect(p); p.connect(master); } else g.connect(master);
  }

  function onMove(e) {
    var r = area.getBoundingClientRect();
    var y = (e.clientY - r.top) / r.height, x = (e.clientX - r.left) / r.width;
    if (y < 0 || y > 1 || x < 0 || x > 1) return;
    var step = Math.round((1 - y) * STEPS);
    var now = performance.now();
    var dt = Math.max(1, now - lastMove), speed = Math.hypot(e.clientX - lastX, e.clientY - lastY) / dt;
    lastMove = now; lastX = e.clientX; lastY = e.clientY;
    if (step === lastStep || now - lastT < 90) return;
    lastStep = step; lastT = now;
    tone(step, x * 1.6 - 0.8, Math.min(1, speed / 2));
  }

  window.AlinaSound = {
    start: function (hero) {
      if (ctx) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.12;
      delay = ctx.createDelay(1); delay.delayTime.value = 0.28;
      fb = ctx.createGain(); fb.gain.value = 0.25;
      master.connect(ctx.destination);
      master.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(ctx.destination);
      area = hero;
      area.addEventListener('pointermove', onMove);
    },
    // a soft tone when the score lights a mark on scroll
    note: function (t) { if (ctx) tone(Math.round(t * STEPS), t * 1.6 - 0.8, 0.2); },
    stop: function () {
      if (area) area.removeEventListener('pointermove', onMove);
      if (ctx) { ctx.close(); }
      ctx = null; master = null; delay = null; fb = null; lastStep = null;
    },
    isRunning: function () { return !!ctx; }
  };
})();
