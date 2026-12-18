(function () {
  'use strict';

  /* ====== 여기만 바꾸세요 ====== */
  var LINK = 'https://www.instagram.com/hynxzjw/';   // QR에 들어갈 내 링크
  var TREE = 'blush';   // classic, dots, blush, snow, blue, fairy, neon, lace, glitch, ribbon
  var START_VIEW = 'tree';  // 'tree' = 나무부터, 'qr' = QR부터
  var SNOW = true;          // 눈 내리기
  var BAUBLES = true;       // 장식 공
  /* ============================ */

  var E = window.QRTree;
  function qrText(link) { return /^[a-z][a-z0-9+.-]*:/i.test(link) ? link : 'https://' + link; }

  var canvas = document.getElementById('tree');
  var stage = document.getElementById('stage');
  var hint = document.getElementById('hint');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var state = { view: START_VIEW };
  var anim = { p: START_VIEW === 'tree' ? 0 : 1, drop: 0 };
  var TILT = 0.6;

  function syncUI() {
    var text = state.view === 'qr' ? 'Tap to see the tree' : 'Tap the tree to see QR code';
    hint.textContent = text;
    stage.setAttribute('aria-label', text);
  }

  stage.addEventListener('click', function () {
    state.view = state.view === 'qr' ? 'tree' : 'qr';
    syncUI();
  });

  function fit() {
    var dpr = Math.min(2, window.devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return null;
    var W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    return { ctx: canvas.getContext('2d'), w: w, h: h, dpr: dpr };
  }

  var t0 = performance.now(), last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;

    var camTarget = state.view !== 'qr' ? 1 : 0;
    var pTarget = 1 - camTarget;
    if (reduceMotion) anim.p = pTarget;
    else anim.p += Math.max(-dt / TILT, Math.min(dt / TILT, pTarget - anim.p));
    anim.drop = reduceMotion ? 1 : Math.min(1, anim.drop + dt / 0.9);
    var c = 1 - E.ease(Math.max(0, Math.min(1, anim.p)));
    var reveal = Math.max(0, Math.min(1, (anim.p - 0.12) / 0.88));

    var f = fit(); if (!f) return;
    var small = f.w < 720;
    E.draw(f.ctx, f.w, f.h, qrText(LINK), TREE, {
      cam: c, reveal: reveal, grow: 1, drop: anim.drop, treeMix: c,
      time: reduceMotion ? 0 : (now - t0) / 1000,
      dpr: f.dpr, fs: small ? 6.5 : 12, bloomScale: small ? 0.56 : 1,
      fill: small ? 0.94 : f.w < 1250 ? 0.84 : 0.84, treeDrop: small ? 0.035 : 0,
      fall: SNOW, baubles: BAUBLES
    });
  }

  syncUI();
  requestAnimationFrame(frame);
})();