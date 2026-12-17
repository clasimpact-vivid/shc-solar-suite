/* SHC Solar Suite – meniu jos pe telefon, comun pentru aplicații (17.12.2026)
 * Pe ecrane ≤ 768px ascunde bara de tab-uri a aplicației și pune jos un meniu cu iconițe mari.
 * Primele 3 tab-uri vizibile apar direct, restul în „Mai mult”. Apăsarea declanșează tab-ul original,
 * deci logica aplicației rămâne neschimbată.
 *
 * SHCBottomNav.init({
 *   tabs:     () => [elemente buton tab],
 *   key, label, icon, isActive, badge: funcții pe buton,
 *   bar:      elementul barei de tab-uri (ascuns pe telefon),
 *   mount:    containerul în care se adaugă meniul (flex column),
 *   observe:  [elemente urmărite pentru schimbări],
 *   after:    (buton) => {} opțional, după apăsare
 * })
 */
(function () {
  'use strict';
  if (window.SHCBottomNav) return;
  var CSS = '' +
    '.shc-bn{display:none;}' +
    '@media(max-width:768px){' +
    '  .shc-bn{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);flex-shrink:0;background:#0d1b2e;border-top:1px solid #1e3a5f;padding:4px 6px calc(6px + env(safe-area-inset-bottom));position:relative;}' +
    '  .shc-bn-hide{display:none!important;}' +
    '  #app{height:100dvh!important;}' +
    '  body.shc-bn-on .shc-theme-float{bottom:calc(76px + env(safe-area-inset-bottom));}' +
    '  .shc-bn{z-index:350;}' +
    '  body.shc-bn-on #sidebar{padding-bottom:calc(70px + env(safe-area-inset-bottom));}' +
    '}' +
    '.shc-bn button{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 0;border:0;background:transparent;color:#94a3b8;font-size:11.5px;font-weight:600;font-family:inherit;cursor:pointer;min-height:52px;}' +
    '.shc-bn .ic{font-size:20px;line-height:22px;height:22px;filter:grayscale(1);opacity:.75;}' +
    '.shc-bn button.on{color:#f1f5f9;font-weight:700;} .shc-bn button.on .ic{filter:none;opacity:1;}' +
    '.shc-bn button.on::after{content:"";position:absolute;top:0;left:30%;right:30%;height:2px;border-radius:2px;background:#F59E0B;}' +
    '.shc-bn .bd{position:absolute;top:3px;left:calc(50% + 6px);min-width:17px;height:17px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:#F59E0B;color:#0F172A;font-size:10.5px;font-weight:800;display:flex;align-items:center;justify-content:center;}' +
    '.shc-bn-sheet{display:none;position:fixed;inset:0;z-index:2500;background:rgba(0,0,0,.55);align-items:flex-end;}' +
    '.shc-bn-sheet.show{display:flex;}' +
    '.shc-bn-sheet .sh{background:#0d1b2e;border-top:1px solid #1e3a5f;border-radius:14px 14px 0 0;width:100%;padding:10px 12px calc(14px + env(safe-area-inset-bottom));}' +
    '.shc-bn-sheet .grab{width:40px;height:4px;border-radius:2px;background:#334155;margin:0 auto 8px;}' +
    '.shc-bn-sheet button{display:flex;align-items:center;gap:12px;width:100%;min-height:50px;border:0;background:transparent;color:#f1f5f9;font-size:15px;font-weight:600;font-family:inherit;text-align:left;padding:0 8px;border-radius:8px;cursor:pointer;}' +
    '.shc-bn-sheet button.on{background:rgba(245,158,11,.14);}' +
    '.shc-bn-sheet .ic{font-size:20px;width:26px;text-align:center;}' +
    '.shc-bn-sheet .bd{margin-left:auto;min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:#F59E0B;color:#0F172A;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;}';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function visible(el) { return !!el && el.style.display !== 'none' && !el.hidden; }

  window.SHCBottomNav = {
    init: function (o) {
      if (!document.getElementById('shcBnCss')) { var st = document.createElement('style'); st.id = 'shcBnCss'; st.textContent = CSS; document.head.appendChild(st); }
      var nav = document.createElement('nav'); nav.className = 'shc-bn'; nav.setAttribute('aria-label', 'Meniu principal');
      o.mount.appendChild(nav); document.body.classList.add('shc-bn-on');
      if (o.bar) o.bar.classList.add('shc-bn-hide');
      var sheet = document.createElement('div'); sheet.className = 'shc-bn-sheet';
      sheet.innerHTML = '<div class="sh" role="menu"><div class="grab"></div><div class="lst"></div></div>';
      document.body.appendChild(sheet);
      var list = sheet.querySelector('.lst');
      var map = {};
      function tabs() { return o.tabs().filter(visible); }
      function go(k) {
        var b = map[k]; sheet.classList.remove('show');
        if (!b) return;
        b.click();
        if (o.after) try { o.after(b); } catch (e) {}
        setTimeout(build, 0);
      }
      var busy = false;
      function build() {
        if (busy) return; busy = true;
        try {
          var t = tabs(); map = {};
          t.forEach(function (b) { map[o.key(b)] = b; });
          var prim = t.length > 4 ? t.slice(0, 3) : t, rest = t.length > 4 ? t.slice(3) : [];
          var act = t.filter(function (b) { return o.isActive(b); })[0];
          var restOn = act && rest.indexOf(act) >= 0;
          function bd(b) { var n = o.badge ? o.badge(b) : ''; return n ? '<span class="bd">' + esc(n) + '</span>' : ''; }
          var h = prim.map(function (b) {
            var on = b === act;
            return '<button type="button" data-k="' + esc(o.key(b)) + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '><span class="ic" aria-hidden="true">' + esc(o.icon(b)) + '</span>' + bd(b) + esc(o.label(b)) + '</button>';
          }).join('');
          if (rest.length) {
            var rb = rest.map(function (b) { return o.badge ? o.badge(b) : ''; }).filter(Boolean)[0];
            h += '<button type="button" data-k="__more" class="' + (restOn ? 'on' : '') + '"><span class="ic" aria-hidden="true">' + (restOn ? esc(o.icon(act)) : '⋯') + '</span>' + (rb ? '<span class="bd">' + esc(rb) + '</span>' : '') + esc(restOn ? o.label(act) : 'Mai mult') + '</button>';
          }
          if (nav.innerHTML !== h) nav.innerHTML = h;
          list.innerHTML = rest.map(function (b) {
            return '<button type="button" data-k="' + esc(o.key(b)) + '" class="' + (b === act ? 'on' : '') + '"><span class="ic" aria-hidden="true">' + esc(o.icon(b)) + '</span><span style="flex:1;">' + esc(o.label(b)) + '</span>' + bd(b) + '</button>';
          }).join('');
        } finally { busy = false; }
      }
      nav.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; if (b.dataset.k === '__more') sheet.classList.add('show'); else go(b.dataset.k); });
      sheet.addEventListener('click', function (e) { if (e.target === sheet) { sheet.classList.remove('show'); return; } var b = e.target.closest('[data-k]'); if (b) go(b.dataset.k); });
      var mo = new MutationObserver(function () { build(); });
      (o.observe || [o.bar]).forEach(function (el) { if (el) mo.observe(el, { subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'], childList: true, characterData: true }); });
      build();
      return { refresh: build };
    }
  };
})();
