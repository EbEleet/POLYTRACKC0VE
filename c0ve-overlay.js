/* C0VE board popup: after a finished race, C0VE sends back that track's top times and your place,
   and this shows them in the corner. Only runs when PolyTrack is open inside C0VE. */
(function () {
  'use strict';
  if (window.parent === window) return;
  var box = null, hideT = 0;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var time = function (ms) {
    ms = Math.max(0, Math.round(+ms || 0));
    var m = Math.floor(ms / 60000), s = Math.floor(ms % 60000 / 1000), r = ms % 1000;
    return m + ':' + (s < 10 ? '0' : '') + s + '.' + ('00' + r).slice(-3);
  };
  var trackName = function () {
    var el = document.querySelector('.track-info-ui');
    var t = el && el.innerText ? el.innerText.split('\n').map(function (x) { return x.trim(); }).filter(Boolean)[0] : '';
    return t && t.length <= 40 ? t : 'This track';
  };
  function style() {
    var s = document.createElement('style');
    s.textContent =
      '#c0veBoard{position:fixed;top:84px;right:14px;z-index:9000;width:300px;max-width:calc(100% - 28px);font-family:ForcedSquare,system-ui,sans-serif;color:#eaf4ff;' +
      'background:rgba(22,33,70,.94);border-left:4px solid #86c9ff;clip-path:polygon(0 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%);' +
      'padding:12px 14px 14px;box-shadow:0 6px 20px rgba(0,0,0,.35);animation:c0veIn .22s ease both}' +
      '@keyframes c0veIn{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:none}}' +
      '#c0veBoard .hd{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;letter-spacing:.6px;color:#9ad0ff}' +
      '#c0veBoard .hd button{all:unset;cursor:pointer;width:24px;height:24px;text-align:center;line-height:24px;color:#9ad0ff;font-size:18px}' +
      '#c0veBoard .hd button:focus-visible{outline:2px solid #ffc963}' +
      '#c0veBoard .tn{font-size:19px;margin:2px 0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#c0veBoard .res{font-size:16px;margin-bottom:8px;color:#ffc963}' +
      '#c0veBoard .res.pb{color:#7dffa8}' +
      '#c0veBoard ol{list-style:none;margin:0;padding:0}' +
      '#c0veBoard li{display:grid;grid-template-columns:28px 1fr auto;gap:8px;padding:6px 6px;font-size:17px;border-top:1px solid rgba(154,208,255,.18);font-variant-numeric:tabular-nums}' +
      '#c0veBoard li.me{background:rgba(134,201,255,.18);color:#fff}' +
      '#c0veBoard li .n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '#c0veBoard li.gap{display:block;text-align:center;color:#9ad0ff;padding:2px}' +
      '#c0veBoard .note{font-size:14px;color:#cfe3ff;line-height:1.4}';
    document.head.appendChild(s);
  }
  function show(html, ms) {
    if (!box) {
      style();
      box = document.createElement('section');
      box.id = 'c0veBoard'; box.setAttribute('role', 'status'); box.setAttribute('aria-label', 'C0VE board');
      document.body.appendChild(box);
      box.addEventListener('click', function (e) { if (e.target.closest('[data-x]')) hide(); });
    }
    box.innerHTML = '<div class="hd"><span>C0VE BOARD</span><button type="button" data-x aria-label="Close">×</button></div>' + html;
    box.hidden = false;
    clearTimeout(hideT); hideT = setTimeout(hide, ms || 14000);
  }
  function hide() { if (box) box.hidden = true; }
  window.addEventListener('message', function (e) {
    if (e.source !== window.parent) return;
    var d = e.data; if (!d || d.type !== 'cove:race-board') return;
    var head = '<div class="tn">' + esc(trackName()) + '</div>';
    if (!d.signedIn) { show(head + '<p class="note">Sign in to C0VE to put your ' + esc(time(d.ms)) + ' on the board.</p>', 8000); return; }
    if (d.error) { show(head + '<p class="note">Your time didn\'t save: ' + esc(d.error) + '</p>', 8000); return; }
    var mine = d.mine, total = d.total || 0;
    var res = d.improved ? 'New best! ' + time(d.best) + (mine ? ' · #' + mine.place + ' of ' + total : '')
      : 'Your best: ' + (mine ? time(mine.ms) + ' · #' + mine.place + ' of ' + total : time(d.best));
    var rows = (d.rows || []).map(function (r) {
      return '<li' + (r.me ? ' class="me"' : '') + '><span>' + r.place + '</span><span class="n">' + esc(r.name) + '</span><span>' + time(r.ms) + '</span></li>';
    }).join('');
    if (mine && !(d.rows || []).some(function (r) { return r.me; })) {
      rows += '<li class="gap">…</li><li class="me"><span>' + mine.place + '</span><span class="n">You</span><span>' + time(mine.ms) + '</span></li>';
    }
    show(head + '<div class="res' + (d.improved ? ' pb' : '') + '">' + esc(res) + '</div><ol>' + rows + '</ol>');
  });
  /* starting the next race puts the popup away */
  window.addEventListener('keydown', function (e) { if (box && !box.hidden && /^(KeyR|Enter)$/.test(e.code)) hide(); });
})();
