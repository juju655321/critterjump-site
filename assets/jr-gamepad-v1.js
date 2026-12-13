/*! Jupiter Rockets gamepad helper v1 (jr-gamepad). Standard-mapping Gamepad API wrapper.
 * No dependencies. Works with a PS5 DualSense first (PS-style button glyphs), any other standard-mapping pad
 * gets Xbox-style labels. Keyboard, mouse and touch are never touched.
 *
 * JRGamepad.init({
 *   deadzone: 0.35, stickDirs: true (false = left stick only reported through onFrame),
 *   onPress(name, ev)   // 'confirm' 'back' 'square' 'triangle' 'l1' 'r1' 'l2' 'r2' 'create' 'options' 'l3' 'r3' 'touchpad'
 *   onDir(dir, ev)      // 'up' 'down' 'left' 'right' (d-pad or left stick, with key repeat)
 *   onRelease(name)
 *   onFrame(state, dt)  // every frame while a pad is connected: {lx,ly,rx,ry,held:{name:bool},style}
 *   onConnect(info) / onDisconnect(info)
 *   toast: true, bar: 'bottom'|'top'|null
 * }) -> api: setPrompts([[btn,label],...]), glyph(btn), rumble(ms,strong,weak), isActive(), style(), setBar(), wake()
 * "Reveal first": after mouse/touch/keyboard use, the first pad input only shows the cursor (no action).
 */
(function () {
  'use strict';
  if (window.JRGamepad) return;
  var BTN = { 0:'confirm', 1:'back', 2:'square', 3:'triangle', 4:'l1', 5:'r1', 6:'l2', 7:'r2', 8:'create', 9:'options', 10:'l3', 11:'r3', 12:'up', 13:'down', 14:'left', 15:'right', 16:'home', 17:'touchpad' };
  var PS = { confirm:'\u2715', back:'\u25CB', square:'\u25A1', triangle:'\u25B3', l1:'L1', r1:'R1', l2:'L2', r2:'R2', create:'Create', options:'Options', l3:'L3', r3:'R3', touchpad:'Pad', up:'\u2191', down:'\u2193', left:'\u2190', right:'\u2192', dpad:'D-pad', stick:'Stick' };
  var XB = { confirm:'A', back:'B', square:'X', triangle:'Y', l1:'LB', r1:'RB', l2:'LT', r2:'RT', create:'View', options:'Menu', l3:'LS', r3:'RS', touchpad:'Pad', up:'\u2191', down:'\u2193', left:'\u2190', right:'\u2192', dpad:'D-pad', stick:'Stick' };
  var CSS = '' +
  '.jrgp-toast{position:fixed;inset:auto;margin:0;left:50%;top:max(14px,env(safe-area-inset-top));transform:translate(-50%,-30px);opacity:0;z-index:2147483000;pointer-events:none;' +
  'background:rgba(20,16,30,.92);color:#fff;font:600 15px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:10px 16px;border-radius:999px;border:2px solid rgba(255,255,255,.35);' +
  'box-shadow:0 6px 22px rgba(0,0,0,.45);transition:transform .25s ease,opacity .25s ease;display:flex;gap:10px;align-items:center;white-space:nowrap;max-width:92vw}' +
  '.jrgp-toast.show{transform:translate(-50%,0);opacity:1}' +
  '.jrgp-toast .jrgp-g{margin:0}' +
  '.jrgp-bar{position:fixed;inset:auto;left:50%;transform:translateX(-50%);margin:0;border:0;padding:6px 12px;max-width:96vw;z-index:2147482999;pointer-events:none;' +
  'background:rgba(20,16,30,.78);color:#fff;font:600 13px/1.1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;border-radius:999px;border:1px solid rgba(255,255,255,.28);' +
  'display:none;gap:14px;align-items:center;white-space:nowrap;overflow:hidden;opacity:.94;transition:opacity .4s ease}' +
  '.jrgp-bar.top{top:max(8px,env(safe-area-inset-top))}.jrgp-bar.bottom{bottom:max(8px,env(safe-area-inset-bottom))}.jrgp-bar.tl{top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));transform:none}@media (max-width:700px),(max-height:520px){.jrgp-bar{font-size:11px;gap:9px;padding:5px 9px}.jrgp-bar.idle{opacity:0}}' +
  'body.jrgp-on .jrgp-bar.has{display:flex}' +
  '.jrgp-bar.idle{opacity:.38}' +
  '.jrgp-bar span.jrgp-item{display:inline-flex;gap:5px;align-items:center}' +
  '.jrgp-g{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 5px;border-radius:999px;font:800 12px/1 system-ui,sans-serif;background:#e8e8f0;color:#222;box-sizing:border-box}' +
  '.jrgp-g.k-confirm.ps{background:#bcd3ff;color:#1b3f9a;font-size:14px}.jrgp-g.k-back.ps{background:#ffc3c3;color:#a11}.jrgp-g.k-square.ps{background:#ffd4ef;color:#a12a78}.jrgp-g.k-triangle.ps{background:#c2f3d6;color:#0c7040}' +
  '.jrgp-g.k-confirm.xb{background:#7ed957;color:#143d06}.jrgp-g.k-back.xb{background:#ff7b7b;color:#4a0808}.jrgp-g.k-square.xb{background:#7db4ff;color:#082a5c}.jrgp-g.k-triangle.xb{background:#ffe066;color:#4a3a00}' +
  'body.jrgp-on .jrgp-focus{outline:4px solid #fff !important;outline-offset:3px;box-shadow:0 0 0 7px rgba(37,99,235,.85),0 0 22px 8px rgba(255,236,120,.75) !important;animation:jrgp-pulse 1s ease-in-out infinite;position:relative;z-index:2}' +
  '@keyframes jrgp-pulse{50%{box-shadow:0 0 0 9px rgba(37,99,235,.95),0 0 30px 12px rgba(255,236,120,.95)}}' +
  '@media (prefers-reduced-motion:reduce){body.jrgp-on .jrgp-focus{animation:none}}';

  var isPS = function (id) { return /054c|dualsense|dualshock|playstation|wireless controller/i.test(id || ''); };
  var opts = {}, api = {}, pads = {}, state = { on: false, prev: {}, held: {}, rep: {}, dirHeld: null, lastPadId: '', style: 'xb' };
  var toastEl = null, barEl = null, toastT = 0, idleT = 0, running = false, slowT = 0, lastFrame = 0, prompts = [], inited = false;

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function css() { var s = el('style'); s.setAttribute('data-jrgp', ''); s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  function glyphText(name) { return (state.style === 'ps' ? PS : XB)[name] || name; }
  function glyph(name) { return '<span class="jrgp-g k-' + name + ' ' + state.style + '">' + glyphText(name) + '</span>'; }
  function ensureUi() {
    if (!toastEl && opts.toast !== false) { toastEl = el('div', 'jrgp-toast'); toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); document.body.appendChild(toastEl); }
    if (!barEl && opts.bar) { barEl = el('div', 'jrgp-bar ' + opts.bar); barEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(barEl); }
  }
  function top(elm) { try { if (elm.popover !== undefined && !elm.matches(':popover-open')) { elm.setAttribute('popover', 'manual'); elm.showPopover(); } } catch (e) {} }
  function toast(html) {
    if (opts.toast === false) return; ensureUi(); if (!toastEl) return;
    toastEl.innerHTML = html; top(toastEl);
    toastEl.classList.add('show'); clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }
  function renderBar() {
    if (!opts.bar) return; ensureUi(); if (!barEl) return;
    barEl.innerHTML = prompts.map(function (p) { return '<span class="jrgp-item">' + glyph(p[0]) + '<span>' + p[1] + '</span></span>'; }).join('');
    barEl.classList.toggle('has', prompts.length > 0);
    if (state.on && prompts.length) top(barEl);
  }
  function bump() {
    if (barEl) { barEl.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(function () { if (barEl) barEl.classList.add('idle'); }, 6000); }
  }
  function setOn(v) {
    if (state.on === v) return; state.on = v; document.body.classList.toggle('jrgp-on', v);
    if (v) { renderBar(); bump(); }
    if (opts.onActive) { try { opts.onActive(v); } catch (e) {} }
  }
  function getPads() { try { return (navigator.getGamepads && navigator.getGamepads()) || []; } catch (e) { return []; } }
  function activePad() { var l = getPads(); for (var i = 0; i < l.length; i++) { if (l[i] && l[i].connected !== false) return l[i]; } return null; }
  function dirOf(lx, ly, dz) {
    var ax = Math.abs(lx), ay = Math.abs(ly), t = Math.max(dz, 0.5);
    if (ax < t && ay < t) return null;
    return ax > ay ? (lx > 0 ? 'right' : 'left') : (ly > 0 ? 'down' : 'up');
  }
  function fire(fn, a, b) { if (fn) { try { fn(a, b); } catch (e) { if (window.console) console.error('[jrgp]', e); } } }
  function frame(ts) {
    var pad = activePad();
    if (!pad) { running = false; if (state.had) { state.had = false; var inf = { id: state.lastPadId, style: state.style }; toast('Controller disconnected'); fire(opts.onDisconnect, inf); } slowPoll(); return; }
    var dz = opts.deadzone != null ? opts.deadzone : 0.35;
    var dt = lastFrame ? Math.min(100, ts - lastFrame) : 16; lastFrame = ts;
    var st = isPS(pad.id) ? 'ps' : 'xb';
    if (!state.had || pad.id !== state.lastPadId) { state.had = true; state.lastPadId = pad.id; state.style = st; connected(pad); }
    var held = {}, any = false, b = pad.buttons || [];
    for (var i = 0; i < b.length; i++) { var nm = BTN[i]; if (!nm) continue; var v = !!(b[i] && (b[i].pressed || b[i].value > 0.6)); held[nm] = v; if (v) any = true; }
    var lx = (pad.axes && pad.axes[0]) || 0, ly = (pad.axes && pad.axes[1]) || 0, rx = (pad.axes && pad.axes[2]) || 0, ry = (pad.axes && pad.axes[3]) || 0;
    if (Math.abs(lx) < dz) lx = 0; if (Math.abs(ly) < dz) ly = 0; if (Math.abs(rx) < dz) rx = 0; if (Math.abs(ry) < dz) ry = 0;
    if (lx || ly || rx || ry) any = true;
    var d = held.up ? 'up' : held.down ? 'down' : held.left ? 'left' : held.right ? 'right' : (opts.stickDirs === false ? null : dirOf(lx, ly, dz));
    var wasOn = state.on;
    if (any && !wasOn) { /* reveal first */ setOn(true); state.swallow = true; }
    if (any) bump();
    if (state.swallow && !any) state.swallow = false;
    // buttons (edges)
    for (var k in held) {
      if (k === 'up' || k === 'down' || k === 'left' || k === 'right') continue;
      if (held[k] && !state.held[k]) { if (!state.swallow) fire(opts.onPress, k, { pad: pad, style: state.style }); }
      else if (!held[k] && state.held[k]) fire(opts.onRelease, k);
    }
    // directions with repeat
    var now = ts;
    if (d) {
      if (d !== state.dirHeld) { state.dirHeld = d; state.dirNext = now + 380; if (!state.swallow) fire(opts.onDir, d, { pad: pad }); }
      else if (now >= state.dirNext) { state.dirNext = now + 130; if (!state.swallow) fire(opts.onDir, d, { pad: pad, repeat: true }); }
    } else state.dirHeld = null;
    state.held = held;
    if (opts.onFrame) fire(function (s) { opts.onFrame(s, dt); }, { lx: lx, ly: ly, rx: rx, ry: ry, held: held, style: state.style, active: state.on, swallow: state.swallow });
    requestAnimationFrame(frame);
  }
  function connected(pad) {
    var ps = isPS(pad.id);
    state.style = ps ? 'ps' : 'xb';
    var inf = { id: pad.id, style: state.style };
    toast('<span class="jrgp-g k-confirm ' + state.style + '">' + glyphText('confirm') + '</span><span>Controller connected</span><span style="opacity:.75">' + (ps ? '\u2715 \u25CB \u25A1 \u25B3' : 'A B X Y') + '</span>');
    if (state.on) renderBar();
    fire(opts.onConnect, inf);
  }
  function startLoop() { if (running) return; running = true; lastFrame = 0; requestAnimationFrame(frame); }
  function slowPoll() {
    clearTimeout(slowT);
    slowT = setTimeout(function () { if (activePad()) startLoop(); else slowPoll(); }, 500);
  }
  api.init = function (o) {
    if (inited) return api; inited = true; opts = o || {};
    css();
    var go = function () {
      ensureUi();
      window.addEventListener('gamepadconnected', function () { startLoop(); });
      window.addEventListener('gamepaddisconnected', function () { /* loop notices */ });
      // pointer / keyboard use hides the pad cursor (touch and keyboard play stay unchanged)
      var off = function (e) { if (e && e.isTrusted === false && e.type === 'keydown') return; setOn(false); };
      window.addEventListener('pointerdown', off, true);
      window.addEventListener('wheel', off, { passive: true, capture: true });
      window.addEventListener('keydown', function (e) { if (e.isTrusted) setOn(false); }, true);
      if (activePad()) startLoop(); else slowPoll();
    };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
    return api;
  };
  api.setPrompts = function (p) {
    var a = JSON.stringify(p), b = JSON.stringify(prompts); if (a === b) return;
    prompts = p || []; renderBar();
  };
  api.glyph = glyph; api.glyphText = glyphText;
  api.style = function () { return state.style; };
  api.isActive = function () { return state.on; };
  api.connected = function () { return !!state.had; };
  api.toast = toast;
  api.wake = function () { setOn(true); };
  api.hide = function () { setOn(false); };
  api.rumble = function (ms, strong, weak) {
    try {
      var p = activePad(); if (!p) return;
      var a = p.vibrationActuator || (p.hapticActuators && p.hapticActuators[0]);
      if (a && a.playEffect) { var pr = a.playEffect('dual-rumble', { startDelay: 0, duration: ms || 80, strongMagnitude: strong == null ? 0.4 : strong, weakMagnitude: weak == null ? 0.6 : weak }); if (pr && pr.catch) pr.catch(function () {}); }
      else if (a && a.pulse) { var q = a.pulse(strong == null ? 0.5 : strong, ms || 80); if (q && q.catch) q.catch(function () {}); }
    } catch (e) { /* silent */ }
  };
  window.JRGamepad = api;
})();
