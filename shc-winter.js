/* SHC Solar Suite – decor de iarnă pe pagina principală: ninsoare și stele care sclipesc (14.12.2026).
 * Apare automat doar între 1 decembrie și 15 ianuarie. Nu blochează clicurile, se oprește când tab-ul nu e vizibil
 * și nu pornește deloc la cei care au cerut „mișcare redusă” în sistem.
 */
(function () {
  'use strict';
  if (window.__shcWinter) return; window.__shcWinter = true;
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  if (!((m === 11) || (m === 0 && d <= 15))) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function start() {
    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9000;';
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var flakes = [], stars = [];
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(70, Math.max(25, W * H / 22000)));
      while (flakes.length < n) flakes.push(newFlake(true));
      flakes.length = n;
      var s = Math.round(Math.min(14, Math.max(6, W / 120)));
      while (stars.length < s) stars.push(newStar());
      stars.length = s;
    }
    function newFlake(anyY) {
      var r = 3.5 + Math.random() * 6.5;
      return { x: Math.random() * W, y: anyY ? Math.random() * H : -12, r: r, vy: 0.3 + r * 0.09 + Math.random() * 0.3, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.02,
               sw: 0.4 + Math.random() * 0.9, ph: Math.random() * 6.28, a: 0.45 + Math.random() * 0.45 };
    }
    function newStar() {
      return { x: Math.random() * W, y: Math.random() * H * 0.45, s: 3 + Math.random() * 5,
               t: -Math.random() * 9000, dur: 1400 + Math.random() * 1600, wait: 2500 + Math.random() * 7000 };
    }
    function drawFlake(x, y, r, rot, col) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.8, r / 6); ctx.lineCap = 'round';
      ctx.beginPath();
      for (var k = 0; k < 6; k++) {
        ctx.moveTo(0, 0); ctx.lineTo(0, -r);
        var b = r * 0.55, l = r * 0.32;
        ctx.moveTo(0, -b); ctx.lineTo(-l * 0.8, -b - l * 0.6);
        ctx.moveTo(0, -b); ctx.lineTo(l * 0.8, -b - l * 0.6);
        if (r > 6) {
          var b2 = r * 0.28, l2 = r * 0.2;
          ctx.moveTo(0, -b2); ctx.lineTo(-l2 * 0.8, -b2 - l2 * 0.6);
          ctx.moveTo(0, -b2); ctx.lineTo(l2 * 0.8, -b2 - l2 * 0.6);
        }
        ctx.rotate(Math.PI / 3);
      }
      ctx.stroke(); ctx.restore();
    }
    function drawStar(x, y, s, a, col) {
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.translate(x, y);
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s);
      ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s); ctx.fill();
      ctx.globalAlpha = a * 0.35; ctx.beginPath(); ctx.arc(0, 0, s * 0.9, 0, 6.28); ctx.fill();
      ctx.restore();
    }
    var last = performance.now(), running = true;
    function frame(t) {
      if (!running) return;
      var dt = Math.min(50, t - last) / 16.7; last = t;
      ctx.clearRect(0, 0, W, H);
      var light = document.documentElement.getAttribute('data-shc-theme') === 'light';
      var snow = light ? '148,163,184' : '255,255,255';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy * dt; f.ph += 0.012 * dt; f.x += Math.sin(f.ph) * f.sw * 0.35 * dt;
        if (f.y > H + 12 || f.x < -10 || f.x > W + 10) { flakes[i] = newFlake(false); continue; }
        f.rot += f.vr * dt;
        drawFlake(f.x, f.y, f.r, f.rot, 'rgba(' + snow + ',' + f.a + ')');
      }
      var starCol = light ? '#D97706' : '#FCD34D';
      for (var j = 0; j < stars.length; j++) {
        var st = stars[j]; st.t += 16.7 * dt;
        if (st.t < 0) continue;
        if (st.t > st.dur) { if (st.t > st.dur + st.wait) stars[j] = Object.assign(newStar(), { t: 0 }); continue; }
        var p = st.t / st.dur, a = Math.sin(p * Math.PI);
        drawStar(st.x, st.y, st.s * (0.6 + 0.4 * a), a * 0.9, starCol);
      }
      requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) running = false; else if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    });
    requestAnimationFrame(frame);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
