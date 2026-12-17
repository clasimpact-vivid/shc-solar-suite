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
  function get(path, t) { return fetch(DB + '/' + path + '.json' + (t ? '?auth=' + encodeURIComponent(t) : '')).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function vals(d) { return d ? Object.keys(d).map(function (k) { return d[k]; }).filter(Boolean) : []; }
  function check() {
    if (busy) return;
    if (!isApprover(who())) return;
    if (document.getElementById('shcNotifyBox')) return;
    busy = true;
    token().then(function (t) {
      return Promise.all([window.SHC_NOTIFY_SELF ? Promise.resolve(null) : get('shc_gestiune/facturi', t), get('solarcrm_v2/pontajLeave', t)]);
    }).then(function (res) {
      busy = false;
      var inv = vals(res[0]).filter(function (x) { return x.status === 'asteapta'; });
      var lv = vals(res[1]).filter(function (x) { return x.status === 'P'; });
      var sn = snoozed();
      var fresh = inv.some(function (x) { return sn.indexOf('f:' + x.id) < 0; }) || lv.some(function (x) { return sn.indexOf('l:' + x.id) < 0; });
      if (!fresh) return;
      show(inv, lv);
    }).catch(function () { busy = false; });
  }
  function show(inv, lv) {
    var box = document.createElement('div');
    box.id = 'shcNotifyBox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('data-no-invert', '');
    box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:12px;font-family:"DM Sans",system-ui,sans-serif;';
    var row = function (title, sub) { return '<div style="padding:8px 0;border-bottom:1px solid #E2E8F0;font-size:13px;color:#0F172A;">' + title + '<br><span style="color:#64748B;">' + sub + '</span></div>'; };
    var LV = { CO: 'Concediu de odihnă', CM: 'Concediu medical', IV: 'Învoire', LN: 'Liber neplătit' };
    var btn = 'border-radius:8px;padding:9px 14px;font-size:13px;font-weight:700;text-decoration:none;display:inline-block;';
    var html = '<div style="background:#fff;border-radius:12px;border-top:4px solid #F59E0B;width:480px;max-width:100%;padding:18px 20px;box-shadow:0 20px 50px rgba(0,0,0,.35);max-height:85vh;overflow:auto;">' +
      '<div style="font-size:16px;font-weight:800;color:#0F172A;margin-bottom:6px;">Ai de aprobat</div>';
    if (lv.length) {
      html += '<div style="font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#475569;margin-top:10px;">🌴 ' + (lv.length === 1 ? 'O cerere de concediu' : lv.length + ' cereri de concediu') + '</div>' +
        lv.sort(function (a, b) { return String(a.from).localeCompare(String(b.from)); }).map(function (x) {
          return row('<b>' + esc(x.userName || '—') + '</b> · ' + esc(LV[x.type] || x.type), dmy(x.from) + (x.to && x.to !== x.from ? ' – ' + dmy(x.to) : '') + (x.reason ? ' · ' + esc(x.reason) : ''));
        }).join('') +
        '<div style="text-align:right;margin-top:8px;"><a href="./Pontaj.html#cereri" style="' + btn + 'background:#F59E0B;color:#0F172A;">Vezi cererile</a></div>';
    }
    if (inv.length) {
      html += '<div style="font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#475569;margin-top:12px;">🧾 ' + (inv.length === 1 ? 'O factură peste 3.000 lei' : inv.length + ' facturi peste 3.000 lei') + '</div>' +
        inv.map(function (x) {
          return row('<b>' + esc(x.furnizor) + '</b> · ' + esc((x.serie ? x.serie + ' ' : '') + (x.numar || '')), fmt(x.totalLei || x.total) + ' lei' + (x.scadenta ? ' · scadența ' + dmy(x.scadenta) : '') + (x.desc ? ' · ' + esc(x.desc) : ''));
        }).join('') +
        '<div style="text-align:right;margin-top:8px;"><a href="./Gestiune.html#facturi" style="' + btn + 'background:#F59E0B;color:#0F172A;">Vezi facturile</a></div>';
    }
    html += '<div style="text-align:right;margin-top:14px;"><button id="shcNotifyLater" style="' + btn + 'background:#fff;color:#334155;border:1px solid #CBD5E1;cursor:pointer;font-family:inherit;">Mai târziu</button></div></div>';
    box.innerHTML = html;
    document.body.appendChild(box);
    var snoozeAll = function () {
      try { var sn = snoozed(); inv.forEach(function (x) { if (sn.indexOf('f:' + x.id) < 0) sn.push('f:' + x.id); }); lv.forEach(function (x) { if (sn.indexOf('l:' + x.id) < 0) sn.push('l:' + x.id); }); sessionStorage.setItem(SNOOZE, JSON.stringify(sn)); } catch (e) {}
      box.remove();
    };
    document.getElementById('shcNotifyLater').onclick = snoozeAll;
    box.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', snoozeAll); });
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
