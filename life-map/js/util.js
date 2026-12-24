/* =========================================================
   人生地图探索 ONLINE  —  util.js
   基础工具 / 调色板 / 画布文字 / 输入系统
   ========================================================= */
(function () {
  'use strict';
  var Z = (window.Z = window.Z || {});
  var U = (Z.U = {});

  /* ---------- 屏幕逻辑分辨率（掌机屏幕） ---------- */
  U.W = 320;
  U.H = 288;

  /* ---------- 企划配色（来自 PPT COLOR SYSTEM） ---------- */
  U.PAL = {
    black: '#0E1018',   // 深夜黑
    purple: '#A8B7FF',  // 信号紫蓝
    green: '#B9D47A',   // 地图绿
    pink: '#E99BA8',    // 玩家粉
    cream: '#EEE9DF',   // 屏幕米白

    ink: '#151829',
    deep: '#232743',
    dim: '#646C93',
    dim2: '#3A4064',
    gold: '#F2C96B',
    red: '#E2585C',
    cyan: '#8FE3D8',
    orange: '#E8965A',
    screenBg: '#0B0D14'
  };

  /* ---------- 字体 ---------- */
  // 中文优先像素字体，退回系统点阵感字体
  U.FONT_CN = '"Zpix","Fusion Pixel 12px","Ark Pixel 12px","SimSun","宋体",monospace';
  U.FONT_EN = '"Zpix","Press Start 2P","Courier New",monospace';

  U.cn = function (size) { return size + 'px ' + U.FONT_CN; };
  U.en = function (size) { return 'bold ' + size + 'px ' + U.FONT_EN; };

  /* ---------- 数学 ---------- */
  U.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  U.lerp = function (a, b, t) { return a + (b - a) * t; };
  U.rnd = function (a, b) { return a + Math.random() * (b - a); };
  U.rndi = function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); };
  U.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  U.pad = function (n, w, c) {
    var s = String(n); c = c || '0';
    while (s.length < w) s = c + s;
    return s;
  };
  U.now = function () { return performance.now(); };

  /* 确定性伪随机（用于地图生成，保证每次一致） */
  U.seedRand = function (seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  /* ---------- 画布文字 ---------- */
  // opts: {align:'left'|'center'|'right', shadow:色, font:'cn'|'en', size:n, alpha:n}
  U.text = function (ctx, str, x, y, color, opts) {
    opts = opts || {};
    var size = opts.size || 12;
    ctx.save();
    if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
    ctx.font = opts.font === 'en' ? U.en(size) : U.cn(size);
    ctx.textAlign = opts.align || 'left';
    ctx.textBaseline = 'top';
    if (opts.letter != null && 'letterSpacing' in ctx) ctx.letterSpacing = opts.letter + 'px';
    if (opts.shadow) {
      ctx.fillStyle = opts.shadow;
      ctx.fillText(str, x + 1, y + 1);
    }
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.restore();
  };

  U.measure = function (ctx, str, size, isEn) {
    ctx.save();
    ctx.font = isEn ? U.en(size || 12) : U.cn(size || 12);
    var w = ctx.measureText(str).width;
    ctx.restore();
    return w;
  };

  /* 中英混排自动换行（按字符宽度） */
  U.wrap = function (ctx, str, maxW, size) {
    ctx.save();
    ctx.font = U.cn(size || 12);
    var lines = [], cur = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if (ch === '\n') { lines.push(cur); cur = ''; continue; }
      var test = cur + ch;
      if (ctx.measureText(test).width > maxW && cur.length) {
        lines.push(cur); cur = ch;
      } else cur = test;
    }
    if (cur.length) lines.push(cur);
    ctx.restore();
    return lines;
  };

  /* ---------- 绘图小工具 ---------- */
  U.rect = function (ctx, x, y, w, h, color) {
    ctx.fillStyle = color; ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
  };
  U.frame = function (ctx, x, y, w, h, color, t) {
    t = t || 1; ctx.fillStyle = color;
    ctx.fillRect(x | 0, y | 0, w | 0, t);
    ctx.fillRect(x | 0, (y + h - t) | 0, w | 0, t);
    ctx.fillRect(x | 0, y | 0, t, h | 0);
    ctx.fillRect((x + w - t) | 0, y | 0, t, h | 0);
  };
  /* 像素风窗口（双线边框 + 角点） */
  U.window = function (ctx, x, y, w, h, opts) {
    opts = opts || {};
    var bg = opts.bg || 'rgba(11,13,20,0.94)';
    var bd = opts.border || U.PAL.purple;
    U.rect(ctx, x, y, w, h, bg);
    U.frame(ctx, x, y, w, h, bd, 1);
    U.frame(ctx, x + 2, y + 2, w - 4, h - 4, opts.inner || 'rgba(168,183,255,0.30)', 1);
    if (opts.title) {
      var tw = U.measure(ctx, opts.title, 10, false) + 8;
      U.rect(ctx, x + 6, y - 5, tw, 11, bg);
      U.text(ctx, opts.title, x + 10, y - 4, opts.titleColor || U.PAL.purple, { size: 10 });
    }
  };
  /* 进度条 */
  U.bar = function (ctx, x, y, w, h, pct, fg, bg, border) {
    U.rect(ctx, x, y, w, h, bg || '#1B1F35');
    var iw = Math.max(0, Math.min(1, pct)) * (w - 2);
    U.rect(ctx, x + 1, y + 1, iw, h - 2, fg);
    if (border !== false) U.frame(ctx, x, y, w, h, border || U.PAL.dim2, 1);
  };
  /* 信号格 ▮▮▯▯ */
  U.signalBars = function (ctx, x, y, level, max, color, off) {
    max = max || 4;
    for (var i = 0; i < max; i++) {
      var h = 3 + i * 2;
      U.rect(ctx, x + i * 5, y + (9 - h), 3, h, i < level ? (color || U.PAL.purple) : (off || '#2E3350'));
    }
  };

  /* ---------- 输入系统 ---------- */
  var BTN = ['up', 'down', 'left', 'right', 'a', 'b', 'start', 'select',
    'm1', 'm2', 'm3', 'm4', 'm5'];

  var KEYMAP = {
    'ArrowUp': 'up', 'KeyW': 'up', 'KeyJ': 'up',
    'ArrowDown': 'down', 'KeyS': 'down', 'KeyF': 'down',
    'ArrowLeft': 'left', 'KeyD': 'left',
    'ArrowRight': 'right', 'KeyK': 'right',
    'KeyZ': 'a', 'Space': 'a', 'Enter': 'start',
    'KeyX': 'b', 'Escape': 'b', 'Backspace': 'b',
    'ShiftLeft': 'select', 'ShiftRight': 'select', 'Tab': 'select',
    'Digit1': 'm1', 'Digit2': 'm2', 'Digit3': 'm3', 'Digit4': 'm4', 'Digit5': 'm5'
  };

  // 部分环境（远程桌面 / 某些输入法 / 自动化）不提供 event.code，退回 event.key
  var KEYMAP_KEY = {
    'arrowup': 'up', 'w': 'up', 'j': 'up',
    'arrowdown': 'down', 's': 'down', 'f': 'down',
    'arrowleft': 'left', 'd': 'left',
    'arrowright': 'right', 'k': 'right',
    'z': 'a', ' ': 'a', 'spacebar': 'a', 'enter': 'start',
    'x': 'b', 'escape': 'b', 'esc': 'b', 'backspace': 'b',
    'shift': 'select', 'tab': 'select',
    '1': 'm1', '2': 'm2', '3': 'm3', '4': 'm4', '5': 'm5'
  };
  function btnOf(e) {
    var b = KEYMAP[e.code];
    if (b) return b;
    var k = (e.key || '').toLowerCase();
    return KEYMAP_KEY[k] || null;
  }

  var Input = U.input = {
    down: {},          // 当前按住
    pressed: {},       // 本帧刚按下
    released: {},
    queue: [],         // {btn, t}  精确时间戳（音频时钟）
    repeatTimer: {},
    enabled: true,
    listeners: []
  };
  BTN.forEach(function (b) { Input.down[b] = false; Input.pressed[b] = false; Input.released[b] = false; });

  function fire(btn) {
    if (!Input.down[btn]) {
      Input.down[btn] = true;
      Input.pressed[btn] = true;
      Input.queue.push({ btn: btn, t: Z.A && Z.A.ready ? Z.A.audioTime() : U.now() / 1000 });
      Input.repeatTimer[btn] = U.now() + 300;
      for (var i = 0; i < Input.listeners.length; i++) Input.listeners[i](btn);
    }
  }
  function unfire(btn) {
    if (Input.down[btn]) {
      Input.down[btn] = false;
      Input.released[btn] = true;
      delete Input.repeatTimer[btn];
    }
  }
  U.press = fire;
  U.release = unfire;

  window.addEventListener('keydown', function (e) {
    var b = btnOf(e);
    if (b) {
      e.preventDefault();
      // 键盘也算用户手势：在这里解锁音频
      if (Z.A) { if (!Z.A.ready) Z.A.init(); Z.A.resume(); }
      if (!e.repeat) fire(b);
    }
  });
  window.addEventListener('keyup', function (e) {
    var b = btnOf(e);
    if (b) { e.preventDefault(); unfire(b); }
  });
  window.addEventListener('blur', function () {
    BTN.forEach(function (b) { unfire(b); });
  });

  /* 方向键长按重复（菜单用） */
  Input.autoRepeat = function () {
    var t = U.now();
    ['up', 'down', 'left', 'right'].forEach(function (b) {
      if (Input.down[b] && Input.repeatTimer[b] && t > Input.repeatTimer[b]) {
        Input.pressed[b] = true;
        Input.repeatTimer[b] = t + 90;
      }
    });
  };
  Input.endFrame = function () {
    BTN.forEach(function (b) { Input.pressed[b] = false; Input.released[b] = false; });
    Input.queue.length = 0;
  };
  /* 便捷：本帧是否触发 */
  U.hit = function (b) { return Input.pressed[b]; };
  U.held = function (b) { return Input.down[b]; };

  /* ---------- 其它 ---------- */
  U.rankOf = function (acc, cleared) {
    if (!cleared) return 'F';
    if (acc >= 0.98) return 'SS';
    if (acc >= 0.95) return 'S';
    if (acc >= 0.90) return 'A';
    if (acc >= 0.82) return 'B';
    if (acc >= 0.70) return 'C';
    return 'D';
  };
  U.rankColor = function (r) {
    return ({
      SS: U.PAL.gold, S: U.PAL.gold, A: U.PAL.green, B: U.PAL.purple,
      C: U.PAL.cyan, D: U.PAL.dim, F: U.PAL.red
    })[r] || U.PAL.cream;
  };
  U.comma = function (n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };
})();
