/* =========================================================
   map.js — GPS 地图屏幕（可探索的像素世界）
   ========================================================= */
(function () {
  'use strict';
  var Z = window.Z, U = Z.U, D = Z.DATA, Px = Z.Px;
  var M = (Z.Map = {});

  var TW = 16;            // 瓦片像素
  var MW = 40, MH = 36;   // 世界瓦片数
  M.MW = MW; M.MH = MH; M.TW = TW;

  var grid = null;
  var pickups = [];
  var events = [];
  M.player = { x: 20 * TW, y: 27 * TW, dir: 0, frame: 0, anim: 0, moving: false };
  M.cam = { x: 0, y: 0 };
  M.msg = null;
  M.msgT = 0;
  M.near = null;
  var built = false;

  var BLOCK = { t: 1, T: 1, m: 1, w: 1, r: 1 };

  /* ---------- 世界生成 ---------- */
  function set(x, y, v) {
    if (x < 0 || y < 0 || x >= MW || y >= MH) return;
    grid[y * MW + x] = v;
  }
  function get(x, y) {
    if (x < 0 || y < 0 || x >= MW || y >= MH) return 'm';
    return grid[y * MW + x];
  }
  M.get = get;

  function carve(x0, y0, x1, y1, w) {
    w = w || 1;
    var x = x0, y = y0, guard = 0;
    while ((x !== x1 || y !== y1) && guard++ < 400) {
      for (var i = 0; i < w; i++) for (var j = 0; j < w; j++) set(x + i, y + j, 'p');
      if (x !== x1 && (y === y1 || (guard % 2 === 0))) x += (x1 > x) ? 1 : -1;
      else if (y !== y1) y += (y1 > y) ? 1 : -1;
      else if (x !== x1) x += (x1 > x) ? 1 : -1;
    }
    set(x1, y1, 'p');
  }

  M.build = function () {
    if (built) return;
    built = true;
    grid = new Array(MW * MH);
    var rnd = U.seedRand(0x10FE2026);

    // 基础草地 + 森林/山脉
    for (var y = 0; y < MH; y++) {
      for (var x = 0; x < MW; x++) {
        var n = Px.h2(x * 3, y * 3);
        var edge = (x < 2 || y < 2 || x > MW - 3 || y > MH - 3);
        var v = 'g';
        if (edge) v = (n > 0.5) ? 'm' : 'T';
        else if (n > 0.80) v = 't';
        else if (n > 0.755) v = 'T';
        else if (n < 0.07) v = 'r';
        set(x, y, v);
      }
    }
    // 西南山脉（PPT 地图左下角）
    for (var my = 24; my < 33; my++) {
      for (var mx = 1; mx < 8 - Math.floor((my - 24) / 2); mx++) {
        if (Px.h2(mx * 5, my * 5) > 0.22) set(mx, my, 'm');
      }
    }
    // 河流（自北向南蜿蜒）
    var rx = 18;
    for (var ry = 1; ry < MH - 1; ry++) {
      rx += (Px.h2(ry * 7, 3) > 0.55 ? 1 : -1);
      rx = U.clamp(rx, 12, 30);
      set(rx, ry, 'w'); set(rx + 1, ry, 'w');
      if (Px.h2(ry, 11) > 0.7) set(rx + 2, ry, 'w');
    }
    // 支流
    var bx = 30;
    for (var by = 4; by < 16; by++) {
      bx -= (Px.h2(by * 3, 9) > 0.5 ? 1 : 0);
      set(bx, by, 'w');
    }

    // 道路：出发点连接所有区域
    var start = D.regionById.start;
    D.regions.forEach(function (rg) {
      if (rg.id === 'start') return;
      carve(start.tx, start.ty, rg.tx, rg.ty, 1);
    });
    // 环路
    carve(D.regionById.bigtech.tx, D.regionById.bigtech.ty, D.regionById.startup.tx, D.regionById.startup.ty, 1);
    carve(D.regionById.startup.tx, D.regionById.startup.ty, D.regionById.exam.tx, D.regionById.exam.ty, 1);
    carve(D.regionById.overseas.tx, D.regionById.overseas.ty, D.regionById.pause.tx, D.regionById.pause.ty, 1);
    carve(D.regionById.freelance.tx, D.regionById.freelance.ty, D.regionById.unknown.tx, D.regionById.unknown.ty, 1);

    // 河上的桥（路穿过水时保留路）
    // carve 已直接覆盖，无需额外处理

    // 未知区域的黑雾
    var uk = D.regionById.unknown;
    for (var dy = -4; dy <= 4; dy++) {
      for (var dx = -5; dx <= 5; dx++) {
        if (dx * dx / 25 + dy * dy / 16 <= 1) {
          if (get(uk.tx + dx, uk.ty + dy) !== 'w') set(uk.tx + dx, uk.ty + dy, 'd');
        }
      }
    }

    // 区域周围清空为空地
    D.regions.forEach(function (rg) {
      for (var dy2 = -2; dy2 <= 2; dy2++)
        for (var dx2 = -2; dx2 <= 2; dx2++) {
          var t = get(rg.tx + dx2, rg.ty + dy2);
          if (t !== 'w') set(rg.tx + dx2, rg.ty + dy2, (rg.id === 'unknown') ? 'd' : 's');
        }
      set(rg.tx, rg.ty, (rg.id === 'unknown') ? 'd' : 's');
    });

    // 信号碎片 & 事件点
    pickups = []; events = [];
    var placed = 0, tries = 0;
    while (placed < 14 && tries++ < 900) {
      var px = 3 + Math.floor(rnd() * (MW - 6)), py = 3 + Math.floor(rnd() * (MH - 6));
      if (get(px, py) !== 'p') continue;
      var tooClose = false;
      pickups.forEach(function (p) { if (Math.abs(p.tx - px) + Math.abs(p.ty - py) < 6) tooClose = true; });
      if (tooClose) continue;
      pickups.push({ tx: px, ty: py, taken: false, v: 20 + Math.floor(rnd() * 30) });
      placed++;
    }
    var ep = 0; tries = 0;
    while (ep < 4 && tries++ < 900) {
      var ex = 3 + Math.floor(rnd() * (MW - 6)), ey = 3 + Math.floor(rnd() * (MH - 6));
      if (get(ex, ey) !== 'p') continue;
      var bad = false;
      events.forEach(function (e) { if (Math.abs(e.tx - ex) + Math.abs(e.ty - ey) < 10) bad = true; });
      pickups.forEach(function (p) { if (p.tx === ex && p.ty === ey) bad = true; });
      if (bad) continue;
      events.push({ tx: ex, ty: ey, used: false, idx: ep });
      ep++;
    }
  };

  M.reset = function (state) {
    M.build();
    if (state && state.pos) {
      M.player.x = state.pos.x; M.player.y = state.pos.y; M.player.dir = state.pos.dir || 0;
    } else {
      var s = D.regionById.start;
      M.player.x = s.tx * TW; M.player.y = (s.ty + 2) * TW;
      M.player.dir = 3;
    }
    if (state && state.mapPickups) {
      state.mapPickups.forEach(function (i) { if (pickups[i]) pickups[i].taken = true; });
    }
    if (state && state.mapEvents) {
      state.mapEvents.forEach(function (i) { if (events[i]) events[i].used = true; });
    }
    M.msg = null;
  };

  M.savePos = function (state) {
    state.pos = { x: M.player.x, y: M.player.y, dir: M.player.dir };
    state.mapPickups = [];
    pickups.forEach(function (p, i) { if (p.taken) state.mapPickups.push(i); });
    state.mapEvents = [];
    events.forEach(function (e, i) { if (e.used) state.mapEvents.push(i); });
  };

  /* ---------- 碰撞 ---------- */
  function solidAt(px, py) {
    var tx = Math.floor(px / TW), ty = Math.floor(py / TW);
    return !!BLOCK[get(tx, ty)];
  }
  function canMove(nx, ny) {
    // 角色脚部碰撞盒 8x6，锚点为左上（12x16 精灵）
    var x0 = nx + 2, x1 = nx + 9, y0 = ny + 10, y1 = ny + 15;
    return !(solidAt(x0, y0) || solidAt(x1, y0) || solidAt(x0, y1) || solidAt(x1, y1));
  }

  /* ---------- 更新 ---------- */
  M.update = function (dt, state) {
    var sp = 62 * dt;
    var p = M.player;
    var dx = 0, dy = 0;
    if (U.held('left')) { dx -= sp; p.dir = 1; }
    if (U.held('right')) { dx += sp; p.dir = 2; }
    if (U.held('up')) { dy -= sp; p.dir = 3; }
    if (U.held('down')) { dy += sp; p.dir = 0; }

    p.moving = (dx !== 0 || dy !== 0);
    if (dx && canMove(p.x + dx, p.y)) p.x += dx;
    if (dy && canMove(p.x, p.y + dy)) p.y += dy;
    p.x = U.clamp(p.x, 0, MW * TW - 12);
    p.y = U.clamp(p.y, 0, MH * TW - 16);

    if (p.moving) { p.anim += dt * 8; p.frame = Math.floor(p.anim) % 4; }
    else { p.frame = 0; p.anim = 0; }

    // 摄像机
    M.cam.x = U.clamp(p.x + 6 - U.W / 2, 0, MW * TW - U.W);
    M.cam.y = U.clamp(p.y + 8 - U.H / 2, 0, MH * TW - U.H);

    // 靠近区域
    M.near = null;
    var cx = p.x + 6, cy = p.y + 8;
    for (var i = 0; i < D.regions.length; i++) {
      var rg = D.regions[i];
      var rxp = rg.tx * TW + 8, ryp = rg.ty * TW + 8;
      if (Math.abs(cx - rxp) < 22 && Math.abs(cy - ryp) < 22) { M.near = rg; break; }
    }

    // 拾取
    for (var k = 0; k < pickups.length; k++) {
      var pk = pickups[k];
      if (pk.taken) continue;
      if (Math.abs(cx - (pk.tx * TW + 8)) < 11 && Math.abs(cy - (pk.ty * TW + 8)) < 11) {
        pk.taken = true;
        state.player.coins += pk.v;
        Z.Save.addExp(state, 12);
        M.toast('拾取信号碎片  +' + pk.v + ' ◇');
        Z.A.sfx('coin');
      }
    }
    // 事件点
    for (var e = 0; e < events.length; e++) {
      var ev = events[e];
      if (ev.used) continue;
      if (Math.abs(cx - (ev.tx * TW + 8)) < 10 && Math.abs(cy - (ev.ty * TW + 8)) < 10) {
        ev.used = true;
        Z.A.sfx('signal');
        Z.Game.openChoice(ev.idx % D.choices.length);
        return;
      }
    }

    if (M.msgT > 0) M.msgT -= dt;
  };

  M.toast = function (t) { M.msg = t; M.msgT = 2.4; };

  /* ---------- 绘制 ---------- */
  M.draw = function (ctx, state, t) {
    var cx = Math.floor(M.cam.x), cy = Math.floor(M.cam.y);
    var t0x = Math.floor(cx / TW), t0y = Math.floor(cy / TW);
    var ox = -(cx % TW), oy = -(cy % TW);

    for (var j = 0; j <= Math.ceil(U.H / TW); j++) {
      for (var i = 0; i <= Math.ceil(U.W / TW); i++) {
        var tx = t0x + i, ty = t0y + j;
        Px.tile(ctx, ox + i * TW, oy + j * TW, get(tx, ty), tx, ty);
      }
    }

    // 地标
    D.regions.forEach(function (rg) {
      var sx = rg.tx * TW - cx - 8, sy = rg.ty * TW - cy - 18;
      if (sx < -40 || sx > U.W + 8 || sy < -40 || sy > U.H + 8) return;
      var unlocked = state.unlockedRegions[rg.id];
      ctx.save();
      if (!unlocked) ctx.globalAlpha = 0.42;
      Px.landmark(ctx, sx, sy, rg.icon, rg.color, t);
      ctx.restore();
      // 名牌
      var label = unlocked ? rg.name : '？？？';
      var w = U.measure(ctx, label, 10) + 8;
      var lx = rg.tx * TW - cx + 8 - w / 2, ly = rg.ty * TW - cy - 26;
      U.rect(ctx, lx, ly, w, 12, 'rgba(11,13,20,0.86)');
      U.frame(ctx, lx, ly, w, 12, unlocked ? rg.color : U.PAL.dim2, 1);
      U.text(ctx, label, lx + 4, ly + 1, unlocked ? U.PAL.cream : U.PAL.dim, { size: 10 });
      if (state.regionCleared[rg.id]) {
        U.text(ctx, '✓', lx + w - 1, ly - 9, U.PAL.green, { size: 10 });
      }
    });

    // 拾取物
    pickups.forEach(function (pk) {
      if (pk.taken) return;
      var sx = pk.tx * TW - cx + 4, sy = pk.ty * TW - cy + 4 + Math.round(Math.sin(t / 200 + pk.tx) * 2);
      if (sx < -16 || sx > U.W || sy < -16 || sy > U.H) return;
      Px.icon(ctx, sx - 4, sy - 4, 'coin', U.PAL.gold);
    });
    // 事件点
    events.forEach(function (ev) {
      if (ev.used) return;
      var sx = ev.tx * TW - cx + 8, sy = ev.ty * TW - cy + 8;
      if (sx < -16 || sx > U.W || sy < -16 || sy > U.H) return;
      var bl = (Math.floor(t / 260) % 2) === 0;
      U.text(ctx, '?', sx - 3, sy - 12 + (bl ? 0 : 1), bl ? U.PAL.purple : U.PAL.cream,
        { size: 14, font: 'en', shadow: '#000' });
    });

    // 玩家
    var pal = Z.Game.playerPal();
    Px.walker(ctx, Math.round(M.player.x - cx), Math.round(M.player.y - cy),
      M.player.dir, M.player.frame, pal, 1);

    // 未知区域雾效
    ctx.save();
    ctx.globalAlpha = 0.5;
    Px.dither(ctx, 0, 0, U.W, U.H, '#0E1018', 0.0);
    ctx.restore();
  };

  M.drawHud = function (ctx, state, t) {
    // 顶部状态条
    U.rect(ctx, 0, 0, U.W, 16, 'rgba(35,39,67,0.92)');
    U.rect(ctx, 0, 16, U.W, 1, U.PAL.purple);
    U.text(ctx, 'Lv.' + state.player.level, 5, 3, U.PAL.cream, { size: 10, font: 'en' });
    var hpN = Math.ceil(state.player.hp / state.player.maxHp * 3);
    U.text(ctx, 'HP.', 44, 3, U.PAL.cream, { size: 10, font: 'en' });
    for (var i = 0; i < 3; i++) {
      Px.icon(ctx, 62 + i * 15, 0, 'status', i < hpN ? U.PAL.pink : '#3A4058');
    }
    U.text(ctx, 'MAP ' + state.player.mapPct + '%', 116, 3, U.PAL.green, { size: 10, font: 'en' });
    U.text(ctx, '◇' + state.player.coins, 180, 3, U.PAL.gold, { size: 10 });
    U.signalBars(ctx, U.W - 26, 3, state.player.signal, 4, U.PAL.purple);
    U.text(ctx, 'SIG', U.W - 48, 3, U.PAL.dim, { size: 9, font: 'en' });

    // 提示 / 对话框
    if (M.near) {
      var rg = M.near;
      var unlocked = state.unlockedRegions[rg.id];
      var bx = 14, bw = U.W - 28, bh = 46, by = U.H - bh - 8;
      U.window(ctx, bx, by, bw, bh, { title: unlocked ? (rg.name + ' / ' + rg.en) : 'LOCKED' });
      if (unlocked) {
        var song = Z.SONGS.byId[rg.song];
        U.text(ctx, song ? song.genre : '', bx + 8, by + 12, rg.color, { size: 10, font: 'en' });
        var rec = state.records[rg.song];
        var best = rec ? Object.keys(rec).reduce(function (a, k) {
          return Math.max(a, rec[k].score);
        }, 0) : 0;
        U.text(ctx, best ? ('BEST ' + U.comma(best)) : 'NO DATA', bx + 8, by + 24, U.PAL.dim, { size: 10, font: 'en' });
        U.text(ctx, '按 A 进入', bx + bw - 62, by + 24, U.PAL.gold, { size: 11 });
        if (state.regionCleared[rg.id]) U.text(ctx, 'CLEARED', bx + bw - 62, by + 12, U.PAL.green, { size: 9, font: 'en' });
      } else {
        var need = rg.unlock;
        U.text(ctx, '信号不足，无法定位这个区域。', bx + 8, by + 13, U.PAL.dim, { size: 11 });
        U.text(ctx, '需要先通关 ' + need + ' 个区域。', bx + 8, by + 27, U.PAL.purple, { size: 11 });
      }
    } else if (M.msgT > 0 && M.msg) {
      var mw = U.measure(ctx, M.msg, 11) + 16;
      U.rect(ctx, (U.W - mw) / 2, U.H - 30, mw, 16, 'rgba(11,13,20,0.9)');
      U.frame(ctx, (U.W - mw) / 2, U.H - 30, mw, 16, U.PAL.gold, 1);
      U.text(ctx, M.msg, U.W / 2, U.H - 26, U.PAL.gold, { size: 11, align: 'center' });
    } else {
      // 底部：信号搜索条（PPT 的 "信号弱，定位中……"）
      var pw = 96;
      var prog = (t / 24) % (pw + 20);
      U.rect(ctx, 8, U.H - 22, 150, 14, 'rgba(11,13,20,0.78)');
      U.frame(ctx, 8, U.H - 22, 150, 14, 'rgba(168,183,255,0.4)', 1);
      U.text(ctx, '定位中', 12, U.H - 20, U.PAL.purple, { size: 10 });
      U.rect(ctx, 46, U.H - 18, pw, 6, '#1B1F35');
      U.rect(ctx, 46 + Math.min(prog, pw) - Math.min(prog, 18), U.H - 17, Math.min(18, prog), 4, U.PAL.purple);
      U.frame(ctx, 46, U.H - 18, pw, 6, U.PAL.dim2, 1);
    }
  };

  M.pickups = function () { return pickups; };
})();
