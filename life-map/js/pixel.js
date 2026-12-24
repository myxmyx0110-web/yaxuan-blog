/* =========================================================
   pixel.js — 像素绘制库（地图瓦片 / 角色 / 图标 / 特效）
   全部用代码绘制，无外部图片依赖。
   ========================================================= */
(function () {
  'use strict';
  var Z = window.Z, U = Z.U;
  var Px = (Z.Px = {});

  function r(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w | 0, h | 0); }
  Px.r = r;

  /* 稳定哈希（瓦片细节变化） */
  function h2(x, y) {
    // 用 Math.imul 做真正的 32 位乘法，否则双精度会丢低位、分布严重偏斜
    var n = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    n = Math.imul(n ^ (n >>> 15), 668265263);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  Px.h2 = h2;

  /* ---------- 地图瓦片 16x16 ---------- */
  var C = {
    grass1: '#6E9A4A', grass2: '#7CA855', grass3: '#577C38',
    path1: '#C3A878', path2: '#AC9163', path3: '#D8C293',
    water1: '#3A6C9E', water2: '#4B81B6', water3: '#2C5680',
    tree1: '#2F6030', tree2: '#42803A', tree3: '#16351A', trunk: '#4A3628',
    rock1: '#7B7F92', rock2: '#5E6274', rock3: '#A8AEC2',
    dark1: '#1A1D2C', dark2: '#262B41',
    sand: '#CEBE96'
  };
  Px.C = C;

  Px.tile = function (ctx, px, py, type, tx, ty) {
    var v = h2(tx, ty);
    switch (type) {
      case 'g': // 草
        r(ctx, px, py, 16, 16, v > 0.5 ? C.grass1 : C.grass2);
        if (v > 0.82) { r(ctx, px + 3, py + 5, 2, 1, C.grass3); r(ctx, px + 10, py + 11, 2, 1, C.grass3); }
        else if (v < 0.2) { r(ctx, px + 6, py + 3, 1, 2, C.grass3); r(ctx, px + 12, py + 9, 1, 2, C.grass3); }
        else { r(ctx, px + 8, py + 6, 1, 1, C.grass3); }
        break;
      case 'p': // 路
        r(ctx, px, py, 16, 16, C.path1);
        if (v > 0.6) r(ctx, px + 4, py + 6, 3, 2, C.path2);
        if (v < 0.35) r(ctx, px + 10, py + 3, 2, 2, C.path3);
        r(ctx, px + ((v * 12) | 0), py + ((v * 9) | 0) + 2, 1, 1, C.path2);
        break;
      case 'w': // 水
        r(ctx, px, py, 16, 16, C.water1);
        var ph = (Z.Game && Z.Game.frame ? Z.Game.frame : 0);
        var off = ((ph / 12 | 0) + tx + ty) % 4;
        r(ctx, px, py + 2 + off * 3, 16, 1, C.water2);
        if (v > 0.7) r(ctx, px + 3, py + 10, 5, 1, C.water3);
        break;
      case 't': // 树
        r(ctx, px, py, 16, 16, C.grass1);
        r(ctx, px + 6, py + 10, 3, 5, C.trunk);
        r(ctx, px + 5, py + 14, 5, 1, C.tree3);
        r(ctx, px + 4, py + 1, 8, 10, C.tree3);   // 深色外轮廓
        r(ctx, px + 5, py + 2, 6, 8, C.tree1);
        r(ctx, px + 6, py + 3, 3, 4, C.tree2);
        break;
      case 'T': // 大树
        r(ctx, px, py, 16, 16, C.grass2);
        r(ctx, px + 6, py + 11, 4, 5, C.trunk);
        r(ctx, px + 2, py + 0, 12, 12, C.tree3);  // 深色外轮廓
        r(ctx, px + 3, py + 1, 10, 10, C.tree1);
        r(ctx, px + 4, py + 2, 5, 5, C.tree2);
        r(ctx, px + 4, py + 9, 8, 1, C.tree3);
        break;
      case 'm': // 山
        r(ctx, px, py, 16, 16, C.grass1);
        r(ctx, px + 1, py + 14, 14, 2, C.rock2);
        for (var i = 0; i < 7; i++) r(ctx, px + 8 - i - 1, py + 3 + i * 2, (i + 1) * 2 + 2, 2, C.rock1);
        r(ctx, px + 6, py + 3, 4, 3, C.rock3);
        r(ctx, px + 2, py + 11, 5, 3, C.rock2);
        break;
      case 's': // 沙/空地
        r(ctx, px, py, 16, 16, C.sand);
        if (v > 0.6) r(ctx, px + 5, py + 7, 2, 1, C.path2);
        break;
      case 'd': // 黑雾（未知区域）
        r(ctx, px, py, 16, 16, C.dark1);
        if (v > 0.55) r(ctx, px + 2, py + 4, 5, 3, C.dark2);
        if (v < 0.35) r(ctx, px + 9, py + 9, 4, 3, C.dark2);
        break;
      case 'r': // 岩石
        r(ctx, px, py, 16, 16, C.grass1);
        r(ctx, px + 4, py + 7, 8, 6, C.rock2);
        r(ctx, px + 5, py + 6, 6, 2, C.rock1);
        r(ctx, px + 6, py + 6, 3, 1, C.rock3);
        break;
      default:
        r(ctx, px, py, 16, 16, C.grass1);
    }
  };

  /* ---------- 地标 32x32 ---------- */
  Px.landmark = function (ctx, x, y, type, color, t) {
    var b = '#1A1D2C';
    switch (type) {
      case 'city': // 大厂：玻璃幕墙楼群
        r(ctx, x + 2, y + 8, 9, 24, '#5A6478');
        r(ctx, x + 12, y + 2, 10, 30, '#6B7690');
        r(ctx, x + 23, y + 12, 7, 20, '#4E5768');
        for (var i = 0; i < 6; i++) for (var j = 0; j < 2; j++) {
          var on = ((i * 3 + j * 7 + ((t / 40) | 0)) % 5) < 3;
          r(ctx, x + 14 + j * 4, y + 5 + i * 4, 2, 2, on ? '#A8B7FF' : '#39415A');
        }
        for (var k = 0; k < 5; k++) r(ctx, x + 4 + (k % 2) * 4, y + 11 + k * 4, 2, 2, '#8FE3D8');
        r(ctx, x + 2, y + 8, 9, 1, '#8A96AC');
        break;
      case 'gov': // 考公：政府大楼
        r(ctx, x + 3, y + 12, 26, 20, '#9AA3B8');
        r(ctx, x + 1, y + 10, 30, 3, '#B6BFD2');
        for (var c = 0; c < 5; c++) r(ctx, x + 5 + c * 5, y + 14, 3, 16, '#C6CEDE');
        r(ctx, x + 8, y + 3, 16, 8, '#8A93A8');
        r(ctx, x + 15, y + 0, 2, 4, '#E2585C');
        r(ctx, x + 17, y + 0, 5, 3, '#E2585C');
        r(ctx, x + 3, y + 30, 26, 2, '#7B8296');
        break;
      case 'tent': // 自由职业：帐篷+摊位
        r(ctx, x + 4, y + 14, 24, 3, '#8A6A4A');
        r(ctx, x + 5, y + 17, 22, 12, '#E99BA8');
        for (var s = 0; s < 4; s++) r(ctx, x + 6 + s * 6, y + 17, 3, 12, '#C97E8C');
        r(ctx, x + 3, y + 12, 26, 3, '#F0C86A');
        r(ctx, x + 14, y + 4, 2, 9, '#6B5540');
        r(ctx, x + 10, y + 2, 10, 3, '#8FE3D8');
        r(ctx, x + 6, y + 29, 20, 3, '#4C7838');
        break;
      case 'port': // 留学：码头+船
        r(ctx, x + 0, y + 20, 32, 12, '#3A6C9E');
        r(ctx, x + 0, y + 22, 32, 1, '#4B81B6');
        r(ctx, x + 0, y + 27, 32, 1, '#4B81B6');
        r(ctx, x + 8, y + 16, 18, 5, '#B08A5E');
        r(ctx, x + 10, y + 21, 3, 5, '#6B5540');
        r(ctx, x + 21, y + 21, 3, 5, '#6B5540');
        r(ctx, x + 14, y + 4, 2, 12, '#EEE9DF');
        r(ctx, x + 16, y + 5, 8, 8, '#EEE9DF');
        r(ctx, x + 16, y + 5, 8, 2, '#A8B7FF');
        r(ctx, x + 2, y + 14, 5, 3, '#6B5540');
        break;
      case 'tower': // 创业：脚手架高塔
        r(ctx, x + 10, y + 4, 12, 28, '#E8965A');
        r(ctx, x + 12, y + 6, 8, 24, '#C97A44');
        for (var v = 0; v < 5; v++) r(ctx, x + 8, y + 8 + v * 5, 16, 2, '#F0C86A');
        r(ctx, x + 13, y + 0, 6, 5, '#EEE9DF');
        r(ctx, x + 15, y - 3, 2, 4, '#E2585C');
        r(ctx, x + 6, y + 28, 20, 4, '#8A7050');
        break;
      case 'lake': // 暂停：湖与长椅
        r(ctx, x + 2, y + 10, 28, 18, '#3A6C9E');
        r(ctx, x + 4, y + 12, 24, 14, '#4B81B6');
        r(ctx, x + 6, y + 15 + (((t / 25) | 0) % 3), 10, 1, '#8FC8E8');
        r(ctx, x + 16, y + 20 - (((t / 30) | 0) % 3), 8, 1, '#8FC8E8');
        r(ctx, x + 2, y + 28, 28, 4, '#4C7838');
        r(ctx, x + 4, y + 4, 3, 7, '#4A3628');
        r(ctx, x + 1, y + 0, 9, 5, '#2E5A2A');
        break;
      case 'cloud': // 未知区域：黑色的云
        r(ctx, x + 3, y + 10, 26, 14, '#14171F');
        r(ctx, x + 6, y + 6, 20, 8, '#1D2130');
        r(ctx, x + 10, y + 3, 12, 6, '#252A3C');
        var f = ((t / 18) | 0) % 4;
        r(ctx, x + 8 + f, y + 14, 2, 2, '#C89BE9');
        r(ctx, x + 20 - f, y + 18, 2, 2, '#8F6FB0');
        r(ctx, x + 14, y + 12 + (f % 2), 3, 2, '#C89BE9');
        r(ctx, x + 3, y + 24, 26, 3, '#0E1018');
        break;
      case 'signal': // 信号塔
        r(ctx, x + 14, y + 8, 4, 24, '#8A93A8');
        r(ctx, x + 9, y + 30, 14, 2, '#6B7488');
        r(ctx, x + 10, y + 20, 12, 2, '#6B7488');
        r(ctx, x + 11, y + 14, 10, 2, '#6B7488');
        r(ctx, x + 12, y + 4, 8, 5, '#B6BFD2');
        var pw = ((t / 14) | 0) % 4;
        for (var w = 0; w < 3; w++) {
          var on = pw > w;
          r(ctx, x + 6 - w * 3, y + 2 + w * 2, 2, 6 - w, on ? '#F2C96B' : '#3A4058');
          r(ctx, x + 24 + w * 3, y + 2 + w * 2, 2, 6 - w, on ? '#F2C96B' : '#3A4058');
        }
        break;
      case 'camp': // 出发点：营火
        r(ctx, x + 6, y + 24, 20, 4, '#8A6A4A');
        r(ctx, x + 9, y + 22, 14, 3, '#6B5540');
        var fr = ((t / 8) | 0) % 3;
        r(ctx, x + 13, y + 14 - fr, 6, 9 + fr, '#E8965A');
        r(ctx, x + 14, y + 17 - fr, 4, 6, '#F2C96B');
        r(ctx, x + 15, y + 20, 2, 3, '#EEE9DF');
        r(ctx, x + 3, y + 18, 4, 8, '#4A3628');
        r(ctx, x + 25, y + 18, 4, 8, '#4A3628');
        break;
    }
  };

  /* ---------- 玩家 / NPC 像素小人 12x16 ---------- */
  // pal: {hair, skin, coat, coatD, pants, shoe, bag}
  Px.PALS = [
    { hair: '#2B2B33', skin: '#E8C4A0', coat: '#E8763A', coatD: '#B85426', pants: '#2C303F', shoe: '#D9D3C6', bag: '#33384A' },
    { hair: '#4A3A2A', skin: '#EFD0B0', coat: '#EEE9DF', coatD: '#C4BEB0', pants: '#5C7099', shoe: '#DDD8CC', bag: '#2A2E3E' },
    { hair: '#20202A', skin: '#E8C4A0', coat: '#2F3A5E', coatD: '#1E2740', pants: '#E4DECF', shoe: '#8892A8', bag: '#B0A894' },
    { hair: '#6B4A2E', skin: '#F0D2B4', coat: '#B9D47A', coatD: '#8FA95A', pants: '#3A4052', shoe: '#EEE9DF', bag: '#5A6070' },
    { hair: '#2B2B33', skin: '#E8C4A0', coat: '#E99BA8', coatD: '#C47B88', pants: '#2C303F', shoe: '#EEE9DF', bag: '#4A4E60' },
    { hair: '#1F1F28', skin: '#EFD0B0', coat: '#A8B7FF', coatD: '#7E8ECC', pants: '#22263A', shoe: '#D9D3C6', bag: '#33384A' }
  ];

  // dir: 0 下 1 左 2 右 3 上 ; frame 0/1/2/3
  Px.walker = function (ctx, x, y, dir, frame, pal, scale) {
    pal = pal || Px.PALS[0];
    scale = scale || 1;
    var o = '#14161F';
    function q(dx, dy, w, h, c) {
      r(ctx, x + dx * scale, y + dy * scale, w * scale, h * scale, c);
    }
    var step = (frame % 4);
    var bob = (step === 1 || step === 3) ? 1 : 0;
    var B = bob;

    // ---- 深色轮廓（保证在任何地形上都看得清）----
    q(2, 0 + B, 8, 7, o);      // 头
    q(3, 7 + B, 6, 1, o);      // 肩
    q(1, 8 + B, 10, 5, o);     // 身体 + 手臂
    q(2, 13 + B, 8, 3, o);     // 腿

    // ---- 头发 ----
    q(3, 1 + B, 6, 3, pal.hair);
    q(2, 2 + B, 1, 3, pal.hair);
    q(9, 2 + B, 1, 3, pal.hair);

    // ---- 脸 ----
    if (dir === 3) {
      q(3, 4 + B, 6, 2, pal.hair);      // 背面：全是头发
    } else {
      q(3, 4 + B, 6, 2, pal.skin);
      if (dir === 0) { q(4, 4 + B, 1, 1, o); q(7, 4 + B, 1, 1, o); }
      else if (dir === 1) { q(3, 4 + B, 1, 1, o); q(5, 4 + B, 1, 1, o); q(7, 3 + B, 2, 3, pal.hair); }
      else { q(6, 4 + B, 1, 1, o); q(8, 4 + B, 1, 1, o); q(3, 3 + B, 2, 3, pal.hair); }
      q(4, 6 + B, 4, 1, pal.skin);      // 脖子
    }

    // ---- 背包（身体后侧）----
    if (dir === 1) q(8, 9 + B, 3, 3, pal.bag);
    if (dir === 2) q(1, 9 + B, 3, 3, pal.bag);

    // ---- 身体 ----
    q(2, 9 + B, 8, 3, pal.coat);
    q(2, 9 + B, 1, 3, pal.coatD);       // 手臂
    q(9, 9 + B, 1, 3, pal.coatD);
    if (dir === 0) q(5, 9 + B, 2, 3, '#EEE9DF');   // 内衬
    if (dir === 3) q(3, 9 + B, 6, 3, pal.bag);     // 背面背包

    // ---- 腿 / 鞋 ----
    var la = (step === 1) ? 1 : 0, lb = (step === 3) ? 1 : 0;
    q(3, 13 + B, 2, 2 - la, pal.pants);
    q(7, 13 + B, 2, 2 - lb, pal.pants);
    q(3, 15 + B - la, 3, 1, pal.shoe);
    q(7, 15 + B - lb, 3, 1, pal.shoe);
  };

  /* ---------- UI 图标 16x16 ---------- */
  Px.icon = function (ctx, x, y, name, c) {
    c = c || U.PAL.purple;
    switch (name) {
      case 'bgm': // 音符
        r(ctx, x + 9, y + 2, 2, 9, c);
        r(ctx, x + 11, y + 2, 3, 2, c);
        r(ctx, x + 5, y + 9, 5, 4, c);
        r(ctx, x + 6, y + 10, 3, 2, U.PAL.black);
        break;
      case 'map': // 地图
        r(ctx, x + 2, y + 3, 4, 11, c);
        r(ctx, x + 6, y + 4, 4, 11, c);
        r(ctx, x + 10, y + 3, 4, 11, c);
        r(ctx, x + 3, y + 5, 2, 7, U.PAL.black);
        r(ctx, x + 11, y + 5, 2, 7, U.PAL.black);
        break;
      case 'item': // 背包
        r(ctx, x + 3, y + 5, 10, 9, c);
        r(ctx, x + 6, y + 2, 4, 3, c);
        r(ctx, x + 7, y + 3, 2, 2, U.PAL.black);
        r(ctx, x + 5, y + 8, 6, 2, U.PAL.black);
        break;
      case 'save': // 软盘
        r(ctx, x + 2, y + 2, 12, 12, c);
        r(ctx, x + 5, y + 2, 6, 5, U.PAL.black);
        r(ctx, x + 6, y + 3, 2, 3, c);
        r(ctx, x + 4, y + 9, 8, 5, U.PAL.black);
        r(ctx, x + 5, y + 10, 6, 1, c);
        break;
      case 'status': // 心
        r(ctx, x + 3, y + 4, 4, 2, c); r(ctx, x + 9, y + 4, 4, 2, c);
        r(ctx, x + 2, y + 6, 12, 3, c);
        r(ctx, x + 3, y + 9, 10, 2, c);
        r(ctx, x + 5, y + 11, 6, 2, c);
        r(ctx, x + 7, y + 13, 2, 1, c);
        break;
      case 'star':
        r(ctx, x + 7, y + 2, 2, 12, c);
        r(ctx, x + 2, y + 7, 12, 2, c);
        r(ctx, x + 4, y + 4, 8, 8, c);
        break;
      case 'cup':
        r(ctx, x + 4, y + 4, 8, 9, c); r(ctx, x + 12, y + 6, 2, 4, c);
        r(ctx, x + 5, y + 5, 6, 2, U.PAL.black);
        break;
      case 'hp':
        r(ctx, x + 3, y + 4, 2, 8, c); r(ctx, x + 11, y + 4, 2, 8, c);
        r(ctx, x + 3, y + 3, 10, 2, c);
        r(ctx, x + 2, y + 7, 3, 5, c); r(ctx, x + 11, y + 7, 3, 5, c);
        break;
      case 'bat':
        r(ctx, x + 4, y + 3, 8, 11, c); r(ctx, x + 6, y + 1, 4, 2, c);
        r(ctx, x + 5, y + 5, 6, 7, U.PAL.black); r(ctx, x + 6, y + 8, 4, 3, c);
        break;
      case 'ant':
        r(ctx, x + 7, y + 5, 2, 9, c);
        r(ctx, x + 4, y + 3, 2, 3, c); r(ctx, x + 10, y + 3, 2, 3, c);
        r(ctx, x + 2, y + 1, 2, 3, c); r(ctx, x + 12, y + 1, 2, 3, c);
        r(ctx, x + 5, y + 13, 6, 2, c);
        break;
      case 'book':
        r(ctx, x + 3, y + 3, 10, 11, c);
        r(ctx, x + 4, y + 4, 8, 9, U.PAL.black);
        r(ctx, x + 7, y + 3, 2, 11, c);
        break;
      case 'tk':
        r(ctx, x + 2, y + 5, 12, 7, c);
        r(ctx, x + 6, y + 5, 1, 7, U.PAL.black); r(ctx, x + 9, y + 5, 1, 7, U.PAL.black);
        break;
      case 'mt':
        r(ctx, x + 6, y + 2, 4, 3, c); r(ctx, x + 4, y + 5, 8, 9, c);
        r(ctx, x + 7, y + 6, 2, 7, U.PAL.black);
        break;
      case 'mp':
        r(ctx, x + 2, y + 3, 12, 10, c);
        r(ctx, x + 4, y + 5, 3, 2, U.PAL.black); r(ctx, x + 9, y + 8, 3, 2, U.PAL.black);
        r(ctx, x + 7, y + 6, 2, 3, U.PAL.black);
        break;
      case 'lock':
        r(ctx, x + 4, y + 7, 8, 7, c);
        r(ctx, x + 5, y + 3, 6, 4, c); r(ctx, x + 6, y + 4, 4, 3, U.PAL.black);
        r(ctx, x + 7, y + 9, 2, 3, U.PAL.black);
        break;
      case 'coin':
        r(ctx, x + 5, y + 3, 6, 10, c); r(ctx, x + 3, y + 5, 10, 6, c);
        r(ctx, x + 7, y + 5, 2, 6, U.PAL.black);
        break;
    }
  };

  /* ---------- 特效 ---------- */
  Px.burst = function (ctx, x, y, t, color, size) {
    size = size || 12;
    var n = 8;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      var d = t * size;
      var px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      var s = Math.max(1, (1 - t) * 3);
      ctx.globalAlpha = Math.max(0, 1 - t);
      r(ctx, px - s / 2, py - s / 2, s, s, color);
    }
    ctx.globalAlpha = 1;
  };

  Px.ring = function (ctx, x, y, radius, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x + 0.5, y + 0.5, radius, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  };

  Px.scanlines = function (ctx, w, h, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.14 : alpha;
    ctx.fillStyle = '#000';
    for (var y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
    ctx.restore();
  };

  Px.vignette = function (ctx, w, h) {
    var g = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, h * 0.78);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  };

  /* 抖动渐变（8-bit 味） */
  Px.dither = function (ctx, x, y, w, h, color, density) {
    ctx.fillStyle = color;
    for (var j = 0; j < h; j += 2) {
      for (var i = ((j / 2) % 2) * 2; i < w; i += 4) {
        if (h2(x + i, y + j) < density) ctx.fillRect(x + i, y + j, 1, 1);
      }
    }
  };

  /* 星空背景 */
  var stars = null;
  Px.starfield = function (ctx, w, h, t) {
    if (!stars) {
      stars = [];
      var rnd = U.seedRand(20260909);
      for (var i = 0; i < 46; i++) stars.push({ x: rnd() * w, y: rnd() * h, s: rnd() });
    }
    for (var k = 0; k < stars.length; k++) {
      var s = stars[k];
      var tw = (Math.sin(t / 380 + s.s * 9) + 1) / 2;
      ctx.globalAlpha = 0.25 + tw * 0.6;
      r(ctx, s.x, s.y, 1, 1, s.s > 0.75 ? U.PAL.purple : U.PAL.cream);
    }
    ctx.globalAlpha = 1;
  };

  /* 波浪线（PPT SIGNAL CARD 底部） */
  Px.waves = function (ctx, x, y, w, t, color) {
    for (var i = 0; i < w; i += 4) {
      var yy = y + Math.round(Math.sin((i + t / 22) / 6) * 2);
      r(ctx, x + i, yy, 2, 1, color);
      r(ctx, x + i + 2, yy + 1, 2, 1, color);
    }
  };
})();
