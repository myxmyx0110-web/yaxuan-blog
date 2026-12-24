/* =========================================================
   save.js — 存档系统（3 个存档位 + 全局设置）
   使用 localStorage；不可用时自动降级为内存存档。
   ========================================================= */
(function () {
  'use strict';
  var Z = window.Z, U = Z.U, D = Z.DATA;
  var SV = (Z.Save = {});

  var KEY = 'life_map_v1_slot';
  var SET = 'life_map_v1_settings';
  var mem = {};
  SV.storageOk = true;

  function raw(k) {
    try { return localStorage.getItem(k); }
    catch (e) { SV.storageOk = false; return mem[k] == null ? null : mem[k]; }
  }
  function put(k, v) {
    try { localStorage.setItem(k, v); mem[k] = v; }
    catch (e) { SV.storageOk = false; mem[k] = v; }
  }
  function del(k) {
    try { localStorage.removeItem(k); } catch (e) { }
    delete mem[k];
  }
  // 探测可用性
  (function () {
    try {
      localStorage.setItem('__life_map_t', '1');
      localStorage.removeItem('__life_map_t');
    } catch (e) { SV.storageOk = false; }
  })();

  /* ---------- 默认设置 ---------- */
  SV.defaultSettings = function () {
    return {
      speed: 5,            // 1-9 音符下落速度
      offset: 0,           // ms 判定偏移
      shell: 'cream',      // 掌机外壳
      scanline: true,      // CRT 扫描线
      volMusic: 0.65,
      volSfx: 0.75,
      showJudgeLine: true,
      lang: 'cn'
    };
  };

  SV.settings = SV.defaultSettings();

  SV.loadSettings = function () {
    var s = raw(SET);
    if (s) {
      try {
        var o = JSON.parse(s);
        var d = SV.defaultSettings();
        for (var k in d) if (o[k] !== undefined) d[k] = o[k];
        SV.settings = d;
      } catch (e) { }
    }
    return SV.settings;
  };
  SV.saveSettings = function () {
    put(SET, JSON.stringify(SV.settings));
  };

  /* ---------- 新存档 ---------- */
  SV.newGame = function () {
    return {
      v: 1,
      created: Date.now(),
      playtime: 0,
      player: {
        name: 'PLAYER 001',
        level: 1, exp: 0,
        hp: 100, maxHp: 100,
        energy: 100, maxEnergy: 100,
        signal: 2,
        mapPct: 0,
        coins: 120
      },
      musician: 'm01',
      unlockedMusicians: ['m01', 'm02', 'm03'],
      records: {},              // songId -> diff -> {score, acc, rank, combo, fc, ap, plays}
      regionCleared: {},
      unlockedRegions: { start: true, pause: true },
      items: { coffee: 1 },
      equipped: [],
      achievements: {},
      choiceLog: [],
      story: '',
      pos: null,                // 地图坐标
      stats: {
        plays: 0, totalScore: 0, totalNotes: 0, perfect: 0, great: 0,
        good: 0, miss: 0, maxCombo: 0, jamRecorded: 0, cards: 0,
        songPlays: {}
      }
    };
  };

  /* ---------- 读写存档位 ---------- */
  SV.slotInfo = function (i) {
    var s = raw(KEY + i);
    if (!s) return null;
    try {
      var o = JSON.parse(s);
      return {
        level: o.player.level,
        mapPct: o.player.mapPct,
        cleared: Object.keys(o.regionCleared || {}).length,
        musician: o.musician,
        created: o.created,
        playtime: o.playtime || 0
      };
    } catch (e) { return null; }
  };

  SV.load = function (i) {
    var s = raw(KEY + i);
    if (!s) return null;
    try {
      var o = JSON.parse(s);
      var base = SV.newGame();
      // 合并，兼容旧版本
      for (var k in base) if (o[k] === undefined) o[k] = base[k];
      for (var p in base.player) if (o.player[p] === undefined) o.player[p] = base.player[p];
      for (var st in base.stats) if (o.stats[st] === undefined) o.stats[st] = base.stats[st];
      return o;
    } catch (e) { return null; }
  };

  SV.save = function (i, state) {
    try {
      put(KEY + i, JSON.stringify(state));
      return true;
    } catch (e) { return false; }
  };

  SV.erase = function (i) { del(KEY + i); };

  /* ---------- 存档相关逻辑 ---------- */
  SV.expForLevel = function (lv) { return 120 + (lv - 1) * 95; };

  SV.addExp = function (state, amount) {
    var res = { levelUps: 0, from: state.player.level };
    state.player.exp += amount;
    while (state.player.exp >= SV.expForLevel(state.player.level)) {
      state.player.exp -= SV.expForLevel(state.player.level);
      state.player.level++;
      state.player.maxHp += 6;
      state.player.maxEnergy += 4;
      state.player.hp = state.player.maxHp;
      res.levelUps++;
    }
    return res;
  };

  SV.recordPlay = function (state, songId, diff, result) {
    if (!state.records[songId]) state.records[songId] = {};
    var r = state.records[songId][diff];
    var isNew = false;
    if (!r) {
      r = state.records[songId][diff] = { score: 0, acc: 0, rank: 'F', combo: 0, fc: false, ap: false, plays: 0, cleared: false };
    }
    r.plays++;
    if (result.score > r.score) { r.score = result.score; isNew = true; }
    if (result.acc > r.acc) r.acc = result.acc;
    if (result.combo > r.combo) r.combo = result.combo;
    if (result.cleared) r.cleared = true;
    if (result.fc) r.fc = true;
    if (result.ap) r.ap = true;
    var rk = U.rankOf(r.acc, r.cleared);
    r.rank = rk;

    state.stats.plays++;
    state.stats.songPlays[songId] = (state.stats.songPlays[songId] || 0) + 1;
    state.stats.totalScore += result.score;
    state.stats.totalNotes += result.total;
    state.stats.perfect += result.perfect;
    state.stats.great += result.great;
    state.stats.good += result.good;
    state.stats.miss += result.miss;
    if (result.combo > state.stats.maxCombo) state.stats.maxCombo = result.combo;
    return isNew;
  };

  /* 地图探索度 = 已通关区域 / 总区域 */
  SV.recalcMap = function (state) {
    var total = D.regions.length;
    var n = 0;
    D.regions.forEach(function (r) { if (state.regionCleared[r.id]) n++; });
    var bonus = state.mapBonus || 0;
    state.player.mapPct = Math.min(100, Math.round(n / total * 100) + bonus);
    return state.player.mapPct;
  };

  /* 区域解锁：按已通关数量 */
  SV.refreshUnlocks = function (state) {
    var cleared = 0;
    D.regions.forEach(function (r) { if (state.regionCleared[r.id]) cleared++; });
    var newly = [];
    D.regions.forEach(function (r) {
      if (!state.unlockedRegions[r.id] && cleared >= r.unlock) {
        state.unlockedRegions[r.id] = true;
        newly.push(r);
      }
    });
    // 音乐人随进度解锁
    var order = D.musicians.map(function (m) { return m.id; });
    var target = Math.min(order.length, 3 + cleared * 2);
    for (var i = 0; i < target; i++) {
      if (state.unlockedMusicians.indexOf(order[i]) < 0) {
        state.unlockedMusicians.push(order[i]);
        newly.push({ musician: D.musicianById[order[i]] });
      }
    }
    return newly;
  };

  SV.unlockAchievement = function (state, id) {
    if (state.achievements[id]) return false;
    state.achievements[id] = Date.now();
    return true;
  };
})();
