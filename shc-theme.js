/* SHC Solar Suite – tema aplicațiilor: Luminoasă / Întunecată / Ca sistemul (04.12.2026).
 *
 * Alegerea se ține în acest browser (localStorage "shc_theme") și e aceeași în toate aplicațiile suitei.
 *
 * Folosire, în <head>, cât mai sus:
 *   <script src="./shc-theme.js" data-native="dark"></script>
 *     data-native = tema în care e desenată aplicația ("light" sau "dark").
 *     data-mode   = "invert" (implicit): cealaltă temă se obține prin inversarea culorilor paginii;
 *                   "class": aplicația are CSS propriu pentru html.light (de ex. Pontaj).
 * Butonul apare în elementul cu id="shcThemeSlot", dacă există; altfel, mic, în colțul din stânga-jos.
 */
(function () {
  'use strict';
  if (window.SHCTheme) return;

  var KEY = 'shc_theme';
  var cs = document.currentScript;
  var NATIVE = (cs && cs.getAttribute('data-native')) || 'light';
  var MODE = (cs && cs.getAttribute('data-mode')) || 'invert';
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function pref() { try { var v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'system'; } catch (e) { return 'system'; } }
  function effective() { var p = pref(); return p === 'system' ? (mq && mq.matches ? 'dark' : 'light') : p; }

  // Inversarea culorilor pentru aplicațiile fără CSS propriu de temă. Pozele, hărțile și semnăturile se inversează înapoi.
  var css = ''
    + 'html.shc-invert{filter:invert(1) hue-rotate(180deg);background:#fff;}'
    + 'html.shc-invert img,html.shc-invert video,html.shc-invert canvas,html.shc-invert iframe,html.shc-invert picture,'
    + 'html.shc-invert svg image,html.shc-invert .leaflet-tile-pane,html.shc-invert .leaflet-marker-pane,'
    + 'html.shc-invert [style*="background-image"],html.shc-invert [data-no-invert]{filter:invert(1) hue-rotate(180deg);}'
    + '@media print{html.shc-invert,html.shc-invert *{filter:none!important;}.shc-theme-btn,.shc-theme-menu{display:none!important;}}'
    + '.shc-theme-btn{width:34px;height:34px;border-radius:8px;border:1px solid rgba(148,163,184,.55);background:transparent;color:inherit;'
    + 'display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;font:inherit;flex:none;}'
    + '.shc-theme-btn:hover{border-color:#F59E0B;}'
    + '.shc-theme-float{position:fixed;left:12px;bottom:12px;z-index:100000;background:#fff;color:#0F172A;border-color:#CBD5E1;box-shadow:0 2px 8px rgba(15,23,42,.15);}'
    + '.shc-theme-menu{position:fixed;z-index:100001;background:#fff;color:#0F172A;border:1px solid #E2E8F0;border-radius:10px;'
    + 'box-shadow:0 8px 24px rgba(15,23,42,.18);padding:6px;min-width:190px;font:500 14px/1.3 "DM Sans",system-ui,sans-serif;}'
    + '.shc-theme-menu button{display:flex;align-items:center;gap:10px;width:100%;min-height:42px;padding:8px 10px;border:0;border-radius:7px;'
    + 'background:transparent;color:#0F172A;font:inherit;text-align:left;cursor:pointer;}'
    + '.shc-theme-menu button:hover{background:#F1F5F9;}'
    + '.shc-theme-menu button[aria-checked="true"]{background:#FEF3C7;font-weight:700;}'
    + '.shc-theme-menu .t{font-size:11.5px;color:#64748B;padding:6px 10px 4px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;}';
  var st = document.createElement('style'); st.id = 'shc-theme-css'; st.textContent = css;
  (document.head || root).appendChild(st);

  var btn = null, menu = null;
  var ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"></path></svg>';
  var OPTS = [['light', 'Luminoasă'], ['dark', 'Întunecată'], ['system', 'Ca sistemul (telefon / PC)']];

  function apply() {
    var e = effective();
    root.setAttribute('data-shc-theme', e);
    if (MODE === 'class') root.classList.toggle('light', e === 'light');
    else root.classList.toggle('shc-invert', e !== NATIVE);
    try { root.style.colorScheme = (MODE === 'class' || e === NATIVE) ? e : NATIVE; } catch (x) {}
    if (btn) btn.title = 'Tema: ' + OPTS.filter(function (o) { return o[0] === pref(); })[0][1];
    if (menu) renderMenu();
  }
  function set(p) { try { localStorage.setItem(KEY, p); } catch (e) {} apply(); }

  function renderMenu() {
    var p = pref();
    menu.innerHTML = '<div class="t">Tema aplicațiilor</div>' + OPTS.map(function (o) {
      return '<button type="button" role="menuitemradio" aria-checked="' + (o[0] === p) + '" data-v="' + o[0] + '">' + (o[0] === p ? '✓' : '<span style="width:9px;display:inline-block"></span>') + ' ' + o[1] + '</button>';
    }).join('');
  }
  function closeMenu() { if (menu) { menu.remove(); menu = null; document.removeEventListener('click', outside, true); } }
  function outside(ev) { if (menu && !menu.contains(ev.target) && ev.target !== btn && !btn.contains(ev.target)) closeMenu(); }
  function openMenu() {
    if (menu) { closeMenu(); return; }
    menu = document.createElement('div'); menu.className = 'shc-theme-menu'; menu.setAttribute('role', 'menu');
    renderMenu();
    menu.addEventListener('click', function (ev) { var b = ev.target.closest('button[data-v]'); if (b) { set(b.getAttribute('data-v')); closeMenu(); } });
    document.body.appendChild(menu);
    var r = btn.getBoundingClientRect(), mw = menu.offsetWidth, mh = menu.offsetHeight;
    var left = Math.min(Math.max(8, r.right - mw), window.innerWidth - mw - 8);
    var top = r.bottom + 6 + mh > window.innerHeight ? r.top - mh - 6 : r.bottom + 6;
    menu.style.left = left + 'px'; menu.style.top = Math.max(8, top) + 'px';
    setTimeout(function () { document.addEventListener('click', outside, true); }, 0);
  }
  function mount() {
    if (btn) return;
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'shc-theme-btn'; btn.innerHTML = ICON;
    btn.setAttribute('aria-label', 'Tema aplicației'); btn.setAttribute('aria-haspopup', 'menu');
    btn.addEventListener('click', function (ev) { ev.stopPropagation(); openMenu(); });
    var slot = document.getElementById('shcThemeSlot');
    if (slot) slot.appendChild(btn); else { btn.classList.add('shc-theme-float'); document.body.appendChild(btn); }
    apply();
  }

  apply();
  if (mq) { try { mq.addEventListener('change', function () { if (pref() === 'system') apply(); }); } catch (e) { try { mq.addListener(function () { if (pref() === 'system') apply(); }); } catch (x) {} } }
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();

  window.SHCTheme = { get: pref, effective: effective, set: set, apply: apply };
})();
