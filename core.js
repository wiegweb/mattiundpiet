// ============ Grundlagen: Mathe, Speichern, Eingabe, Klang ============
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const sat = t => clamp(t, 0, 1);
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const rand = (a, b) => a + Math.random() * (b - a);
const hex = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
const $ = id => document.getElementById(id);

// ---------- Schwierigkeit ----------
// herz: Herzen, fahnen: Speicherfahnen je Level, kiste: Gewicht für leer / Extra / Herz / Kostüm, gegner: Anteil der Gegner, ruhe: Ruhezeit (Sekunden), zaeh: Treffer und wesen: Zahl je Level der großen Wolkenwesen,
// tempo: Fahrtempo, boss: Zeit zwischen Grummels Angriffen, ring und spuck: Pause der Werfer, kugel: Tempo der Kugeln, mal: Punkte,
// stark: Gewicht und Dauer (Sekunden) der Superkraft, bossherz: Treffer für Grummel, bosskisten: nach dem wievielten Treffer eine Kiste kommt, wolken: Zahl und Bewegung in seiner Arena
const GRADE = [
  { n: 'Leicht', herz: 5, fahnen: 3, kiste: [12, 28, 37, 4], gegner: .55, ruhe: 4, zaeh: 2, wesen: 2, tempo: .9, boss: 1.3, ring: 4, spuck: 3.4, kugel: 140, mal: 1, stark: [18, 10], bossherz: 5, bosskisten: [1, 2, 4], wolken: [2, 0], t: 'mehr Extras in den Kisten, weniger Gegner' },
  { n: 'Mittel', herz: 4, fahnen: 2, kiste: [22, 18, 31, 2.5], gegner: .85, ruhe: 3.8, zaeh: 3, wesen: 2, tempo: .94, boss: 1.18, ring: 3.4, spuck: 3, kugel: 158, mal: 1.5, stark: [13, 8], bossherz: 5, bosskisten: [2, 4], wolken: [2, 1], t: 'normal viele Extras und Gegner' },
  { n: 'Schwer', herz: 3, fahnen: 2, kiste: [34, 10, 24, 1.2], gegner: 1.2, ruhe: 3, zaeh: 3, wesen: 3, tempo: .97, boss: 1.08, ring: 3, spuck: 2.7, kugel: 174, mal: 2, stark: [8, 6], bossherz: 5, bosskisten: [2, 4], wolken: [1, 1], t: 'wenige Extras in den Kisten, mehr Gegner' },
  { n: 'Superschwer', herz: 2, fahnen: 1, kiste: [46, 5, 18, .5], gegner: 1.5, ruhe: 2.2, zaeh: 3, wesen: 4, tempo: 1, boss: .94, ring: 2.6, spuck: 2.3, kugel: 192, mal: 3, stark: [4, 5], bossherz: 6, bosskisten: [3], wolken: [1, 1], t: 'kaum Extras in den Kisten, sehr viele Gegner' }
];
// Jede Person hat ihre eigene Stufe. Spielen beide gleichzeitig, gilt für das gemeinsame Level die leichtere, Herzen und Kisten richten sich nach der Person
const stufe = () => Save.d.two ? Math.min(Save.d.grade.matti, Save.d.grade.piet) : Save.d.grade[G.wer || Save.d.hero];
const GR = who => GRADE[who ? Save.d.grade[who] : stufe()] || GRADE[1];
const punkte = (sterne, schaetze, zeit, g) => Math.round((sterne * 10 + schaetze * 100 + Math.max(0, 300 - Math.floor(zeit)) * 2) * GRADE[g].mal);

// ---------- Spielstand (nur auf diesem Gerät) ----------
const Save = {
  key: 'matti-piet-v2',          // v2: alles einmal auf Anfang; der alte Stand liegt unberührt unter v1
  neu: () => ({ done: {}, best: {}, items: {}, bank: 0, hats: ['none'], hat: { matti: 'none', piet: 'none' }, specials: [], weit: [], spez: { matti: null, piet: null }, spez2: { matti: null, piet: null }, slot2: false, hero: 'matti', two: false, wechsel: false, music: true, sfx: true, grade: { matti: 2, piet: 0 }, hs: {}, bonus: {}, ringe: {}, magnetfrei: false, all: false, eltern: false, lanfrei: false, turfrei: false, bossfrei: false, intro: false, karten: {} }),
  load() { this.d = this.neu(); try { const j = JSON.parse(localStorage.getItem(this.key)); if (j) { const N = { viking: 'knight', capt: 'astro', prop: 'ninja', shades: 'hero', crown: 'king' }, WEG = { xmas: 0, king: 90, astro: 300 }, alle = [...new Set((Array.isArray(j.hats) ? j.hats : []).map(h => N[h] || h))], u = h => { h = N[h] || h; return h in WEG ? 'none' : h; }; this.d = { ...this.d, ...j, hats: [...new Set(['none', ...alle.map(u)])], bank: (Number.isFinite(j.bank) ? j.bank : 0) + alle.reduce((a, h) => a + (WEG[h] || 0), 0) /* abgeschaffte Kostüme: Sterne zurück */, hat: { matti: u(j.hat?.matti || 'none'), piet: u(j.hat?.piet || 'none') } }; const it = this.d.items?.ost; if (Array.isArray(it) && it.length > 3) this.d.items.ost = [it[0], it[1], it[3]];
    this.heil();
    const alt = Number.isInteger(j.grad) && GRADE[j.grad] ? j.grad : j.easy === false ? 1 : 0; if (!j.grade) this.d.grade = { matti: alt, piet: alt }; delete this.d.easy; delete this.d.grad;          // früher nur 5 oder 3 Herzen
    if (!j.eltern) this.d.all = false;          // „Alle Level öffnen“ gibt es nur mit der Rechenaufgabe für Eltern
    if (j.lanfrei === undefined) this.d.lanfrei = !!this.d.done.atl;
    if (j.turfrei === undefined) this.d.turfrei = !!this.d.done.kor;          // wer Korsika schon geschafft hatte, behält Lanzarote offen
    if (j.bossfrei === undefined) this.d.bossfrei = !!this.d.done.lan;          // früher stand Lanzarote direkt vor der Wolkenburg: wer sie schon offen hatte, behält sie
    if (!j.hs) { this.d.hs = {}; for (const k in this.d.best) { const b = this.d.best[k], z = b.time < 1e9 ? b.time : 300, n = (this.d.items[k] || []).filter(Boolean).length; this.d.hs[k] = [{ p: punkte(b.stars || 0, n, z, alt), w: this.d.two ? 'beide' : this.d.hero, z, g: alt }]; } } } } catch (e) { } this.heil(); },
  heil() { // kaputte oder fehlende Einzelwerte durch die Grundwerte ersetzen
    const n = this.neu(), d = this.d, art = v => v === null ? 'null' : Array.isArray(v) ? 'liste' : typeof v; for (const k in n) if (art(d[k]) !== art(n[k])) d[k] = n[k]; if (!['matti','piet'].includes(d.hero)) d.hero = 'matti';
    d.bank = Number.isFinite(d.bank) ? Math.max(0, Math.floor(d.bank)) : 0;
    if (d.two) d.wechsel = false;
    for (const w of ['matti', 'piet']) { if (!Number.isInteger(d.grade[w]) || !GRADE[d.grade[w]]) d.grade[w] = 1; if (!d.hats.includes(d.hat[w]) || typeof OUTFITS !== 'undefined' && !OUTFITS.some(o => o.id === d.hat[w])) d.hat[w] = 'none'; for (const k of ['spez', 'spez2']) if (!d.specials.includes(d[k][w])) d[k][w] = null; if (d.spez2[w] && (!d.slot2 || d.spez2[w] === d.spez[w])) d.spez2[w] = null; }
    // Ein beschädigter Eintrag darf weder die Rekordtafel noch den nächsten Zieleinlauf blockieren.
    const zahl = x => Number.isFinite(x) ? Math.max(0, Math.floor(x)) : 0;
    const wer = w => ['matti','piet','beide'].includes(w);
    for (const [k,v] of Object.entries(d.items)) {
      d.items[k] = [0,1,2].map(i => v?.[i] ? 1 : 0);
    }
    for (const [k,v] of Object.entries(d.ringe)) d.ringe[k] = Number.isInteger(v) && v > 0 ? v & 4095 : 0;
    for (const [k,v] of Object.entries(d.hs)) {
      d.hs[k] = Array.isArray(v) ? v.filter(q => wer(q?.w) && Number.isFinite(q.p) &&
        q.p >= 0 && Number.isFinite(q.z) && q.z >= 0).sort((a,b) => b.p-a.p).slice(0,3) : [];
    }
    for (const [k,v] of Object.entries(d.best)) {
      if (art(v) !== 'object') { delete d.best[k]; continue; }
      v.stars = zahl(v.stars);
      v.med = clamp(zahl(v.med),1,3);
      if (!Number.isFinite(v.time) || v.time <= 0) v.time = 1e9;
      for (const f of ['sw','tw']) if (!wer(v[f])) delete v[f];
    }
    for (const [k,v] of Object.entries(d.bonus)) {
      if (!v) delete d.bonus[k];
      else d.bonus[k] = { s: zahl(v.s), v: zahl(v.v) };
    }
  },
  put() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); this.voll = false; } catch (e) { this.voll = true; } }
};
Save.load();

// ---------- Eingabe: Tastatur, Touch, Gamepad ----------
const mkPad = () => ({ l: 0, r: 0, d: 0, j: 0, s: 0, k: 0, jp: 9, sp: 9, kp: 9 });   // s: Sprint oder Croc, k: Power-Taste (Kostümkraft); jp/sp/kp: Sekunden seit letztem Druck
const Input = {
  pads: [mkPad(), mkPad()], keys: {}, touch: [{}, {}], tipp: {}, ttipp: [{}, {}], neu: [{}, {}], prev: [{}, {}], gm: {},
  maps: {
    one: [{ l: ['ArrowLeft', 'KeyA'], r: ['ArrowRight', 'KeyD'], d: ['ArrowDown', 'KeyS'], j: ['Space', 'ArrowUp', 'KeyW'], s: ['KeyX', 'KeyE', 'ShiftLeft', 'ShiftRight', 'Enter'], k: ['KeyC', 'KeyQ', 'KeyV', 'KeyR'] }],
    two: [{ l: ['KeyA'], r: ['KeyD'], d: ['KeyS'], j: ['KeyW', 'Space'], s: ['KeyE', 'KeyF', 'ShiftLeft'], k: ['KeyQ', 'KeyR'] },
    { l: ['ArrowLeft'], r: ['ArrowRight'], d: ['ArrowDown'], j: ['ArrowUp'], s: ['Enter', 'ShiftRight', 'Minus', 'Slash'], k: ['Backslash', 'BracketRight', 'Quote', 'Backspace'] }]
  },
  poll(dt, two) {
    const m = two ? this.maps.two : this.maps.one;
    let gps = [];
    try { gps = [...(navigator.getGamepads?.() || [])]; } catch (e) { }
    // Freie Plätze bleiben im Koop frei, wenn ein Controller abgesteckt wird.
    if (!two) gps = gps.filter(Boolean);
    for (let i = 0; i < 2; i++) {
      const p = this.pads[i], t = this.touch[i], g = gps[i], q = this.prev[i], k = m[i];
      const on = a => (k && k[a].some(c => this.keys[c] || this.tipp[c])) || t[a] || this.ttipp[i][a];      // tipp: auch ganz kurze Drücker zwischen zwei Bildern zählen
      const ax = g ? g.axes[0] || 0 : 0, b = n => g && g.buttons[n] && g.buttons[n].pressed;
      p.l = on('l') || ax < -.35 || b(14) ? 1 : 0; p.r = on('r') || ax > .35 || b(15) ? 1 : 0;
      p.d = on('d') || (g && g.axes[1] > .5) || b(13) ? 1 : 0;
      p.j = (G.bonus?.dive && g && g.axes[1] < -.5) || on('j') || b(0) || b(12) ? 1 : 0; p.s = on('s') || b(1) || b(2) || b(5) ? 1 : 0; p.k = on('k') || b(3) || b(4) ? 1 : 0;
      p.jp += dt; p.sp += dt; p.kp += dt;
      const f = this.neu[i], taste = aktion => k?.[aktion].some(code => this.tipp[code]);
      if (p.j && (!q.j || f.j || taste('j'))) p.jp = 0;
      if (p.s && (!q.s || f.s || taste('s'))) p.sp = 0;      // neu: frisch aufgesetzter Finger zählt immer, auch wenn der Knopf noch als gedrückt gilt
      if (p.k && (!q.k || f.k || taste('k'))) p.kp = 0;
      q.j = p.j; q.s = p.s; q.k = p.k;
    }
    this.tipp = {}; this.ttipp = [{}, {}]; this.neu = [{}, {}];
  },
  clear() { this.keys = {}; this.touch = [{}, {}]; this.tipp = {}; this.ttipp = [{}, {}]; this.neu = [{}, {}]; this.prev = [{ j: 1, s: 1, k: 1 }, { j: 1, s: 1, k: 1 }]; for (const p of this.pads) Object.assign(p, mkPad()); },   // noch gedrückte Tasten zählen erst nach dem Loslassen
  menu() { // Gamepad: Start = Pause, im Menü Steuerkreuz + A (wählen) und B (zurück)
    let g = []; try { g = [...(navigator.getGamepads?.() || [])].filter(Boolean); } catch (e) { } if (!g.length) return;
    const b = n => g.some(p => p.buttons[n]?.pressed), a = (i, v) => g.some(p => (p.axes[i] || 0) * v > .55), jetzt = { l: b(14) || a(0, -1), r: b(15) || a(0, 1), o: b(12) || a(1, -1), u: b(13) || a(1, 1), ok: b(0), zur: b(1), start: b(9) }, neu = k => jetzt[k] && !this.gm[k];
    const start = neu('start'), l = neu('l'), r = neu('r'), o = neu('o'), u = neu('u'), ok = neu('ok'), zur = neu('zur'); this.gm = jetzt; if (start && (!UI.cur || UI.cur === 'pause')) { document.body.classList.add('tastatur'); UI.togglePause(); return; } if (!UI.cur) return;
    if (UI.cur === 'tk') { if (ok || start || zur) UI.karteZu(); return; }
    if (l || r || o || u || ok || zur) document.body.classList.add('tastatur'); if (l || r || o || u) UI.nav(r - l, u - o); else if (ok || start) UI.ok(); else if (zur) UI.back();
  }
};
addEventListener('keydown', e => {
  Sound.unlock(); const menu = window.UI?.cur, pfeil = /^Arrow/.test(e.code); document.body.classList.add('tastatur');
  if (pfeil || (e.code === 'Space' && !menu)) e.preventDefault();          // im Menü drückt die Leertaste den gewählten Knopf
  if (menu === 'tk') { e.preventDefault(); if (!e.repeat && ['Enter', 'NumpadEnter', 'Space', 'Escape', 'KeyX', 'KeyC'].includes(e.code)) UI.karteZu(); return; }        // Infokarte: zu geht sie erst, wenn der Balken voll ist
  if (menu && pfeil) UI.nav((e.code === 'ArrowRight') - (e.code === 'ArrowLeft'), (e.code === 'ArrowDown') - (e.code === 'ArrowUp'));
  if (e.repeat) { if (menu && !pfeil && e.target.tagName !== 'INPUT') e.preventDefault(); return; } if (!menu) Input.keys[e.code] = Input.tipp[e.code] = 1;
  if (e.code === 'Escape') UI.back(); else if (e.code === 'KeyP') UI.togglePause();
});
addEventListener('keyup', e => { Input.keys[e.code] = 0; });
addEventListener('blur', () => { Input.clear(); });
addEventListener('pointerdown', () => document.body.classList.remove('tastatur'));

// ---------- Klang: alles live erzeugt, keine Audiodateien ----------
const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = s => { const m = /^([a-g])([#b]?)(\d)$/.exec(s); return m ? NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12 : null; };
const hz = m => 440 * 2 ** ((m - 69) / 12);
const Sound = {
  ac: null,
  unlock() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume().catch(() => { }); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      const a = this.ac = new AC({ latencyHint: 'interactive' });
      const comp = a.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(a.destination);
      this.master = a.createGain(); this.master.gain.value = .85; this.master.connect(comp);
      this.mus = a.createGain(); this.mus.gain.value = Save.d.music ? .72 : 0; this.mus.connect(this.master);
      this.fx = a.createGain(); this.fx.gain.value = Save.d.sfx ? .8 : 0; this.fx.connect(this.master);
      const len = a.sampleRate * 1.6, ir = a.createBuffer(2, len, a.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
      this.rev = a.createConvolver(); this.rev.buffer = ir; const rg = a.createGain(); rg.gain.value = .22; this.rev.connect(rg); rg.connect(this.master);
      this.revM = a.createGain(); this.revM.gain.value = Save.d.music ? .35 : 0; this.revM.connect(this.rev);
      const nb = this.noise = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      // Dauergeräusch (Rollen, Wind, Wellen)
      const ls = a.createBufferSource(); ls.buffer = nb; ls.loop = true; this.lf = a.createBiquadFilter(); this.lf.type = 'bandpass'; this.lf.frequency.value = 500; this.lf.Q.value = .8;
      this.lg = a.createGain(); this.lg.gain.value = 0; ls.connect(this.lf); this.lf.connect(this.lg); this.lg.connect(this.fx); ls.start();
      Music.start();
    } catch (e) { this.ac = null; }
  },
  setVol() { if (!this.ac) return; const t = this.ac.currentTime; this.mus.gain.setTargetAtTime(Save.d.music ? .72 : 0, t, .05); this.revM.gain.setTargetAtTime(Save.d.music ? .35 : 0, t, .05); this.fx.gain.setTargetAtTime(Save.d.sfx ? .8 : 0, t, .05); },
  loop(vol, freq) { if (!this.ac) return; const t = this.ac.currentTime; this.lg.gain.setTargetAtTime(vol, t, .08); this.lf.frequency.setTargetAtTime(freq, t, .08); },
  tone(o) { // {f, f2, t, type, v, d, at, dest}
    const a = this.ac; if (!a) return; const t = o.at ?? a.currentTime + (o.d || 0), os = a.createOscillator(), g = a.createGain();
    os.type = o.type || 'square'; os.frequency.setValueAtTime(o.f, t); if (o.f2) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + o.t);
    const v = o.v ?? .2, at = o.a ?? .004; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0008, t + o.t);
    let n = os; if (o.lp) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp, t); if (o.lp2) f.frequency.exponentialRampToValueAtTime(o.lp2, t + o.t); f.Q.value = o.q || 1; os.connect(f); n = f; }
    if (o.det) os.detune.value = o.det;
    n.connect(g); g.connect(o.dest || this.fx); if (o.rev) g.connect(o.rev === true ? this.rev : o.rev); os.start(t); os.stop(t + o.t + .03);
  },
  hiss(o) { // Rauschen {t, v, f, f2, type, q}
    const a = this.ac; if (!a) return; const t = o.at ?? a.currentTime + (o.d || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.noise; f.type = o.type || 'bandpass'; f.Q.value = o.q ?? 1; f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.t);
    g.gain.setValueAtTime(o.a ? .0001 : o.v, t); if (o.a) g.gain.linearRampToValueAtTime(o.v, t + o.a); g.gain.exponentialRampToValueAtTime(.0006, t + o.t);
    s.connect(f); f.connect(g); g.connect(o.dest || this.fx); if (o.rev) g.connect(this.rev); s.start(t, Math.random()); s.stop(t + o.t + .02);
  },
  combo: 0, comboT: 0,
  play(n, x) {
    if (!this.ac || !Save.d.sfx) return; const T = o => this.tone(o), H = o => this.hiss(o);
    switch (n) {
      case 'jump': T({ f: 300, f2: 620, t: .16, v: .16, type: 'triangle' }); T({ f: 600, f2: 1100, t: .1, v: .04 }); break;
      case 'salto': T({ f: 480, f2: 980, t: .2, v: .14, type: 'triangle' }); H({ f: 900, f2: 3200, t: .2, v: .1 }); break;
      case 'land': H({ f: 260, t: .09, v: .25, type: 'lowpass' }); break;
      case 'star': {
        const now = this.ac.currentTime; this.combo = now - this.comboT < .9 ? Math.min(this.combo + 1, 15) : 0; this.comboT = now;
        const sc = [0, 2, 4, 7, 9], f = hz(76 + sc[this.combo % 5] + 12 * Math.floor(this.combo / 5) * .999); T({ f, t: .28, v: .1, type: 'triangle', rev: true }); T({ f: f * 2, t: .16, v: .035, type: 'sine', d: .03 }); break;
      }
      case 'stomp': T({ f: 520, f2: 90, t: .18, v: .25, type: 'square', lp: 1800 }); H({ f: 1200, f2: 300, t: .16, v: .25 }); break;
      case 'boing': T({ f: 170, f2: 640, t: .32, v: .28, type: 'triangle' }); T({ f: 340, f2: 1280, t: .28, v: .06, type: 'sine', d: .02 }); break;
      case 'maeh': { const a = this.ac, t = a.currentTime, o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), f = a.createBiquadFilter(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(x || 330, t); o.frequency.linearRampToValueAtTime((x || 330) * .86, t + .5); l.frequency.value = 13; lg.gain.value = 22; l.connect(lg); lg.connect(o.frequency); f.type = 'bandpass'; f.frequency.value = 1150; f.Q.value = 2.2; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.42, t + .05); g.gain.setValueAtTime(.42, t + .35); g.gain.exponentialRampToValueAtTime(.001, t + .55); o.connect(f); f.connect(g); g.connect(this.fx); o.start(t); l.start(t); o.stop(t + .6); l.stop(t + .6); break; }
      case 'affe': [[620, 980, 0], [700, 1150, .13], [820, 1500, .26]].forEach(([f, f2, d]) => T({ f, f2, t: .1, v: .09, type: 'triangle', d, lp: 3200 })); break;
      case 'crate': H({ f: 700, f2: 180, t: .22, v: .5, type: 'lowpass' }); T({ f: 190, f2: 70, t: .14, v: .25 }); break;
      case 'hurt': T({ f: 420, f2: 110, t: .35, v: .22, type: 'sawtooth', lp: 1600 }); break;
      case 'bubble': for (let i = 0; i < 4; i++) T({ f: 400 + i * 160, f2: 700 + i * 200, t: .12, v: .1, type: 'sine', d: i * .07 }); break;
      case 'pop': T({ f: 900, f2: 200, t: .08, v: .2, type: 'sine' }); H({ f: 3000, t: .05, v: .2 }); break;
      case 'dash': H({ f: 500, f2: 4200, t: .32, v: .4, a: .02 }); T({ f: 220, f2: 900, t: .25, v: .1, type: 'sawtooth', lp: 2400 }); break;
      case 'throw': H({ f: 1200, f2: 2600, t: .25, v: .25 }); T({ f: 500, f2: 800, t: .15, v: .08, type: 'triangle' }); break;
      case 'check': [72, 76, 79, 84].forEach((m, i) => T({ f: hz(m), t: .4, v: .13, type: 'triangle', d: i * .08, rev: true })); break;
      case 'item': [79, 83, 86, 91, 95].forEach((m, i) => T({ f: hz(m), t: .5, v: .12, type: 'triangle', d: i * .06, rev: true })); break;
      case 'heart': [69, 73, 76, 81].forEach((m, i) => T({ f: hz(m), t: .3, v: .12, type: 'sine', d: i * .06, rev: true })); break;
      case 'trick': [74, 78, 81, 86].forEach((m, i) => T({ f: hz(m), t: .16, v: .09, type: 'square', d: i * .045, lp: 3000 })); break;
      case 'geyser': H({ f: 400, f2: 1800, t: 1, v: .5, a: .08 }); break;
      case 'splash': H({ f: 1600, f2: 400, t: .5, v: .45, a: .01 }); break;
      case 'thunder': H({ f: 3000, f2: 90, t: 1.1, v: .8, type: 'lowpass', rev: true }); T({ f: 90, f2: 30, t: .8, v: .4, type: 'sawtooth', lp: 300 }); break;
      case 'zap': T({ f: 1400, f2: 200, t: .2, v: .12, type: 'sawtooth' }); H({ f: 4000, t: .12, v: .2 }); break;
      case 'boom': H({ f: 500, f2: 60, t: .6, v: .7, type: 'lowpass' }); T({ f: 120, f2: 35, t: .5, v: .4, type: 'sine' }); break;
      case 'bosshit': T({ f: 300, f2: 60, t: .5, v: .35, type: 'sawtooth', lp: 1200 }); H({ f: 1800, f2: 200, t: .4, v: .5 });[60, 64, 67, 72].forEach((m, i) => T({ f: hz(m + 12), t: .2, v: .1, d: .1 + i * .06 })); break;
      case 'ui': T({ f: 620, f2: 860, t: .08, v: .12, type: 'triangle' }); break;
      case 'brems': H({ f: 2600, f2: 900, t: .34, v: .2, q: 5 }); T({ f: 1300, f2: 620, t: .3, v: .05, type: 'sawtooth' }); break;
      case 'grind': H({ f: 5200, t: .09, v: .09, q: 3 }); break;
      case 'win': [[67, 0], [72, .13], [76, .26], [79, .39], [84, .6], [83, .75], [84, .9]].forEach(([m, d], i, a) => { const l = i === a.length - 1 ? 1.4 : .3; T({ f: hz(m), t: l, v: .16, type: 'square', lp: 2600, d, rev: true }); T({ f: hz(m - 12), t: l, v: .13, type: 'triangle', d }); T({ f: hz(m + 4), t: l * .8, v: .05, type: 'triangle', d }); }); break;
    }
  }
};

// ---------- Musik: kleiner Sequenzer, ein eigenes Stück je Welt ----------
const seq = s => { let p = 0; const ev = []; for (const tk of s.trim().split(/[\s|]+/)) { const [n, l] = tk.split('.'); if (n !== '-') ev.push([p, midi(n), +l]); p += +l; } const map = {}; for (const e of ev) (map[e[0]] = map[e[0]] || []).push(e); return { len: p, map }; };
const CH = { C: [48, 0, 4, 7], G: [43, 0, 4, 7], D: [50, 0, 4, 7], A: [45, 0, 4, 7], E: [40, 0, 4, 7], F: [41, 0, 4, 7], B: [47, 0, 4, 7], Bb: [46, 0, 4, 7], Am: [45, 0, 3, 7], Em: [40, 0, 3, 7], Dm: [50, 0, 3, 7] };
const SONGS = {
  bonus: {
    bpm: 156, bar: 16, ch: ['C', 'F', 'G', 'C', 'Am', 'F', 'G', 'G'], lead: 'surf', beat: 'surf',
    mel: 'e5.2 g5.2 c6.2 g5.2 e6.4 d6.2 c6.2 | f5.2 a5.2 c6.2 a5.2 f6.4 e6.2 d6.2 | g5.2 b5.2 d6.2 b5.2 g6.4 f6.2 d6.2 | e6.4 c6.4 g5.4 c6.4 | a5.2 c6.2 e6.2 c6.2 a6.4 g6.2 e6.2 | f6.2 e6.2 d6.2 c6.2 a5.4 c6.4 | b5.2 d6.2 g6.2 d6.2 b5.2 d6.2 g6.4 | g6.2 f6.2 e6.2 d6.2 c6.8'
  },
  titel: {
    bpm: 112, bar: 16, ch: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'], lead: 'bell', beat: 'pop',
    mel: 'e5.3 g5.3 c6.2 b5.2 g5.2 a5.4 | b5.3 a5.3 g5.2 d5.4 g5.4 | c6.3 b5.3 a5.2 e5.2 g5.2 a5.4 | f5.3 g5.3 a5.2 g5.8 | e5.3 g5.3 c6.2 d6.2 c6.2 b5.4 | b5.3 d6.3 b5.2 g5.4 a5.4 | a5.3 c6.3 f6.2 e6.2 d6.2 c6.4 | d6.6 b5.2 g5.8'
  },
  ost: {
    bpm: 222, bar: 12, ch: ['G', 'C', 'D', 'G', 'G', 'C', 'D', 'G', 'Em', 'C', 'D', 'G', 'Em', 'C', 'D', 'G'], lead: 'akk', beat: 'jig',
    mel: 'd5.2 g5.1 g5.2 a5.1 b5.2 g5.1 d5.2 b4.1 | c5.2 e5.1 g5.2 e5.1 c5.2 e5.1 g5.3 | a5.2 f#5.1 d5.2 f#5.1 a5.2 b5.1 c6.3 | b5.2 a5.1 g5.2 d5.1 g5.6 | d5.2 g5.1 g5.2 a5.1 b5.2 d6.1 b5.2 g5.1 | e5.2 g5.1 c6.2 b5.1 a5.2 g5.1 e5.3 | f#5.2 a5.1 d6.2 c6.1 b5.2 a5.1 f#5.3 | g5.2 b5.1 d6.2 b5.1 g5.6 | b5.2 e5.1 e5.2 g5.1 b5.2 a5.1 g5.3 | e5.2 g5.1 c6.2 b5.1 a5.2 g5.1 e5.3 | d5.2 f#5.1 a5.2 c6.1 b5.2 a5.1 f#5.3 | g5.2 a5.1 b5.2 d6.1 b5.6 | b5.2 e5.1 e5.2 g5.1 b5.2 a5.1 g5.3 | c6.2 b5.1 a5.2 g5.1 e5.2 g5.1 a5.3 | d6.2 c6.1 b5.2 a5.1 f#5.2 d5.1 f#5.3 | g5.3 d5.3 g5.6'
  },
  dus: {
    bpm: 120, bar: 16, ch: ['Am', 'G', 'F', 'G', 'Am', 'G', 'F', 'E'], lead: 'robo', beat: 'electro',
    mel: 'a4.4 c5.4 e5.4 d5.2 c5.2 | b4.4 g4.4 d5.8 | a4.4 c5.4 f5.4 e5.2 c5.2 | d5.3 b4.3 g4.2 a4.8 | e5.2 e5.2 g5.4 e5.2 d5.2 c5.4 | d5.2 d5.2 g5.4 d5.2 c5.2 b4.4 | c5.2 c5.2 f5.4 e5.2 d5.2 c5.4 | b4.4 d5.4 e5.8'
  },
  atl: {
    bpm: 148, bar: 16, ch: ['Em', 'D', 'C', 'B', 'G', 'D', 'C', 'D'], lead: 'surf', beat: 'surf',
    mel: 'e4.2 e4.2 g4.2 a4.2 b4.4 a4.2 g4.2 | e4.2 g4.2 a4.2 b4.2 d5.4 b4.4 | c5.2 c5.2 b4.2 a4.2 c5.4 b4.2 a4.2 | b4.6 a4.2 g4.4 f#4.4 | b4.4 d5.4 g5.4 f#5.2 e5.2 | d5.6 b4.2 d5.8 | e5.4 g5.4 b5.4 a5.2 g5.2 | a5.6 f#5.2 d5.8'
  },
  tur: {
    bpm: 138, bar: 16, ch: ['Am', 'Am', 'F', 'E', 'Am', 'C', 'G', 'Am'], lead: 'git', beat: 'clap',
    mel: 'a4.2 b4.2 c5.2 e5.2 d5.2 c5.2 b4.4 | c5.2 e5.2 a5.4 g5.2 e5.2 d5.2 c5.2 | f5.4 e5.2 d5.2 c5.2 d5.2 e5.2 f5.2 | e5.2 g#5.2 b5.2 g#5.2 e5.8 | a5.2 a5.2 c6.4 b5.2 a5.2 g5.4 | e5.2 g5.2 c6.4 b5.2 g5.2 e5.4 | d5.2 g5.2 b5.4 a5.2 g5.2 d5.4 | c5.2 b4.2 c5.2 d5.2 a4.8'
  },
  lan: {
    bpm: 122, bar: 16, ch: ['Am', 'G', 'F', 'E', 'Am', 'G', 'F', 'E'], lead: 'git', beat: 'clap',
    mel: 'e5.2 a5.2 e5.2 c5.2 d5.2 e5.2 c5.4 | d5.2 g5.2 d5.2 b4.2 c5.2 d5.2 b4.4 | c5.2 f5.2 c5.2 a4.2 b4.2 c5.2 a4.4 | b4.2 e5.2 g#5.2 b5.2 a5.1 g#5.1 f5.2 e5.4 | a5.4 a5.2 b5.2 c6.4 b5.2 a5.2 | g5.4 g5.2 a5.2 b5.4 a5.2 g5.2 | f5.4 f5.2 g5.2 a5.4 g5.2 f5.2 | e5.2 f5.2 g#5.2 b5.2 e6.8'
  },
  tha: {
    bpm: 132, bar: 16, ch: ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'G'], lead: 'bell', beat: 'clap',
    mel: 'g5.2 e5.2 g5.2 a5.2 c6.4 a5.2 g5.2 | e5.2 g5.2 a5.2 g5.2 e5.4 d5.2 c5.2 | f5.2 a5.2 c6.2 a5.2 g5.2 a5.2 c6.4 | d6.4 c6.2 a5.2 g5.8 | e6.2 d6.2 c6.2 a5.2 c6.4 g5.4 | g5.2 b5.2 e6.2 d6.2 b5.4 g5.4 | a5.2 c6.2 d6.2 c6.2 a5.2 g5.2 a5.4 | g5.2 a5.2 c6.2 d6.2 c6.8'
  },
  boss: {
    bpm: 164, bar: 16, ch: ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'F', 'G', 'A'], lead: 'robo', beat: 'rock',
    mel: 'd5.2 a4.2 d5.2 f5.2 e5.2 c5.2 e5.2 g5.2 | f5.4 e5.2 d5.2 a5.8 | bb5.2 a5.2 g5.2 f5.2 g5.2 f5.2 e5.2 d5.2 | c#5.4 e5.4 a5.8 | d5.2 f5.2 a5.2 d6.2 c6.4 a5.4 | c6.2 a5.2 f5.2 a5.2 c6.8 | b5.2 g5.2 b5.2 d6.2 c6.2 b5.2 a5.2 g5.2 | a5.4 c#6.4 e6.8'
  }
};
const Music = {
  cur: null, step: 0, next: 0, hot: 0, timer: 0,
  start() { clearInterval(this.timer); this.timer = setInterval(() => this.tick(), 40); if (this.want) this.play(this.want); },
  play(n) { this.want = n; if (!Sound.ac || this.cur === n) return; this.cur = n; this.step = 0; this.next = Sound.ac.currentTime + .08; const s = SONGS[n]; if (s && !s.q) s.q = seq(s.mel); },
  stop() { this.cur = this.want = null; },
  tick() {
    const a = Sound.ac; if (!a || !this.cur || a.state !== 'running') return; const s = SONGS[this.cur], sl = 60 / s.bpm / (s.bar === 12 ? 2 * .75 * 1.0 : 4);
    if (this.next < a.currentTime - .3) this.next = a.currentTime + .05;
    while (this.next < a.currentTime + .16) { if (Save.d.music) this.emit(s, this.step, this.next, sl); this.next += sl; this.step++; }
  },
  emit(s, i, t, sl) {
    const D = Sound.mus, R = Sound.revM, st = i % s.bar, bar = Math.floor(i / s.bar), c = CH[s.ch[bar % s.ch.length]], T = o => Sound.tone({ at: t, dest: D, ...o }), H = o => Sound.hiss({ at: t, dest: D, ...o });
    const mel = s.q.map[i % s.q.len], quiet = bar % (s.ch.length * 4) >= s.ch.length * 3;     // jede vierte Runde ohne Melodie: Luft
    if (mel && !quiet) for (const [, m, l] of mel) {
      const f = hz(m), d = l * sl;
      if (s.lead === 'akk') { T({ f, t: d * 1.05, v: .1, type: 'sawtooth', lp: 2200, det: -9, a: .02, rev: R }); T({ f, t: d * 1.05, v: .1, type: 'sawtooth', lp: 2200, det: 9, a: .02 }); T({ f: f / 2, t: d, v: .05, type: 'square', lp: 1200, a: .02 }); }
      else if (s.lead === 'robo') { T({ f, t: d * 1.1, v: .1, type: 'square', lp: 2600, lp2: 900, q: 4, rev: R }); T({ f: f * 1.005, t: d * 1.1, v: .07, type: 'sawtooth', lp: 1800 }); }
      else if (s.lead === 'surf') { const n = Math.max(1, Math.round(l / 1)); for (let k = 0; k < n; k++) Sound.tone({ at: t + k * sl, dest: D, f, t: sl * 1.6, v: k ? .1 : .14, type: 'sawtooth', lp: 3000, lp2: 800, rev: R }); }
      else if (s.lead === 'git') { T({ f, t: Math.max(.5, d * 1.4), v: .2, type: 'triangle', rev: R, a: .002 }); T({ f: f * 2.002, t: .16, v: .07, type: 'sawtooth', lp: 4000, lp2: 600 }); }
      else { T({ f, t: Math.max(.4, d * 1.3), v: .13, type: 'triangle', rev: R }); T({ f: f * 2, t: .25, v: .05, type: 'sine', rev: R }); T({ f: f * 3.01, t: .1, v: .02, type: 'sine' }); }
    }
    const root = c[0], hot = this.hot, bass = (m, l, v = .24) => { T({ f: hz(m), t: l, v, type: 'triangle', a: .004 }); T({ f: hz(m), t: l * .8, v: v * .35, type: 'square', lp: 500 }); };
    const chord = (l, v, type = 'triangle', up = 12) => { for (let k = 1; k < 4; k++) T({ f: hz(root + up + c[k]), t: l, v, type, lp: 2400, rev: R, a: .006 }); };
    const kick = (v = .5) => T({ f: 150, f2: 42, t: .16, v, type: 'sine' }), snare = (v = .22) => { H({ f: 1900, t: .13, v, q: .6 }); T({ f: 210, f2: 130, t: .08, v: v * .6, type: 'triangle' }); }, hat = (v = .07, l = .035) => H({ f: 8500, t: l, v, type: 'highpass' });
    switch (s.beat) {
      case 'jig': if (st === 0) { bass(root, .3); kick(.4); } if (st === 6) { bass(root - 5, .3); if (hot) kick(.4); } if (st === 3 || st === 9) { chord(.14, .05, 'sawtooth', 12); hat(.1); if (hot) snare(.14); } if (hot && st % 3 === 2) hat(.05); if (hot && st % 3 === 0) hat(.09, .06); break;
      case 'electro': if (st % 4 === 0) kick(.5); if (st === 4 || st === 12) snare(.2); if (st % 2 === 1) hat(st % 4 === 3 ? .1 : .05); { const b = [0, -1, 0, 12, -1, 0, 0, -1, 0, -1, 12, 0, -1, 0, 7, 10][st]; if (b >= 0) T({ f: hz(root + b - (root > 46 ? 12 : 0)), t: .14, v: .2, type: 'sawtooth', lp: 900 + 500 * Math.sin(bar), lp2: 200, q: 8 }); } if (hot || bar % 8 > 3) T({ f: hz(root + 24 + c[1 + i % 3] + (i % 6 > 2 ? 12 : 0)), t: .1, v: .04, type: 'square', lp: 3000, rev: R }); if (st === 0) chord(1.6, .025, 'sawtooth'); break;
      case 'surf': if (st === 0 || st === 10) kick(.5); if (st === 4 || st === 6 || st === 12) snare(.2); if (st % 2 === 0) hat(.08); if (st % 2 === 0) bass(root + (root < 45 ? 0 : -12) + [0, 0, 7, 7, 9, 9, 7, 7][st / 2] * (c[2] === 4 ? 1 : .0) + (c[2] === 3 ? [0, 0, 7, 7, 10, 10, 7, 7][st / 2] : 0), .16, .2); if (hot && st % 4 === 2) chord(.1, .04, 'sawtooth'); if (hot && st % 4 === 0) kick(.35); break;
      case 'clap': { if (st === 0 || st === 7 || (hot && st === 10)) { kick(.45); bass(root > 44 ? root - 12 : root, .35, .26); } if ([3, 6, 11, 14].includes(st)) H({ f: 1500, t: .06, v: .2, q: 1.5 }); if (hot && st % 2 === 0) hat(.06); if (st % 4 === 0 || st === 6 || st === 14) for (let k = 1; k < 4; k++) Sound.tone({ at: t + k * .012, dest: D, f: hz(root + 12 + c[k]), t: .28, v: .06, type: 'triangle', rev: R }); if (hot && (st === 4 || st === 12)) snare(.16); break; }
      case 'rock': if ([0, 3, 8, 10].includes(st)) kick(.55); if (st === 4 || st === 12) snare(.26); if (st % 2 === 0) hat(.08); if (st % 2 === 0) { T({ f: hz(root - 12 + (st === 14 ? 12 : 0)), t: .15, v: .2, type: 'sawtooth', lp: 700 }); T({ f: hz(root), t: .12, v: .07, type: 'square', lp: 1400 }); } if (st === 0) chord(1.2, .03, 'sawtooth'); break;
      default: if (st === 0 || st === 8) kick(.4); if (st === 4 || st === 12) snare(.13); if (st % 2 === 0) hat(.05); if (st === 0 || st === 6 || st === 8 || st === 14) bass(root > 46 ? root - 12 : root, .3, .2); if (st % 2 === 0) T({ f: hz(root + 12 + c[1 + (st / 2) % 3]), t: .22, v: .05, type: 'triangle', rev: R }); if (st === 0) chord(1.9, .025, 'sawtooth');
    }
  }
};
document.addEventListener('visibilitychange', () => { if (!Sound.ac) return; (document.hidden ? Sound.ac.suspend() : Sound.ac.resume()).catch(() => { }); });
