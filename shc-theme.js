/* SHC Solar Suite – tema aplicațiilor: Luminoasă / Întunecată (04.12.2026). Implicit: Luminoasă.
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

  function pref() { try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; } }
  function effective() { return pref(); }

  // Inversarea culorilor pentru aplicațiile fără CSS propriu de temă. Pozele, hărțile și semnăturile se inversează înapoi.
  var css = ''
    + 'html.shc-invert{filter:invert(1) hue-rotate(180deg);background:#fff;}'
    + 'html.shc-invert img,html.shc-invert video,html.shc-invert canvas,html.shc-invert iframe,html.shc-invert picture,'
    + 'html.shc-invert svg image,html.shc-invert .leaflet-tile-pane,html.shc-invert .leaflet-marker-pane,'
    + 'html.shc-invert [style*="background-image"],html.shc-invert [data-no-invert]{filter:invert(1) hue-rotate(180deg);}'
    // zone desenate închis într-o aplicație luminoasă (ecranele de PIN): urmează tema la fel ca restul
    + 'html.shc-invert [data-shc-dark="true"]{filter:invert(1) hue-rotate(180deg);}'
    + 'html.shc-invert [data-shc-dark="true"] img{filter:none;}'
    + 'html.shc-native-light:not(.shc-invert)[data-shc-theme="light"] [data-shc-dark="true"]{filter:invert(1) hue-rotate(180deg);}'
    + 'html.shc-native-light:not(.shc-invert)[data-shc-theme="light"] [data-shc-dark="true"] img{filter:invert(1) hue-rotate(180deg);}'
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

  var btn = null;
  var ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"></path></svg>';

  function apply() {
    var e = effective();
    root.setAttribute('data-shc-theme', e);
    if (MODE === 'class') root.classList.toggle('light', e === 'light');
    else root.classList.toggle('shc-invert', e !== NATIVE);
    try { root.style.colorScheme = (MODE === 'class' || e === NATIVE) ? e : NATIVE; } catch (x) {}
    if (NATIVE === 'light') root.classList.add('shc-native-light');
    if (btn) { btn.title = e === 'dark' ? 'Tema întunecată – apasă pentru luminoasă' : 'Tema luminoasă – apasă pentru întunecată'; btn.setAttribute('aria-pressed', String(e === 'dark')); }
  }
  function set(p) { try { localStorage.setItem(KEY, p); } catch (e) {} apply(); }

  function mount() {
    if (btn) return;
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'shc-theme-btn'; btn.innerHTML = ICON;
    btn.setAttribute('aria-label', 'Comută tema luminoasă / întunecată');
    btn.addEventListener('click', function (ev) { ev.stopPropagation(); set(pref() === 'dark' ? 'light' : 'dark'); });
    var slot = document.getElementById('shcThemeSlot');
    if (slot) slot.appendChild(btn); else { btn.classList.add('shc-theme-float'); document.body.appendChild(btn); }
    apply();
  }

  apply();
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();

  window.SHCTheme = { get: pref, effective: effective, set: set, apply: apply };
})();
