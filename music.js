/* Three original loops for the mini player. No audio or timers until play(). */
(() => {
  'use strict';

  // Each group is one bar. 1–7 are scale degrees from C5, g/a/b sit below C5.
  // A dash sustains a note and a dot rests for an eighth note.
  const scores = [
    {
      title: 'Pink Orbit', bpm: 116, bars: 24, offbeat: .53, sharp4: true,
      harmony: 'C9 D6 Bm7 Em7 Am9 D7 G9 G7 C9 Bm7 Am9 D7 C9 B7 Em7 D7',
      verse: '3-5-3-2. 2-4-5-6- 7-5-42-. 3---.2bg a-13-2-1 2--4-5-4 3-2-b--- .b21-2-5',
      bridge:'6-5-3-2- 5--4-2.b a-1-3--5 4-2-a--- 3--5-6-5 4-2-b-2. 3---5-3- 2---.2bg'
    },
    {
      title: 'Moon Mail', bpm: 90, bars: 24, offbeat: .58,
      harmony: 'F9 Em7 Dm9 G7 C9 Am9 Dm9 G7 Am9 Em7 F9 C9 Dm9 Em7 F9 G7',
      verse: '.a1-3--- .2b-g--- .a1-24-3 2---.gb- 1--23--- .5-32-1- a--g1-2- b---.gba',
      bridge:'5---3--1 b--23--- 4-3-1--a g---.ga- 1-2-4--3 2-b-g--- a--13-5- 2---.gb-'
    },
    {
      title: 'Peach Soda', bpm: 128, bars: 32, offbeat: .5,
      harmony: 'Am9 Dm9 G7 C9 F9 Em7 Dm9 E7 F9 G7 Em7 Am9 Dm9 G7 C9 E7',
      verse: 'a.1.3--5 6-5-4-21 b.2.5--4 3--21--- a.1.4--3 2-b-g.b. a.1-2-4- 3---b-g.',
      bridge:'6--5.4.3 2.5-2-b- 5--3.2.b 1-3-a--- 4--3.2.1 b.2-5--4 3-2-1--g b--2.3--'
    }
  ];
  const chords = {
    C9: [36,52,55,59,62], D6: [38,54,57,59,62], Bm7: [35,50,54,57,62],
    Em7: [40,52,55,59,62], Am9: [33,52,55,59,60], D7: [38,54,57,60,64],
    G9: [31,50,54,57,59], G7: [31,50,53,57,59], B7: [35,51,54,57,59],
    F9: [41,53,57,60,64], Dm9: [38,53,57,60,64], E7: [40,52,56,59,62]
  };

  // Render one mono loop on a track change. AudioBufferSourceNode handles the
  // transport, so playback can continue in a background tab without a JS clock.
  async function render(ctx, index, token) {
    const song = scores[index], slow = index === 1, dance = index === 2;
    const rate = 24000, beat = 60 / song.bpm, count = Math.round(song.bars * 4 * beat * rate);
    const buf = ctx.createBuffer(1, count, rate), mix = buf.getChannelData(0);
    const tones = {g:67, a:69, b:71, 1:72, 2:74, 3:76, 4:song.sharp4 ? 78 : 77, 5:79, 6:81, 7:83};
    const progression = song.harmony.split(' '), lines = (song.verse + ' ' + song.bridge).split(' ');
    const wave = Float32Array.from({length:8192}, (_, i) => Math.sin(i * Math.PI / 4096));
    const sine = t => wave[t & 8191];
    const at = p => Math.round(p * beat * rate) % count;
    let seed = 1234;

    function note(start, key, length, gain, part) {
      const freq = 440 * 2 ** ((key - 69) / 12), phase = freq * 8192 / rate;
      const from = at(start), n = Math.floor(length * beat * rate);
      const attack = rate * (part === 'pad' ? .045 : .008);
      const decay = Math.exp(-(part === 'bell' ? 5 : part === 'pad' ? 1.3 : 1.7) / n);
      let amp = gain;
      for (let i = 0; i < n; i++) {
        const t = phase * i;
        let v = sine(t);
        if (part === 'lead') v += .16 * sine(t * 2) + .11 * sine(t * 3) + .2 * sine(t * 1.003);
        else if (part === 'bell') v += .32 * sine(t * 2.007) + .09 * sine(t * 4.02);
        else if (part === 'pad') v += .3 * sine(t * .996);
        else v += .26 * sine(t * 2);
        mix[(from + i) % count] += v * amp * Math.min(1, i / attack, (n - i) / 1152);
        amp *= decay;
      }
    }

    function hit(start, kind, gain) {
      const from = at(start), n = [5400,3600,1750][kind];
      let prev = 0, amp = gain, phase = 0, pitch = 116;
      const decay = Math.exp(-6 / n);
      for (let i = 0; i < n; i++) {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        const noise = seed / 2147483648 - 1;
        let v = noise - prev;
        prev = noise;
        if (!kind) {
          pitch *= .996;
          phase += (56 + pitch) * 8192 / rate;
          v = sine(phase);
        } else if (kind === 1) v = .6 * noise + .5 * sine(i * 68);
        mix[(from + i) % count] += v * amp * Math.min(1, i / 36, (n - i) / 120);
        amp *= decay;
      }
    }

    for (let bar = 0; bar < song.bars; bar++) {
      if (bar && bar % 3 === 0) {
        await new Promise(resolve => setTimeout(resolve, 0));
        if (token !== generation) return null;
      }
      const section = (Math.floor(bar / 8) % 2) * 8 + bar % 8;
      const [root, ...keys] = chords[progression[section]];
      const pos = step => bar * 4 + Math.floor(step / 2) + step % 2 * song.offbeat;
      const sparse = bar % 8 === 7 || (bar < 2 && !dance);
      const line = lines[section];
      keys.forEach((key, k) => note(pos(0) + .016 * k, key, 3.95, .061, 'pad'));
      for (let step = 0; step < 8; step++) {
        const key = tones[line[step]], up = step % 2;
        if (key) {
          let end = step + 1;
          while (line[end] === '-') end++;
          const len = pos(end) - pos(step);
          note(pos(step), key, len + .055, .215, 'lead');
          note(pos(step) + .75, key, len + .06, .045, 'bell');
          if (bar >= 16 && !up) note(pos(step), key + 12, 1.02, .042, 'bell');
        }
        if (up || (!sparse && bar >= 8 && step === 4)) {
          const arp = [0,2,1,3,2,0,3,1][step];
          note(pos(step), keys[arp] + (bar % 4 === 3 ? 24 : 12), 1.06, slow ? .053 : .078, 'bell');
        }
        if (step === 0 || step === 4 || (dance && up) || (!sparse && step === 7)) {
          const bass = step === 4 ? root + 7 : up && step !== 7 ? root + 12 : root;
          note(pos(step), bass, dance ? .46 : step === 7 ? .42 : 1.42, up ? .115 : .21, 'bass');
        }
        if (sparse && step >= 4) continue;
        if (step % 4 === 0 || (dance && !up) || (!slow && bar % 2 && step === 5)) hit(pos(step), 0, .34);
        if (step % 4 === 2) hit(pos(step), 1, slow ? .096 : .14);
        if (up || !slow) hit(pos(step), 2, up ? .049 : .022);
      }
    }
    let peak = .1;
    for (let i = 0; i < count; i++) peak = Math.max(peak, Math.abs(mix[i]));
    for (let i = 0; i < count; i++) mix[i] *= .92 / peak;
    return buf;
  }

  let ctx, current = 0, cached = -1, buffer, active, generation = 0, volume = .45, held = 0;
  const length = () => scores[current].bars * 240 / scores[current].bpm;
  const clock = () => active ? Math.max(0, ctx.currentTime - active.start) % buffer.duration : held;

  function stop() {
    generation++;
    if (!active) return;
    held = clock();
    const {gain, source} = active, now = ctx.currentTime;
    gain.setTargetAtTime(0, now, .008);
    source.stop(now + .07);
    active = null;
  }
  window.BlogMusic = {
    tracks: Object.freeze(scores.map(s => s.title)),
    async play(index = current, offsetSeconds = 0) {
      if (!Number.isInteger(index) || !scores[index]) throw new RangeError('Invalid track');
      stop();
      const token = ++generation;
      current = index;
      held = Number.isFinite(offsetSeconds) ? Math.max(0, offsetSeconds) % length() : 0;
      ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      await ctx.resume();
      if (token !== generation) return;
      if (cached !== current) {
        const next = await render(ctx, current, token);
        if (token !== generation || !next) return;
        buffer = next;
        cached = current;
      }
      const source = ctx.createBufferSource(), bus = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.connect(bus).connect(ctx.destination);
      source.onended = () => {
        source.disconnect();
        bus.disconnect();
        if (!active && ctx.state === 'running' && generation === token + 1) ctx.suspend().catch(() => {});
      };
      const now = ctx.currentTime;
      bus.gain.setValueAtTime(0, now);
      bus.gain.setTargetAtTime(volume, now, .009);
      source.start(now, held);
      active = {source, gain: bus.gain, start: now - held};
    },
    pause: stop,
    get time() { return clock(); },
    get duration() { return length(); },
    get playing() { return !!active && ctx.state === 'running'; },
    setVolume(value) {
      if (!Number.isFinite(value)) return;
      volume = Math.max(0, Math.min(1, value));
      if (active) active.gain.setTargetAtTime(volume, ctx.currentTime, .015);
    }
  };
})();
