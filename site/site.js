/* Page behaviour for the Alina Dzięcioł site. The engine (scrollcraft.js) is untouched;
   everything bespoke lives here and reads scroll itself. */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp01 = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var sound = { onNote: null }; // filled in only after the visitor turns sound on

  // progress of a pinned act: 0 when its top meets the viewport top, 1 when its bottom meets the viewport bottom
  function pinP(el) {
    var r = el.getBoundingClientRect();
    var travel = r.height - innerHeight;
    return travel > 0 ? clamp01(-r.top / travel) : (r.top < 0 ? 1 : 0);
  }

  // ---------------------------------------------------------------- menu
  var bar = document.querySelector('.bar');
  var menu = document.querySelector('.bar__menu');
  if (menu) {
    menu.addEventListener('click', function () {
      var open = !bar.classList.contains('is-open');
      bar.classList.toggle('is-open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.textContent = open ? (document.documentElement.lang === 'pl' ? 'Zamknij' : 'Close') : 'Menu';
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('is-open')) menu.click(); });
    bar.querySelectorAll('.bar__nav a').forEach(function (a) { a.addEventListener('click', function () { if (bar.classList.contains('is-open')) menu.click(); }); });
  }

  // ---------------------------------------------------------------- lite YouTube
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.lite__play');
    if (!btn) return;
    var box = btn.closest('.lite');
    var id = box.getAttribute('data-yt'), start = +box.getAttribute('data-start') || 0;
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0' + (start ? '&start=' + start : '');
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.title = btn.textContent.trim();
    box.appendChild(f);
    btn.remove();
    f.focus();
  });

  // ---------------------------------------------------------------- works list: type, recording and text filters together
  var tools = document.querySelector('[data-wl-tools]');
  var list = document.querySelector('[data-wl]');
  if (tools && list) {
    var rows = [].slice.call(list.querySelectorAll('.wl__row'));
    var years = [].slice.call(list.querySelectorAll('.wl__year'));
    var input = tools.querySelector('[data-wl-q]');
    var recBtn = tools.querySelector('[data-wl-rec]');
    var countEl = tools.querySelector('[data-wl-count]');
    var empty = list.querySelector('[data-wl-empty]');
    var kindBtns = [].slice.call(tools.querySelectorAll('[data-kind]'));
    var state = { kind: '', rec: false, q: '' };
    var fold = function (x) { return x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').trim(); };
    var apply = function () {
      var words = state.q ? state.q.split(/\s+/) : [];
      var n = 0;
      rows.forEach(function (r) {
        var hay = r.getAttribute('data-q');
        var ok = (!state.kind || r.getAttribute('data-kind') === state.kind) &&
          (!state.rec || r.getAttribute('data-rec') === '1') &&
          words.every(function (w) { return hay.indexOf(w) > -1; });
        r.hidden = !ok; if (ok) n++;
      });
      years.forEach(function (y) { y.hidden = !y.querySelector('.wl__row:not([hidden])'); });
      empty.hidden = n > 0;
      countEl.textContent = tools.getAttribute('data-shown').replace('{n}', n).replace('{total}', tools.getAttribute('data-total'));
    };
    kindBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        state.kind = b.getAttribute('data-kind');
        kindBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        apply();
      });
    });
    recBtn.addEventListener('click', function () {
      state.rec = !state.rec; recBtn.setAttribute('aria-pressed', String(state.rec)); apply();
    });
    input.addEventListener('input', function () { state.q = fold(input.value); apply(); });
    list.querySelector('[data-wl-clear]').addEventListener('click', function () {
      state = { kind: '', rec: false, q: '' }; input.value = '';
      kindBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-kind') === '')); });
      recBtn.setAttribute('aria-pressed', 'false'); apply(); input.focus();
    });
  }

  // ---------------------------------------------------------------- score (peak)
  var peak = document.querySelector('.peak');
  var score = peak && peak.querySelector('.score');
  var marks = score ? [].slice.call(score.querySelectorAll('.mk')).map(function (m) { return { el: m, t: +m.getAttribute('data-t') }; }) : [];
  var frame = peak && peak.querySelector('.peak__frame');
  var VBW = 2400, WAVE_FROM = 1720 / VBW;

  function drawScore(p) {
    // 0..0.08: staff unrolls; 0.08..0.92: playhead travels; marks light behind it; past 0.72 notation dissolves into the wave
    var unroll = clamp01(p / 0.1);
    var head = clamp01((p - 0.06) / 0.84);
    var fw = frame.clientWidth;
    var svgW = score.clientWidth || score.getBoundingClientRect().width;
    // keep the playhead around 42% of the frame once the score is wider than the frame
    var headPx = head * svgW;
    var pan = Math.max(0, Math.min(svgW - fw, headPx - fw * 0.42));
    score.style.setProperty('--pan', pan.toFixed(1));
    score.style.setProperty('--reveal', (unroll * 100).toFixed(2) + '%');
    score.style.setProperty('--head', (head * VBW).toFixed(1) + 'px');
    score.style.setProperty('--head-o', p > 0.04 && p < 0.97 ? '1' : '0');
    var wave = clamp01((head - WAVE_FROM) / (1 - WAVE_FROM));
    score.style.setProperty('--wave', (WAVE_FROM * 100 + wave * (100 - WAVE_FROM * 100)).toFixed(2) + '%');
    var dissolve = head > 0.8;
    for (var i = 0; i < marks.length; i++) {
      var m = marks[i];
      var on = head >= m.t;
      if (on !== m.on) { m.el.classList.toggle('on', on); m.on = on; if (on && sound.onNote) sound.onNote(m); }
      var gone = dissolve && m.t < head - 0.22;
      if (gone !== m.gone) { m.el.classList.toggle('gone', gone); m.gone = gone; }
    }
    if (!(head > WAVE_FROM)) score.style.setProperty('--wave', '0%');
  }

  // The score plays by itself: one pass of PLAY ms while the section is on screen, a short rest, then again.
  // It pauses off screen and in hidden tabs. Reduced motion shows the finished score, still.
  var PLAY = 11000, REST = 2600;
  if (score) {
    if (reduce) drawScore(1);
    else {
      var raf = 0, visible = false, elapsed = 0, last = 0;
      var loop = function (now) {
        elapsed += Math.min(64, now - (last || now)); last = now;
        var cyc = elapsed % (PLAY + REST);
        drawScore(cyc < PLAY ? cyc / PLAY : 1);
        raf = requestAnimationFrame(loop);
      };
      var run = function () { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } };
      var stop = function () { if (raf) cancelAnimationFrame(raf); raf = 0; };
      drawScore(0);
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? run() : stop(); }, { threshold: 0.35 }).observe(peak);
      document.addEventListener('visibilitychange', function () { document.hidden ? stop() : run(); });
    }
  }

  // ---------------------------------------------------------------- coda convergence
  var coda = document.querySelector('.coda__lines') && document.querySelector('.coda[data-sc-act]');
  var codaLines = coda ? [].slice.call(coda.querySelectorAll('.coda__lines line')) : [];
  codaLines.forEach(function (l, i) { l.style.setProperty('--dy', ((2 - i) * 40 * 0.82).toFixed(1) + 'px'); });
  function drawCoda(p) {
    var conv = clamp01((p - 0.05) / 0.6);
    var e = 1 - Math.pow(1 - conv, 3);
    coda.style.setProperty('--conv', e.toFixed(3));
    coda.style.setProperty('--bar', clamp01((p - 0.45) / 0.35).toFixed(3));
  }

  // ---------------------------------------------------------------- staff index
  var railLinks = [].slice.call(document.querySelectorAll('.rail a'));
  var railTargets = railLinks.map(function (a) { return document.getElementById(a.getAttribute('data-rail')); });
  function drawRail() {
    var mid = innerHeight * 0.45, cur = 0;
    for (var i = 0; i < railTargets.length; i++) { var t = railTargets[i]; if (t && t.getBoundingClientRect().top <= mid) cur = i; }
    railLinks.forEach(function (a, i) { a.classList.toggle('is-current', i === cur); if (i === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  }

  // ---------------------------------------------------------------- loop
  var ticking = false;
  function frameTick() {
    ticking = false;
    if (coda) drawCoda(reduce ? 1 : pinP(coda));
    if (railLinks.length) drawRail();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frameTick); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frameTick();

  // ---------------------------------------------------------------- opt-in sound
  // Silent by default. A recorded excerpt of Alina's music, fetched only on the first click
  // and started inside the click itself so mobile browsers allow it. Loops; fades in and out
  // (iOS ignores volume, so there it simply starts and stops).
  var btn = document.querySelector('.sound');
  if (btn && !reduce && 'Audio' in window) {
    btn.hidden = false;
    var label = btn.querySelector('.sound__label');
    var next = btn.parentNode.querySelector('.sound__next');
    var audio = null, playing = false, fadeRaf = 0, VOL = 0.8;
    var set = function (on) {
      btn.setAttribute('aria-pressed', String(on));
      label.textContent = on ? btn.getAttribute('data-on') : btn.getAttribute('data-off');
      if (next && on) next.hidden = false; // stays visible once shown, so the link can still be clicked
    };
    var fade = function (to, ms, done) {
      cancelAnimationFrame(fadeRaf);
      var from = audio.volume, t0 = performance.now();
      (function step(now) {
        var k = Math.min(1, Math.max(0, (now - t0) / ms));
        audio.volume = from + (to - from) * k;
        if (k < 1) fadeRaf = requestAnimationFrame(step); else if (done) done();
      })(t0);
    };
    btn.addEventListener('click', function () {
      if (playing) {
        playing = false; set(false);
        fade(0, 700, function () { if (!playing) audio.pause(); });
        return;
      }
      if (!audio) { audio = new Audio('/assets/hero-sound.mp3'); audio.loop = true; audio.preload = 'auto'; }
      playing = true; set(true);
      audio.volume = 0;
      var p = audio.play();
      if (p && p.catch) p.catch(function () { playing = false; set(false); });
      fade(VOL, 1200);
    });
    addEventListener('pagehide', function () { if (audio) { audio.pause(); playing = false; set(false); } });
  }
})();

// Contact page: the address is stored reversed and base64-encoded so scrapers cannot read it;
// it is decoded only when the visitor asks for it.
(function () {
  var card = document.querySelector('.contact__card[data-m]');
  if (!card) return;
  var reveal = card.querySelector('.contact__reveal');
  reveal.addEventListener('click', function () {
    var addr = atob(card.getAttribute('data-m')).split('').reverse().join('');
    var link = card.querySelector('.contact__mail');
    link.textContent = addr; link.href = 'mailto:' + addr; link.hidden = false;
    card.querySelector('[data-copy]').setAttribute('data-copy', addr);
    card.querySelector('[data-gmail]').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(addr);
    card.querySelector('[data-mailapp]').href = 'mailto:' + addr;
    card.querySelector('.contact__acts').hidden = false;
    reveal.remove();
    link.focus();
  });
})();

// Contact page: copy the address, with a fallback for browsers without the async clipboard.
(function () {
  var btn = document.querySelector('[data-copy]');
  if (!btn) return;
  var status = document.querySelector('.contact__status');
  var label = btn.textContent;
  btn.addEventListener('click', function () {
    var text = btn.getAttribute('data-copy');
    function done() {
      btn.textContent = btn.getAttribute('data-done');
      if (status) status.textContent = btn.getAttribute('data-done') + ': ' + text;
      setTimeout(function () { btn.textContent = label; }, 2200);
    }
    function legacy() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      ta.remove();
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, legacy);
    else legacy();
  });
})();

// Contact form: posts to Web3Forms. Without a key it says so and points to the email instead.
(function () {
  var form = document.querySelector('.cform');
  if (!form) return;
  var status = form.querySelector('.cform__status');
  var btn = form.querySelector('[type=submit]');
  var label = btn.textContent;
  function say(msg, bad) { status.textContent = msg; status.classList.toggle('is-bad', !!bad); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var key = form.getAttribute('data-key');
    if (!key) { say(form.getAttribute('data-off'), true); return; }
    var fd = new FormData(form);
    if (fd.get('botcheck')) return;
    // Sent as multipart form data: a simple request with no CORS preflight.
    var data = new FormData();
    data.append('access_key', key);
    data.append('subject', form.getAttribute('data-subject') + ': ' + fd.get('topic'));
    data.append('from_name', fd.get('name'));
    ['name', 'email', 'topic', 'message'].forEach(function (k) { data.append(k, fd.get(k)); });
    btn.disabled = true; btn.textContent = form.getAttribute('data-sending'); say('');
    fetch('https://api.web3forms.com/submit', {
      method: 'POST', body: data
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res.success) throw new Error(res.message);
      form.reset(); say(form.getAttribute('data-ok'));
    }).catch(function () { say(form.getAttribute('data-fail'), true); })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  });
})();
