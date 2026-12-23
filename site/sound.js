/* Opt-in sound for the hero. Loaded only after the visitor presses "Sound on".
   Plays a recorded excerpt of Alina's music (/assets/hero-sound.mp3, fetched only on click),
   looping, with a fade-in on start and a fade-out on stop. */
(function () {
  'use strict';
  var SRC = '/assets/hero-sound.mp3';
  var VOL = 0.8, FADE_IN = 1200, FADE_OUT = 700;
  var audio = null, raf = 0, running = false;

  function fade(to, ms, done) {
    cancelAnimationFrame(raf);
    var from = audio.volume, t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, Math.max(0, (now - t0) / ms));
      audio.volume = from + (to - from) * k;
      if (k < 1) raf = requestAnimationFrame(step); else if (done) done();
    })(t0);
  }

  window.AlinaSound = {
    start: function () {
      if (running) return;
      if (!audio) { audio = new Audio(SRC); audio.loop = true; audio.preload = 'auto'; }
      running = true;
      audio.volume = 0;
      var p = audio.play();
      if (p && p.catch) p.catch(function () { running = false; });
      fade(VOL, FADE_IN);
    },
    note: function () {}, // the recording plays on its own; scroll marks stay silent
    stop: function () {
      if (!audio || !running) return;
      running = false;
      fade(0, FADE_OUT, function () { if (!running) audio.pause(); });
    },
    isRunning: function () { return running; }
  };
})();
