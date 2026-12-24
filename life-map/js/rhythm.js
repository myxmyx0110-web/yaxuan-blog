/* =========================================================
   rhythm.js — 音乐游戏核心玩法
   4 轨（十字键 ← ↓ ↑ →）+ ★ 音符（A/B）+ 长按 + 漂移 + 弱信号段落
   ========================================================= */
(function () {
  'use strict';
  var Z = window.Z, U = Z.U, D = Z.DATA, Px = Z.Px, S = Z.SONGS;
  var R = (Z.Play = {});

  var LANE_X = 26, LANE_W = 42, LANES = 4;
  var TOP_Y = 20, JUDGE_Y = 238;
  var PANEL_X = 200;
  var LANE_KEY = ['left', 'down', 'up', 'right'];
  var LANE_ARROW = ['←', '↓', '↑', '→'];

  R.active = false;
  R.state = null;

  var g = null;   // 本局数据

  /* ---------- 开始一局 ---------- */
  R.start = function (state, songId, diff, opts) {
    opts = opts || {};
    var song = S.byId[songId];
    var chart = S.buildChart(song, diff);
    var set = Z.Save.settings;
    var m = D.musicianById[state.musician];

    // 汇总增益：音乐人被动 + 已装备道具
    var buff = {
      window: 0, hp: 0, energy: 0, score: 1, slow: 0, combo: 1,
      revive: 0, clear: 0, shield: 0, star: 1, perfect: false,
      keepCombo: 0, float: false
    };
    if (m) {
      switch (m.perk) {
        case 'window': buff.window += 18; break;
        case 'combo': buff.combo = 1.25; break;
        case 'shield': buff.shield = 3; break;
        case 'slow': buff.slow += 0.12; break;
        case 'hp': buff.hp += 25; break;
        case 'revive': buff.revive += 1; break;
        case 'clear': buff.clear = 1; break;
        case 'star': buff.star = 2; break;
        case 'energy': buff.energy += 20; break;
        case 'perfect': buff.perfect = true; break;
        case 'float': buff.float = true; break;
        case 'fill': buff.keepCombo = 0.4; break;
        case 'newbie': buff.score += 0.10; break;
      }
    }
    (state.equipped || []).forEach(function (id) {
      var it = D.itemById[id];
      if (!it) return;
      var e = it.effect;
      if (e.window) buff.window += e.window;
      if (e.hp) buff.hp += e.hp;
      if (e.energy) buff.energy += e.energy;
      if (e.score) buff.score += e.score;
      if (e.slow) buff.slow += e.slow;
      if (e.revive) buff.revive += e.revive;
      if (e.clear) buff.clear = 1;
    });

    var travel = (1.75 - set.speed * 0.14) * (1 + buff.slow);
    travel = U.clamp(travel, 0.30, 2.0);

    g = {
      state: state, song: song, chart: chart, diff: diff,
      notes: chart.notes.map(function (n) {
        return {
          t: n.t, lane: n.lane, hold: n.hold, weak: n.weak && !buff.clear,
          star: n.star, drift: n.drift,
          judged: false, holding: false, holdDone: false, holdBroken: false,
          holdScore: 0, y: 0, alpha: 1
        };
      }),
      travel: travel, travelDist: JUDGE_Y - TOP_Y,
      buff: buff, musician: m,
      score: 0, combo: 0, maxCombo: 0,
      perfect: 0, great: 0, good: 0, miss: 0,
      hp: U.clamp(100 + buff.hp, 20, 200), maxHp: 100 + buff.hp,
      shield: buff.shield,
      revive: buff.revive,
      total: chart.notes.length,
      idx: 0,
      effects: [], judgeFx: null, laneFlash: [0, 0, 0, 0],
      started: false, finished: false, failed: false,
      autoPlay: !!opts.auto,
      paused: false, pauseIdx: 0,
      startedAt: 0, endAt: 0,
      offset: (set.offset || 0) / 1000,
      shake: 0, weakNow: false,
      fever: 0, feverActive: false,
      lastBeat: -1, beatPulse: 0,
      chosen: null,
      practice: !!opts.practice
    };

    R.state = g;
    R.active = true;
    Z.A.init();
    Z.A.playEvents(chart.events, chart.duration, 1.6, function () { }, false);
    g.started = true;
    return g;
  };

  R.stop = function () {
    R.active = false;
    Z.A.stopMusic();
  };

  R.togglePause = function () {
    if (!g || g.finished) return;
    g.paused = !g.paused;
    if (g.paused) Z.A.stopMusic();
    else {
      // 从当前进度续播
      var t = g.pauseTime;
      var evs = g.chart.events.filter(function (e) { return e.t >= t; })
        .map(function (e) { return { t: e.t - t, ch: e.ch, midi: e.midi, dur: e.dur, vol: e.vol, drum: e.drum }; });
      Z.A.playEvents(evs, g.chart.duration - t, 0.9, function () { }, false);
      g.resumeOffset = t - 0.9;
    }
  };

  /* ---------- 时间 ---------- */
  function songNow() {
    var t = Z.A.songTime();
    if (g.resumeOffset != null) t += g.resumeOffset + 0.9;
    return t;
  }

  /* ---------- 判定 ---------- */
  function windows() {
    var w = g.buff.window / 1000;
    return { p: 0.050 + w, g: 0.095 + w, o: 0.140 + w, m: 0.170 + w };
  }

  function addScore(base, note) {
    var mult = g.buff.score;
    if (note && note.star) mult *= g.buff.star;
    var comboBonus = 1 + Math.min(0.5, Math.floor(g.combo / 10) * 0.02) * g.buff.combo;
    if (g.feverActive) mult *= 1.5;
    g.score += Math.round(base * mult * comboBonus);
  }

  function judge(note, dt) {
    var w = windows();
    var ad = Math.abs(dt);
    var kind, base;
    if (ad <= w.p) { kind = 'PERFECT'; base = 100; g.perfect++; }
    else if (ad <= w.g) {
      if (g.buff.perfect) { kind = 'PERFECT'; base = 100; g.perfect++; }
      else { kind = 'GREAT'; base = 70; g.great++; }
    }
    else { kind = 'GOOD'; base = 40; g.good++; }

    if (note.star && g.buff.star > 1) { kind = 'PERFECT'; base = 100; }

    note.judged = true;
    g.combo++;
    if (g.combo > g.maxCombo) g.maxCombo = g.combo;
    addScore(base, note);

    g.hp = Math.min(g.maxHp, g.hp + (kind === 'PERFECT' ? 0.8 : kind === 'GREAT' ? 0.4 : 0.1));
    g.fever = Math.min(100, g.fever + (kind === 'PERFECT' ? 2.2 : 1.2));
    if (g.fever >= 100 && !g.feverActive) {
      g.feverActive = true; g.feverT = 8;
      Z.A.sfx('unlock');
    }

    showJudge(kind, note.lane);
    g.effects.push({ x: laneCx(note.lane), y: JUDGE_Y, t: 0, color: kindColor(kind), star: note.star });
    g.laneFlash[note.lane] = 1;
    if (note.hold > 0) { note.holding = true; note.holdStart = songNow(); }
    Z.A.sfx(kind === 'PERFECT' ? 'perfect' : 'hit');
  }

  function missNote(note) {
    note.judged = true;
    if (g.shield > 0) {
      g.shield--;
      showJudge('SHIELD', note.lane);
      g.effects.push({ x: laneCx(note.lane), y: JUDGE_Y, t: 0, color: U.PAL.green });
      return;
    }
    g.miss++;
    g.combo = Math.floor(g.combo * (g.buff.keepCombo || 0));
    g.hp -= 6;
    g.fever = Math.max(0, g.fever - 20);
    g.shake = 0.22;
    showJudge('MISS', note.lane);
    Z.A.sfx('miss');
    if (g.hp <= 0) {
      if (g.revive > 0) {
        g.revive--; g.hp = g.maxHp * 0.45;
        showJudge('CONTINUE', 1);
        Z.A.sfx('levelup');
      } else {
        g.failed = true; g.finished = true; g.endAt = U.now();
        Z.A.stopMusic();
        Z.A.sfx('fail');
      }
    }
  }

  function kindColor(k) {
    return ({
      PERFECT: U.PAL.gold, GREAT: U.PAL.purple, GOOD: U.PAL.cyan,
      MISS: U.PAL.red, SHIELD: U.PAL.green, CONTINUE: U.PAL.pink
    })[k] || U.PAL.cream;
  }
  function showJudge(k, lane) { g.judgeFx = { text: k, t: 0, color: kindColor(k), lane: lane }; }
  function laneCx(l) { return LANE_X + l * LANE_W + LANE_W / 2; }

  /* ---------- 输入 ---------- */
  function processInput(now) {
    if (g.autoPlay || g.paused || g.finished) return;
    var q = U.input.queue;
    for (var i = 0; i < q.length; i++) {
      var e = q[i];
      var lane = LANE_KEY.indexOf(e.btn);
      var isStar = (e.btn === 'a' || e.btn === 'b');
      if (lane < 0 && !isStar) continue;
      var tt = Z.A.songTimeAt(e.t) + g.offset;
      if (g.resumeOffset != null) tt += g.resumeOffset + 0.9;
      var w = windows();
      var best = null, bestD = 1e9;
      for (var n = 0; n < g.notes.length; n++) {
        var note = g.notes[n];
        if (note.judged) continue;
        var d = note.t - tt;
        if (d > w.m) break;
        if (d < -w.m) continue;
        if (note.star) { if (!isStar && lane !== note.lane) continue; }
        else { if (lane !== note.lane) continue; }
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = note; }
      }
      if (best) judge(best, best.t - tt);
      else if (lane >= 0) { g.laneFlash[lane] = 0.6; }
    }
  }

  /* ---------- 每帧更新 ---------- */
  R.update = function (dt) {
    if (!g) return;
    if (g.paused) return;

    var now = songNow() + g.offset;
    var w = windows();

    processInput(now);

    // AUTO
    if (g.autoPlay) {
      for (var a = 0; a < g.notes.length; a++) {
        var na = g.notes[a];
        if (na.judged) continue;
        if (na.t - now > 0.01) break;
        judge(na, 0);
      }
    }

    // 漏掉的音符
    for (var i = 0; i < g.notes.length; i++) {
      var n = g.notes[i];
      if (n.judged) continue;
      if (now - n.t > w.m) missNote(n);
      else break;
    }

    // 长按处理
    for (var h = 0; h < g.notes.length; h++) {
      var nh = g.notes[h];
      if (!nh.holding || nh.holdDone) continue;
      var endT = nh.t + nh.hold;
      var keyOk = g.autoPlay || U.held(LANE_KEY[nh.lane]) ||
        (nh.star && (U.held('a') || U.held('b')));
      if (now >= endT) {
        nh.holdDone = true; nh.holding = false;
        addScore(30, nh);
        g.effects.push({ x: laneCx(nh.lane), y: JUDGE_Y, t: 0, color: U.PAL.gold });
      } else if (!keyOk) {
        nh.holding = false; nh.holdDone = true; nh.holdBroken = true;
        g.hp -= 3; g.combo = Math.floor(g.combo * 0.5);
        showJudge('BREAK', nh.lane);
      } else {
        nh.holdScore += dt;
        if (nh.holdScore > 0.12) { nh.holdScore = 0; addScore(4, nh); }
      }
    }

    // 弱信号
    g.weakNow = false;
    for (var q = 0; q < g.notes.length; q++) {
      var nq = g.notes[q];
      if (nq.judged) continue;
      if (nq.t - now < 1.2 && nq.weak) { g.weakNow = true; }
      break;
    }

    // FEVER
    if (g.feverActive) {
      g.feverT -= dt;
      if (g.feverT <= 0) { g.feverActive = false; g.fever = 0; }
    }

    // 节拍脉冲
    var beat = Math.floor(now / g.chart.spb);
    if (beat !== g.lastBeat && now > 0) { g.lastBeat = beat; g.beatPulse = 1; }
    g.beatPulse = Math.max(0, g.beatPulse - dt * 4.5);

    // 特效
    for (var e = g.effects.length - 1; e >= 0; e--) {
      g.effects[e].t += dt * 3.4;
      if (g.effects[e].t >= 1) g.effects.splice(e, 1);
    }
    if (g.judgeFx) { g.judgeFx.t += dt; if (g.judgeFx.t > 0.6) g.judgeFx = null; }
    for (var lf = 0; lf < 4; lf++) g.laneFlash[lf] = Math.max(0, g.laneFlash[lf] - dt * 4);
    g.shake = Math.max(0, g.shake - dt);

    // 结束判定
    if (!g.finished) {
      var last = g.notes.length ? g.notes[g.notes.length - 1] : null;
      var endTime = last ? last.t + (last.hold || 0) + 1.4 : 3;
      if (now > endTime || now > g.chart.duration) {
        g.finished = true;
        g.endAt = U.now();
      }
    }
    g.pauseTime = Math.max(0, now);
  };

  R.isFinished = function () { return g && g.finished; };

  R.result = function () {
    var judged = g.perfect + g.great + g.good + g.miss;
    var acc = g.total > 0
      ? (g.perfect * 1 + g.great * 0.72 + g.good * 0.42) / g.total
      : 0;
    var fc = (g.miss === 0 && !g.failed && g.total > 0 && judged >= g.total);
    var ap = (fc && g.great === 0 && g.good === 0);
    return {
      score: g.score, acc: acc, combo: g.maxCombo,
      perfect: g.perfect, great: g.great, good: g.good, miss: g.miss,
      total: g.total, judged: judged,
      cleared: !g.failed, failed: g.failed, fc: fc, ap: ap,
      rank: U.rankOf(acc, !g.failed),
      songId: g.song.id, diff: g.diff,
      musician: g.musician ? g.musician.id : null,
      autoPlay: g.autoPlay
    };
  };

  /* =========================================================
     绘制
     ========================================================= */
  R.draw = function (ctx, t) {
    if (!g) return;
    var now = songNow() + g.offset;
    var sh = g.shake > 0 ? Math.round((Math.random() - 0.5) * 5) : 0;

    ctx.save();
    ctx.translate(sh, 0);

    // 背景
    var bg = g.feverActive ? '#1A1330' : '#0B0D14';
    U.rect(ctx, 0, 0, U.W, U.H, bg);
    Px.starfield(ctx, U.W, U.H, t);

    // 区域色调地平线（渐变，避免硬边）
    var grad = ctx.createLinearGradient(0, JUDGE_Y - 96, 0, JUDGE_Y + 46);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, g.song.color);
    ctx.save();
    ctx.globalAlpha = 0.20 + g.beatPulse * 0.14;
    ctx.fillStyle = grad;
    ctx.fillRect(0, JUDGE_Y - 96, U.W, 142);
    ctx.restore();

    // 轨道
    for (var l = 0; l < LANES; l++) {
      var x = LANE_X + l * LANE_W;
      var alt = (l % 2 === 0);
      U.rect(ctx, x, TOP_Y, LANE_W, JUDGE_Y - TOP_Y + 22, alt ? 'rgba(20,23,41,0.86)' : 'rgba(14,16,28,0.86)');
      U.rect(ctx, x, TOP_Y, 1, JUDGE_Y - TOP_Y + 22, 'rgba(168,183,255,0.18)');
      if (g.laneFlash[l] > 0) {
        ctx.globalAlpha = g.laneFlash[l] * 0.5;
        U.rect(ctx, x + 1, TOP_Y, LANE_W - 2, JUDGE_Y - TOP_Y + 22, g.song.color);
        ctx.globalAlpha = 1;
      }
    }
    U.rect(ctx, LANE_X + LANES * LANE_W, TOP_Y, 1, JUDGE_Y - TOP_Y + 22, 'rgba(168,183,255,0.18)');

    // 小节线
    var spb = g.chart.spb;
    for (var b = Math.max(0, Math.floor(now / spb)); b < now / spb + 8; b++) {
      var bt = b * spb;
      var by = JUDGE_Y - (bt - now) / g.travel * g.travelDist;
      if (by < TOP_Y || by > JUDGE_Y + 20) continue;
      var strong = (b % 4 === 0);
      ctx.globalAlpha = strong ? 0.35 : 0.14;
      U.rect(ctx, LANE_X, by, LANES * LANE_W, 1, U.PAL.purple);
      ctx.globalAlpha = 1;
    }

    // 判定线
    var jc = g.feverActive ? U.PAL.gold : U.PAL.purple;
    U.rect(ctx, LANE_X - 2, JUDGE_Y, LANES * LANE_W + 4, 2, jc);
    ctx.globalAlpha = 0.3 + g.beatPulse * 0.4;
    U.rect(ctx, LANE_X - 2, JUDGE_Y - 2, LANES * LANE_W + 4, 6, jc);
    ctx.globalAlpha = 1;

    // 接收器
    for (var k = 0; k < LANES; k++) {
      var cx = laneCx(k);
      var pressed = U.held(LANE_KEY[k]);
      var sz = pressed ? 18 : 16;
      U.rect(ctx, cx - sz / 2, JUDGE_Y + 4, sz, sz, pressed ? jc : 'rgba(35,39,67,0.9)');
      U.frame(ctx, cx - sz / 2, JUDGE_Y + 4, sz, sz, jc, 1);
      U.text(ctx, LANE_ARROW[k], cx, JUDGE_Y + 6, pressed ? '#0B0D14' : U.PAL.cream,
        { size: 12, align: 'center' });
    }

    // 音符
    for (var i = 0; i < g.notes.length; i++) {
      var n = g.notes[i];
      if (n.judged && !n.holding) continue;
      var dt2 = n.t - now;
      if (dt2 > g.travel + 0.4) break;
      var y = JUDGE_Y - dt2 / g.travel * g.travelDist;
      if (y < TOP_Y - 30) continue;
      if (y > JUDGE_Y + 30 && n.judged) continue;

      var lane = n.lane;
      var xoff = 0;
      if (n.drift) {
        var prog = U.clamp(1 - dt2 / g.travel, 0, 1);
        xoff = Math.sin(prog * Math.PI) * n.drift * LANE_W * 0.55;
      }
      var cx2 = U.clamp(laneCx(lane) + xoff,
        LANE_X + 16, LANE_X + LANES * LANE_W - 16);

      var alpha = 1;
      if (n.weak) {
        alpha = 0.30 + 0.55 * ((Math.sin(t / 90 + i) + 1) / 2);
      }
      ctx.globalAlpha = alpha;

      // 长按尾巴
      if (n.hold > 0) {
        var y2 = JUDGE_Y - (n.t + n.hold - now) / g.travel * g.travelDist;
        var top = Math.max(TOP_Y - 20, Math.min(y2, y));
        var bot = Math.min(JUDGE_Y + 4, Math.max(y2, y));
        if (bot > top) {
          U.rect(ctx, cx2 - 6, top, 12, bot - top, n.holding ? U.PAL.gold : 'rgba(168,183,255,0.55)');
          U.frame(ctx, cx2 - 6, top, 12, bot - top, n.holding ? '#FFF' : 'rgba(238,233,223,0.4)', 1);
        }
      }
      if (!n.judged) {
        if (n.star) {
          Px.icon(ctx, cx2 - 8, y - 8, 'star', U.PAL.gold);
          U.frame(ctx, cx2 - 9, y - 9, 18, 18, U.PAL.cream, 1);
        } else {
          var col = n.weak ? U.PAL.dim : (['#A8B7FF', '#B9D47A', '#E99BA8', '#8FE3D8'])[lane];
          U.rect(ctx, cx2 - 15, y - 6, 30, 12, col);
          U.rect(ctx, cx2 - 15, y - 6, 30, 3, '#FFFFFF');
          U.frame(ctx, cx2 - 15, y - 6, 30, 12, '#0B0D14', 1);
        }
      }
      ctx.globalAlpha = 1;
    }

    // 命中特效
    g.effects.forEach(function (ef) {
      Px.burst(ctx, ef.x, ef.y, ef.t, ef.color, ef.star ? 20 : 13);
    });

    // 判定文字
    if (g.judgeFx) {
      var jf = g.judgeFx;
      var yy = 168 - jf.t * 16;
      ctx.globalAlpha = Math.max(0, 1 - jf.t / 0.6);
      U.text(ctx, jf.text, LANE_X + LANES * LANE_W / 2, yy, jf.color,
        { size: 14, align: 'center', font: 'en', shadow: '#000' });
      ctx.globalAlpha = 1;
    }

    // 连击
    if (g.combo > 2) {
      var cscale = g.combo % 10 === 0 ? 20 : 18;
      U.text(ctx, String(g.combo), LANE_X + LANES * LANE_W / 2, 110,
        g.feverActive ? U.PAL.gold : U.PAL.cream,
        { size: cscale, align: 'center', font: 'en', shadow: '#000' });
      U.text(ctx, 'COMBO', LANE_X + LANES * LANE_W / 2, 132, U.PAL.dim,
        { size: 9, align: 'center', font: 'en' });
    }

    ctx.restore();

    /* ---------- 右侧面板 ---------- */
    U.rect(ctx, PANEL_X, 0, U.W - PANEL_X, U.H, 'rgba(11,13,20,0.92)');
    U.rect(ctx, PANEL_X, 0, 1, U.H, 'rgba(168,183,255,0.3)');

    U.text(ctx, g.song.title, PANEL_X + 6, 6, U.PAL.cream, { size: 11 });
    U.text(ctx, g.song.en, PANEL_X + 6, 19, g.song.color, { size: 9, font: 'en' });
    U.text(ctx, S.DIFF_SHORT[g.diff], PANEL_X + 6, 31, S.DIFF_COLOR[g.diff], { size: 9, font: 'en' });
    U.text(ctx, 'Lv' + g.song.lv[g.diff], PANEL_X + 62, 31, S.DIFF_COLOR[g.diff], { size: 9, font: 'en' });

    // 进度
    var prog = U.clamp(now / g.chart.duration, 0, 1);
    U.bar(ctx, PANEL_X + 6, 44, U.W - PANEL_X - 12, 5, prog, g.song.color, '#1B1F35');

    // 分数
    U.text(ctx, 'SCORE', PANEL_X + 6, 56, U.PAL.dim, { size: 9, font: 'en' });
    U.text(ctx, U.comma(g.score), U.W - 6, 66, U.PAL.cream, { size: 14, align: 'right', font: 'en' });

    // 信号（HP）
    U.text(ctx, 'SIGNAL', PANEL_X + 6, 86, U.PAL.dim, { size: 9, font: 'en' });
    var hpPct = U.clamp(g.hp / g.maxHp, 0, 1);
    var hpCol = hpPct > 0.5 ? U.PAL.green : hpPct > 0.25 ? U.PAL.gold : U.PAL.red;
    U.bar(ctx, PANEL_X + 6, 97, U.W - PANEL_X - 12, 8, hpPct, hpCol, '#1B1F35');
    U.text(ctx, Math.max(0, Math.round(g.hp)) + '/' + Math.round(g.maxHp),
      U.W - 6, 107, hpCol, { size: 9, align: 'right', font: 'en' });

    // FEVER
    U.text(ctx, g.feverActive ? 'FEVER!' : 'FEVER', PANEL_X + 6, 122, g.feverActive ? U.PAL.gold : U.PAL.dim,
      { size: 9, font: 'en' });
    U.bar(ctx, PANEL_X + 6, 133, U.W - PANEL_X - 12, 5,
      g.feverActive ? (g.feverT / 8) : g.fever / 100,
      g.feverActive ? U.PAL.gold : U.PAL.purple, '#1B1F35');

    // 判定统计
    var stats = [['PERFECT', g.perfect, U.PAL.gold], ['GREAT', g.great, U.PAL.purple],
    ['GOOD', g.good, U.PAL.cyan], ['MISS', g.miss, U.PAL.red]];
    stats.forEach(function (s, i2) {
      U.text(ctx, s[0], PANEL_X + 6, 150 + i2 * 12, s[2], { size: 9, font: 'en' });
      U.text(ctx, String(s[1]), U.W - 6, 150 + i2 * 12, s[2], { size: 9, align: 'right', font: 'en' });
    });

    // 音乐人
    if (g.musician) {
      var img = Z.Game.avatarImg(g.musician);
      if (img && img.complete && img.naturalWidth) {
        var ah = 52, aw = ah * (img.naturalWidth / img.naturalHeight);
        ctx.save();
        if (g.musician.silhouette && 'filter' in ctx) ctx.filter = 'brightness(0.25)';
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, PANEL_X + (U.W - PANEL_X) / 2 - aw / 2, 202, aw, ah);
        ctx.restore();
      }
      U.text(ctx, g.musician.name, PANEL_X + (U.W - PANEL_X) / 2, 258, U.PAL.cream,
        { size: 9, align: 'center' });
      U.text(ctx, g.musician.perkName, PANEL_X + (U.W - PANEL_X) / 2, 270, U.PAL.purple,
        { size: 9, align: 'center' });
    }
    if (g.shield > 0) {
      U.text(ctx, '护盾 x' + g.shield, PANEL_X + 6, 196, U.PAL.green, { size: 9 });
    }

    /* ---------- 弱信号提示 ---------- */
    if (g.weakNow) {
      var bl = (Math.floor(t / 200) % 2) === 0;
      U.rect(ctx, 26, 2, 168, 14, 'rgba(11,13,20,0.85)');
      U.frame(ctx, 26, 2, 168, 14, U.PAL.red, 1);
      U.text(ctx, bl ? '信号弱，定位中……' : 'SIGNAL WEAK ...', 110, 4,
        bl ? U.PAL.red : U.PAL.gold, { size: 10, align: 'center', font: bl ? 'cn' : 'en' });
    }

    /* ---------- 倒计时 ---------- */
    if (now < 0) {
      var cd = Math.ceil(-now);
      U.text(ctx, cd > 0 ? String(cd) : 'GO', LANE_X + LANES * LANE_W / 2, 96,
        U.PAL.gold, { size: 28, align: 'center', font: 'en', shadow: '#000' });
      U.text(ctx, 'READY', LANE_X + LANES * LANE_W / 2, 132, U.PAL.cream,
        { size: 10, align: 'center', font: 'en' });
    }

    /* ---------- AUTO ---------- */
    if (g.autoPlay) {
      U.text(ctx, 'AUTO', LANE_X + 4, 24, U.PAL.pink, { size: 10, font: 'en' });
    }

    /* ---------- 暂停 ---------- */
    if (g.paused) {
      U.rect(ctx, 0, 0, U.W, U.H, 'rgba(11,13,20,0.86)');
      U.window(ctx, 60, 92, 200, 104, { title: 'PAUSE' });
      var opts = ['继续游戏', '重新开始', '切换 AUTO', '放弃并退出'];
      opts.forEach(function (o, i3) {
        var sel = (g.pauseIdx === i3);
        U.text(ctx, (sel ? '▶ ' : '  ') + o, 78, 108 + i3 * 20,
          sel ? U.PAL.gold : U.PAL.cream, { size: 12 });
      });
    }
  };

  /* ---------- 暂停菜单输入 ---------- */
  R.pauseInput = function () {
    if (U.hit('up')) { g.pauseIdx = (g.pauseIdx + 3) % 4; Z.A.sfx('cursor'); }
    if (U.hit('down')) { g.pauseIdx = (g.pauseIdx + 1) % 4; Z.A.sfx('cursor'); }
    if (U.hit('a')) return ['resume', 'restart', 'auto', 'quit'][g.pauseIdx];
    if (U.hit('b') || U.hit('start')) return 'resume';
    return null;
  };

  R.get = function () { return g; };
})();
