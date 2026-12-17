/* SHC Solar Suite – notificări în suită (17.12.2026)
 * Ionuț Nicoraș vede o fereastră cu facturile de furnizori de peste 3.000 lei care așteaptă aprobarea lui,
 * în orice aplicație din suită și pe pagina principală.
 * Aplicațiile apelează SHCNotify.identify(user) la autentificare; dispozitivul ține minte cine a intrat ultima dată.
 */
(function () {
  'use strict';
  if (window.SHCNotify) return;
  var KEY = 'shc_who', SNOOZE = 'shc_inv_snoozed';
  var DB = 'https://solarcrm-ba919-default-rtdb.firebaseio.com';
  function toks(n) { return String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter(Boolean); }
  function who() {
    try { var w = JSON.parse(localStorage.getItem(KEY) || 'null'); if (w && Date.now() - (w.ts || 0) < 30 * 864e5) return w; } catch (e) {}
    return null;
  }
  function isApprover(w) { if (!w) return false; if (w.id === 'u_nicoras') return true; var t = toks(w.name); return t.indexOf('nicoras') >= 0 && t.indexOf('ionut') >= 0; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmt(v) { return Number(v || 0).toLocaleString('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function dmy(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; }
  function token() {
    try { if (window.firebase && firebase.auth && firebase.auth().currentUser) return firebase.auth().currentUser.getIdToken(); } catch (e) {}
    return Promise.resolve(null);
  }
  function snoozed() { try { return JSON.parse(sessionStorage.getItem(SNOOZE) || '[]'); } catch (e) { return []; } }
  var busy = false;
  function check() {
    if (busy || window.SHC_NOTIFY_SELF) return;
    if (!isApprover(who())) return;
    if (document.getElementById('shcNotifyBox')) return;
    busy = true;
    token().then(function (t) {
      return fetch(DB + '/shc_gestiune/facturi.json' + (t ? '?auth=' + encodeURIComponent(t) : ''));
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      busy = false;
      if (!d) return;
      var pend = Object.keys(d).map(function (k) { return d[k]; }).filter(function (x) { return x && x.status === 'asteapta'; });
      var sn = snoozed();
      if (!pend.length || pend.every(function (x) { return sn.indexOf(x.id) >= 0; })) return;
      show(pend);
    }).catch(function () { busy = false; });
  }
  function show(pend) {
    var box = document.createElement('div');
    box.id = 'shcNotifyBox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('data-no-invert', '');
    box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:12px;font-family:"DM Sans",system-ui,sans-serif;';
    var list = pend.map(function (x) {
      var lei = x.totalLei || x.total;
      return '<div style="padding:8px 0;border-bottom:1px solid #E2E8F0;font-size:13px;color:#0F172A;"><b>' + esc(x.furnizor) + '</b> · ' + esc((x.serie ? x.serie + ' ' : '') + (x.numar || '')) +
        '<br><span style="color:#64748B;">' + fmt(lei) + ' lei' + (x.scadenta ? ' · scadența ' + dmy(x.scadenta) : '') + (x.desc ? ' · ' + esc(x.desc) : '') + '</span></div>';
    }).join('');
    box.innerHTML = '<div style="background:#fff;border-radius:12px;border-top:4px solid #F59E0B;width:480px;max-width:100%;padding:18px 20px;box-shadow:0 20px 50px rgba(0,0,0,.35);">' +
      '<div style="font-size:16px;font-weight:800;color:#0F172A;margin-bottom:8px;">🧾 ' + (pend.length === 1 ? 'O factură așteaptă aprobarea ta' : pend.length + ' facturi așteaptă aprobarea ta') + '</div>' +
      '<div style="font-size:12.5px;color:#475569;margin-bottom:6px;">Facturi de furnizori de peste 3.000 lei (cu TVA), introduse în Gestiune.</div>' +
      '<div style="max-height:45vh;overflow:auto;">' + list + '</div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">' +
      '<button id="shcNotifyLater" style="background:#fff;color:#334155;border:1px solid #CBD5E1;border-radius:8px;padding:9px 14px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;">Mai târziu</button>' +
      '<a href="./Gestiune.html#facturi" style="background:#F59E0B;color:#0F172A;border-radius:8px;padding:9px 16px;font-size:13px;font-weight:700;text-decoration:none;">Vezi și aprobă</a></div></div>';
    document.body.appendChild(box);
    document.getElementById('shcNotifyLater').onclick = function () {
      try { var sn = snoozed(); pend.forEach(function (x) { if (sn.indexOf(x.id) < 0) sn.push(x.id); }); sessionStorage.setItem(SNOOZE, JSON.stringify(sn)); } catch (e) {}
      box.remove();
    };
  }
  window.SHCNotify = {
    identify: function (u) {
      try { if (u && u.id && u.id !== '_admin') localStorage.setItem(KEY, JSON.stringify({ id: u.id, name: u.name || '', ts: Date.now() })); } catch (e) {}
      setTimeout(check, 800);
    },
    check: check
  };
  function start() { setTimeout(check, 1500); setInterval(check, 5 * 60 * 1000); document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
