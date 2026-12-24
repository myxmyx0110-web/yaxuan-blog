/* =========================================================
   songs.js — 原创芯片音乐曲库 + 谱面自动生成
   记谱法：每个 pattern = 1 小节 = 16 个十六分音符 token
     "C4"/"D#4"/"Bb3" = 起音   "-" = 保持/空   "_" = 显式延长
   seq：每个字符 = 1 小节，引用 pattern 名，'.' = 该声部静音
   谱面（note chart）由主旋律声部自动生成 —— 音符永远与音乐同步。
   ========================================================= */
(function () {
  'use strict';
  var Z = window.Z, U = Z.U;
  var S = (Z.SONGS = {});

  /* ---------- 公共鼓点库 ---------- */
  var DRUM = {
    N: '- - - - - - - - - - - - - - - -',
    I: 'h - - - h - - - h - - - h - - -',
    R: 'k - h - s - h - k - h - s - h -',
    S: 'k - h - s - h k - k h - s - h H',
    B: 'k - - h - k h - s - - h - k - h',
    C: 'k - - h - k h - s - - k - - s -',
    E: 'k h k h s h k h k h k h s h k H',
    Q: 'k - - - - - h - s - - - - - h -',
    W: 'k - - - - - h - s - - - h - - h',
    F: 'k - h - s - h - t - t - s s s c'
  };

  /* ---------- 曲库 ---------- */
  var LIST = [
    /* 0 ===== 教学关 ===== */
    {
      id: 'tutorial', title: '信号测试', en: 'SIGNAL TEST', genre: '教学 / TUTORIAL',
      bpm: 100, color: '#A8B7FF', region: null, tutorial: true,
      lv: { easy: 1, normal: 2, hard: 3, lost: 5 },
      desc: '第一次开机。先学会怎么按下按键。',
      pat: {
        lead: {
          A: 'A4 - - - C5 - - - E5 - - - C5 - - -',
          B: 'D5 - - - C5 - - - B4 - - - A4 - - -',
          C: 'A4 - C5 - E5 - C5 - A4 - C5 - E5 - - -'
        },
        harm: { A: 'E4 - - - E4 - - - E4 - - - E4 - - -' },
        bass: {
          A: 'A2 - - - A2 - - - A2 - - - A2 - - -',
          B: 'F2 - - - F2 - - - E2 - - - E2 - - -'
        },
        drum: DRUM
      },
      seq: {
        lead: '..AABBAABBCCAABB',
        harm: '....AAAAAAAAAAAA',
        bass: 'AAAABBAABBAAAABB',
        drum: 'IIRRRRRRRRRRRRRF'
      },
      weak: []
    },

    /* 1 ===== 大厂 / 电子 ===== */
    {
      id: 'bigtech', title: '大厂', en: 'BIG TECH', genre: '电子 / ELECTRONIC',
      bpm: 150, color: '#8FE3D8', region: 'bigtech',
      lv: { easy: 3, normal: 6, hard: 9, lost: 12 },
      desc: '玻璃幕墙、工牌、通勤地铁。节拍不会等你。',
      pat: {
        lead: {
          A: 'A4 - A4 - C5 - A4 - E5 - - - D5 - C5 -',
          B: 'E5 - D5 - C5 - B4 - A4 - - - E4 - G4 -',
          C: 'C5 - - E5 - - G5 - - E5 - C5 - B4 - -',
          D: 'A4 A4 - C5 - E5 - D5 - C5 - B4 - A4 - -'
        },
        harm: {
          A: 'E4 - - - E4 - - - F4 - - - E4 - - -',
          B: 'C4 - - - C4 - - - D4 - - - B3 - - -'
        },
        bass: {
          A: 'A2 - A2 - A2 - A2 - A2 - A2 - G2 - G2 -',
          B: 'F2 - F2 - F2 - F2 - E2 - E2 - E2 - E2 -',
          C: 'A2 - - A2 - - A2 - C3 - - C3 - - E2 -'
        },
        drum: DRUM
      },
      seq: {
        lead: '....AABBAABBCCCCDDDDAABBAABBDDDDCCCCDDDD',
        harm: '........AAAABBBBAAAABBBBAAAABBBBAAAABBBB',
        bass: 'AAAAAAAABBBBAAAACCCCAAAABBBBCCCCAAAACCCC',
        drum: 'IIIIEEEEEEEESSSSEEEEEEEESSSSEEEEEEEEEEEF'
      },
      weak: [[20, 24]]
    },

    /* 2 ===== 考公考编 / Hip-hop ===== */
    {
      id: 'exam', title: '考公考编', en: 'THE EXAM', genre: 'HIP-HOP',
      bpm: 88, color: '#B9D47A', region: 'exam',
      lv: { easy: 2, normal: 5, hard: 8, lost: 11 },
      desc: '98:1。你只是那个 1 里面的一个。',
      pat: {
        lead: {
          A: 'D4 - F4 - A4 - - G4 - F4 - - E4 - - -',
          B: 'A4 - - A4 - C5 - A4 - G4 - F4 - - D4 -',
          C: 'F4 - G4 - A4 - C5 - D5 - - - C5 - A4 -',
          D: 'D5 - C5 - A4 - G4 - F4 - E4 - D4 - - -'
        },
        harm: {
          A: 'F3 - - - A3 - - - D4 - - - A3 - - -',
          B: 'Bb3 - - - D4 - - - F4 - - - D4 - - -'
        },
        bass: {
          A: 'D2 - - D2 - - D2 - - - D2 - - - A1 -',
          B: 'Bb1 - - Bb1 - - Bb1 - - - F2 - - - C2 -'
        },
        drum: DRUM
      },
      seq: {
        lead: '..AABBAABBCCDDAABBCCDDAABBDD',
        harm: '....AAAABBBBAAAABBBBAAAABBBB',
        bass: 'AAAAAAAABBBBAAAAAAAABBBBAAAA',
        drum: 'IIBBBBBBBBCCBBBBBBBBCCCCBBBF'
      },
      weak: [[14, 18]]
    },

    /* 3 ===== 自由职业 / R&B ===== */
    {
      id: 'freelance', title: '自由职业', en: 'FREELANCE', genre: 'R&B / SOUL',
      bpm: 76, color: '#E99BA8', region: 'freelance',
      lv: { easy: 2, normal: 4, hard: 7, lost: 10 },
      desc: '没有打卡，也没有下班。自由是一种需要自己发工资的东西。',
      pat: {
        lead: {
          A: 'A4 - - C5 - - A4 - G4 - - F4 - - - -',
          B: 'C5 - D5 - C5 - A4 - F4 - G4 - A4 - - -',
          C: 'F5 - - E5 - - C5 - D5 - - C5 - A4 - -',
          D: 'G4 - A4 - C5 - - D5 - C5 - A4 - - G4 -'
        },
        harm: {
          A: 'A3 - - - C4 - - - E4 - - - C4 - - -',
          B: 'D4 - - - F4 - - - A4 - - - F4 - - -'
        },
        bass: {
          A: 'F2 - - - C3 - - - A2 - - - F2 - - -',
          B: 'D2 - - - A2 - - - Bb2 - - - C3 - - -'
        },
        drum: DRUM
      },
      seq: {
        lead: '..AABBAACCBBDDAABBCCDDAA',
        harm: '....AAAABBBBAAAABBBBAAAA',
        bass: 'AAAABBBBAAAABBBBAAAABBBB',
        drum: 'IIQQQQQQWWQQQQQQWWQQQQQF'
      },
      weak: [[16, 19]]
    },

    /* 4 ===== 继续留学 / 流行 ===== */
    {
      id: 'overseas', title: '继续留学', en: 'OVERSEAS', genre: '流行 / POP',
      bpm: 118, color: '#A8B7FF', region: 'overseas',
      lv: { easy: 3, normal: 5, hard: 8, lost: 11 },
      desc: '把时间买下来一点。飞机落地那一刻，问题还在行李箱里。',
      pat: {
        lead: {
          A: 'G4 - A4 - C5 - - - A4 - G4 - E4 - - -',
          B: 'C5 - C5 - D5 - E5 - D5 - - C5 - - - -',
          C: 'E5 - D5 - C5 - G4 - A4 - C5 - - - - -',
          D: 'F5 - E5 - D5 - C5 - D5 - E5 - G5 - - -'
        },
        harm: {
          A: 'E4 - - - G4 - - - C5 - - - G4 - - -',
          B: 'F4 - - - A4 - - - C5 - - - A4 - - -'
        },
        bass: {
          A: 'C2 - - C2 - - G2 - - - C2 - - - E2 -',
          B: 'A2 - - A2 - - F2 - - - G2 - - - G2 -'
        },
        drum: DRUM
      },
      seq: {
        lead: '..AABBAABBCCCCDDDDAABBCCCCDDDDAABBDD',
        harm: '....AAAABBBBAAAABBBBAAAABBBBAAAABBBB',
        bass: 'AAAAAAAABBBBAAAAAAAABBBBAAAABBBBAAAA',
        drum: 'IIRRRRRRRRSSSSRRRRRRRRSSSSRRRRRRRRRF'
      },
      weak: [[22, 26]]
    },

    /* 5 ===== 创业 / 摇滚 ===== */
    {
      id: 'startup', title: '创业', en: 'STARTUP', genre: '摇滚 / ROCK',
      bpm: 168, color: '#E8965A', region: 'startup',
      lv: { easy: 4, normal: 7, hard: 10, lost: 13 },
      desc: '把自己押上去。赢了是故事，输了也是故事。',
      pat: {
        lead: {
          A: 'E4 - E4 - G4 - A4 - B4 - - - A4 - G4 -',
          B: 'B4 - - D5 - B4 - A4 - G4 - - E4 - - -',
          C: 'E5 - D5 - B4 - - A4 - B4 - - G4 - E4 -',
          D: 'G4 A4 B4 - D5 - B4 - E5 - - D5 - B4 - -'
        },
        harm: {
          A: 'B3 - - - B3 - - - B3 - - - B3 - - -',
          B: 'G3 - - - G3 - - - A3 - - - A3 - - -'
        },
        bass: {
          A: 'E2 E2 - E2 - E2 - E2 E2 - E2 - E2 - E2 -',
          B: 'C2 C2 - C2 - C2 - C2 D2 - D2 - D2 - D2 -',
          C: 'G2 G2 - G2 - G2 - G2 B2 - B2 - B2 - B2 -'
        },
        drum: DRUM
      },
      seq: {
        lead: '....AAAABBBBAAAABBBBCCCCDDDDAAAABBBBCCCCDDDDDDDD',
        harm: '........AAAAAAAABBBBBBBBAAAAAAAABBBBBBBBAAAAAAAA',
        bass: 'AAAAAAAAAAAABBBBAAAACCCCAAAABBBBAAAACCCCAAAABBBB',
        drum: 'IIIISSSSSSSSSSSSEEEEEEEESSSSSSSSEEEEEEEESSSSSSSF'
      },
      weak: [[28, 32]]
    },

    /* 6 ===== 暂停一下 / 民谣 ===== */
    {
      id: 'pause', title: '暂停一下', en: 'PAUSE', genre: '民谣 / FOLK',
      bpm: 92, color: '#EEE9DF', region: 'pause',
      lv: { easy: 1, normal: 3, hard: 6, lost: 9 },
      desc: '不是放弃。只是把速度调回自己能呼吸的那一档。',
      pat: {
        lead: {
          A: 'G4 - - B4 - - D5 - - B4 - G4 - - - -',
          B: 'E5 - - D5 - - B4 - - A4 - - G4 - - -',
          C: 'D5 - E5 - D5 - B4 - A4 - - G4 - - - -',
          D: 'B4 - - C5 - - D5 - E5 - - D5 - - B4 -'
        },
        harm: {
          A: 'B3 - - - D4 - - - G4 - - - D4 - - -',
          B: 'C4 - - - E4 - - - G4 - - - E4 - - -'
        },
        bass: {
          A: 'G2 - - - D3 - - - B2 - - - D3 - - -',
          B: 'C3 - - - G3 - - - E2 - - - B2 - - -'
        },
        drum: DRUM
      },
      seq: {
        lead: '..AABBAACCBBDDAABBCCAABBDD',
        harm: '....AAAABBBBAAAABBBBAAAABB',
        bass: 'AAAAAAAABBBBAAAABBBBAAAABB',
        drum: 'NNNNQQQQWWQQQQQQWWQQQQQQQF'
      },
      weak: []
    },

    /* 7 ===== 未知路线 / 实验 ===== */
    {
      id: 'unknown', title: '未知路线', en: 'UNKNOWN ROUTE', genre: '实验 / EXPERIMENTAL',
      bpm: 132, color: '#C89BE9', region: 'unknown',
      lv: { easy: 5, normal: 8, hard: 11, lost: 15 },
      desc: '地图上那块黑色的云。没有人写过这里的攻略。',
      pat: {
        lead: {
          A: 'C4 - Db4 - F#4 - - G4 - - B4 - - A4 - -',
          B: 'Eb5 - - D5 - Ab4 - - C5 - - F#4 - - E4 -',
          C: 'G5 - F#5 - E5 - Eb5 - D5 - Db5 - C5 - B4 -',
          D: 'A4 Bb4 B4 C5 - - Db5 D5 - - Eb5 E5 - - F5 -'
        },
        harm: {
          A: 'F#4 - - - C5 - - - F#4 - - - Bb4 - - -',
          B: 'E4 - - - Bb4 - - - E4 - - - A4 - - -'
        },
        bass: {
          A: 'C2 - - - F#2 - - - C2 - - - G2 - - -',
          B: 'Ab1 - - - Eb2 - - - Bb1 - - - F2 - - -'
        },
        drum: DRUM
      },
      seq: {
        lead: '..AABBCCAABBCCDDDDAABBCCDDDDCCAABBDDDDDD',
        harm: '....AAAABBBBAAAABBBBAAAABBBBAAAABBBBAAAA',
        bass: 'AAAAAAAABBBBAAAABBBBAAAAAAAABBBBAAAABBBB',
        drum: 'NNEEEEEEEESSSSEEEEEEEESSSSEEEEEEEESSSSSF'
      },
      weak: [[8, 12], [24, 30]]
    },

    /* 8 ===== 终曲 ===== */
    {
      id: 'stillplaying', title: '仍在游戏中', en: 'STILL PLAYING', genre: '合奏 / ALL GENRES',
      bpm: 128, color: '#F2C96B', region: 'finale', finale: true,
      lv: { easy: 4, normal: 7, hard: 10, lost: 14 },
      desc: '信号很弱，但游戏还在继续。',
      pat: {
        lead: {
          A: 'C5 - - G4 - - A4 - C5 - - - G4 - - -',
          B: 'E5 - D5 - C5 - D5 - E5 - G5 - - - - -',
          C: 'A4 - C5 - E5 - G5 - E5 - D5 - C5 - - -',
          D: 'F5 - E5 - D5 - C5 - B4 - C5 - D5 - E5 -',
          E: 'G5 - - E5 - - C5 - D5 - E5 - G5 - - -'
        },
        harm: {
          A: 'E4 - - - G4 - - - C5 - - - G4 - - -',
          B: 'C4 - - - E4 - - - A4 - - - E4 - - -'
        },
        bass: {
          A: 'C2 - - C2 - - G2 - - - C2 - - - G2 -',
          B: 'A2 - - A2 - - E2 - - - F2 - - - G2 -',
          C: 'F2 - - F2 - - C3 - - - G2 - - - G2 -'
        },
        drum: DRUM
      },
      seq: {
        lead: '....AABBAABBCCCCDDDDEEEEAABBCCCCDDDDEEEEEEEE',
        harm: '........AAAABBBBAAAABBBBAAAABBBBAAAABBBBAAAA',
        bass: 'AAAAAAAABBBBAAAACCCCAAAABBBBCCCCAAAABBBBCCCC',
        drum: 'IIIIRRRRRRRRSSSSEEEEEEEERRRRSSSSEEEEEEEESSSF'
      },
      weak: [[16, 20]]
    }
  ];

  S.list = LIST;
  S.byId = {};
  LIST.forEach(function (s) { S.byId[s.id] = s; });

  /* =========================================================
     Pattern 解析
     ========================================================= */
  var CAP = { lead: 6, harm: 8, bass: 6 };

  function parseMelodic(str, cap) {
    var toks = String(str).trim().split(/\s+/);
    var steps = toks.length;
    var notes = [], last = null;
    for (var i = 0; i < steps; i++) {
      var t = toks[i];
      if (t === '-') continue;
      if (t === '_') { if (last) last.dur += 1; continue; }
      var midi = Z.A.midiOf(t);
      if (midi == null) continue;
      last = { step: i, midi: midi, dur: 1 };
      notes.push(last);
    }
    // 时值 = 到下一个起音，上限 cap
    for (var j = 0; j < notes.length; j++) {
      var end = (j + 1 < notes.length) ? notes[j + 1].step : steps;
      notes[j].dur = Math.max(1, Math.min(cap, end - notes[j].step));
    }
    return { notes: notes, steps: steps };
  }

  function parseDrum(str) {
    var toks = String(str).trim().split(/\s+/);
    var out = [];
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (t === '-' || t === '_' || t === '.') continue;
      out.push({ step: i, type: t });
    }
    return { hits: out, steps: toks.length };
  }

  var DRUM_VOL = { k: 0.46, s: 0.34, h: 0.17, H: 0.19, c: 0.24, t: 0.32 };
  var CH_VOL = { lead: 0.30, harm: 0.135, bass: 0.26 };
  var CH_OSC = { lead: 'lead', harm: 'p2', bass: 'tri' };

  /* =========================================================
     编译歌曲 → {events, duration, bars, spb, leadNotes}
     ========================================================= */
  var cache = {};
  S.compile = function (song) {
    if (cache[song.id]) return cache[song.id];
    var spb = 60 / song.bpm;          // 每拍秒数
    var sps = spb / 4;                // 每十六分音符秒数
    var bars = 0;
    ['lead', 'harm', 'bass', 'drum'].forEach(function (c) {
      if (song.seq[c]) bars = Math.max(bars, song.seq[c].length);
    });

    var events = [], leadNotes = [], harmNotes = [], drumHits = [];

    ['lead', 'harm', 'bass'].forEach(function (ch) {
      var seq = song.seq[ch] || '';
      for (var b = 0; b < bars; b++) {
        var key = seq[b];
        if (!key || key === '.') continue;
        var pstr = song.pat[ch] && song.pat[ch][key];
        if (!pstr) continue;
        var p = parseMelodic(pstr, CAP[ch]);
        for (var i = 0; i < p.notes.length; i++) {
          var n = p.notes[i];
          var t = (b * 16 + n.step) * sps;
          var dur = n.dur * sps * 0.95;
          events.push({ t: t, ch: CH_OSC[ch], midi: n.midi, dur: dur, vol: CH_VOL[ch] });
          var rec = { t: t, midi: n.midi, dur: dur, bar: b, step: n.step };
          if (ch === 'lead') leadNotes.push(rec);
          else if (ch === 'harm') harmNotes.push(rec);
        }
      }
    });

    var dseq = song.seq.drum || '';
    for (var b2 = 0; b2 < bars; b2++) {
      var dk = dseq[b2];
      if (!dk || dk === '.') continue;
      var dstr = song.pat.drum && song.pat.drum[dk];
      if (!dstr) continue;
      var dp = parseDrum(dstr);
      for (var q = 0; q < dp.hits.length; q++) {
        var h = dp.hits[q];
        var dt = (b2 * 16 + h.step) * sps;
        events.push({ t: dt, drum: h.type, vol: DRUM_VOL[h.type] || 0.3 });
        drumHits.push({ t: dt, type: h.type, bar: b2, step: h.step });
      }
    }

    events.sort(function (a, b) { return a.t - b.t; });
    leadNotes.sort(function (a, b) { return a.t - b.t; });
    harmNotes.sort(function (a, b) { return a.t - b.t; });

    var res = {
      events: events,
      bars: bars,
      spb: spb, sps: sps,
      duration: bars * 16 * sps + 1.6,
      leadNotes: leadNotes,
      harmNotes: harmNotes,
      drumHits: drumHits
    };
    cache[song.id] = res;
    return res;
  };

  /* =========================================================
     谱面生成
     diff: 'easy' | 'normal' | 'hard' | 'lost'
     ========================================================= */
  S.DIFFS = ['easy', 'normal', 'hard', 'lost'];
  S.DIFF_NAME = { easy: '简单 EASY', normal: '普通 NORMAL', hard: '困难 HARD', lost: '迷茫 LOST' };
  S.DIFF_SHORT = { easy: 'EASY', normal: 'NORMAL', hard: 'HARD', lost: 'LOST' };
  S.DIFF_COLOR = { easy: '#B9D47A', normal: '#A8B7FF', hard: '#E99BA8', lost: '#E2585C' };

  var chartCache = {};
  S.buildChart = function (song, diff) {
    var key = song.id + '|' + diff;
    if (chartCache[key]) return chartCache[key];
    var c = S.compile(song);
    var src = [];

    // 1. 主旋律
    for (var i = 0; i < c.leadNotes.length; i++) {
      var n = c.leadNotes[i];
      if (diff === 'easy') {
        // 只保留八分音符网格上的音
        if (n.step % 2 !== 0) continue;
      }
      src.push({ t: n.t, midi: n.midi, dur: n.dur, kind: 'lead', bar: n.bar });
    }
    // 2. 和声（困难以上）
    if (diff === 'hard' || diff === 'lost') {
      for (var j = 0; j < c.harmNotes.length; j++) {
        var h = c.harmNotes[j];
        if (h.step % 4 !== 0) continue;
        src.push({ t: h.t, midi: h.midi, dur: 0, kind: 'harm', bar: h.bar });
      }
    }
    // 3. 鼓点（迷茫难度：底鼓/军鼓也变成音符）
    if (diff === 'lost') {
      for (var k = 0; k < c.drumHits.length; k++) {
        var d = c.drumHits[k];
        if (d.type !== 'k' && d.type !== 's') continue;
        if (d.step % 2 !== 0) continue;
        src.push({ t: d.t, midi: d.type === 'k' ? 40 : 76, dur: 0, kind: 'drum', bar: d.bar });
      }
    }

    src.sort(function (a, b) { return a.t - b.t; });

    // 同刻去重 + 密度控制（保证每个难度手感稳定）
    var MINGAP = { easy: 0.30, normal: 0.155, hard: 0.105, lost: 0.070 };
    var minGap = MINGAP[diff];
    var filtered = [], lastT = -99, sameCount = 0, lastKeep = -99;
    var maxSame = (diff === 'lost' || diff === 'hard') ? 2 : 1;
    for (var m = 0; m < src.length; m++) {
      var e2 = src[m];
      if (Math.abs(e2.t - lastT) < 0.012) {
        if (sameCount >= maxSame) continue;
        sameCount++;
      } else {
        if (e2.t - lastKeep < minGap) continue;     // 太密：跳过
        lastT = e2.t; sameCount = 1; lastKeep = e2.t;
      }
      filtered.push(e2);
    }

    // 音高 → 轨道：用「音高排名」而不是线性区间，保证四条轨道分布均匀
    var pitches = [];
    filtered.forEach(function (n) {
      if (n.kind !== 'drum' && pitches.indexOf(n.midi) < 0) pitches.push(n.midi);
    });
    pitches.sort(function (a, b) { return a - b; });
    var pIndex = {};
    pitches.forEach(function (p, i) { pIndex[p] = i; });
    var pn = Math.max(1, pitches.length);

    var notes = [], prevLane = -1, prevT = -99, drumLane = 0, holdTick = 0;
    var DRUM_ROT = [1, 2, 0, 3];
    // 四分音符及以上的长音 → 长按音符
    var holdMin = c.spb * (diff === 'easy' ? 1.3 : 0.92);

    for (var p2 = 0; p2 < filtered.length; p2++) {
      var s = filtered[p2];
      var lane;
      if (s.kind === 'drum') {
        lane = DRUM_ROT[drumLane % 4]; drumLane++;
      } else {
        lane = U.clamp(Math.floor(pIndex[s.midi] / pn * 4), 0, 3);
      }
      if (lane === prevLane && s.t - prevT < 0.10) lane = (lane + 1) % 4;

      var hold = 0;
      if (s.kind === 'lead' && s.dur >= holdMin) {
        // 隔一个取一个，避免整首都是长按
        if (holdTick++ % 2 === 0) hold = Math.min(s.dur, 2.4);
      }

      var weak = false;
      if (song.weak) {
        for (var w = 0; w < song.weak.length; w++) {
          if (s.bar >= song.weak[w][0] && s.bar < song.weak[w][1]) { weak = true; break; }
        }
      }
      notes.push({
        t: s.t, lane: lane, hold: hold, weak: weak, bar: s.bar, step: s.step,
        star: false, drift: 0,
        hit: false, judged: false, holdOk: 0, holdBroken: false
      });
      prevLane = lane; prevT = s.t;
    }

    // ★ 音符：镲片 + 每 8 小节的强拍（用 A / B 键接）
    var starT = [];
    c.drumHits.forEach(function (d) { if (d.type === 'c') starT.push(d.t); });
    var barLen = c.spb * 4;
    for (var sb = 8; sb < c.bars; sb += 8) starT.push(sb * barLen);
    starT.forEach(function (tt) {
      var best = null, bd = 0.13;
      for (var i2 = 0; i2 < notes.length; i2++) {
        var dd = Math.abs(notes[i2].t - tt);
        if (dd < bd) { bd = dd; best = notes[i2]; }
      }
      if (best && !best.star) { best.star = true; best.hold = 0; }
    });

    // 迷茫难度：漂移音符
    if (diff === 'lost') {
      for (var q2 = 0; q2 < notes.length; q2++) {
        if (q2 % 9 === 4 && !notes[q2].star && !notes[q2].hold) {
          notes[q2].drift = (q2 % 18 === 4) ? 1 : -1;
        }
      }
    }

    notes.sort(function (a, b) { return a.t - b.t; });

    var chart = {
      notes: notes,
      count: notes.length,
      duration: c.duration,
      events: c.events,
      spb: c.spb,
      bars: c.bars,
      diff: diff,
      maxScore: notes.length * 100
    };
    chartCache[key] = chart;
    return chart;
  };

  /* 供曲目列表显示：音符数 */
  S.noteCount = function (song, diff) {
    return S.buildChart(song, diff).count;
  };
})();
