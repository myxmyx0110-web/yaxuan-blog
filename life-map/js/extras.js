/* =========================================================
   extras.js — JAM 自由演奏模式 + SIGNAL CARD 生成器
   ========================================================= */
(function () {
  'use strict';
  var Z = window.Z, U = Z.U, D = Z.DATA, Px = Z.Px, S = Z.SONGS, UI = Z.UI;

  /* =========================================================
     JAM 自由演奏
     6 个音垫：← ↓ ↑ →  + A + B
     四小节循环伴奏，可录制自己的旋律并循环播放
     ========================================================= */
  var ROOTS = [
    { name: 'A 小调五声', base: 57, bass: 33 },
    { name: 'C 大调五声', base: 60, bass: 36 },
    { name: 'D 小调五声', base: 62, bass: 38 },
    { name: 'F 大调五声', base: 65, bass: 41 },
    { name: 'G 小调五声', base: 55, bass: 31 }
  ];
  var MINOR_PENTA = [0, 3, 5, 7, 10, 12, 15, 17];
  var MAJOR_PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
  var PADS = ['left', 'down', 'up', 'right', 'a', 'b'];
  var PAD_LABEL = ['←', '↓', '↑', '→', 'A', 'B'];

  var J = {
    rootIdx: 0, bpm: 96, drums: true, octave: 0,
    mode: 'idle',          // idle | armed | rec | play
    rec: [],               // {t, midi}
    lastT: 0, loopDur: 0,
    cursor: 0,             // 参数光标
    flash: [0, 0, 0, 0, 0, 0],
    lastNote: null,
    started: false
  };
  Z.Jam = J;

  function scaleFor() {
    var r = ROOTS[J.rootIdx];
    return (r.name.indexOf('小调') >= 0) ? MINOR_PENTA : MAJOR_PENTA;
  }
  function padMidi(i) {
    var r = ROOTS[J.rootIdx], sc = scaleFor();
    return r.base + sc[i % sc.length] + J.octave * 12;
  }

  function buildLoop() {
    var spb = 60 / J.bpm, sps = spb / 4;
    var bars = 4, steps = bars * 16;
    J.loopDur = steps * sps;
    var evs = [];
    var r = ROOTS[J.rootIdx], sc = scaleFor();
    // 鼓
    if (J.drums) {
      var pat = 'k - h - s - h - k - h k s - h -'.split(/\s+/);
      for (var b = 0; b < bars; b++) {
        for (var i = 0; i < 16; i++) {
          var tk = pat[i];
          if (tk === '-') continue;
          evs.push({ t: (b * 16 + i) * sps, drum: (b === 3 && i > 11) ? 't' : tk, vol: tk === 'k' ? 0.42 : tk === 's' ? 0.3 : 0.15 });
        }
      }
    }
    // 贝斯 + 和声垫
    var prog = [0, 5, 3, 7];
    for (var bb = 0; bb < bars; bb++) {
      var rootN = r.bass + sc[prog[bb] % sc.length];
      for (var q = 0; q < 4; q++) {
        evs.push({ t: (bb * 16 + q * 4) * sps, ch: 'tri', midi: rootN, dur: spb * 0.85, vol: 0.26 });
      }
      evs.push({ t: bb * 16 * sps, ch: 'p2', midi: rootN + 24 + sc[(prog[bb] + 2) % sc.length] - sc[prog[bb] % sc.length], dur: spb * 3.6, vol: 0.075 });
    }
    // 录制的旋律
    J.rec.forEach(function (n) {
      evs.push({ t: n.t % J.loopDur, ch: 'lead', midi: n.midi, dur: 0.22, vol: 0.28 });
    });
    evs.sort(function (a, b) { return a.t - b.t; });
    return evs;
  }

  function restartLoop() {
    Z.A.init();
    var evs = buildLoop();
    Z.A.playEvents(evs, J.loopDur, 0.4, null, true);
    J.started = true;
    J.lastT = -1;
  }
  J.restart = restartLoop;

  UI.jam = {
    enter: function () {
      J.mode = 'idle'; J.cursor = 0;
      restartLoop();
    },
    leave: function () { Z.A.stopMusic(); J.started = false; },
    update: function (dt) {
      var t = Z.A.songTime();
      // 循环回绕检测
      var wrapped = (t < J.lastT - 0.05);
      J.lastT = t;

      if (J.mode === 'armed' && wrapped) { J.mode = 'rec'; J.rec = []; Z.A.sfx('signal'); }
      else if (J.mode === 'rec' && wrapped) {
        J.mode = 'play';
        Z.A.sfx('ok');
        restartLoop();
        Z.Game.state.stats.jamRecorded++;
        Z.Game.unlock('jam');
      }

      // 演奏
      var q = U.input.queue;
      for (var i = 0; i < q.length; i++) {
        var pi = PADS.indexOf(q[i].btn);
        if (pi < 0) continue;
        if (!Z.A.ready) { Z.A.init(); if (!Z.A.ready) continue; }
        var midi = padMidi(pi);
        Z.A.lead(Z.A.freq(midi), Z.A.ctx.currentTime + 0.001, 0.26, 0.3, false);
        J.flash[pi] = 1;
        J.lastNote = midi;
        if (J.mode === 'rec') {
          var tt = Z.A.songTimeAt(q[i].t);
          if (tt >= 0) J.rec.push({ t: tt, midi: midi });
        }
      }
      for (var f = 0; f < 6; f++) J.flash[f] = Math.max(0, J.flash[f] - dt * 4);

      // 参数
      if (U.hit('select')) { Z.A.sfx('back'); Z.Game.back(); return; }
      if (U.hit('m1')) {
        // 切换音阶
        J.rootIdx = (J.rootIdx + 1) % ROOTS.length; restartLoop(); Z.A.sfx('cursor');
      }
      if (U.hit('m2')) {
        J.bpm = J.bpm >= 140 ? 72 : J.bpm + 12; restartLoop(); Z.A.sfx('cursor');
      }
      if (U.hit('m3')) { J.drums = !J.drums; restartLoop(); Z.A.sfx('cursor'); }
      if (U.hit('m5')) { J.octave = J.octave === 1 ? -1 : J.octave + 1; Z.A.sfx('cursor'); }

      if (U.hit('start')) {
        if (J.mode === 'idle' || J.mode === 'play') { J.mode = 'armed'; Z.A.sfx('deny'); }
        else { J.mode = 'idle'; restartLoop(); Z.A.sfx('back'); }
      }
      if (U.hit('m4')) {   // SAVE 键：清空录音
        J.rec = []; J.mode = 'idle'; restartLoop(); Z.A.sfx('deny');
        Z.Game.toast('已清空录音');
      }
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      UI.header(ctx, 'JAM 自由演奏', 'FREE JAM', U.PAL.pink);

      var r = ROOTS[J.rootIdx];
      U.text(ctx, r.name, 8, 26, U.PAL.cream, { size: 11 });
      U.text(ctx, J.bpm + ' BPM', 120, 28, U.PAL.dim, { size: 10, font: 'en' });
      U.text(ctx, J.drums ? 'DRUM ON' : 'DRUM OFF', 178, 28, J.drums ? U.PAL.green : U.PAL.dim, { size: 10, font: 'en' });
      U.text(ctx, 'OCT ' + (J.octave > 0 ? '+' : '') + J.octave, 258, 28, U.PAL.purple, { size: 10, font: 'en' });

      // 循环进度
      var prog = J.loopDur ? U.clamp(Z.A.songTime() / J.loopDur, 0, 1) : 0;
      U.bar(ctx, 8, 44, U.W - 16, 6, prog, U.PAL.purple, '#1B1F35');
      for (var b = 1; b < 4; b++) U.rect(ctx, 8 + (U.W - 16) * b / 4, 44, 1, 6, '#0B0D14');

      // 录音状态
      var st = { idle: '待机', armed: '下一循环开始录制…', rec: '● 录制中', play: '▶ 循环播放' }[J.mode];
      var col = { idle: U.PAL.dim, armed: U.PAL.gold, rec: U.PAL.red, play: U.PAL.green }[J.mode];
      var bl = (Math.floor(t / 250) % 2) === 0;
      U.text(ctx, (J.mode === 'rec' && !bl) ? '  录制中' : st, 8, 56, col, { size: 11 });
      U.text(ctx, '音符 ' + J.rec.length, U.W - 8, 56, U.PAL.dim, { size: 10, align: 'right', font: 'en' });

      // 音垫
      for (var i = 0; i < 6; i++) {
        var x = 12 + (i % 3) * 100, y = 78 + Math.floor(i / 3) * 56;
        var on = J.flash[i] > 0 || U.held(PADS[i]);
        var c = ['#A8B7FF', '#B9D47A', '#E99BA8', '#8FE3D8', '#F2C96B', '#C89BE9'][i];
        U.rect(ctx, x, y, 92, 48, on ? c : 'rgba(21,24,41,0.9)');
        U.frame(ctx, x, y, 92, 48, c, 1);
        U.text(ctx, PAD_LABEL[i], x + 46, y + 8, on ? '#0B0D14' : c, { size: 18, align: 'center' });
        var mn = padMidi(i);
        var names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        U.text(ctx, names[mn % 12] + (Math.floor(mn / 12) - 1), x + 46, y + 32,
          on ? '#0B0D14' : U.PAL.dim, { size: 10, align: 'center', font: 'en' });
      }

      // 录制音符可视化
      U.rect(ctx, 8, 194, U.W - 16, 34, 'rgba(21,24,41,0.85)');
      U.frame(ctx, 8, 194, U.W - 16, 34, '#2A2E48', 1);
      J.rec.forEach(function (n) {
        var px = 10 + (n.t / (J.loopDur || 1)) * (U.W - 20);
        var py = 222 - ((n.midi - ROOTS[J.rootIdx].base) / 18) * 24;
        U.rect(ctx, px, U.clamp(py, 197, 223), 3, 3, U.PAL.gold);
      });
      if (!J.rec.length) U.text(ctx, '（还没有录制内容）', U.W / 2, 205, U.PAL.dim2, { size: 10, align: 'center' });

      U.text(ctx, '1 音阶   2 速度   3 鼓   4 清空   5 八度', 8, 236, U.PAL.dim, { size: 9 });
      U.text(ctx, '不设限制。迷茫不是一种固定的情绪，因此也不应该只有一种声音。',
        8, 252, U.PAL.purple, { size: 10 });
      UI.footer(ctx, '←↓↑→ A B 演奏   START 录制   SELECT 返回');
    }
  };

  /* =========================================================
     SIGNAL CARD
     ========================================================= */
  var CARD_W = 320, CARD_H = 240, CARD_SCALE = 3;
  var cardCanvas = null, cardData = null, cardIdx = 0, cardMsg = '';

  function drawCard(ctx, data, t) {
    var st = Z.Game.state;
    var song = S.byId[data.songId] || S.list[0];
    var rg = song.region ? D.regionById[song.region] : null;

    U.rect(ctx, 0, 0, CARD_W, CARD_H, '#0B0D14');
    // 星
    var rnd = U.seedRand(77713);
    for (var i = 0; i < 70; i++) {
      var x = rnd() * CARD_W, y = rnd() * (CARD_H - 60), s = rnd();
      U.rect(ctx, x | 0, y | 0, 1, 1, s > 0.8 ? '#A8B7FF' : '#EEE9DF');
      if (s > 0.95) { U.rect(ctx, (x | 0) - 1, y | 0, 3, 1, '#EEE9DF'); U.rect(ctx, x | 0, (y | 0) - 1, 1, 3, '#EEE9DF'); }
    }
    // 边框
    U.frame(ctx, 4, 4, CARD_W - 8, CARD_H - 8, '#2A2E48', 1);
    U.frame(ctx, 7, 7, CARD_W - 14, CARD_H - 14, 'rgba(168,183,255,0.25)', 1);

    // 月亮
    U.rect(ctx, CARD_W - 46, 22, 16, 16, '#F2C96B');
    U.rect(ctx, CARD_W - 52, 17, 14, 14, '#0B0D14');

    // 标题
    U.text(ctx, 'SIGNAL WEAK.', 20, 22, '#EEE9DF', { size: 17, font: 'en' });
    U.text(ctx, 'STILL PLAYING.', 20, 42, '#EEE9DF', { size: 17, font: 'en' });
    U.text(ctx, '信号很弱，', 20, 68, '#A8B7FF', { size: 12 });
    U.text(ctx, '但游戏还在继续。', 20, 84, '#A8B7FF', { size: 12 });

    // 像素角色
    var pal = Z.Game.playerPal();
    ctx.save(); ctx.translate(34, 108); ctx.scale(2.6, 2.6);
    Px.walker(ctx, 0, 0, 0, Math.floor((t || 0) / 220) % 4, pal, 1);
    ctx.restore();
    U.text(ctx, st.player.name, 26, 158, '#646C93', { size: 9, font: 'en' });
    U.text(ctx, 'LV.' + st.player.level, 26, 170, '#B9D47A', { size: 9, font: 'en' });

    // 数据面板
    var px = 108, pw = CARD_W - px - 20;
    U.rect(ctx, px, 100, pw, 86, 'rgba(21,24,41,0.86)');
    U.frame(ctx, px, 100, pw, 86, '#2A2E48', 1);
    U.text(ctx, (rg ? rg.name : song.title) + ' / ' + song.en, px + 8, 106, '#EEE9DF', { size: 10 });
    U.text(ctx, S.DIFF_SHORT[data.diff] + '  ' + song.genre, px + 8, 120, song.color, { size: 9, font: 'en' });

    U.text(ctx, 'RANK', px + 8, 138, '#646C93', { size: 9, font: 'en' });
    U.text(ctx, data.rank, px + 46, 132, U.rankColor(data.rank), { size: 18, font: 'en' });
    U.text(ctx, 'SCORE', px + 8, 154, '#646C93', { size: 9, font: 'en' });
    U.text(ctx, U.comma(data.score), px + pw - 8, 152, '#EEE9DF', { size: 12, align: 'right', font: 'en' });
    U.text(ctx, 'ACC', px + 8, 170, '#646C93', { size: 9, font: 'en' });
    U.text(ctx, (data.acc * 100).toFixed(2) + '%', px + 58, 170, '#B9D47A', { size: 9, font: 'en' });
    U.text(ctx, 'COMBO', px + 118, 170, '#646C93', { size: 9, font: 'en' });
    U.text(ctx, String(data.combo), px + pw - 8, 170, '#E99BA8', { size: 9, align: 'right', font: 'en' });

    U.text(ctx, 'MAP ' + st.player.mapPct + '%', px + 52, 88, '#B9D47A', { size: 9, font: 'en' });
    U.text(ctx, 'SIGNAL', px + 118, 88, '#646C93', { size: 9, font: 'en' });
    U.signalBars(ctx, px + 162, 87, st.player.signal, 4, '#A8B7FF', '#2E3350');

    // 玩家的故事
    if (st.story) {
      U.text(ctx, '「' + st.story.slice(0, 22) + '」', 20, 194, '#F2C96B', { size: 10 });
    } else {
      U.text(ctx, 'THIS GAME HAS NO WALKTHROUGH.', 20, 194, '#4A5170', { size: 9, font: 'en' });
    }

    // 波浪与小船
    Px.waves(ctx, 8, 214, CARD_W - 16, (t || 0), '#2A2E48');
    var bx = 240;
    U.rect(ctx, bx, 206, 18, 6, '#8A6A4A');
    U.rect(ctx, bx + 2, 202, 14, 4, '#B08A5E');
    U.rect(ctx, bx + 8, 192, 2, 11, '#EEE9DF');
    U.rect(ctx, bx + 6, 190, 6, 2, '#EEE9DF');

    var d = new Date();
    U.text(ctx, d.getFullYear() + '.' + U.pad(d.getMonth() + 1, 2) + '.' + U.pad(d.getDate(), 2),
      20, CARD_H - 22, '#646C93', { size: 9, font: 'en' });
    U.text(ctx, '© YOUTH ORIGINAL MUSIC PROJECT', CARD_W - 20, CARD_H - 22, '#3A4058',
      { size: 8, align: 'right', font: 'en' });
  }

  UI.card = {
    enter: function (arg) {
      cardData = arg || Z.Game.lastResult;
      cardIdx = 0; cardMsg = '';
      if (!cardCanvas) {
        cardCanvas = document.createElement('canvas');
        cardCanvas.width = CARD_W * CARD_SCALE;
        cardCanvas.height = CARD_H * CARD_SCALE;
      }
      Z.Game.state.stats.cards++;
      Z.Game.unlock('card');
    },
    update: function () {
      if (U.hit('up') || U.hit('left')) { cardIdx = (cardIdx + 1) % 2; Z.A.sfx('cursor'); }
      if (U.hit('down') || U.hit('right')) { cardIdx = (cardIdx + 1) % 2; Z.A.sfx('cursor'); }
      if (U.hit('b')) { Z.A.sfx('back'); Z.Game.back(); }
      if (U.hit('a') || U.hit('start')) {
        if (cardIdx === 0) { UI.card.download(); Z.A.sfx('coin'); }
        else { Z.A.sfx('back'); Z.Game.back(); }
      }
    },
    download: function () {
      try {
        var c = cardCanvas.getContext('2d');
        c.setTransform(CARD_SCALE, 0, 0, CARD_SCALE, 0, 0);
        c.imageSmoothingEnabled = false;
        drawCard(c, cardData, 0);
        c.setTransform(1, 0, 0, 1, 0, 0);
        var name = 'SIGNAL-CARD-' + Date.now() + '.png';
        if (cardCanvas.toBlob) {
          cardCanvas.toBlob(function (blob) {
            var a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = name;
            document.body.appendChild(a); a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
          }, 'image/png');
        } else {
          var a2 = document.createElement('a');
          a2.href = cardCanvas.toDataURL('image/png');
          a2.download = name;
          document.body.appendChild(a2); a2.click(); a2.remove();
        }
        cardMsg = '已保存到下载文件夹';
      } catch (e) {
        cardMsg = '无法下载：' + e.message;
      }
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#12141F');
      UI.header(ctx, 'SIGNAL CARD', 'YOUR SIGNAL', U.PAL.gold);
      // 卡片缩放显示
      ctx.save();
      ctx.translate(16, 28);
      ctx.scale(0.9, 0.9);
      drawCard(ctx, cardData, t);
      ctx.restore();

      var opts = ['下载 PNG', '返回'];
      opts.forEach(function (o, i) {
        var x = 16 + i * 150, y = U.H - 34;
        var sel = i === cardIdx;
        U.rect(ctx, x, y, 140, 18, sel ? 'rgba(242,201,107,0.25)' : 'rgba(21,24,41,0.9)');
        U.frame(ctx, x, y, 140, 18, sel ? U.PAL.gold : '#2A2E48', 1);
        U.text(ctx, o, x + 70, y + 3, sel ? U.PAL.gold : U.PAL.cream, { size: 11, align: 'center' });
      });
      if (cardMsg) U.text(ctx, cardMsg, U.W / 2, U.H - 50, U.PAL.green, { size: 10, align: 'center' });
      UI.footer(ctx, '↑↓ 选择   A 确定   B 返回');
    }
  };
})();
