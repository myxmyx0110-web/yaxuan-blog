/* =========================================================
   audio.js — 8-bit 芯片音乐合成引擎 (WebAudio)
   四声道：PULSE1(主旋律) / PULSE2(和声) / TRI(贝斯) / NOISE(鼓)
   所有音乐实时合成，无外部音频文件，完全离线可用。
   ========================================================= */
(function () {
  'use strict';
  var Z = window.Z, U = Z.U;
  var A = (Z.A = {});

  A.ready = false;
  A.ctx = null;
  A.master = null;
  A.musicGain = null;
  A.sfxGain = null;
  A.volMusic = 0.65;
  A.volSfx = 0.75;
  A.muted = false;

  var noiseBuf = null;
  var pulseWaves = {};

  /* ---------- 初始化（必须由用户手势触发） ---------- */
  A.init = function () {
    if (A.ready) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      A.ctx = new AC();
    } catch (e) { return false; }

    A.master = A.ctx.createGain();
    A.master.gain.value = 0.9;
    A.master.connect(A.ctx.destination);

    A.musicGain = A.ctx.createGain();
    A.musicGain.gain.value = A.volMusic;
    A.musicGain.connect(A.master);

    A.sfxGain = A.ctx.createGain();
    A.sfxGain.gain.value = A.volSfx;
    A.sfxGain.connect(A.master);

    // 白噪声缓冲
    var len = A.ctx.sampleRate * 2;
    noiseBuf = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    // 方波（不同占空比）
    [0.5, 0.25, 0.125].forEach(function (duty) {
      pulseWaves[duty] = makePulse(duty);
    });

    A.ready = true;
    return true;
  };

  A.resume = function () {
    if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume();
  };

  A.audioTime = function () { return A.ctx ? A.ctx.currentTime : U.now() / 1000; };

  function makePulse(duty) {
    var n = 64, real = new Float32Array(n), imag = new Float32Array(n);
    for (var k = 1; k < n; k++) {
      var kp = Math.PI * k * duty;
      real[k] = 0;
      imag[k] = (2 / (Math.PI * k)) * Math.sin(kp);
    }
    return A.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  }

  A.setMusicVol = function (v) {
    A.volMusic = v;
    if (A.musicGain) A.musicGain.gain.value = A.muted ? 0 : v;
  };
  A.setSfxVol = function (v) {
    A.volSfx = v;
    if (A.sfxGain) A.sfxGain.gain.value = A.muted ? 0 : v;
  };
  A.setMuted = function (m) {
    A.muted = m;
    if (A.master) A.master.gain.value = m ? 0 : 0.9;
  };

  /* ---------- 单音发声 ---------- */
  // ch: 'p1' | 'p2' | 'tri' | 'noise'
  A.note = function (ch, freq, when, dur, vol, dest) {
    if (!A.ready) return;
    dest = dest || A.musicGain;
    vol = vol == null ? 0.3 : vol;
    var ctx = A.ctx;
    var g = ctx.createGain();
    g.connect(dest);

    var o;
    if (ch === 'noise') {
      o = ctx.createBufferSource();
      o.buffer = noiseBuf;
      o.loop = true;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = freq;
      bp.Q.value = 1.2;
      o.connect(bp); bp.connect(g);
    } else {
      o = ctx.createOscillator();
      if (ch === 'tri') o.type = 'triangle';
      else if (ch === 'saw') o.type = 'sawtooth';
      else {
        var duty = ch === 'p2' ? 0.25 : 0.5;
        if (pulseWaves[duty]) o.setPeriodicWave(pulseWaves[duty]);
        else o.type = 'square';
      }
      o.frequency.setValueAtTime(freq, when);
      o.connect(g);
    }

    // 包络
    var atk = ch === 'tri' ? 0.006 : 0.004;
    var rel = Math.min(0.14, dur * 0.5);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + atk);
    g.gain.setValueAtTime(vol, when + Math.max(atk, dur - rel));
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    o.start(when);
    o.stop(when + dur + 0.02);
    return o;
  };

  /* 带滑音 / 颤音的主音（更有"游戏感"） */
  A.lead = function (freq, when, dur, vol, vibrato) {
    if (!A.ready) return;
    var ctx = A.ctx;
    var g = ctx.createGain(); g.connect(A.musicGain);
    var o = ctx.createOscillator();
    if (pulseWaves[0.5]) o.setPeriodicWave(pulseWaves[0.5]); else o.type = 'square';
    o.frequency.setValueAtTime(freq, when);
    if (vibrato && dur > 0.25) {
      var lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 5.5; lg.gain.value = freq * 0.012;
      lfo.connect(lg); lg.connect(o.frequency);
      lfo.start(when + 0.1); lfo.stop(when + dur);
    }
    o.connect(g);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.005);
    g.gain.setValueAtTime(vol, when + Math.max(0.01, dur - 0.09));
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.start(when); o.stop(when + dur + 0.02);
  };

  /* ---------- 打击乐 ---------- */
  A.drum = function (type, when, vol, dest) {
    if (!A.ready) return;
    dest = dest || A.musicGain;
    var ctx = A.ctx;
    vol = vol == null ? 0.4 : vol;
    if (type === 'k') { // kick
      var g = ctx.createGain(); g.connect(dest);
      var o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(150, when);
      o.frequency.exponentialRampToValueAtTime(42, when + 0.11);
      o.connect(g);
      g.gain.setValueAtTime(vol * 1.15, when);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.18);
      o.start(when); o.stop(when + 0.2);
    } else if (type === 's') { // snare
      var sg = ctx.createGain(); sg.connect(dest);
      var n = ctx.createBufferSource(); n.buffer = noiseBuf;
      var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1200;
      n.connect(hp); hp.connect(sg);
      sg.gain.setValueAtTime(vol, when);
      sg.gain.exponentialRampToValueAtTime(0.0001, when + 0.13);
      n.start(when); n.stop(when + 0.15);
      var tg = ctx.createGain(); tg.connect(dest);
      var to = ctx.createOscillator(); to.type = 'triangle';
      to.frequency.setValueAtTime(190, when); to.connect(tg);
      tg.gain.setValueAtTime(vol * 0.4, when);
      tg.gain.exponentialRampToValueAtTime(0.0001, when + 0.07);
      to.start(when); to.stop(when + 0.09);
    } else if (type === 'h' || type === 'H') { // hat
      var d = type === 'H' ? 0.16 : 0.035;
      var hg = ctx.createGain(); hg.connect(dest);
      var hn = ctx.createBufferSource(); hn.buffer = noiseBuf;
      var hf = ctx.createBiquadFilter(); hf.type = 'highpass'; hf.frequency.value = 7000;
      hn.connect(hf); hf.connect(hg);
      hg.gain.setValueAtTime(vol * 0.45, when);
      hg.gain.exponentialRampToValueAtTime(0.0001, when + d);
      hn.start(when); hn.stop(when + d + 0.02);
    } else if (type === 'c') { // crash
      var cg = ctx.createGain(); cg.connect(dest);
      var cn = ctx.createBufferSource(); cn.buffer = noiseBuf;
      var cf = ctx.createBiquadFilter(); cf.type = 'highpass'; cf.frequency.value = 4200;
      cn.connect(cf); cf.connect(cg);
      cg.gain.setValueAtTime(vol * 0.5, when);
      cg.gain.exponentialRampToValueAtTime(0.0001, when + 0.7);
      cn.start(when); cn.stop(when + 0.75);
    } else if (type === 't') { // tom
      var tg2 = ctx.createGain(); tg2.connect(dest);
      var to2 = ctx.createOscillator(); to2.type = 'triangle';
      to2.frequency.setValueAtTime(240, when);
      to2.frequency.exponentialRampToValueAtTime(110, when + 0.16);
      to2.connect(tg2);
      tg2.gain.setValueAtTime(vol * 0.8, when);
      tg2.gain.exponentialRampToValueAtTime(0.0001, when + 0.2);
      to2.start(when); to2.stop(when + 0.22);
    }
  };

  /* ---------- 音效 ---------- */
  var SFX = {
    move: function (t) { blip(t, 620, 0.045, 0.18, 'p2'); },
    cursor: function (t) { blip(t, 760, 0.04, 0.2, 'p2'); },
    ok: function (t) { blip(t, 660, 0.05, 0.25); blip(t + 0.06, 990, 0.09, 0.25); },
    back: function (t) { blip(t, 420, 0.05, 0.22, 'p2'); blip(t + 0.05, 280, 0.09, 0.2, 'p2'); },
    deny: function (t) { blip(t, 180, 0.14, 0.28, 'p2'); },
    hit: function (t) { blip(t, 1180, 0.035, 0.16, 'p2'); },
    perfect: function (t) { blip(t, 1320, 0.03, 0.18, 'p2'); blip(t + 0.03, 1760, 0.05, 0.14, 'p2'); },
    miss: function (t) { A.drum('s', t, 0.25, A.sfxGain); blip(t, 150, 0.16, 0.22, 'p2'); },
    coin: function (t) { blip(t, 988, 0.05, 0.2); blip(t + 0.05, 1319, 0.16, 0.2); },
    levelup: function (t) {
      [523, 659, 784, 1047].forEach(function (f, i) { blip(t + i * 0.075, f, 0.13, 0.22); });
    },
    unlock: function (t) {
      [392, 523, 659, 784, 1047].forEach(function (f, i) { blip(t + i * 0.06, f, 0.12, 0.2); });
    },
    fail: function (t) {
      [440, 370, 294, 220].forEach(function (f, i) { blip(t + i * 0.13, f, 0.22, 0.25, 'p2'); });
    },
    clear: function (t) {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) {
        blip(t + i * 0.09, f, 0.16, 0.22);
      });
    },
    boot: function (t) {
      blip(t, 330, 0.1, 0.18); blip(t + 0.12, 494, 0.1, 0.18); blip(t + 0.24, 659, 0.28, 0.2);
    },
    signal: function (t) { blip(t, 880, 0.06, 0.16, 'p2'); blip(t + 0.09, 1175, 0.06, 0.16, 'p2'); },
    type: function (t) { blip(t, 1500, 0.012, 0.07, 'p2'); }
  };
  function blip(t, f, d, v, ch) {
    A.note(ch || 'p1', f, t, d, v, A.sfxGain);
  }
  A.sfx = function (name) {
    if (!A.ready) return;
    var f = SFX[name];
    if (f) f(A.ctx.currentTime + 0.001);
  };

  /* ---------- 音高工具 ---------- */
  var NOTE_IDX = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  A.midiOf = function (tok) {
    // "C4" "D#4" "Ab3"
    var m = /^([A-G])([#b]?)(-?\d)$/.exec(tok);
    if (!m) return null;
    var v = NOTE_IDX[m[1]];
    if (m[2] === '#') v++;
    if (m[2] === 'b') v--;
    return v + (parseInt(m[3], 10) + 1) * 12;
  };
  A.freq = function (midi) { return 440 * Math.pow(2, (midi - 69) / 12); };

  /* =========================================================
     歌曲播放器（前瞻调度，保证时序精准）
     ========================================================= */
  var player = A.player = {
    playing: false,
    song: null,
    events: null,      // 已排序 {t(秒), ch, midi, dur, vol, drum}
    idx: 0,
    startTime: 0,
    lookahead: 0.22,
    timer: null,
    duration: 0,
    onEnd: null,
    loop: false,
    ducking: 1
  };

  A.stopMusic = function () {
    player.playing = false;
    if (player.timer) { clearInterval(player.timer); player.timer = null; }
    // 让已排程的音自然结束：整体淡出
    if (A.musicGain) {
      try {
        var t = A.ctx.currentTime;
        A.musicGain.gain.cancelScheduledValues(t);
        A.musicGain.gain.setValueAtTime(A.musicGain.gain.value, t);
        A.musicGain.gain.linearRampToValueAtTime(0.0001, t + 0.12);
        A.musicGain.gain.setValueAtTime(A.muted ? 0 : A.volMusic, t + 0.25);
      } catch (e) { }
    }
  };

  /* events: 由 songs.js 编译好的事件数组；leadIn 秒 */
  A.playEvents = function (events, duration, leadIn, onEnd, loop) {
    if (!A.ready) return 0;
    A.stopMusic();
    A.resume();
    player.events = events;
    player.idx = 0;
    player.duration = duration;
    player.onEnd = onEnd || null;
    player.loop = !!loop;
    player.startTime = A.ctx.currentTime + (leadIn == null ? 0.35 : leadIn);
    player.playing = true;
    if (A.musicGain) {
      var ct0 = A.ctx.currentTime;
      A.musicGain.gain.cancelScheduledValues(ct0);
      A.musicGain.gain.setValueAtTime(A.muted ? 0 : A.volMusic, ct0);
    }
    player.timer = setInterval(tick, 25);
    tick();
    return player.startTime;
  };

  function tick() {
    if (!player.playing) return;
    var ct = A.ctx.currentTime;
    var horizon = ct + player.lookahead;
    var ev = player.events;
    while (player.idx < ev.length) {
      var e = ev[player.idx];
      var when = player.startTime + e.t;
      if (when > horizon) break;
      var w = Math.max(when, ct);
      if (e.drum) A.drum(e.drum, w, e.vol);
      else if (e.ch === 'lead') A.lead(A.freq(e.midi), w, e.dur, e.vol, e.dur > 0.3);
      else A.note(e.ch, A.freq(e.midi), w, e.dur, e.vol);
      player.idx++;
    }
    if (player.idx >= ev.length && ct > player.startTime + player.duration) {
      if (player.loop) {
        player.idx = 0;
        player.startTime = player.startTime + player.duration;
      } else {
        player.playing = false;
        clearInterval(player.timer); player.timer = null;
        if (player.onEnd) player.onEnd();
      }
    }
  }

  /* 当前歌曲时间（秒，负数=前奏倒数） */
  A.songTime = function () {
    if (!A.ready) return 0;
    return A.ctx.currentTime - player.startTime;
  };
  /* 用按键事件时间戳换算歌曲时间（判定用，精度更高） */
  A.songTimeAt = function (audioT) {
    if (!A.ready) return 0;
    return audioT - player.startTime;
  };
  A.isPlaying = function () { return player.playing; };
})();
