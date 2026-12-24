/* =========================================================
   game.js — 主控：状态机 / 主循环 / 掌机外壳 / 成就
   ========================================================= */
(function () {
  'use strict';
  var Z = window.Z, U = Z.U, D = Z.DATA, Px = Z.Px, S = Z.SONGS, SV = Z.Save, UI = Z.UI;
  var G = (Z.Game = {});

  G.state = null;
  G.screen = 'boot';
  G.stack = [];
  G.frame = 0;
  G.slot = 0;
  G.autoNext = false;
  G.lastResult = null;
  G.sessionStart = 0;
  G.avatars = {};
  G.toastMsg = null;
  G.toastT = 0;
  G.newlyUnlocked = [];

  var canvas, ctx, wrap;
  var lastTime = 0;

  /* ---------- 头像加载 ---------- */
  function loadAvatars() {
    D.musicians.forEach(function (m) {
      if (G.avatars[m.avatar]) return;
      var img = new Image();
      img.src = 'assets/avatars/' + m.avatar;
      G.avatars[m.avatar] = img;
    });
  }
  G.avatarImg = function (m) { return m ? G.avatars[m.avatar] : null; };

  G.playerPal = function () {
    var idx = 0;
    if (G.state) idx = D.musicians.map(function (m) { return m.id; }).indexOf(G.state.musician);
    return Px.PALS[(idx < 0 ? 0 : idx) % Px.PALS.length];
  };

  /* ---------- 提示 ---------- */
  G.toast = function (msg) { G.toastMsg = msg; G.toastT = 2.2; };

  /* ---------- 成就 ---------- */
  G.unlock = function (id) {
    if (!G.state) return;
    if (SV.unlockAchievement(G.state, id)) {
      var a = D.achievements.filter(function (x) { return x.id === id; })[0];
      G.toast('成就解锁：' + (a ? a.name : id));
      Z.A.sfx('unlock');
    }
  };

  function checkAchievements(r) {
    var st = G.state;
    if (!st) return;
    if (r) {
      if (r.cleared) G.unlock('firstclear');
      if (r.combo >= 50) G.unlock('combo50');
      if (r.combo >= 150) G.unlock('combo150');
      if (r.fc) G.unlock('fullcombo');
      if (r.ap) G.unlock('allperfect');
      if (r.cleared && (r.rank === 'S' || r.rank === 'SS')) G.unlock('rankS');
      if (r.cleared && r.diff === 'lost') G.unlock('lostdiff');
      if (r.cleared && r.songId === 'unknown') G.unlock('lost');
      if (r.cleared && r.songId === 'stillplaying') G.unlock('finale');
    }
    var n = 0;
    ['bigtech', 'exam', 'freelance', 'overseas', 'startup', 'pause', 'unknown'].forEach(function (k) {
      if (st.regionCleared[k]) n++;
    });
    if (n >= 7) G.unlock('all7');
    if (st.unlockedMusicians.length >= D.musicians.length) G.unlock('allmusician');
    if ((st.stats.songPlays.pause || 0) >= 3) G.unlock('pause10');
  }

  /* ---------- 导航 ---------- */
  G.go = function (name, arg) {
    var prev = UI[G.screen];
    if (prev && prev.leave) prev.leave();
    if (G.screen !== name) G.stack.push(G.screen);
    if (G.stack.length > 12) G.stack.shift();
    G.screen = name;
    var sc = UI[name];
    if (sc && sc.enter) sc.enter(arg);
  };
  G.back = function () {
    var prev = UI[G.screen];
    if (prev && prev.leave) prev.leave();
    var to = G.stack.pop() || (G.state ? 'map' : 'title');
    if (to === 'play' || to === 'boot') to = G.state ? 'map' : 'title';
    G.screen = to;
    var sc = UI[to];
    if (sc && sc.enter) sc.enter();
  };

  /* ---------- 开始 / 读取 ---------- */
  G.startNew = function () {
    G.state = SV.newGame();
    SV.refreshUnlocks(G.state);
    SV.recalcMap(G.state);
    Z.Map.reset(G.state);
    G.sessionStart = U.now();
    G.unlock('boot');
    G.stack = [];
    G.go('dialog', {
      region: D.regionById.start,
      title: '出发点', en: 'START',
      text: '人生是一场游戏。\n我们只是在目前的进度中迷了路……\n\n这一关，没有攻略。地图还在加载，信号还在搜索。\n\n先去营火那边试试按键吧。',
      next: function () { G.go('map'); }
    });
  };
  G.loadState = function (s) {
    G.state = s;
    SV.refreshUnlocks(G.state);
    SV.recalcMap(G.state);
    Z.Map.reset(G.state);
    G.sessionStart = U.now();
    G.stack = [];
  };
  G.autoSave = function () {
    if (!G.state) return;
    Z.Map.savePos(G.state);
    G.state.playtime = (G.state.playtime || 0) + Math.floor((U.now() - G.sessionStart) / 1000);
    G.sessionStart = U.now();
    SV.save(G.slot, G.state);
  };

  /* ---------- 开始一首曲子 ---------- */
  G.beginSong = function (songId, diff) {
    G.go('play', { songId: songId, diff: diff });
  };

  G.openChoice = function (idx) { G.go('choice', { idx: idx }); };

  /* ---------- 文本输入（支持中文输入法） ---------- */
  G.showTextInput = function (placeholder, maxLen, initial, cb) {
    var box = document.getElementById('textInputBox');
    var inp = document.getElementById('textInput');
    if (!box || !inp) { cb(window.prompt(placeholder, initial || '')); return; }
    box.style.display = 'flex';
    inp.value = initial || '';
    inp.maxLength = maxLen || 40;
    inp.placeholder = placeholder;
    U.input.enabled = false;
    setTimeout(function () { inp.focus(); }, 30);
    function close(val) {
      box.style.display = 'none';
      inp.onkeydown = null;
      document.getElementById('textInputOk').onclick = null;
      document.getElementById('textInputCancel').onclick = null;
      U.input.enabled = true;
      cb(val);
    }
    inp.onkeydown = function (e) {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); close(inp.value); }
      if (e.key === 'Escape') { e.preventDefault(); close(null); }
    };
    document.getElementById('textInputOk').onclick = function () { close(inp.value); };
    document.getElementById('textInputCancel').onclick = function () { close(null); };
  };

  /* ---------- 掌机外壳 ---------- */
  G.applyShell = function () {
    var sh = D.shells.filter(function (s) { return s.id === SV.settings.shell; })[0] || D.shells[0];
    var root = document.documentElement;
    root.style.setProperty('--shell-body', sh.body);
    root.style.setProperty('--shell-dark', sh.dark);
    root.style.setProperty('--shell-accent', sh.accent);
  };

  /* =========================================================
     BOOT 画面
     ========================================================= */
  var boot = { t: 0, line: 0, done: false, started: false };
  UI.boot = {
    enter: function () { boot = { t: 0, line: 0, done: false, started: false }; },
    update: function (dt) {
      boot.t += dt;
      var nl = Math.min(D.loadingLines.length, Math.floor(boot.t / 0.42));
      if (nl > boot.line) { boot.line = nl; Z.A.sfx('type'); }
      if (boot.t > 3.0) boot.done = true;
      if (boot.done && (U.hit('a') || U.hit('start'))) {
        Z.A.sfx('boot');
        G.stack = [];
        G.go('title');
      }
      if (!boot.done && (U.hit('a') || U.hit('start'))) { boot.t = 3.0; }
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      var p = U.clamp(boot.t / 2.4, 0, 1);
      // LOGO
      U.text(ctx, 'LIFE MAP', U.W / 2, 40, U.PAL.purple, { size: 24, align: 'center', font: 'en' });
      U.text(ctx, 'HANDHELD SYSTEM  v1.0', U.W / 2, 68, U.PAL.dim, { size: 9, align: 'center', font: 'en' });

      // 掌机小图
      ctx.save(); ctx.translate(U.W / 2 - 24, 88);
      U.rect(ctx, 0, 0, 48, 66, '#EEE9DF');
      U.rect(ctx, 5, 5, 38, 32, '#0E1018');
      U.rect(ctx, 7, 7, 34, 28, boot.t > 1 ? '#4C7838' : '#161A2A');
      if (boot.t > 1.4) { U.rect(ctx, 20, 16, 4, 6, '#E2585C'); }
      U.rect(ctx, 8, 44, 4, 12, '#2A2E42'); U.rect(ctx, 4, 48, 12, 4, '#2A2E42');
      U.rect(ctx, 34, 44, 6, 6, '#7A6FB0'); U.rect(ctx, 26, 50, 6, 6, '#7A6FB0');
      ctx.restore();

      D.loadingLines.slice(0, boot.line).forEach(function (l, i) {
        U.text(ctx, '> ' + l, 40, 168 + i * 13, i === 3 ? U.PAL.red : U.PAL.green, { size: 9, font: 'en' });
      });
      U.bar(ctx, 40, 250, U.W - 80, 6, p, U.PAL.purple, '#1B1F35');
      if (boot.done) {
        var bl = (Math.floor(t / 380) % 2) === 0;
        U.text(ctx, bl ? 'PRESS  A  /  START' : '', U.W / 2, 264, U.PAL.gold,
          { size: 10, align: 'center', font: 'en' });
      }
    }
  };

  /* =========================================================
     地图屏幕
     ========================================================= */
  UI.map = {
    enter: function () {
      if (!G.state) { G.go('title'); return; }
      Z.Map.build();
    },
    update: function (dt) {
      var st = G.state;
      Z.Map.update(dt, st);
      if (U.hit('a') && Z.Map.near) {
        var rg = Z.Map.near;
        if (!st.unlockedRegions[rg.id]) { Z.A.sfx('deny'); Z.Game.toast('信号不足，无法进入'); return; }
        Z.A.sfx('ok');
        G.go('dialog', {
          region: rg, text: rg.intro,
          next: function () { G.go('difficulty', { songId: rg.song }); }
        });
      }
      if (U.hit('start')) { Z.A.sfx('ok'); G.go('title'); }
      if (U.hit('b')) { Z.A.sfx('cursor'); G.go('status'); }
    },
    draw: function (ctx, t) {
      Z.Map.draw(ctx, G.state, t);
      Z.Map.drawHud(ctx, G.state, t);
    }
  };

  /* =========================================================
     游玩屏幕
     ========================================================= */
  var playEndT = 0, playDone = false;
  UI.play = {
    enter: function (arg) {
      playEndT = 0; playDone = false;
      UI.play.arg = arg;
      Z.Play.start(G.state, arg.songId, arg.diff, { auto: G.autoNext });
    },
    leave: function () { Z.Play.stop(); },
    update: function (dt) {
      var g = Z.Play.get();
      if (!g) { G.go('map'); return; }
      if (g.paused) {
        var act = Z.Play.pauseInput();
        if (act === 'resume') Z.Play.togglePause();
        else if (act === 'restart') { Z.Play.stop(); UI.play.enter(UI.play.arg); }
        else if (act === 'auto') { G.autoNext = !G.autoNext; g.autoPlay = G.autoNext; Z.Play.togglePause(); }
        else if (act === 'quit') { Z.Play.stop(); G.go('map'); }
        return;
      }
      if (U.hit('start')) { Z.Play.togglePause(); return; }
      Z.Play.update(dt);
      if (Z.Play.isFinished() && !playDone) {
        playEndT += dt;
        if (playEndT > 1.0 || U.hit('a')) {
          playDone = true;
          finishSong();
        }
      }
    },
    draw: function (ctx, t) { Z.Play.draw(ctx, t); }
  };

  function finishSong() {
    var g = Z.Play.get();
    var r = Z.Play.result();
    Z.Play.stop();
    var st = G.state;
    var song = S.byId[r.songId];
    var rgId = D.songRegion[r.songId];
    var rg = rgId ? D.regionById[rgId] : null;
    r.finale = !!song.finale;

    if (!r.autoPlay) {
      r.newRecord = SV.recordPlay(st, r.songId, r.diff, r);
      var diffMul = { easy: 1, normal: 1.35, hard: 1.8, lost: 2.4 }[r.diff] || 1;
      var exp = Math.round((r.score / 90 + r.combo * 0.6) * diffMul * (r.cleared ? 1 : 0.35));
      var coins = Math.round((r.score / 220 + r.combo * 0.25) * diffMul * (r.cleared ? 1 : 0.4));
      var lv = SV.addExp(st, exp);
      st.player.coins += coins;
      r.expInfo = { exp: exp, coins: coins, levelUps: lv.levelUps };
      if (lv.levelUps > 0) Z.A.sfx('levelup');

      st.player.energy = U.clamp(st.player.energy - 8 + (g.buff.energy || 0), 0, st.player.maxEnergy);
      st.player.hp = U.clamp(Math.round(st.player.maxHp * (r.cleared ? 0.9 : 0.5)), 1, st.player.maxHp);
      st.player.signal = U.clamp(Math.round(r.acc * 4), 0, 4);

      if (r.cleared && rg && !st.regionCleared[rg.id]) {
        st.regionCleared[rg.id] = true;
        var newly = SV.refreshUnlocks(st);
        G.newlyUnlocked = newly;
        if (newly.length) Z.A.sfx('unlock');
      }
      SV.recalcMap(st);
      checkAchievements(r);
      G.autoSave();
    } else {
      r.expInfo = null;
    }
    G.lastResult = r;
    if (r.cleared) Z.A.sfx('clear');
    G.go('result', r);
  }

  /* =========================================================
     侧边菜单按钮
     ========================================================= */
  function sideMenu(btn) {
    if (!G.state) return false;
    if (G.screen === 'play' || G.screen === 'jam' || G.screen === 'boot') return false;
    var map = { m1: 'musician', m2: 'map', m3: 'items', m4: 'save', m5: 'status' };
    var target = map[btn];
    if (!target) return false;
    if (G.screen === target) { G.back(); return true; }
    Z.A.sfx('cursor');
    G.go(target);
    return true;
  }

  /* =========================================================
     主循环
     ========================================================= */
  var lastWall = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    step(now);
  }

  function step(now) {
    if (now == null) now = performance.now();
    lastWall = Date.now();
    if (!lastTime) lastTime = now;
    var dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    G.frame++;

    U.input.autoRepeat();

    // 侧边键
    ['m1', 'm2', 'm3', 'm4', 'm5'].forEach(function (b) {
      if (U.hit(b)) sideMenu(b);
    });

    var sc = UI[G.screen];
    if (sc) {
      if (sc.update) sc.update(dt, now);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (sc.draw) sc.draw(ctx, now);
      ctx.restore();
    }

    // Toast
    if (G.toastT > 0) {
      G.toastT -= dt;
      var w = U.measure(ctx, G.toastMsg, 11) + 18;
      var x = (U.W - w) / 2;
      ctx.globalAlpha = Math.min(1, G.toastT * 2);
      U.rect(ctx, x, 40, w, 18, 'rgba(11,13,20,0.94)');
      U.frame(ctx, x, 40, w, 18, U.PAL.gold, 1);
      U.text(ctx, G.toastMsg, U.W / 2, 44, U.PAL.gold, { size: 11, align: 'center' });
      ctx.globalAlpha = 1;
    }

    // CRT
    if (SV.settings.scanline) {
      Px.scanlines(ctx, U.W, U.H, 0.10);
      Px.vignette(ctx, U.W, U.H);
    }

    U.input.endFrame();
  }
  G.step = step;

  /* rAF 被浏览器节流时的兜底心跳（后台标签页 / 部分内嵌浏览器） */
  setInterval(function () {
    if (Date.now() - lastWall > 60) step(performance.now());
  }, 33);

  /* =========================================================
     掌机外壳交互
     ========================================================= */
  function bindShell() {
    var btns = document.querySelectorAll('[data-btn]');
    Array.prototype.forEach.call(btns, function (el) {
      var b = el.getAttribute('data-btn');
      function down(e) {
        e.preventDefault();
        el.classList.add('pressed');
        Z.A.init(); Z.A.resume();
        U.press(b);
      }
      function up(e) {
        if (e) e.preventDefault();
        el.classList.remove('pressed');
        U.release(b);
      }
      el.addEventListener('mousedown', down);
      el.addEventListener('mouseup', up);
      el.addEventListener('mouseleave', up);
      el.addEventListener('touchstart', down, { passive: false });
      el.addEventListener('touchend', up, { passive: false });
      el.addEventListener('touchcancel', up, { passive: false });
      el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });

    // D-pad 方向区域
    var dpad = document.getElementById('dpad');
    if (dpad) {
      var cur = null;
      function dirOf(e) {
        var rect = dpad.getBoundingClientRect();
        var cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left - rect.width / 2;
        var cy = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top - rect.height / 2;
        if (Math.abs(cx) < rect.width * 0.16 && Math.abs(cy) < rect.height * 0.16) return null;
        if (Math.abs(cx) > Math.abs(cy)) return cx > 0 ? 'right' : 'left';
        return cy > 0 ? 'down' : 'up';
      }
      function dstart(e) {
        e.preventDefault();
        Z.A.init(); Z.A.resume();
        var d = dirOf(e); if (!d) return;
        if (cur && cur !== d) U.release(cur);
        cur = d; U.press(d);
        dpad.setAttribute('data-dir', d);
      }
      function dend(e) {
        if (e) e.preventDefault();
        if (cur) U.release(cur);
        cur = null; dpad.removeAttribute('data-dir');
      }
      dpad.addEventListener('mousedown', dstart);
      dpad.addEventListener('mouseup', dend);
      dpad.addEventListener('mouseleave', dend);
      dpad.addEventListener('touchstart', dstart, { passive: false });
      dpad.addEventListener('touchend', dend, { passive: false });
      dpad.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }

    // 任何点击都尝试解锁音频
    document.addEventListener('pointerdown', function () {
      Z.A.init(); Z.A.resume();
      Z.A.setMusicVol(SV.settings.volMusic);
      Z.A.setSfxVol(SV.settings.volSfx);
    }, { once: true });
  }

  /* ---------- 屏幕缩放 ---------- */
  function fit() {
    var stage = document.getElementById('stage');
    var wrapEl = document.getElementById('stageWrap');
    if (!stage || !wrapEl) return;
    stage.style.transform = 'scale(1)';
    var baseW = stage.offsetWidth || 430;
    var baseH = stage.offsetHeight || 600;
    var availW = wrapEl.clientWidth - 12;
    var availH = wrapEl.clientHeight - 12;
    var s = Math.min(availW / baseW, availH / baseH);
    s = Math.max(0.45, Math.min(s, 2.4));
    stage.style.transform = 'scale(' + s + ')';
  }
  G.fit = fit;
  window.addEventListener('resize', fit);

  /* =========================================================
     启动
     ========================================================= */
  G.boot = function () {
    canvas = document.getElementById('screen');
    ctx = canvas.getContext('2d', { alpha: false });
    ctx.imageSmoothingEnabled = false;
    G.ctx = ctx;

    SV.loadSettings();
    G.applyShell();
    loadAvatars();
    bindShell();
    fit();

    // 从存档位 0 自动读取
    var s = SV.load(0);
    if (s) { G.state = s; SV.refreshUnlocks(s); SV.recalcMap(s); Z.Map.reset(s); }
    G.sessionStart = U.now();

    G.screen = 'boot';
    UI.boot.enter();
    requestAnimationFrame(frame);
  };

  window.addEventListener('load', function () { G.boot(); });
})();
