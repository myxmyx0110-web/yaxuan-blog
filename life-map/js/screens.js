/* =========================================================
   screens.js — 全部菜单界面
   ========================================================= */
(function () {
  'use strict';
  var Z = window.Z, U = Z.U, D = Z.DATA, Px = Z.Px, S = Z.SONGS, SV = Z.Save;
  var UI = (Z.UI = {});

  /* ---------- 通用组件 ---------- */
  function header(ctx, cn, en, color) {
    U.rect(ctx, 0, 0, U.W, 20, 'rgba(35,39,67,0.95)');
    U.rect(ctx, 0, 20, U.W, 1, color || U.PAL.purple);
    U.text(ctx, cn, 6, 4, U.PAL.cream, { size: 12 });
    U.text(ctx, '| ' + en, 8 + U.measure(ctx, cn, 12), 6, color || U.PAL.purple, { size: 10, font: 'en' });
  }
  UI.header = header;

  function footer(ctx, hints) {
    U.rect(ctx, 0, U.H - 15, U.W, 15, 'rgba(35,39,67,0.95)');
    U.rect(ctx, 0, U.H - 16, U.W, 1, 'rgba(168,183,255,0.35)');
    U.text(ctx, hints, 6, U.H - 13, U.PAL.dim, { size: 10 });
  }
  UI.footer = footer;

  function Menu(items, visible) {
    this.items = items; this.idx = 0; this.top = 0; this.visible = visible || 8;
  }
  Menu.prototype.setItems = function (it) {
    this.items = it;
    if (this.idx >= it.length) this.idx = Math.max(0, it.length - 1);
    this.clampTop();
  };
  Menu.prototype.clampTop = function () {
    if (this.idx < this.top) this.top = this.idx;
    if (this.idx >= this.top + this.visible) this.top = this.idx - this.visible + 1;
    this.top = Math.max(0, Math.min(this.top, Math.max(0, this.items.length - this.visible)));
  };
  Menu.prototype.input = function () {
    if (!this.items.length) return null;
    if (U.hit('up')) { this.idx = (this.idx - 1 + this.items.length) % this.items.length; this.clampTop(); Z.A.sfx('cursor'); }
    if (U.hit('down')) { this.idx = (this.idx + 1) % this.items.length; this.clampTop(); Z.A.sfx('cursor'); }
    if (U.hit('a') || U.hit('start')) { Z.A.sfx('ok'); return 'select'; }
    if (U.hit('b')) { Z.A.sfx('back'); return 'cancel'; }
    return null;
  };
  Menu.prototype.draw = function (ctx, x, y, w, lh, render) {
    for (var i = 0; i < this.visible; i++) {
      var k = this.top + i;
      if (k >= this.items.length) break;
      var sel = (k === this.idx);
      var yy = y + i * lh;
      if (sel) {
        U.rect(ctx, x - 2, yy - 2, w, lh, 'rgba(168,183,255,0.18)');
        U.rect(ctx, x - 2, yy - 2, 2, lh, U.PAL.purple);
      }
      render(ctx, this.items[k], x + 4, yy, sel, k);
    }
    // 滚动条
    if (this.items.length > this.visible) {
      var bh = Math.max(8, (this.visible / this.items.length) * (this.visible * lh));
      var bt = (this.top / (this.items.length - this.visible)) * (this.visible * lh - bh);
      U.rect(ctx, x + w - 4, y - 2, 2, this.visible * lh, '#1B1F35');
      U.rect(ctx, x + w - 4, y - 2 + bt, 2, bh, U.PAL.purple);
    }
  };
  UI.Menu = Menu;

  /* =========================================================
     标题
     ========================================================= */
  var titleMenu = new Menu([], 6);
  UI.title = {
    enter: function () {
      var st = Z.Game.state;
      titleMenu.setItems(st ? ['继续游戏', '地图 MAP', '曲库 SONGS', '音乐人 ARTISTS', 'JAM 自由演奏', '设置 OPTIONS']
        : ['开始游戏 START', '读取存档 LOAD', 'JAM 自由演奏', '设置 OPTIONS']);
      titleMenu.idx = 0;
    },
    update: function () {
      var a = titleMenu.input();
      if (a === 'select') {
        var it = titleMenu.items[titleMenu.idx];
        if (it.indexOf('开始游戏') === 0) Z.Game.startNew();
        else if (it.indexOf('继续游戏') === 0) Z.Game.go('map');
        else if (it.indexOf('地图') === 0) Z.Game.go('map');
        else if (it.indexOf('曲库') === 0) Z.Game.go('songlist');
        else if (it.indexOf('音乐人') === 0) Z.Game.go('musician');
        else if (it.indexOf('读取存档') === 0) Z.Game.go('save');
        else if (it.indexOf('JAM') === 0) Z.Game.go('jam');
        else Z.Game.go('options');
      }
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      // 远山剪影
      for (var i = 0; i < 5; i++) {
        var bx = i * 70 - 20, bw = 90, bh = 40 + (i % 3) * 14;
        ctx.fillStyle = '#161A2A';
        ctx.beginPath();
        ctx.moveTo(bx, U.H); ctx.lineTo(bx + bw / 2, U.H - bh); ctx.lineTo(bx + bw, U.H);
        ctx.closePath(); ctx.fill();
      }
      // 月亮
      U.rect(ctx, 262, 26, 14, 14, U.PAL.gold);
      U.rect(ctx, 258, 22, 12, 12, '#0B0D14');

      U.text(ctx, D.TITLE_CN, U.W / 2, 40, U.PAL.cream, { size: 22, align: 'center', shadow: '#3D3670' });
      U.text(ctx, D.TITLE_EN, U.W / 2, 68, U.PAL.purple, { size: 10, align: 'center', font: 'en' });
      var bl = (Math.floor(t / 420) % 2) === 0;
      U.text(ctx, 'ONLINE', U.W / 2, 82, bl ? U.PAL.gold : U.PAL.dim, { size: 10, align: 'center', font: 'en' });

      titleMenu.draw(ctx, 96, 116, 130, 20, function (c, item, x, y, sel) {
        U.text(c, (sel ? '▶ ' : '  ') + item, x, y, sel ? U.PAL.gold : U.PAL.cream, { size: 12 });
      });

      U.text(ctx, D.TAGLINES[Math.floor(t / 4200) % D.TAGLINES.length],
        U.W / 2, U.H - 42, U.PAL.dim, { size: 10, align: 'center' });
      U.text(ctx, '© YOUTH ORIGINAL MUSIC PROJECT', U.W / 2, U.H - 26, '#3A4058',
        { size: 8, align: 'center', font: 'en' });
      footer(ctx, '↑↓ 选择   A 确定   1-5 侧边菜单');
    }
  };

  /* =========================================================
     音乐人选择
     ========================================================= */
  var mMenu = new Menu([], 9);
  UI.musician = {
    enter: function () {
      var st = Z.Game.state;
      mMenu.setItems(D.musicians.map(function (m) {
        return { m: m, unlocked: st.unlockedMusicians.indexOf(m.id) >= 0 };
      }));
      var cur = D.musicians.map(function (m) { return m.id; }).indexOf(st.musician);
      if (cur >= 0) { mMenu.idx = cur; mMenu.clampTop(); }
    },
    update: function () {
      var a = mMenu.input();
      var st = Z.Game.state;
      if (a === 'cancel') Z.Game.back();
      if (a === 'select') {
        var e = mMenu.items[mMenu.idx];
        if (!e.unlocked) { Z.A.sfx('deny'); Z.Game.toast('信号未连接：通关更多区域可解锁'); return; }
        st.musician = e.m.id;
        Z.Game.toast('已选择 ' + e.m.name);
        Z.A.sfx('unlock');
      }
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      header(ctx, '音乐人', 'ARTISTS', U.PAL.pink);
      var st = Z.Game.state;

      mMenu.draw(ctx, 6, 28, 120, 20, function (c, e, x, y, sel) {
        var col = e.unlocked ? (st.musician === e.m.id ? U.PAL.gold : U.PAL.cream) : '#464C6B';
        U.text(c, e.unlocked ? e.m.name : '？？？？', x, y + 1, col, { size: 11 });
        if (st.musician === e.m.id) U.text(c, '●', x - 6, y + 1, U.PAL.gold, { size: 9 });
        if (!e.unlocked) Px.icon(c, x + 86, y - 2, 'lock', '#464C6B');
      });

      var e2 = mMenu.items[mMenu.idx];
      var px = 132, pw = U.W - px - 6;
      U.window(ctx, px, 26, pw, U.H - 46, { bg: 'rgba(21,24,41,0.95)' });
      if (!e2) return;
      var m = e2.m;
      if (e2.unlocked) {
        var img = Z.Game.avatarImg(m);
        if (img && img.complete && img.naturalWidth) {
          var ih = 92, iw = ih * (img.naturalWidth / img.naturalHeight);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          if (m.silhouette && 'filter' in ctx) ctx.filter = 'brightness(0.22)';
          ctx.drawImage(img, px + 8, 34, iw, ih);
          ctx.restore();
        }
        var tx = px + 58;
        U.text(ctx, m.name, tx, 36, U.PAL.cream, { size: 12 });
        U.text(ctx, m.year ? String(m.year) : '????', tx, 52, U.PAL.dim, { size: 10, font: 'en' });
        U.text(ctx, m.genre, tx, 64, U.PAL.pink, { size: 9, font: 'en' });
        var refLines = U.wrap(ctx, m.ref, pw - 66, 9);
        refLines.slice(0, 2).forEach(function (l, i) {
          U.text(ctx, l, tx, 78 + i * 11, U.PAL.dim, { size: 9 });
        });
        U.rect(ctx, px + 8, 132, pw - 16, 1, 'rgba(168,183,255,0.3)');
        U.text(ctx, '被动：' + m.perkName, px + 8, 138, U.PAL.gold, { size: 10 });
        U.wrap(ctx, m.perkDesc, pw - 16, 10).slice(0, 2).forEach(function (l, i) {
          U.text(ctx, l, px + 8, 152 + i * 12, U.PAL.cream, { size: 10 });
        });
        U.rect(ctx, px + 8, 180, pw - 16, 1, 'rgba(168,183,255,0.2)');
        U.text(ctx, m.q, px + 8, 186, U.PAL.purple, { size: 10 });
        U.wrap(ctx, m.word, pw - 16, 10).slice(0, 3).forEach(function (l, i) {
          U.text(ctx, l, px + 8, 202 + i * 13, U.PAL.dim, { size: 10 });
        });
      } else {
        U.text(ctx, '信号未连接', px + pw / 2, 100, U.PAL.dim, { size: 12, align: 'center' });
        U.text(ctx, 'SIGNAL LOST', px + pw / 2, 118, U.PAL.dim2, { size: 9, align: 'center', font: 'en' });
        U.signalBars(ctx, px + pw / 2 - 10, 138, 1, 4, U.PAL.dim2);
        U.text(ctx, '通关更多区域来连接', px + pw / 2, 160, '#464C6B', { size: 10, align: 'center' });
      }
      footer(ctx, '↑↓ 浏览   A 选定   B 返回');
    }
  };

  /* =========================================================
     曲库
     ========================================================= */
  var sMenu = new Menu([], 8);
  UI.songlist = {
    enter: function () {
      var st = Z.Game.state;
      var arr = [];
      S.list.forEach(function (song) {
        var rg = song.region ? D.regionById[song.region] : null;
        var unlocked = !rg || st.unlockedRegions[rg.id] || song.tutorial;
        arr.push({ song: song, unlocked: unlocked, region: rg });
      });
      sMenu.setItems(arr);
    },
    update: function () {
      var a = sMenu.input();
      if (a === 'cancel') Z.Game.back();
      if (a === 'select') {
        var e = sMenu.items[sMenu.idx];
        if (!e.unlocked) { Z.A.sfx('deny'); Z.Game.toast('区域尚未解锁'); return; }
        Z.Game.go('difficulty', { songId: e.song.id });
      }
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      header(ctx, '曲库', 'SONG LIST', U.PAL.green);
      var st = Z.Game.state;

      sMenu.draw(ctx, 6, 28, U.W - 12, 22, function (c, e, x, y, sel) {
        var col = e.unlocked ? U.PAL.cream : '#464C6B';
        U.text(c, e.unlocked ? e.song.title : '？？？', x, y, col, { size: 12 });
        U.text(c, e.unlocked ? e.song.genre : 'LOCKED', x + 76, y + 2, e.unlocked ? e.song.color : '#464C6B',
          { size: 9, font: 'en' });
        if (e.unlocked) {
          var rec = st.records[e.song.id];
          var best = 0, rank = '-';
          if (rec) {
            S.DIFFS.forEach(function (d) {
              if (rec[d] && rec[d].score > best) { best = rec[d].score; rank = rec[d].rank; }
            });
          }
          U.text(c, best ? U.comma(best) : '- - -', U.W - 40, y + 2, U.PAL.dim, { size: 9, align: 'right', font: 'en' });
          U.text(c, rank, U.W - 14, y, U.rankColor(rank), { size: 12, align: 'right', font: 'en' });
        } else {
          Px.icon(c, U.W - 30, y - 2, 'lock', '#464C6B');
        }
        U.text(c, e.song.bpm + ' BPM', x + 76, y + 12, U.PAL.dim2, { size: 8, font: 'en' });
      });
      var cur = sMenu.items[sMenu.idx];
      if (cur && cur.unlocked) {
        U.rect(ctx, 0, U.H - 46, U.W, 30, 'rgba(21,24,41,0.9)');
        U.rect(ctx, 0, U.H - 46, U.W, 1, 'rgba(168,183,255,0.3)');
        U.wrap(ctx, cur.song.desc, U.W - 16, 10).slice(0, 2).forEach(function (l, i) {
          U.text(ctx, l, 8, U.H - 42 + i * 13, U.PAL.dim, { size: 10 });
        });
      }
      footer(ctx, '↑↓ 选曲   A 进入   B 返回');
    }
  };

  /* =========================================================
     难度选择
     ========================================================= */
  var dIdx = 0, dSong = null;
  UI.difficulty = {
    enter: function (arg) {
      dSong = S.byId[arg.songId];
      dIdx = 1;
      var st = Z.Game.state;
      if (st.lastDiff && S.DIFFS.indexOf(st.lastDiff) >= 0) dIdx = S.DIFFS.indexOf(st.lastDiff);
    },
    update: function () {
      if (U.hit('up')) { dIdx = (dIdx + 3) % 4; Z.A.sfx('cursor'); }
      if (U.hit('down')) { dIdx = (dIdx + 1) % 4; Z.A.sfx('cursor'); }
      if (U.hit('b')) { Z.A.sfx('back'); Z.Game.back(); }
      if (U.hit('a') || U.hit('start')) {
        Z.A.sfx('ok');
        Z.Game.state.lastDiff = S.DIFFS[dIdx];
        Z.Game.beginSong(dSong.id, S.DIFFS[dIdx]);
      }
      if (U.hit('select')) {
        Z.Game.autoNext = !Z.Game.autoNext;
        Z.Game.toast(Z.Game.autoNext ? 'AUTO 演示：开' : 'AUTO 演示：关');
        Z.A.sfx('signal');
      }
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      header(ctx, '选择难度', 'DIFFICULTY', dSong.color);
      var st = Z.Game.state;
      U.text(ctx, dSong.title, 8, 28, U.PAL.cream, { size: 16 });
      U.text(ctx, dSong.en, 8, 50, dSong.color, { size: 10, font: 'en' });
      U.text(ctx, dSong.genre + '   ' + dSong.bpm + ' BPM', 8, 63, U.PAL.dim, { size: 9, font: 'en' });

      S.DIFFS.forEach(function (d, i) {
        var y = 82 + i * 34;
        var sel = (i === dIdx);
        var chart = S.buildChart(dSong, d);
        var rec = st.records[dSong.id] && st.records[dSong.id][d];
        U.rect(ctx, 8, y, U.W - 16, 30, sel ? 'rgba(168,183,255,0.16)' : 'rgba(21,24,41,0.8)');
        U.frame(ctx, 8, y, U.W - 16, 30, sel ? S.DIFF_COLOR[d] : '#2A2E48', 1);
        U.text(ctx, S.DIFF_NAME[d], 16, y + 4, S.DIFF_COLOR[d], { size: 12 });
        U.text(ctx, 'Lv.' + dSong.lv[d], 16, y + 18, U.PAL.cream, { size: 9, font: 'en' });
        U.text(ctx, chart.count + ' NOTES', 66, y + 18, U.PAL.dim, { size: 9, font: 'en' });
        if (rec && rec.score) {
          U.text(ctx, U.comma(rec.score), U.W - 42, y + 4, U.PAL.cream, { size: 11, align: 'right', font: 'en' });
          U.text(ctx, (rec.acc * 100).toFixed(1) + '%', U.W - 42, y + 18, U.PAL.dim, { size: 9, align: 'right', font: 'en' });
          U.text(ctx, rec.rank, U.W - 14, y + 6, U.rankColor(rec.rank), { size: 15, align: 'right', font: 'en' });
          if (rec.ap) U.text(ctx, 'AP', U.W - 46, y + 18, U.PAL.gold, { size: 8, align: 'right', font: 'en' });
          else if (rec.fc) U.text(ctx, 'FC', U.W - 46, y + 18, U.PAL.green, { size: 8, align: 'right', font: 'en' });
        } else {
          U.text(ctx, 'NO DATA', U.W - 14, y + 10, '#3A4058', { size: 9, align: 'right', font: 'en' });
        }
      });
      if (Z.Game.autoNext) U.text(ctx, 'AUTO 演示 开启中', 8, U.H - 32, U.PAL.pink, { size: 10 });
      footer(ctx, '↑↓ 难度   A 开始   SELECT AUTO   B 返回');
    }
  };

  /* =========================================================
     结算
     ========================================================= */
  var rIdx = 0, rData = null, rAnim = 0, rExp = null;
  UI.result = {
    enter: function (arg) {
      rData = arg; rIdx = 0; rAnim = 0; rExp = arg.expInfo;
    },
    update: function (dt) {
      rAnim += dt;
      var opts = UI.result.options();
      if (U.hit('up')) { rIdx = (rIdx - 1 + opts.length) % opts.length; Z.A.sfx('cursor'); }
      if (U.hit('down')) { rIdx = (rIdx + 1) % opts.length; Z.A.sfx('cursor'); }
      if (U.hit('a') || U.hit('start')) {
        Z.A.sfx('ok');
        var o = opts[rIdx];
        if (o === '再来一次') Z.Game.beginSong(rData.songId, rData.diff);
        else if (o === '生成 SIGNAL CARD') Z.Game.go('card', rData);
        else if (o === '返回地图') Z.Game.go('map');
        else if (o === '返回曲库') Z.Game.go('songlist');
        else if (o === '查看结局') Z.Game.go('ending');
      }
      if (U.hit('b')) { Z.A.sfx('back'); Z.Game.go('map'); }
    },
    options: function () {
      var base = ['再来一次', '生成 SIGNAL CARD', '返回地图', '返回曲库'];
      if (rData && rData.finale && rData.cleared) base.unshift('查看结局');
      return base;
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      var r = rData;
      var song = S.byId[r.songId];
      var pass = r.cleared;
      header(ctx, pass ? '结算' : '信号丢失', pass ? 'RESULT' : 'SIGNAL LOST', pass ? song.color : U.PAL.red);

      U.text(ctx, song.title + ' / ' + S.DIFF_SHORT[r.diff], 8, 26, U.PAL.cream, { size: 11 });

      // 评价
      var rk = r.rank;
      var pulse = 1 + Math.sin(t / 200) * 0.04;
      ctx.save();
      ctx.translate(56, 74); ctx.scale(pulse, pulse);
      U.text(ctx, rk, 0, -20, U.rankColor(rk), { size: 40, align: 'center', font: 'en', shadow: '#000' });
      ctx.restore();
      U.text(ctx, 'RANK', 56, 96, U.PAL.dim, { size: 9, align: 'center', font: 'en' });

      // 分数
      var shown = Math.min(r.score, Math.floor(r.score * Math.min(1, rAnim / 0.9)));
      U.text(ctx, 'SCORE', 108, 42, U.PAL.dim, { size: 9, font: 'en' });
      U.text(ctx, U.comma(shown), U.W - 10, 52, U.PAL.cream, { size: 18, align: 'right', font: 'en' });
      U.text(ctx, 'ACCURACY', 108, 78, U.PAL.dim, { size: 9, font: 'en' });
      U.text(ctx, (r.acc * 100).toFixed(2) + '%', U.W - 10, 76, song.color, { size: 13, align: 'right', font: 'en' });
      U.text(ctx, 'MAX COMBO', 108, 98, U.PAL.dim, { size: 9, font: 'en' });
      U.text(ctx, String(r.combo) + ' / ' + r.total, U.W - 10, 96, U.PAL.cream, { size: 11, align: 'right', font: 'en' });

      // 判定
      var st2 = [['PERFECT', r.perfect, U.PAL.gold], ['GREAT', r.great, U.PAL.purple],
      ['GOOD', r.good, U.PAL.cyan], ['MISS', r.miss, U.PAL.red]];
      st2.forEach(function (s, i) {
        var y = 118 + i * 14;
        U.text(ctx, s[0], 12, y, s[2], { size: 10, font: 'en' });
        U.text(ctx, String(s[1]), 106, y, s[2], { size: 10, align: 'right', font: 'en' });
        U.bar(ctx, 112, y + 2, 90, 6, r.total ? s[1] / r.total : 0, s[2], '#1B1F35');
      });

      var flags = [];
      if (r.ap) flags.push('ALL PERFECT');
      else if (r.fc) flags.push('FULL COMBO');
      if (r.newRecord) flags.push('NEW RECORD');
      if (r.autoPlay) flags.push('AUTO (不记录)');
      if (flags.length) {
        var bl = Math.floor(t / 300) % 2 === 0;
        U.text(ctx, flags.join('  ·  '), U.W - 10, 176, bl ? U.PAL.gold : U.PAL.pink,
          { size: 10, align: 'right', font: 'en' });
      }
      if (rExp && !r.autoPlay) {
        U.text(ctx, 'EXP +' + rExp.exp + '   ◇ +' + rExp.coins, 12, 176, U.PAL.green, { size: 10, font: 'en' });
        if (rExp.levelUps > 0) {
          U.text(ctx, 'LEVEL UP!  Lv.' + Z.Game.state.player.level, 12, 190, U.PAL.gold, { size: 11, font: 'en' });
        }
      }

      // 系统提示（未通过时）
      if (!pass) {
        U.text(ctx, '你没有走错。你只是还没有探索完这张地图。', U.W / 2, 190, U.PAL.purple,
          { size: 10, align: 'center' });
      }

      var opts = UI.result.options();
      opts.forEach(function (o, i) {
        var sel = i === rIdx;
        var x = 10 + (i % 2) * 156, y = 206 + Math.floor(i / 2) * 22;
        U.rect(ctx, x, y, 150, 19, sel ? 'rgba(168,183,255,0.2)' : 'rgba(21,24,41,0.85)');
        U.frame(ctx, x, y, 150, 19, sel ? U.PAL.gold : '#2A2E48', 1);
        U.text(ctx, o, x + 8, y + 3, sel ? U.PAL.gold : U.PAL.cream, { size: 11 });
      });
      footer(ctx, '↑↓ 选择   A 确定');
    }
  };

  /* =========================================================
     状态 STATUS
     ========================================================= */
  UI.status = {
    enter: function () { },
    update: function () {
      if (U.hit('b') || U.hit('a')) { Z.A.sfx('back'); Z.Game.back(); }
    },
    draw: function (ctx, t) {
      var st = Z.Game.state;
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      header(ctx, '角色状态', 'STATUS', U.PAL.pink);

      var p = st.player;
      var m = D.musicianById[st.musician];

      // 左：角色
      U.window(ctx, 6, 26, 108, 132, {});
      var pal = Z.Game.playerPal();
      ctx.save(); ctx.translate(60, 46); ctx.scale(3, 3);
      Px.walker(ctx, -6, 0, 0, Math.floor(t / 200) % 4, pal, 1);
      ctx.restore();
      U.text(ctx, p.name, 60, 106, U.PAL.cream, { size: 11, align: 'center', font: 'en' });
      U.text(ctx, 'LEVEL ' + p.level, 60, 120, U.PAL.gold, { size: 10, align: 'center', font: 'en' });
      var need = SV.expForLevel(p.level);
      U.bar(ctx, 16, 136, 88, 5, p.exp / need, U.PAL.purple, '#1B1F35');
      U.text(ctx, p.exp + '/' + need, 60, 143, U.PAL.dim, { size: 8, align: 'center', font: 'en' });

      // 右：数值
      var x = 122, w = U.W - x - 6;
      U.window(ctx, x, 26, w, 132, {});
      var rows = [
        ['HP', p.hp + ' / ' + p.maxHp, p.hp / p.maxHp, U.PAL.pink],
        ['ENERGY', p.energy + ' / ' + p.maxEnergy, p.energy / p.maxEnergy, U.PAL.gold],
        ['MAP', p.mapPct + ' %', p.mapPct / 100, U.PAL.green]
      ];
      rows.forEach(function (r, i) {
        var y = 34 + i * 22;
        U.text(ctx, r[0], x + 8, y, U.PAL.dim, { size: 9, font: 'en' });
        U.text(ctx, r[1], x + w - 8, y, r[3], { size: 9, align: 'right', font: 'en' });
        U.bar(ctx, x + 8, y + 11, w - 16, 5, r[2], r[3], '#1B1F35');
      });
      U.text(ctx, 'SIGNAL', x + 8, 100, U.PAL.dim, { size: 9, font: 'en' });
      U.signalBars(ctx, x + 52, 100, st.player.signal, 4, U.PAL.purple);
      U.text(ctx, ['无', '弱', '一般', '良好', '很强'][st.player.signal] || '', x + 84, 100, U.PAL.cream, { size: 10 });
      U.text(ctx, '◇ ' + st.player.coins, x + w - 8, 100, U.PAL.gold, { size: 10, align: 'right', font: 'en' });

      U.text(ctx, '当前音乐人', x + 8, 118, U.PAL.dim, { size: 9 });
      U.text(ctx, m ? m.name : '-', x + w - 8, 118, U.PAL.cream, { size: 10, align: 'right' });
      U.text(ctx, m ? m.perkName : '', x + w - 8, 132, U.PAL.purple, { size: 9, align: 'right' });

      // 底部统计
      U.window(ctx, 6, 164, U.W - 12, 108, { title: 'RECORD' });
      var s = st.stats;
      var cleared = 0; D.regions.forEach(function (r) { if (st.regionCleared[r.id]) cleared++; });
      var ach = Object.keys(st.achievements).length;
      var stats = [
        ['游玩次数', s.plays], ['累计音符', s.totalNotes],
        ['最高连击', s.maxCombo], ['累计分数', U.comma(s.totalScore)],
        ['PERFECT', s.perfect], ['MISS', s.miss],
        ['区域通关', cleared + ' / ' + D.regions.length], ['成就', ach + ' / ' + D.achievements.length]
      ];
      stats.forEach(function (r, i) {
        var cx = 14 + (i % 2) * 152, cy = 176 + Math.floor(i / 2) * 16;
        U.text(ctx, r[0], cx, cy, U.PAL.dim, { size: 10 });
        U.text(ctx, String(r[1]), cx + 138, cy, U.PAL.cream, { size: 10, align: 'right', font: 'en' });
      });
      var eq = (st.equipped || []).map(function (id) { return D.itemById[id] ? D.itemById[id].name : ''; });
      U.text(ctx, '装备：' + (eq.length ? eq.join(' / ') : '无'), 14, 250, U.PAL.green, { size: 10 });
      footer(ctx, 'B 返回');
    }
  };

  /* =========================================================
     道具 / 商店
     ========================================================= */
  var iTab = 0, iMenu = new Menu([], 7);
  UI.items = {
    enter: function () { iTab = 0; UI.items.refresh(); },
    refresh: function () {
      var st = Z.Game.state;
      if (iTab === 0) {
        var own = D.items.filter(function (it) { return (st.items[it.id] || 0) > 0; });
        iMenu.setItems(own.length ? own : []);
      } else {
        iMenu.setItems(D.items.slice());
      }
      iMenu.idx = 0; iMenu.top = 0;
    },
    update: function () {
      var st = Z.Game.state;
      if (U.hit('left') || U.hit('right')) { iTab = 1 - iTab; UI.items.refresh(); Z.A.sfx('cursor'); }
      var a = iMenu.input();
      if (a === 'cancel') { Z.Game.back(); return; }
      if (a === 'select' && iMenu.items.length) {
        var it = iMenu.items[iMenu.idx];
        if (iTab === 1) {
          if (st.player.coins >= it.price) {
            st.player.coins -= it.price;
            st.items[it.id] = (st.items[it.id] || 0) + 1;
            if (it.effect.mapPct) { st.mapBonus = (st.mapBonus || 0) + it.effect.mapPct; SV.recalcMap(st); }
            Z.A.sfx('coin'); Z.Game.toast('购买了 ' + it.name);
          } else { Z.A.sfx('deny'); Z.Game.toast('信号碎片不足'); }
        } else {
          var eq = st.equipped || (st.equipped = []);
          var k = eq.indexOf(it.id);
          if (k >= 0) { eq.splice(k, 1); Z.A.sfx('back'); Z.Game.toast('已卸下 ' + it.name); }
          else if (eq.length >= 2) { Z.A.sfx('deny'); Z.Game.toast('最多装备 2 件'); }
          else { eq.push(it.id); Z.A.sfx('ok'); Z.Game.toast('已装备 ' + it.name); }
        }
      }
    },
    draw: function (ctx, t) {
      var st = Z.Game.state;
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      header(ctx, '背包', 'ITEM', U.PAL.gold);
      U.text(ctx, '◇ ' + st.player.coins, U.W - 6, 5, U.PAL.gold, { size: 11, align: 'right', font: 'en' });

      ['持有', '商店'].forEach(function (nm, i) {
        var x = 8 + i * 62;
        var on = (iTab === i);
        U.rect(ctx, x, 26, 58, 16, on ? 'rgba(168,183,255,0.25)' : 'rgba(21,24,41,0.8)');
        U.frame(ctx, x, 26, 58, 16, on ? U.PAL.purple : '#2A2E48', 1);
        U.text(ctx, nm, x + 29, 28, on ? U.PAL.cream : U.PAL.dim, { size: 11, align: 'center' });
      });

      if (!iMenu.items.length) {
        U.text(ctx, '背包是空的。', U.W / 2, 110, U.PAL.dim, { size: 12, align: 'center' });
        U.text(ctx, '去商店看看，或者在地图上捡信号碎片。', U.W / 2, 130, U.PAL.dim2, { size: 10, align: 'center' });
      } else {
        iMenu.draw(ctx, 8, 50, U.W - 16, 22, function (c, it, x, y, sel) {
          Px.icon(c, x, y - 2, it.icon, sel ? U.PAL.gold : U.PAL.purple);
          U.text(c, it.name, x + 20, y, sel ? U.PAL.gold : U.PAL.cream, { size: 11 });
          if (iTab === 0) {
            var n = st.items[it.id] || 0;
            U.text(c, 'x' + n, U.W - 60, y + 2, U.PAL.dim, { size: 10, align: 'right', font: 'en' });
            if ((st.equipped || []).indexOf(it.id) >= 0)
              U.text(c, '装备中', U.W - 24, y + 2, U.PAL.green, { size: 9, align: 'right' });
          } else {
            U.text(c, '◇' + it.price, U.W - 24, y + 2,
              st.player.coins >= it.price ? U.PAL.gold : U.PAL.red, { size: 10, align: 'right', font: 'en' });
          }
        });
        var cur = iMenu.items[iMenu.idx];
        if (cur) {
          U.window(ctx, 8, U.H - 74, U.W - 16, 54, {});
          U.wrap(ctx, cur.desc, U.W - 32, 10).slice(0, 3).forEach(function (l, i) {
            U.text(ctx, l, 16, U.H - 68 + i * 14, U.PAL.cream, { size: 10 });
          });
        }
      }
      footer(ctx, '←→ 切换   A ' + (iTab === 0 ? '装备/卸下' : '购买') + '   B 返回');
    }
  };

  /* =========================================================
     存档
     ========================================================= */
  var svIdx = 0, svMode = 0; // 0 主菜单 1 确认
  var svAct = new Menu(['保存', '读取', '删除'], 3);
  UI.save = {
    enter: function () { svIdx = 0; svMode = 0; svAct.idx = 0; },
    update: function () {
      if (svMode === 0) {
        if (U.hit('up')) { svIdx = (svIdx + 2) % 3; Z.A.sfx('cursor'); }
        if (U.hit('down')) { svIdx = (svIdx + 1) % 3; Z.A.sfx('cursor'); }
        if (U.hit('a')) { svMode = 1; svAct.idx = 0; Z.A.sfx('ok'); }
        if (U.hit('b')) { Z.A.sfx('back'); Z.Game.back(); }
      } else {
        var a = svAct.input();
        if (a === 'cancel') svMode = 0;
        if (a === 'select') {
          var act = svAct.items[svAct.idx];
          if (act === '保存') {
            if (!Z.Game.state) { Z.Game.toast('还没有开始游戏'); Z.A.sfx('deny'); }
            else {
              Z.Map.savePos(Z.Game.state);
              Z.Game.state.playtime = (Z.Game.state.playtime || 0) + Math.floor((U.now() - Z.Game.sessionStart) / 1000);
              Z.Game.sessionStart = U.now();
              SV.save(svIdx, Z.Game.state);
              Z.Game.toast('已保存到存档 ' + (svIdx + 1));
              Z.A.sfx('coin');
            }
          } else if (act === '读取') {
            var s = SV.load(svIdx);
            if (s) { Z.Game.loadState(s); Z.Game.toast('读取成功'); Z.A.sfx('unlock'); Z.Game.go('map'); return; }
            else { Z.Game.toast('这个存档位是空的'); Z.A.sfx('deny'); }
          } else {
            SV.erase(svIdx); Z.Game.toast('已删除存档 ' + (svIdx + 1)); Z.A.sfx('deny');
          }
          svMode = 0;
        }
      }
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      header(ctx, '存档', 'SAVE DATA', U.PAL.cyan);
      for (var i = 0; i < 3; i++) {
        var y = 30 + i * 62;
        var sel = (i === svIdx);
        var info = SV.slotInfo(i);
        U.rect(ctx, 8, y, U.W - 16, 56, sel ? 'rgba(168,183,255,0.16)' : 'rgba(21,24,41,0.85)');
        U.frame(ctx, 8, y, U.W - 16, 56, sel ? U.PAL.gold : '#2A2E48', 1);
        U.text(ctx, 'SLOT ' + (i + 1), 16, y + 5, sel ? U.PAL.gold : U.PAL.cream, { size: 11, font: 'en' });
        if (info) {
          var m = D.musicianById[info.musician];
          U.text(ctx, 'Lv.' + info.level, 16, y + 22, U.PAL.cream, { size: 10, font: 'en' });
          U.text(ctx, 'MAP ' + info.mapPct + '%', 62, y + 22, U.PAL.green, { size: 10, font: 'en' });
          U.text(ctx, '通关 ' + info.cleared, 130, y + 22, U.PAL.purple, { size: 10 });
          U.text(ctx, m ? m.name : '', 16, y + 38, U.PAL.pink, { size: 10 });
          var d = new Date(info.created);
          U.text(ctx, d.getFullYear() + '-' + U.pad(d.getMonth() + 1, 2) + '-' + U.pad(d.getDate(), 2),
            U.W - 20, y + 38, U.PAL.dim, { size: 9, align: 'right', font: 'en' });
          var mins = Math.floor((info.playtime || 0) / 60);
          U.text(ctx, U.pad(Math.floor(mins / 60), 2) + ':' + U.pad(mins % 60, 2),
            U.W - 20, y + 22, U.PAL.dim, { size: 9, align: 'right', font: 'en' });
        } else {
          U.text(ctx, '- 空 -', U.W / 2, y + 24, U.PAL.dim2, { size: 12, align: 'center' });
        }
      }
      if (svMode === 1) {
        U.rect(ctx, 0, 0, U.W, U.H, 'rgba(11,13,20,0.8)');
        U.window(ctx, 96, 100, 128, 84, { title: 'SLOT ' + (svIdx + 1) });
        svAct.draw(ctx, 112, 116, 100, 20, function (c, item, x, y, sel) {
          U.text(c, (sel ? '▶ ' : '  ') + item, x, y, sel ? U.PAL.gold : U.PAL.cream, { size: 12 });
        });
      }
      if (!SV.storageOk) {
        U.text(ctx, '※ 浏览器禁用了本地存储，存档仅在本次会话有效', U.W / 2, U.H - 30, U.PAL.red,
          { size: 9, align: 'center' });
      }
      footer(ctx, '↑↓ 选择存档位   A 操作   B 返回');
    }
  };

  /* =========================================================
     设置
     ========================================================= */
  var oIdx = 0;
  var OPTS = ['音符速度', '判定偏移', '掌机配色', '扫描线', '音乐音量', '音效音量', '偏移校准', '重置设置'];
  UI.options = {
    enter: function () { oIdx = 0; },
    update: function () {
      var s = SV.settings;
      if (U.hit('up')) { oIdx = (oIdx - 1 + OPTS.length) % OPTS.length; Z.A.sfx('cursor'); }
      if (U.hit('down')) { oIdx = (oIdx + 1) % OPTS.length; Z.A.sfx('cursor'); }
      var dir = (U.hit('right') ? 1 : 0) - (U.hit('left') ? 1 : 0);
      if (dir) {
        switch (oIdx) {
          case 0: s.speed = U.clamp(s.speed + dir, 1, 9); break;
          case 1: s.offset = U.clamp(s.offset + dir * 5, -150, 150); break;
          case 2:
            var ids = D.shells.map(function (x) { return x.id; });
            var k = (ids.indexOf(s.shell) + dir + ids.length) % ids.length;
            s.shell = ids[k]; Z.Game.applyShell();
            break;
          case 3: s.scanline = !s.scanline; break;
          case 4: s.volMusic = U.clamp(+(s.volMusic + dir * 0.05).toFixed(2), 0, 1); Z.A.setMusicVol(s.volMusic); break;
          case 5: s.volSfx = U.clamp(+(s.volSfx + dir * 0.05).toFixed(2), 0, 1); Z.A.setSfxVol(s.volSfx); break;
        }
        Z.A.sfx('cursor'); SV.saveSettings();
      }
      if (U.hit('a')) {
        if (oIdx === 6) { Z.Game.go('calib'); return; }
        if (oIdx === 7) {
          SV.settings = SV.defaultSettings(); SV.saveSettings();
          Z.A.setMusicVol(SV.settings.volMusic); Z.A.setSfxVol(SV.settings.volSfx);
          Z.Game.applyShell(); Z.Game.toast('设置已重置'); Z.A.sfx('ok');
        }
      }
      if (U.hit('b')) { SV.saveSettings(); Z.A.sfx('back'); Z.Game.back(); }
    },
    draw: function (ctx, t) {
      var s = SV.settings;
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      header(ctx, '设置', 'OPTIONS', U.PAL.purple);
      var vals = [
        String(s.speed), (s.offset > 0 ? '+' : '') + s.offset + ' ms',
        (D.shells.filter(function (x) { return x.id === s.shell; })[0] || {}).name || '',
        s.scanline ? '开' : '关',
        Math.round(s.volMusic * 100) + '%', Math.round(s.volSfx * 100) + '%',
        '按 A 进入', '按 A 执行'
      ];
      OPTS.forEach(function (o, i) {
        var y = 30 + i * 26;
        var sel = i === oIdx;
        if (sel) { U.rect(ctx, 6, y - 3, U.W - 12, 24, 'rgba(168,183,255,0.16)'); U.rect(ctx, 6, y - 3, 2, 24, U.PAL.purple); }
        U.text(ctx, o, 14, y, sel ? U.PAL.gold : U.PAL.cream, { size: 12 });
        U.text(ctx, vals[i], U.W - 14, y, sel ? U.PAL.gold : U.PAL.dim, { size: 11, align: 'right' });
        if (i === 0) U.bar(ctx, 150, y + 4, 90, 6, s.speed / 9, U.PAL.purple, '#1B1F35');
        if (i === 4) U.bar(ctx, 150, y + 4, 90, 6, s.volMusic, U.PAL.green, '#1B1F35');
        if (i === 5) U.bar(ctx, 150, y + 4, 90, 6, s.volSfx, U.PAL.pink, '#1B1F35');
      });
      footer(ctx, '←→ 调整   A 执行   B 返回');
    }
  };

  /* =========================================================
     偏移校准
     ========================================================= */
  var cal = null;
  UI.calib = {
    enter: function () {
      cal = { taps: [], t0: 0, running: false, avg: 0 };
      Z.A.init();
      var evs = [];
      for (var i = 0; i < 64; i++) {
        evs.push({ t: i * 0.5, drum: (i % 4 === 0) ? 'k' : 'h', vol: (i % 4 === 0) ? 0.5 : 0.22 });
        if (i % 4 === 0) evs.push({ t: i * 0.5, ch: 'p2', midi: 84, dur: 0.08, vol: 0.18 });
      }
      Z.A.playEvents(evs, 32, 0.8, null, true);
      cal.running = true;
    },
    update: function () {
      if (U.hit('b')) { Z.A.stopMusic(); Z.A.sfx('back'); Z.Game.back(); return; }
      if (U.hit('start')) {
        if (cal.taps.length >= 4) {
          SV.settings.offset = Math.round(cal.avg);
          SV.saveSettings();
          Z.Game.toast('偏移已设为 ' + SV.settings.offset + ' ms');
          Z.A.stopMusic(); Z.A.sfx('ok'); Z.Game.back(); return;
        } else { Z.A.sfx('deny'); }
      }
      var q = U.input.queue;
      for (var i = 0; i < q.length; i++) {
        if (q[i].btn !== 'a') continue;
        var st = Z.A.songTimeAt(q[i].t);
        var beat = 0.5;
        var d = st - Math.round(st / beat) * beat;
        cal.taps.push(d * 1000);
        if (cal.taps.length > 16) cal.taps.shift();
        var sum = 0; cal.taps.forEach(function (v) { sum += v; });
        cal.avg = sum / cal.taps.length;
        Z.A.sfx('hit');
      }
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      header(ctx, '偏移校准', 'CALIBRATION', U.PAL.gold);
      U.text(ctx, '跟着节拍按 A 键（至少 4 次）', U.W / 2, 40, U.PAL.cream, { size: 11, align: 'center' });
      var st = Z.A.songTime();
      var ph = ((st % 0.5) / 0.5);
      var rr = 30 - ph * 18;
      Px.ring(ctx, U.W / 2, 118, Math.max(6, rr), U.PAL.purple, 1 - ph * 0.7);
      Px.ring(ctx, U.W / 2, 118, 12, U.PAL.gold, 1);
      U.text(ctx, String(cal.taps.length), U.W / 2, 150, U.PAL.dim, { size: 10, align: 'center', font: 'en' });
      U.text(ctx, '平均偏移', U.W / 2, 178, U.PAL.dim, { size: 10, align: 'center' });
      U.text(ctx, (cal.avg > 0 ? '+' : '') + cal.avg.toFixed(1) + ' ms', U.W / 2, 194,
        U.PAL.cream, { size: 18, align: 'center', font: 'en' });
      U.text(ctx, '当前设置：' + SV.settings.offset + ' ms', U.W / 2, 222, U.PAL.dim, { size: 10, align: 'center' });
      footer(ctx, 'A 打拍   START 应用   B 取消');
    }
  };

  /* =========================================================
     成就 / 图鉴
     ========================================================= */
  var gMenu = new Menu([], 8);
  UI.gallery = {
    enter: function () { gMenu.setItems(D.achievements.slice()); },
    update: function () {
      var a = gMenu.input();
      if (a === 'cancel' || a === 'select') { if (a === 'cancel') { Z.A.sfx('back'); Z.Game.back(); } }
    },
    draw: function (ctx, t) {
      var st = Z.Game.state;
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      var n = Object.keys(st.achievements).length;
      header(ctx, '成就', 'ACHIEVEMENTS', U.PAL.gold);
      U.text(ctx, n + ' / ' + D.achievements.length, U.W - 6, 5, U.PAL.gold, { size: 11, align: 'right', font: 'en' });
      U.bar(ctx, 8, 26, U.W - 16, 6, n / D.achievements.length, U.PAL.gold, '#1B1F35');

      gMenu.draw(ctx, 8, 40, U.W - 16, 28, function (c, ac, x, y, sel) {
        var got = !!st.achievements[ac.id];
        Px.icon(c, x, y + 2, got ? 'star' : 'lock', got ? U.PAL.gold : '#3A4058');
        U.text(c, got ? ac.name : '？？？', x + 20, y + 1, got ? U.PAL.cream : '#464C6B', { size: 11 });
        U.text(c, got ? ac.desc : '未解锁', x + 20, y + 14, got ? U.PAL.dim : '#33384F', { size: 9 });
      });
      footer(ctx, '↑↓ 浏览   B 返回');
    }
  };

  /* =========================================================
     迷路模拟器 —— 分岔选择事件
     ========================================================= */
  var cIdx = 0, cData = null, cResult = null, cType = 0;
  UI.choice = {
    enter: function (arg) {
      cType = arg.idx || 0;
      cData = D.choices[cType];
      cIdx = 0; cResult = null;
    },
    update: function () {
      var st = Z.Game.state;
      if (cResult) {
        if (U.hit('a') || U.hit('b') || U.hit('start')) { Z.A.sfx('ok'); Z.Game.go('map'); }
        return;
      }
      if (U.hit('up')) { cIdx = (cIdx - 1 + cData.opts.length) % cData.opts.length; Z.A.sfx('cursor'); }
      if (U.hit('down')) { cIdx = (cIdx + 1) % cData.opts.length; Z.A.sfx('cursor'); }
      if (U.hit('a')) {
        var o = cData.opts[cIdx];
        st.player.hp = U.clamp(st.player.hp + o.hp, 1, st.player.maxHp);
        st.player.energy = U.clamp(st.player.energy + o.en, 0, st.player.maxEnergy);
        st.player.signal = U.clamp(st.player.signal + (o.sig > 2 ? 1 : o.sig < 0 ? -1 : 0), 0, 4);
        st.player.coins += Math.max(0, o.sig * 12);
        Z.Save.addExp(st, 20 + Math.max(0, o.sig) * 6);
        st.choiceLog.push({ q: cData.q, t: o.t, s: o.s });
        cResult = o;
        Z.A.sfx('signal');
      }
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      header(ctx, '迷路模拟器', 'LOST SIMULATOR', U.PAL.purple);
      var st = Z.Game.state;

      // 状态栏（PPT 玩家状态）
      U.rect(ctx, 0, 21, U.W, 30, 'rgba(21,24,41,0.9)');
      U.text(ctx, 'LEVEL ' + st.player.level, 8, 25, U.PAL.cream, { size: 9, font: 'en' });
      U.text(ctx, st.player.name, 8, 38, U.PAL.dim, { size: 9, font: 'en' });
      U.text(ctx, 'HP  ' + st.player.hp + '/' + st.player.maxHp, 96, 25, U.PAL.pink, { size: 9, font: 'en' });
      U.text(ctx, 'ENERGY ' + st.player.energy + '/' + st.player.maxEnergy, 96, 38, U.PAL.gold, { size: 9, font: 'en' });
      U.text(ctx, 'SIGNAL', 224, 25, U.PAL.dim, { size: 9, font: 'en' });
      U.signalBars(ctx, 272, 25, st.player.signal, 4, U.PAL.purple);
      U.text(ctx, 'MAP ' + st.player.mapPct + '%', 224, 38, U.PAL.green, { size: 9, font: 'en' });

      if (!cResult) {
        U.text(ctx, cData.q, 8, 58, U.PAL.cream, { size: 12 });
        U.text(ctx, '选择你的下一步', 8, 76, U.PAL.purple, { size: 10 });
        cData.opts.forEach(function (o, i) {
          var y = 94 + i * 22;
          var sel = i === cIdx;
          U.rect(ctx, 8, y, U.W - 16, 20, sel ? 'rgba(168,183,255,0.2)' : 'rgba(21,24,41,0.8)');
          U.frame(ctx, 8, y, U.W - 16, 20, sel ? U.PAL.gold : '#2A2E48', 1);
          U.text(ctx, o.t, 18, y + 4, sel ? U.PAL.gold : U.PAL.cream, { size: 11 });
          if (sel) {
            var tag = [];
            if (o.hp) tag.push('HP' + (o.hp > 0 ? '+' : '') + o.hp);
            if (o.en) tag.push('EN' + (o.en > 0 ? '+' : '') + o.en);
            if (o.sig) tag.push('SIG+' + o.sig);
            U.text(ctx, tag.join('  '), U.W - 18, y + 5, U.PAL.dim, { size: 9, align: 'right', font: 'en' });
          }
        });
        footer(ctx, '↑↓ 选择   A 决定');
      } else {
        U.window(ctx, 12, 62, U.W - 24, 150, { title: '系统提示' });
        U.text(ctx, '你选择了：' + cResult.t, 24, 74, U.PAL.gold, { size: 12 });
        U.wrap(ctx, cResult.s, U.W - 48, 11).forEach(function (l, i) {
          U.text(ctx, l, 24, 96 + i * 16, U.PAL.cream, { size: 11 });
        });
        U.text(ctx, '你没有走错。', 24, 168, U.PAL.purple, { size: 11 });
        U.text(ctx, '你只是还没有探索完这张地图。', 24, 184, U.PAL.purple, { size: 11 });
        var bl = Math.floor(t / 380) % 2 === 0;
        U.text(ctx, bl ? 'STILL PLAYING…' : '', U.W / 2, 224, U.PAL.gold,
          { size: 11, align: 'center', font: 'en' });
        footer(ctx, 'A 继续');
      }
    }
  };

  /* =========================================================
     区域进入对话
     ========================================================= */
  var dlg = null;
  UI.dialog = {
    enter: function (arg) {
      dlg = {
        region: arg.region, lines: [], full: arg.text, idx: 0, chars: 0,
        next: arg.next, title: arg.title || (arg.region ? arg.region.name : ''),
        en: arg.en || (arg.region ? arg.region.en : ''),
        done: false, timer: 0
      };
    },
    update: function (dt) {
      dlg.timer += dt;
      var target = Math.floor(dlg.timer * 34);
      if (target > dlg.chars) {
        if (dlg.chars % 3 === 0) Z.A.sfx('type');
        dlg.chars = Math.min(dlg.full.length, target);
      }
      if (dlg.chars >= dlg.full.length) dlg.done = true;
      if (U.hit('a') || U.hit('start')) {
        if (!dlg.done) { dlg.chars = dlg.full.length; dlg.done = true; Z.A.sfx('cursor'); }
        else { Z.A.sfx('ok'); dlg.next(); }
      }
      if (U.hit('b')) { Z.A.sfx('back'); Z.Game.go('map'); }
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      var rg = dlg.region;
      if (rg) {
        ctx.save(); ctx.translate(U.W / 2 - 32, 52); ctx.scale(2, 2);
        Px.landmark(ctx, 0, 0, rg.icon, rg.color, t);
        ctx.restore();
      }
      header(ctx, dlg.title, dlg.en, rg ? rg.color : U.PAL.purple);
      var box = { x: 14, y: 140, w: U.W - 28, h: 110 };
      U.window(ctx, box.x, box.y, box.w, box.h, { title: 'SYSTEM' });
      var shown = dlg.full.slice(0, dlg.chars);
      var lines = [];
      shown.split('\n').forEach(function (para) {
        U.wrap(ctx, para, box.w - 20, 11).forEach(function (l) { lines.push(l); });
      });
      lines.slice(-6).forEach(function (l, i) {
        U.text(ctx, l, box.x + 10, box.y + 10 + i * 16, U.PAL.cream, { size: 11 });
      });
      if (dlg.done) {
        var bl = Math.floor(t / 300) % 2 === 0;
        if (bl) U.text(ctx, '▼', box.x + box.w - 16, box.y + box.h - 16, U.PAL.gold, { size: 10 });
      }
      footer(ctx, 'A 继续   B 返回地图');
    }
  };

  /* =========================================================
     结局 / 写下自己的故事
     ========================================================= */
  var endT = 0;
  UI.ending = {
    enter: function () { endT = 0; },
    update: function (dt) {
      endT += dt;
      if (U.hit('a')) {
        Z.Game.showTextInput('写下你自己的一句话…', 40, Z.Game.state.story || '', function (v) {
          if (v != null) {
            Z.Game.state.story = v;
            if (v.trim()) {
              Z.Game.unlock('story');
              Z.Game.toast('已写入你的故事');
            }
          }
        });
      }
      if (U.hit('b')) { Z.A.sfx('back'); Z.Game.go('map'); }
      if (U.hit('start')) Z.Game.go('card', Z.Game.lastResult || { songId: 'stillplaying', diff: 'normal', score: 0, acc: 0, combo: 0, rank: 'S', cleared: true });
    },
    draw: function (ctx, t) {
      U.rect(ctx, 0, 0, U.W, U.H, '#0B0D14');
      Px.starfield(ctx, U.W, U.H, t);
      U.rect(ctx, 254, 24, 16, 16, U.PAL.gold);
      U.rect(ctx, 249, 20, 14, 14, '#0B0D14');
      U.text(ctx, 'THIS GAME HAS', U.W / 2, 52, U.PAL.cream, { size: 13, align: 'center', font: 'en' });
      U.text(ctx, 'NO WALKTHROUGH.', U.W / 2, 70, U.PAL.cream, { size: 13, align: 'center', font: 'en' });
      U.text(ctx, '但你可以写下自己的故事。', U.W / 2, 96, U.PAL.purple, { size: 12, align: 'center' });

      var st = Z.Game.state;
      U.window(ctx, 24, 122, U.W - 48, 62, { title: 'YOUR STORY' });
      if (st.story) {
        U.wrap(ctx, '「' + st.story + '」', U.W - 68, 11).slice(0, 3).forEach(function (l, i) {
          U.text(ctx, l, 34, 132 + i * 16, U.PAL.gold, { size: 11 });
        });
      } else {
        U.text(ctx, '（还没有写）  按 A 写下', U.W / 2, 146, U.PAL.dim, { size: 11, align: 'center' });
      }
      U.text(ctx, '人生是一场游戏。', U.W / 2, 196, U.PAL.dim, { size: 11, align: 'center' });
      U.text(ctx, '我们只是目前在游戏中迷路了。', U.W / 2, 212, U.PAL.dim, { size: 11, align: 'center' });
      var bl = Math.floor(t / 400) % 2 === 0;
      U.text(ctx, bl ? 'STILL PLAYING.' : '', U.W / 2, 236, U.PAL.gold, { size: 12, align: 'center', font: 'en' });
      Px.waves(ctx, 0, 262, U.W, t, '#2A2E48');
      footer(ctx, 'A 写下故事   START 生成卡片   B 返回');
    }
  };
})();
