/*! Almost Heaven Critter Jump: game controller layer (gamepad-v1).
 * Sits beside the built game: it only moves focus, draws a cursor and re-uses the game's own keyboard/click handlers
 * (Enter on a nest, clicks on buttons). Keyboard, mouse and touch behave exactly as before.
 *   Board:  d-pad / left stick moves the cursor between nests, Cross picks up / hops, Circle puts a critter back,
 *           Square = Hint, Triangle = Undo, Options = jump between the board and the buttons (Undo / Hint / Restart / Quit), L1/R1 = previous / next song, L2 = music on/off.
 *   Menus and dialogs: d-pad / stick moves focus (highlighted), Cross presses, Circle goes back / closes.
 */
(function () {
  'use strict';
  var GP = window.JRGamepad; if (!GP) return;
  var boardKey = '', cur = null, curSig = '', lastPegs = -1, lastSel = '', lastCheck = 0, lastOutcome = '';
  var FOCUS = 'button:not([disabled]),a[href],.hole,input[type=range],[role=button][tabindex]';
  var SVGNS = 'http://www.w3.org/2000/svg';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function vis(e) {
    if (!e || !e.getBoundingClientRect) return false;
    var r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false;
    if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) {
      // off-screen inside a scroller still counts when its scroll parent is visible
      var p = e.closest && e.closest('.scroll,.screen'); if (!p) return false;
    }
    var cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return false;
    if (e.closest('[hidden],[inert],[aria-hidden=true]:not(svg *)')) return false;
    return true;
  }
  function unobscured(e) {
    var r = e.getBoundingClientRect();
    var pts = [[.5, .5], [.3, .3], [.7, .7], [.3, .7], [.7, .3]];
    for (var i = 0; i < pts.length; i++) {
      var x = r.left + r.width * pts[i][0], y = r.top + r.height * pts[i][1];
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { if (e.closest('.scroll')) return true; continue; }
      var t = document.elementFromPoint(x, y);
      if (t && (e === t || e.contains(t) || (t.closest && t.closest('.hole') === e))) return true;
    }
    return false;
  }
  function openDialog() { var d = $$('dialog[open]'); return d.length ? d[d.length - 1] : null; }
  function onGame() { var s = $('#screen'); return !!(s && /\bgame\b/.test(s.className)); }
  function boardHoles() { return $$('#board .hole'); }
  function selectedHole() { return $('#board .hole[aria-pressed=true]'); }
  function inGameInteractive() { return onGame() && !openDialog() && boardHoles().length && boardHoles().some(function (h) { return unobscured(h); }); }

  function candidates() {
    var dlg = openDialog(), root = dlg || document;
    var list = $$(FOCUS, root).filter(function (e) {
      if (e.tagName === 'A') { try { if (new URL(e.href, location.href).origin !== location.origin) return false; } catch (x) { return false; } }
      if (e.tagName === 'INPUT' && e.type !== 'range') return false;
      return vis(e) && unobscured(e);
    });
    if (!dlg && onGame()) {
      var sel = selectedHole();
      var tg = $$('#board .hole.is-target');
      if (sel && tg.length) list = list.filter(function (e) { return !e.classList.contains('hole') || e === sel || e.classList.contains('is-target'); });
    }
    return list;
  }
  function center(e) { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }
  function pick(dir) {
    var list = candidates(); if (!list.length) return null;
    if (!cur || !document.contains(cur) || list.indexOf(cur) < 0) return list[0];
    var c = center(cur), best = null, bs = 1e12, fb = null, fs = 1e12;
    list.forEach(function (e) {
      if (e === cur) return;
      var p = center(e), dx = p.x - c.x, dy = p.y - c.y, prim, perp;
      if (dir === 'right') { prim = dx; perp = Math.abs(dy); } else if (dir === 'left') { prim = -dx; perp = Math.abs(dy); }
      else if (dir === 'down') { prim = dy; perp = Math.abs(dx); } else { prim = -dy; perp = Math.abs(dx); }
      if (prim <= 2) return;
      var score = prim + 1.6 * perp;
      if (perp <= prim * 1.8) { if (score < bs) { bs = score; best = e; } }
      else if (score < fs) { fs = score; fb = e; }
    });
    return best || fb || cur;
  }
  function sigOf(e) { return e ? [e.dataset.action || '', e.dataset.key || '', e.dataset.level || '', e.id || '', e.className && e.className.baseVal === undefined ? e.className.split(' ')[0] : ''].join('|') : ''; }

  // ---- cursor drawing
  function clearMarks() { $$('.jrgp-focus').forEach(function (e) { e.classList.remove('jrgp-focus'); }); }
  function boardLayer() {
    var svg = $('#board svg.board'); if (!svg) return null;
    var g = svg.querySelector('.gp-layer');
    if (!g) {
      g = document.createElementNS(SVGNS, 'g'); g.setAttribute('class', 'gp-layer'); g.setAttribute('pointer-events', 'none');
      g.innerHTML = '<g class="gp-cur"><circle class="gp-ring2" r="1"/><circle class="gp-ring" r="1"/><g class="gp-badge"><circle r="15" class="gp-bg"/><text class="gp-glyph" text-anchor="middle" dominant-baseline="central" y="1">\u2715</text></g></g>';
      svg.appendChild(g);
    }
    return g;
  }
  function drawCursor() {
    var on = GP.isActive();
    var layer = $('#board svg.board .gp-layer');
    if (!cur || !on) { clearMarks(); if (layer) layer.style.display = 'none'; return; }
    if (cur.classList.contains('hole') && document.contains(cur)) {
      var el = $$('.jrgp-focus'); el.forEach(function (e) { e.classList.remove('jrgp-focus'); });
      var g = boardLayer(); if (!g) return; g.style.display = '';
      var s = cur.querySelector('.socket'), r = s ? parseFloat(s.getAttribute('r')) : 40;
      var cc = g.querySelector('.gp-cur'); cc.setAttribute('transform', cur.getAttribute('transform') || '');
      var rr = r * 1.04; g.querySelector('.gp-ring').setAttribute('r', rr); g.querySelector('.gp-ring2').setAttribute('r', rr + 7);
      var bd = g.querySelector('.gp-badge'); bd.setAttribute('transform', 'translate(' + (r * 0.78) + ' ' + (-r * 0.78) + ') scale(' + Math.max(1.4, r / 24) + ')');
      var gl = g.querySelector('.gp-glyph'), want = GP.glyphText(pegAction() === 'back' ? 'confirm' : 'confirm');
      if (gl.textContent !== want) gl.textContent = want;
      var bg = g.querySelector('.gp-bg'); bg.setAttribute('class', 'gp-bg ' + GP.style());
    } else {
      if (layer) layer.style.display = 'none';
      if (!cur.classList.contains('jrgp-focus')) { clearMarks(); cur.classList.add('jrgp-focus'); }
    }
  }
  function pegAction() { return cur && cur.dataset && cur.dataset.kind === 'peg' ? 'pick' : 'drop'; }
  function setCur(e, quiet) {
    if (!e) return; cur = e; curSig = sigOf(e);
    if (!e.classList.contains('hole')) { try { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (x) {} }
    drawCursor(); prompts();
  }
  function defaultFor() {
    var dlg = openDialog();
    if (dlg) return $('[data-action=confirm-cancel]', dlg) || $('.btn.primary', dlg) || $('button', dlg);
    if (inGameInteractive()) {
      var sel = selectedHole();
      if (sel) { var t = $('#board .hole.is-target'); return t || sel; }
      var h = $('#board .hole.is-coach-from') || $('#board .hole.is-hint-from');
      if (h) return h;
      var pegs = $$('#board .hole[data-kind=peg]');
      var mid = center($('#board svg.board') || document.body);
      pegs.sort(function (a, b) { var A = center(a), B = center(b); return Math.hypot(A.x - mid.x, A.y - mid.y) - Math.hypot(B.x - mid.x, B.y - mid.y); });
      return pegs[0] || boardHoles()[0];
    }
    return $('.screen [data-action=continue]') || $('.screen .btn.primary') || candidates()[0];
  }
  function valid(e) {
    if (!e || !document.contains(e) || !vis(e) || !unobscured(e)) return false;
    var d = openDialog(); if (d && !d.contains(e)) return false;
    var s = selectedHole();
    if (!d && onGame() && s && e.classList.contains('hole') && e !== s && !e.classList.contains('is-target') && $('#board .hole.is-target')) return false;
    return true;
  }
  function refind() {
    if (valid(cur)) return;
    // element replaced (screen re-render) or hidden: look for the same thing again, else a sensible default
    var list = candidates(), found = null;
    if (curSig) found = list.filter(function (e) { return sigOf(e) === curSig; })[0];
    setCur(found || defaultFor(), true);
  }

  // ---- actions
  function pressHole(h) {
    h.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  }
  function btn(sel) { var b = $$(sel).filter(function (e) { return vis(e) && !e.disabled && unobscured(e); })[0]; return b || null; }
  function confirm() {
    refind(); if (!cur) return;
    if (cur.classList.contains('hole')) {
      var wasKind = cur.dataset.kind, key = cur.dataset.key, hadSel = !!selectedHole();
      pressHole(cur);
      setTimeout(function () {
        var sel = selectedHole();
        if (wasKind === 'peg' && sel && sel === $('#board .hole[data-key="' + key + '"]')) { var t = $('#board .hole.is-target'); if (t) setCur(t); GP.rumble(40, .2, .3); }
        else if (hadSel && !sel) { var again = $('#board .hole[data-key="' + key + '"]'); if (again) setCur(again); }
        else if (!hadSel && wasKind !== 'peg') GP.rumble(90, .6, .2);
        prompts();
      }, 60);
    } else if (cur.tagName === 'INPUT') { /* sliders use left/right */ }
    else { cur.click(); GP.rumble(25, .15, .2); setTimeout(function () { refind(); prompts(); }, 120); }
  }
  function back() {
    var dlg = openDialog();
    if (dlg) {
      var x = $('[data-action=confirm-cancel],[data-action=level-help-close],[data-action=level-intro-close],[data-action=invite-skip],[data-action=howto-done]', dlg);
      if (x && dlg.id !== 'invite') { x.click(); } else { var ev = new Event('cancel', { cancelable: true }); dlg.dispatchEvent(ev); if (!ev.defaultPrevented && dlg.close) dlg.close(); }
      setTimeout(function () { refind(); prompts(); }, 150); return;
    }
    if (onGame()) {
      var sel = selectedHole();
      if (sel) { pressHole(sel); setTimeout(function () { setCur(sel); prompts(); }, 60); return; }
      var q = inGameInteractive() ? btn('[data-action=quit]') : btn('[data-action=menu]'); if (q) { q.click(); setTimeout(function () { refind(); prompts(); }, 150); }
      return;
    }
    var b = btn('[data-action=howto-done],[data-action=menu],[data-action=level-help-close]'); if (b) { b.click(); setTimeout(function () { refind(); prompts(); }, 150); }
  }
  function click(sel, after) { var b = btn(sel); if (b) { b.click(); GP.rumble(30, .15, .2); setTimeout(function () { if (after) after(b); prompts(); }, 120); } }
  function move(dir) {
    if (!GP.isActive()) return;
    refind(); var n = pick(dir);
    if (cur && cur.tagName === 'INPUT' && cur.type === 'range' && (dir === 'left' || dir === 'right')) {
      var st = parseFloat(cur.step) || 1, v = parseFloat(cur.value) + (dir === 'right' ? st : -st);
      cur.value = Math.max(+cur.min || 0, Math.min(+cur.max || 100, v)); cur.dispatchEvent(new Event('input', { bubbles: true })); cur.dispatchEvent(new Event('change', { bubbles: true })); return;
    }
    if (n && n !== cur) { setCur(n); GP.rumble(15, .05, .15); }
  }
  function prompts() {
    var dlg = openDialog(), p;
    if (dlg) p = [['confirm', 'Select'], ['back', 'Back']];
    else if (inGameInteractive()) {
      if (selectedHole()) p = [['confirm', 'Hop here'], ['back', 'Put back'], ['triangle', 'Undo'], ['square', 'Hint']];
      else p = [['confirm', 'Pick up'], ['triangle', 'Undo'], ['square', 'Hint'], ['options', cur && !cur.classList.contains('hole') ? 'Back to board' : 'Buttons']];
    } else if (onGame()) p = [['confirm', 'Select'], ['back', 'Back']];
    else p = [['confirm', 'Select'], ['back', 'Back']];
    GP.setPrompts(p);
  }

  // test hook: can every focusable thing be reached with the d-pad from the starting focus?
  GP.debug = {
    reach: function () {
      var all = candidates(), saved = cur, start = valid(cur) ? cur : defaultFor(), seen = [start], q = [start];
      while (q.length) { var n = q.shift(); for (var d of ['up', 'down', 'left', 'right']) { cur = n; var m = pick(d); if (m && seen.indexOf(m) < 0) { seen.push(m); q.push(m); } } }
      cur = saved;
      return { total: all.length, reached: seen.length, missing: all.filter(function (e) { return seen.indexOf(e) < 0; }).map(function (e) { return sigOf(e) + ' ' + (e.innerText || '').slice(0, 20); }) };
    }
  };

  GP.init({
    bar: 'tl',
    onPress: function (name) {
      if (name === 'confirm') return confirm();
      if (name === 'back') return back();
      if (openDialog()) return;
      if (name === 'square') return click('[data-action=hint]', function () { var h = $('#board .hole.is-hint-to') || $('#board .hole.is-hint-from'); if (h) setCur(h); });
      if (name === 'triangle') return click('[data-action=undo]', function () { cur = null; refind(); });
      if (name === 'options') {
        if (!inGameInteractive()) return;
        if (cur && cur.classList.contains('hole')) { boardKey = cur.dataset.key; var hb = btn('#hint-btn') || btn('.hud-pill'); if (hb) setCur(hb); }
        else { var bh = boardKey && $('#board .hole[data-key="' + boardKey + '"]'); setCur(bh && valid(bh) ? bh : defaultFor()); }
        return;
      }
      if (name === 'l1') return click('[data-action=song-prev]');
      if (name === 'r1') return click('[data-action=song-skip]');
      if (name === 'l2') return click('[data-action=toggle-music],#mute-btn');
    },
    onDir: move,
    onFrame: function (s, dt) {
      if (!s.active) return;
      var now = performance.now();
      // right stick scrolls long menu screens
      if (s.ry) { var sc = $('.screen.scroll'); if (sc && !openDialog()) sc.scrollTop += s.ry * dt * 0.9; }
      if (now - lastCheck > 120) {
        lastCheck = now;
        var pegs = boardHoles().filter(function (h) { return h.dataset.kind === 'peg'; }).length, sel = (selectedHole() || {}).dataset ? selectedHole().dataset.key : '';
        if (lastPegs >= 0 && pegs < lastPegs && onGame()) GP.rumble(120, .5, .4);
        lastPegs = pegs;
        refind(); drawCursor();
        if (sel !== lastSel) { lastSel = sel; prompts(); }
        var v = $('.go-card,#victory .card,#victory'); var oc = v && vis(v) ? (v.className || 'v') : '';
        if (oc !== lastOutcome) { lastOutcome = oc; if (oc) GP.rumble(260, .7, .7); cur = null; refind(); prompts(); }
      }
    },
    onActive: function (on) { if (on) { refind(); prompts(); } else drawCursor(); },
    onConnect: function () { setTimeout(function () { refind(); prompts(); }, 50); }
  });

  var css = document.createElement('style');
  css.textContent = '' +
    '.gp-ring{fill:none;stroke:#fff;stroke-width:5;filter:drop-shadow(0 0 6px rgba(255,236,120,.95));animation:gp-pulse 1s ease-in-out infinite}' +
    '.gp-ring2{fill:none;stroke:#2563eb;stroke-width:4;stroke-dasharray:14 10;opacity:.95;animation:gp-spin 6s linear infinite;transform-box:fill-box;transform-origin:center}' +
    '.gp-bg{fill:#e8e8f0;stroke:#22223a;stroke-width:2.2}.gp-bg.ps{fill:#bcd3ff}.gp-bg.xb{fill:#7ed957}' +
    '.gp-glyph{font:800 17px system-ui,sans-serif;fill:#1b2a66;stroke:none}.gp-bg.xb + .gp-glyph{fill:#143d06}' +
    '@keyframes gp-pulse{50%{stroke-width:7;opacity:.85}}@keyframes gp-spin{to{transform:rotate(360deg)}}' +
    '@media (prefers-reduced-motion:reduce){.gp-ring,.gp-ring2{animation:none}}';
  document.head.appendChild(css);
})();
