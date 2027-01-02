// ============ Spiel: Physik, Gegner, Kamera, Ablauf ============
const cvs = $('game'), ctx = cvs.getContext('2d', { alpha: false });
const SIZE = { matti: 1.05, piet: .9 };          // Matti ist zwei Jahre älter und etwas größer
const NAMES = { matti: 'Matti', piet: 'Piet' };
const G = { st: 'title', t: 0, L: null, P: [], parts: [], pops: [], shots: [], cam: { x: 0, y: 0, sh: 0 }, zoom: 1, stars: 0, items: [0, 0, 0], time: 0, paused: false, bgA: null, bgB: null, bgT: 1 };
let W = 1, HH = 1, VW = 1280, VH = 720, S = 1, GL = .8, cap = 1280;

function resize() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 3), hoch = h >= w; document.body.classList.toggle('hoch', hoch); if (hoch && G.st === 'play' && !G.paused) UI.togglePause();      // gespielt wird nur im Querformat, sonst bittet #dreh ums Drehen
  const k = Math.min(dpr, cap / Math.min(w, h), Math.sqrt(2.2e6 / (w * h))); W = cvs.width = Math.round(w * k); HH = cvs.height = Math.round(h * k); view();
  const want = clamp(W / VW, .8, 1.6); if (want / RS > 1.12 || want / RS < .5) { RS = want; chunks.clear(); }
  if (G.zone && ['play', 'win', 'aus'].includes(G.st)) render(0);          // das Verstellen der Größe leert das Bild, auch in der Pause
}
function view() { // Ausschnitt der Welt; beim Fahren etwas weiter weg
  if (G.bonus?.dive) { S = Math.min(HH / 760, W / 560); VW = W / S; VH = HH / S; return; }
  VH = (innerHeight < 500 ? 610 : 720) * G.zoom; VW = VH * W / HH; if (VW < 900 * G.zoom) { VW = 900 * G.zoom; VH = VW * HH / W; } GL = innerHeight < 500 ? .74 : .79; if (document.body.classList.contains('touch') && G.st !== 'title') GL -= innerHeight >= 500 ? .06 : Save.d.two ? .1 : 0;      // Platz für die Tasten
  S = W / VW;
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(() => dispatchEvent(new Event('resize')), 300));

// ---------- Partikel ----------
function part(o) { if (G.parts.length > 420) G.parts.shift(); G.parts.push({ vx: 0, vy: 0, g: 0, t: 0, l: .6, r: 5, c: '#fff', k: 'dot', a: 0, w: 0, ...o }); }
const burst = (x, y, n, cols, o = {}) => { for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(.3, 1) * (o.v || 260); part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g ?? 500, l: rand(.4, .9) * (o.l || 1), r: rand(3, 7) * (o.s || 1), c: pick(cols), k: o.k || 'star', w: rand(-9, 9), a: rand(0, 6) }); } };
const dust = (x, y, n = 4, d = 0) => { if (imBecken(x, y) || G.L.kor && Korsika.imWasser(x,y+7)) return; const m = G.L.M[clamp(Math.round(x / ST), 0, G.L.M.length - 1)], col = { grass: '#c9e8a0', mud: '#d9cbb2', sand: '#ffeec2', asche: '#8d9098', steg: '#e0c49a', lava: '#8a8284', bogen: '#ffe9ff', cloud: '#ffffff', sea: '#ffffff' }[G.L.raw(x) - y > 24 ? 'steg' : m] || '#dcd9d6'; n = Math.ceil(n * .6); if (m === 'sea') { for (let i = 0; i < n; i++) part({ x: x + rand(-20, 20), y: y - 4, vx: rand(-130, 130) - d * 90, vy: rand(-280, -120), g: 900, l: .5, r: rand(4, 7), c: G.L.lavasee ? '#ffd25e' : '#fff', k: 'spray' }); return; } for (let i = 0; i < n; i++) part({ x: x + rand(-10, 10), y: y - rand(0, 6), vx: rand(-50, 50) - d * 90, vy: rand(-70, -10), g: -40, l: rand(.3, .6), r: rand(5, 11), c: col, k: 'puff', land: m !== 'sea' }); };
// Untergrund an der Stelle x → gemalte Fontäne dazu
const fahneArt = x => { const L = G.L; if (L.isSea(x)) return L.lavasee ? 'lavag' : 'gischt'; if (L.raw(x) === Infinity) return null; return { grass: 'grasw', sand: 'sandw', asche: 'aschw' }[L.M[clamp(Math.round(x / ST), 0, L.M.length - 1)]] || null; };
const platsch = (x, y, art, r = .8) => { if (art) part({ x, y, art, r, k: 'platsch', l: .42, v: Math.floor(Math.random() * 4) }); };
const pop = (x, y, s, c = '#ffd23e', z = 30, l = 0, icon = null) => G.pops.push({ x, y, s, c, z, l, icon, t: 0 });
const shake = v => { G.cam.sh = Math.max(G.cam.sh, v); };
const puffR = p => { const u = p.t / p.l; return p.k === 'spray' ? p.r * (1 - u * .6) : p.r * (.7 + u * 1.2) * Math.min(1, (1 - u) * 2.2); };
const heiss = q => q.length === 7 && parseInt(q.slice(1, 3), 16) > 190 && parseInt(q.slice(5), 16) < 150;   // Lavatropfen statt Wassertropfen
// Staubwolken: neun gemalte Farbtöne mit je vier Formen, der nächstliegende Ton zählt
const TON = ['#ffffff', '#cfeaa2', '#ffdf9c', '#dcbf9a', '#9da0aa', '#8a90a8', '#cdd6ee', '#ffe184', '#9a96c6'].map(hex), tonC = {}, ton = q => tonC[q] ??= TON.map((t, i) => [hex(q.length < 7 ? '#' + [...q.slice(1)].map(z => z + z).join('') : q).reduce((a, w, k) => a + (w - t[k]) ** 2, 0), i]).sort((a, b) => a[0] - b[0])[0][1];
const TROPF = [2.7, 2.45, 2.45];      // Flugrichtung der gemalten Tropfen: der Kopf zeigt nach links unten
// Gras, Erde und Sand gibt es nur über festem Boden
const ueberWasser = p => G.L.isSea(p.x) || (G.L.kor && Korsika.imWasser(p.x,p.y)) || (p.k === 'gras' && G.L.raw(p.x) === Infinity);
function flug(c, p) { // gemalte Tropfen, Körner, Grasbüschel
  c.globalAlpha = Math.min(1, (1 - p.t / p.l) * 4);
  if (p.k === 'gras') put(c, 'grasf', p.x, p.y, p.v, p.r, 1, p.a); else if (p.k === 'korn') put(c, p.asche ? 'akorn' : 'korn', p.x, p.y, p.v, p.r, 1, p.a);
  else { p.v ??= Math.floor(Math.random() * 3); put(c, heiss(p.c) ? 'ltropfen' : 'tropfen', p.x, p.y, p.v, clamp(p.r / 6, .55, 1.5), 1, Math.atan2(p.vy, p.vx) - TROPF[p.v]); }
}
function drawParts(c, dt) {
  for (let i = G.parts.length - 1; i >= 0; i--) {
    const p = G.parts[i]; p.t += dt; if (p.t > p.l || (p.land && ueberWasser(p))) { G.parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; if (p.k === 'crate' && p.vy > 0) { let g = G.L.ground(p.x, G.t); if (p.bod < g - 20 && Math.abs(p.x - p.bx) < 60) g = p.bod; if (p.y > g - 6 && p.y < g + 40) { p.y = g - 6; p.vy *= p.vy > 140 ? -.36 : 0; p.vx *= .55; p.w *= .4; } } const u = p.t / p.l; if (p.x < G.cam.x - 60 || p.x > G.cam.x + VW + 60) continue;
    switch (p.k) {
      case 'puff': p.v ??= Math.floor(Math.random() * 4); p.f ??= p.vx < 0 ? -1 : 1; c.globalAlpha = Math.min(1, (1 - u) * 3); put(c, 'staub', p.x, p.y, ton(p.c) * 4 + p.v, clamp(puffR(p) / 13, .3, 1.5), p.f, 0); break;
      case 'glow': glow(c, p.x, p.y, p.r * 4 * (1 - u * .5), p.c, 1 - u); c.globalAlpha = 1 - u; c.fillStyle = '#fff'; dot(c, p.x, p.y, p.r * .5 * (1 - u)); break;
      case 'star': c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = 1 - u * u; c.fillStyle = p.c; c.fill(starPath(p.r * 1.8 * (1 - u * .6), p.r * .8 * (1 - u * .6))); c.restore(); break;
      case 'conf': c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = Math.min(1, (1 - u) * 3); c.fillStyle = p.c; c.fillRect(-p.r, -p.r * .5 * Math.cos(p.a * 2.3), p.r * 2, p.r * Math.cos(p.a * 2.3)); c.restore(); break;
      case 'ring': c.globalAlpha = 1 - u; c.strokeStyle = p.c; c.lineWidth = 7 * (1 - u); c.beginPath(); c.arc(p.x, p.y, p.r + u * p.w * 10, 0, TAU); c.stroke(); p.a = 0; break;
      case 'blase': c.globalAlpha = Math.min(1, (1 - u) * 4); c.fillStyle = rg(c, p.x - p.r * .3, p.y - p.r * .3, p.r * 1.3, 'rgba(255,255,255,.75)', 'rgba(190,235,255,.35)', 'rgba(150,200,255,.5)'); dot(c, p.x, p.y, p.r); c.strokeStyle = 'rgba(70,90,150,.75)'; c.lineWidth = 1.8; c.stroke(el(p.x, p.y, p.r)); c.fillStyle = '#fff'; dot(c, p.x - p.r * .35, p.y - p.r * .38, p.r * .2); break;
      case 'happy': c.globalAlpha = Math.min(1, (1 - u) * 4); froh(c, p.x + Math.sin(p.t * 4) * 8, p.y, (.62 + .3 * Math.min(1, p.t * 3)), Math.sin(p.t * 6) * .15); break;
      case 'stein': c.globalAlpha = Math.min(1, (1 - u) * 5); c.save(); c.translate(p.x, p.y); c.rotate(p.a); gmid(c, 'stein', 0, 0, p.r / 13); c.restore(); break;
      case 'lstein': p.v ??= Math.floor(Math.random() * 6); c.globalAlpha = Math.min(1, (1 - u) * 5); put(c, 'lbombe', p.x, p.y, p.v, p.r / 26, 1, p.a); break;
      case 'crate': c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = Math.min(1, (1 - u) * 2); toon(c, [[rr(-p.r * 1.8, -p.r * .6, p.r * 3.6, p.r * 1.2, 2), p.c]], 2); c.restore(); break;
      case 'spray': case 'korn': case 'gras': if (!p.hinten) flug(c, p); break;
      case 'platsch': c.globalAlpha = Math.min(1, (1 - u) * 2.2); for (const f of [-1, 1]) put(c, p.art, p.x + f * -14, p.y + 4, (p.v + (u > .45 ? 1 : 0) + (f > 0 ? 1 : 0)) % 4, p.r * (.45 + .6 * ease(Math.min(1, u * 2.2))), f, 0); break;
      default: c.globalAlpha = 1 - u; c.fillStyle = p.c; dot(c, p.x, p.y, p.r * (1 - u * .7));
    } c.globalAlpha = 1;
  }
}

// ---------- Spieler ----------
// Herzen: Stufe, dazu ein halbes für jedes geschaffte Level und ein ganzes mit Ritter- oder Batman-Kostüm
const HPM = p => GR(p.who).herz + ORDER.filter(k => Save.d.done[k]).length / 2 + (kraft(p.who, 'herz') ? 1 : 0);
const zuFuss = p => ['foot', 'boss'].includes(p.mode), kann = (p, k) => !G.bonus && zuFuss(p) && kraft(p.who, k), extra = (p, id) => zuFuss(p) && hat(p, id);      // auf Brett, Tier und Drachen sind Kostümkräfte und Sprung-Extras aus
const flott = p => kann(p, 'flink') || kann(p, 'sprung') ? 1.15 : 1, hoch = p => Math.sqrt(kann(p, 'sprung') ? 1.5 : kann(p, 'hops') ? 1.2 : flott(p));      // Ninja, Superheld und Batman: Tempo und Sprunghöhe
const ZAEH = new Set(['zapfi', 'kiesel', 'wurfstein', 'wisp', 'knuff', 'spuck', 'hover', 'flitz', 'wirbel', 'wache', 'rumpel', 'hopsi', 'kuller', 'bolt', 'kugel', 'woge', 'bombs']);      // Gegner und Geschosse: laufen beim Ninja 15 % langsamer (eigene Uhr G.ft)
class Player {
  constructor(who, i) { Object.assign(this, { who, i, x: 160 - i * 70, y: 560, vx: 0, vy: 0, f: 1, w: 17, h: 96, gr: false, on: null, coy: 0, flug: 0, dj: true, ph: 0, rot: 0, rv: 0, hp: HPM({ who }), inv: 0, hurt: 0, ko: 0, dash: 0, dcd: 0, croc: null, land: 0, sq: 0, slide: 0, duck: 0, br: 0, nach: 0, wir: 0, bub: null, safe: { x: 160, y: 560 }, tilt: 0, k: 0, mode: 'foot', trail: [], idle: 0, trick: 0, thr: 0, air: 0, grind: 0, kx: 0, ky: 0, tj: false, st: 0, dl: 1, schirm: 0, stark: 0, blase: 1, lade: 0 }); }
  get pad() { return Input.pads[this.i]; }
}
const hat = (p, id) => id === 'magnet' && (Save.d.magnetfrei || p.stark > 0 && p.rausch) || Save.d.spez[p.who] === id || Save.d.spez2[p.who] === id || p.sz === id;      // zur eigenen Kraft (Sprint oder Croc) ein mitgenommenes gekauftes Extra (zwei mit dem Zusatzplatz aus dem Shop) und ein gefundenes (p.sz, bis zum Ende des Levels)
// So weit darf der Fuß über den Rand hinausragen: Wolken, Schiffe und Äste sind sichtbar breiter als ihre Grundmaße
const RAND = { rail: 30, wolke: 25, puff: 25, schiff: 22, ast: 18, unsichtbar: 7, bambus: 7, fels: 5, holz: 8, basalt: 7 }, rd = q => RAND[q.kind] ?? 15, FUSS = 16, FANG = 44;      // FANG: so tief unter der Stange darf man auf dem Brett sein und wird doch noch hochgezogen
const oben = (q, x) => q.sl ? q.y + clamp(x - q.x, 0, q.w) * q.sl : q.y;              // schräge Bunkerdächer
const zoneAt = x => { let z = G.L.zones[0]; for (const q of G.L.zones) if (x >= q.x) z = q; return z; };

const KLEIN = { klein: 1 };                                         // Hindernisse und Geschosse kosten ein halbes Herz; Gegner, Wellen, Blitze, Lavawalze und Grummel ein ganzes
function hurt(p, dir = -p.f, o = {}) {
  if ((G.bonus && !G.bonus.dive) || p.inv > 0 || p.stark > 0 || p.bub || p.ko || p.dash > 0 || G.st !== 'play') return false; if (hat(p, 'schild') && p.blase) { p.blase = 0; p.lade = LADE; p.inv = 1.3; Sound.play('pop'); shake(4); burst(p.x, p.y - 55, 14, ['#bfeaff', '#fff', '#5fd0ff'], { v: 300, k: 'spray' }); part({ x: p.x, y: p.y - 55, k: 'ring', r: 50, w: 8, l: .4, c: '#bfeaff' }); pop(p.x, p.y - 150, 'Puh!', '#8ff0ff', 28); return false; } if (Dino.haut(p)) return false; p.st = 0; p.tr = null; p.hp -= o.klein ? .5 : 1; p.inv = 1.7; Sound.play('hurt'); shake(o.klein ? 6 : 9); burst(p.x, p.y - 60, 10, ['#ff4560', '#fff', '#ffd23e'], { k: 'star' });
  if (p.mode === 'foot' || p.mode === 'boss') { p.hurt = .38; p.vx = dir * 260; p.vy = -420; p.on = null; p.gr = false; } else { p.vx *= p.mode === 'kite' ? .82 : .6; p.hurt = .3; if (p.mode !== 'kite') p.vy = Math.min(p.vy, -260); }
  if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) { }
  if (p.hp <= 0) { p.ko = PAUSE; p.croc = null; p.vx = dir * 120; ruhig(); } UI.hud(); return true;
}
const PAUSE = 6;                                                    // so lange liegt man ohne Herzen am Boden und kann durchatmen
function ruhig() { [[72, .5], [67, .95], [64, 1.4], [60, 1.9]].forEach(([m, d]) => Sound.tone({ f: hz(m), t: .7, v: .09, type: 'triangle', d })); }
// nächste Stelle mit festem Boden, damit eine Blase nie über einem Loch platzt
function festland(x) { const ok = q => [-40, 0, 40].every(d => G.L.raw(q + d) !== Infinity); for (let d = 0; d < 1500; d += 20) for (const s of [-1, 1]) if (x + d * s > 60 && ok(x + d * s)) return x + d * s; return x; }
// Blase: o.w wartet am Fleck, o.d dauert der Flug, o.h schwebt sie noch am Ziel, o.ko: danach liegend ausruhen
function bubble(p, tx, ty, o = {}) { const fx = o.auf ? tx : festland(tx); if (fx !== tx) { tx = fx; ty = Math.min(ty, G.L.ground(tx, G.t) - 90); } p.bub = { sx: p.x, sy: Math.min(p.y, G.cam.y + VH * .9), tx, ty, d: 1.15, h: 0, ...o, t: -(o.w || 0) / (o.d || 1.15) }; p.ko = 0; p.wurf = p.weite = null; p.hopp = 0; p.vx = p.vy = 0; p.rot = 0; p.on = null; p.dash = p.flug = p.wir = 0; p.fs = p.fd = null; p.hl = p.bru = p.swz = p.wsr = 0; p.croc = null; p.st = 0; p.schirm = 0; Sound.play('bubble'); }
// Beim Fahren und Reiten geht es erst dort weiter, wo genug Boden bis zur nächsten Lücke folgt
function weiter(g) { for (let q; q = G.L.gaps.find(n => n.x0 >= g.x1 && n.x0 - g.x1 < 600);) g = q; return g.x1 + 90; }
function fellIn(p, g) {
  const wet = g.kind === 'water'; Sound.play(wet ? 'splash' : g.kind === 'lava' ? 'boom' : 'hurt'); if (g.kind !== 'void') burst(p.x, g.yb + g.sp, 24, wet ? ['#fff', '#8fe6f5', '#4fc0e8'] : ['#ffd25e', '#ff7a28', '#fff'], { up: 420, v: 220, g: 1100, k: wet ? 'spray' : 'glow' });
  const lag = p.ko > 0; p.inv = 0; p.dash = 0; p.tr = null; if (!(p.stark > 0) && !G.bonus && !lag) p.hp -= .5;      // hineinfallen kostet nur ein halbes Herz
  UI.hud(); const aus = p.hp <= 0; if (aus && !lag) ruhig(); p.inv = 2.6;
  const R = p.rett && !aus && p.rett.x > g.x0 - 20 && p.rett.x < g.x1 ? p.rett : null, br = zuFuss(p) && !aus && !G.bonus && G.P.find(q => q !== p && !q.ko && !q.bub && zuFuss(q) && q.x > p.x - 500);
  if (br) return bubble(p, br.x - 45, br.y - 110, { w: .5, d: 1.6, h: .3, partner: br.i });      // der Bruder holt einen zu sich
  if (R) return bubble(p, R.x + R.w / 2, R.y - 70, { w: .6, d: 1.5, h: .3, auf: R });      // schwimmender Zwischenhalt
  const ride = !['foot', 'boss'].includes(zoneAt(p.x).mode), x = ride ? weiter(g) : p.safe.x;
  // Bei einem tiefen Sturz kann der untere Kamerarand noch oberhalb der Wasserlinie liegen.
  bubble(p, x, ride ? G.L.ground(x, G.t) - 60 : p.safe.y - 50, {
    w: G.bonus ? .35 : .9, d: G.bonus ? 1.2 : 2.5, h: G.bonus ? .1 : .5, ko: aus ? 3.4 : 0, ...(G.L.kor && wet ? {sy:p.y} : {})
  });
}
function respawn(p) { // Herzen leer: zu zweit holt der Bruder einen zurück, sonst rettet jede erreichte Fahne genau einmal
  if (G.tausch && !G.bonus) { wechseln(p); return; }
  const other = G.P.find(q => q !== p && !q.ko && !q.bub), k = G.check; if (!other && G.P.some(q => q !== p && q.bub && q.hp > 0)) { p.ko = .15; return; } if (!other && (!k || k.weg)) { gameOver(); return; }
  p.ko = 0; p.inv = 2.2; p.hurt = 0; p.vx = p.vy = 0;
  if (other) { p.hp = 2; bubble(p, other.x - 40, other.y - 120, { d: 2, h: .4, partner: other.i }); } else { p.ko = 9; blende(p.x, Math.min(p.y, G.cam.y + VH) - 60, () => zurFahne(k)); return; }
  Sound.play('bubble'); UI.hud();
}
function zurFahne(k) { // an der letzten Fahne sanft in einer Blase herunterschweben
  { k.weg = G.t; for (const q of G.P) { q.x = k.x - q.i * 60; q.y = k.y - 300; q.vx = q.vy = 0; q.on = null; q.bub = null; q.mode = zoneAt(q.x).mode; q.trail = []; q.hp = HPM(q); q.inv = 2; q.ko = 0; q.hurt = 0; q.sq = 0; q.st = 0; q.schirm = 0; q.hautweg = 0; q.innen = null; q.safe = { x: k.x, y: k.y }; q.bub = { sx: q.x, sy: k.y - 300, tx: q.x, ty: k.y - 60, d: 1.7, h: .2, t: -.1 }; } bossPause(); G.lava = null; G.zone = null; G.shots = []; G.hail = []; G.buddy && (G.buddy.i = 0); camSnap(); pop(k.x + 60, k.y - 190, 'Letzte Chance!', '#ffe14a', 40); }
  Sound.play('bubble'); UI.hud();
}
function gameOver() { if (G.st !== 'play' || ['sad', 'friend'].includes(G.boss?.st)) return; G.st = 'aus'; let weit = 0; for (const q of G.P) { if (!q.gr || !q.on) { const x = q.x, y = q.y; if (G.L.ground(q.x, G.t) === Infinity) q.x = q.safe.x; q.y = obenauf(q.x, q.y); if (Math.hypot(q.x - x, q.y - y) > 160) weit = 1; } q.vx = q.vy = 0; q.bub = q.on = q.croc = null; q.mode = 'foot'; q.rot = q.rv = q.sq = 0; q.inv = 0; } if (weit) camSnap(); Sound.loop(0, 500); const n = G.halb = Math.floor(G.stars / 2); Save.d.bank += n; Save.put(); [[67, 0], [64, .2], [60, .4], [55, .62]].forEach(([m, d]) => { Sound.tone({ f: hz(m), t: .5, v: .16, type: 'square', lp: 1600, d }); Sound.tone({ f: hz(m - 12), t: .5, v: .14, type: 'triangle', d }); }); UI.aus(); }
const near = (p, e, rx, ry, oy = 0) => Math.abs(p.x - e.x) < rx + p.w && p.y > e.y - ry - oy && p.y - (p.duck ? 56 : p.h) < e.y + oy;
const MAGNET = 120;                                                 // so weit zieht der Sternenmagnet
const STAMPFBAR = ['kiesel', 'wisp', 'knuff', 'wirbel', 'flitz', 'hover', 'wache', 'spuck', 'rumpel', 'hopsi', 'kuller'];
// zwei Bodenwellen, nach links und rechts; stehen sie auf einer Plattform, bleiben sie dort
const WOGE = { grass: 'grass', mud: 'sand', sand: 'sand', asche: 'asche', lava: 'asche', pflaster: 'stein', promenade: 'stein', cloud: 'wolke', bogen: 'wolke', steg: 'holz', tplatz: 'stein', tmarmor: 'stein' }, PLWOGE = { basalt: 'asche', fels: 'stein', balkon: 'stein', wolke: 'wolke', puff: 'wolke' };   // Bodenwelle passend zum Untergrund
function wogen(x, y, weit, v, gut) { const pl = G.near.find(q => !q.gone && !q.T && x > q.x && x < q.x + q.w && Math.abs(oben(q, x) - y) < 14) || null; if (!pl && Math.abs(G.L.raw(x) - y) > 30) return; for (const f of [-1, 1]) G.L.ents.push({ type: 'woge', x: x + f * 26, y, x0: x, y0: y, f, v, weit, pl, gut, hit: new Set() }); }
const LADE = 15;                                                    // Sekunden, bis die Schutzblase wieder da ist
function dritterSprung(p) { p.tj = false; Sound.play('salto'); Sound.play('trick'); p.rot = 0; part({ x: p.x, y: p.y - 4, k: 'ring', r: 10, w: 9, l: .4, c: '#ffe14a' }); burst(p.x, p.y - 20, 16, ['#ff9a1e', '#ffd23e', '#7fe83a', '#fff'], { k: 'star', v: 240 }); }
function stampfStart(p) { p.st = 1; p.hang = .11; p.vy = -90; p.rot = p.rv = 0; p.cut = false; Sound.tone({ f: 700, f2: 160, t: .22, v: .12, type: 'triangle' }); }
function stampfen(p) { // Aufprall: alles in der Nähe bekommt etwas ab
  p.st = 0; Sound.play('boom'); shake(13); p.sq = .4; G.stop = .05; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) part({ x: p.x + s * rand(14, 60), y: p.y - 5, vx: s * rand(200, 840), vy: rand(-150, 0), g: 100, l: .5, r: rand(8, 17), c: pick(['#fff', '#ffe9a0', '#ffd23e']), k: 'puff' }); wogen(p.x, p.y, 380, 470, p);
  for (const e of G.act) { if (e.dead) continue; const dx = Math.abs(e.x - p.x), dy = Math.abs(e.y - p.y); if (STAMPFBAR.includes(e.type) && dx < 170 && dy < 160) treffer(e, p, 9); else if (e.type === 'crate' && dx < 120 && dy < 150) breakCrate(e, p); else if (['cone', 'barrier', 'cactus', 'lavastein', 'sbrett', 'buoy', 'rolle', 'kugel'].includes(e.type) && dx < 280 && dy < 120) { e.dead = 1; Sound.play('crate'); burst(e.x, e.y - 30, 12, ['#fff', '#ffb01f'], { v: 320, up: 150 }); addStars(p, 1); } }
}
function luft(p, dt, max) { // Gleitschirm und Donnerstampfer, solange jemand in der Luft ist
  const pad = p.pad, frei = !p.gr && !p.on && p.dash <= 0 && p.hurt <= 0; if (p.st) { p.hang -= dt; if (p.hang <= 0) { if (p.vy < -91) p.st = 0; else { p.vy = 1350; p.vx *= Math.exp(-9 * dt); } } else p.vy = -90; }
  else if (frei && pad.d && !p.dl && (p.drop || 0) <= 0 && extra(p, 'stampf')) stampfStart(p);
  if (frei && !p.st && (pad.k || pad.kp < .35) && Nacht.bereit(p)) Nacht.start(p); const nass = frei && !p.st && !p.fs && pad.k && Feuer.schweben(p, dt), cape = pad.k && kraft(p.who, 'segel'), schirm = hat(p, 'gleit') && (pad.j || pad.k && (cape || Kraft.jetzt(p) === 'gleit')), auf = frei && !p.st && !p.fs && !nass && p.vy > 0 && zuFuss(p) && (schirm || cape); if (auf) { p.vy = Math.min(p.vy, schirm && cape ? max * .75 : max); if (p.schirm < .1) Sound.hiss({ f: 500, f2: 1400, t: .25, v: .16 }); } p.schirm = lerp(p.schirm, auf ? 1 : 0, 1 - Math.exp(-(auf ? 16 : 22) * dt)); p.dl = pad.d;
}
function jumpFx(p) { dust(p.x, p.y, 5); Sound.play('jump'); p.sq = -.22; }

// Säbeltornado: Pirat, zu Fuß, Power-Taste
function saebel(p) {
  p.wir = 1; p.dash = .5; p.vy = Math.min(p.vy, 0); Sound.hiss({ f: 900, f2: 3200, t: .5, v: .2 }); Sound.tone({ f: 1900, f2: 2600, t: .18, v: .05, type: 'triangle' });
}
// Heldenflug: Superheld, Power-Taste am Boden oder in der Luft. Kurz ausholen, dann im 45-Grad-Winkel bis zur Oberkante des Bildschirms; Gegner auf dem Weg fliegen weg.
const FLUG = 780;
function schwungAb(p, v) { // im richtigen Moment von der Schaukel: weiter und etwas höher
  p.schwung = 1; if (Math.abs(v) > 150) { p.vy *= 1.07; Sound.hiss({ f: 500, f2: 1900, t: .3, v: .2 }); burst(p.x, p.y - 20, 9, ['#fff', '#ffe14a'], { k: 'star', v: 220 }); }
}
function heldenflug(p) {
  p.dj = p.tj = p.gr = false; p.on = null; p.coy = p.duck = p.slide = 0; p.flug = .001; p.dash = 2; p.wir = p.br = 0; p.ziel = Math.min(G.cam.y + 118, p.y - 260); p.rot = p.rv = 0; p.cut = false; p.schirm = 0; p.pad.jp = 9; Sound.play('salto'); Sound.hiss({ f: 260, f2: 2600, t: .75, v: .3 }); Sound.tone({ f: 260, f2: 1040, t: .6, v: .09, type: 'sawtooth', lp: 1800 });
}
function fliegen(p, dt) {
  const vor = p.flug; p.flug += dt; if (p.flug < .13) { p.vx = p.vy = 0; return; }
  if (vor < .13) { shake(4); Sound.play('boom'); part({ x: p.x, y: p.y - 40, k: 'ring', r: 16, w: 13, l: .45, c: '#ffe14a' }); burst(p.x, p.y - 30, 18, ['#ffe14a', '#fff', '#3fb8ff'], { k: 'star', v: 300 }); }
  p.on = null; p.gr = p.dj = false; p.vx = p.f * FLUG; p.vy = -FLUG; p.ghost = 1; if (Math.random() < .8) part({ x: p.x - p.f * rand(20, 70), y: p.y - 50 + rand(10, 60), vx: -p.f * rand(40, 160), vy: rand(40, 160), l: .45, r: rand(3, 7), c: pick(['#ffe14a', '#fff', '#3fb8ff']), k: 'star' });
  if (p.y <= p.ziel || p.flug > 1.1) { p.flug = p.dash = p.nach = 0; p.vx = p.f * 345; p.vy = -230; p.inv = Math.max(p.inv, .25); p.rv = TAU / .5 * p.f; p.rot = 0; }
}
const KRAFTZEIT = 3;                                                // so lange laden Turbo-Sprint und Croc-Wurf (p.dcd) und getrennt davon die Power-Taste (p.kcd) wieder auf; Kreise um Gesicht und Tasten zeigen es (UI.laden)
// Windring: Rückenwind und eine frisch geladene Kraft. Wer alle drei einer Strecke holt, macht das ganze Team kurz unbesiegbar
const RAUSCH = 5;
function rueckenwind(e, p) {
  const n = G.L.ringe.filter(r => r.trio === e.trio && r.done).length; p.boost = .8 + n * .35; p.wind = 1 + n * .4; p.dcd = p.kcd = 0; if (!zuFuss(p) || p.gr && !p.on && p.pad.r !== p.pad.l) p.vx = p.f * Math.max(Math.abs(p.vx), 460 + n * 50);
  for (let i = 0; i < 6 + n * 4; i++) part({ x: p.x + rand(-60, 30), y: p.y - rand(5, 115), vx: -p.f * rand(250, 620), vy: rand(-30, 30), l: rand(.3, .6), r: rand(3, 7), c: pick(WINDFARBE), k: 'glow' });
  for (let i = 0; i < n; i++) Sound.tone({ f: [523, 659, 784][i], t: .22, v: .06, type: 'triangle', at: i * .07 }); pop(e.x, e.y - 90, n < 3 ? `${n}/3` : 'Windrausch!', n < 3 ? '#8ff0ff' : '#ffe14a', n < 3 ? 40 : 54);
  if (n === 3) { for (const q of G.P) if (!q.bub && !q.ko) { q.rausch = q.stark > 0 && !q.rausch ? 0 : 1; q.stark = Math.max(q.stark || 0, RAUSCH); q.starkM = Math.max(q.stark, RAUSCH); part({ x: q.x, y: q.y - 55, k: 'ring', r: 30, w: 16, l: .5, c: '#8ff0ff' }); } Sound.play('jubel'); shake(5); burst(p.x, p.y - 60, 26, WINDFARBE, { k: 'star', v: 420 }); }
  UI.karteZeigen('ringe', .7); UI.hud();
}
function special(p, dt) {
  if (p.dcd > 0 && p.dcd - dt <= 0) { Sound.tone({ f: 880, f2: 1320, t: .12, v: .05, type: 'triangle' }); part({ x: p.x, y: p.y - 55, k: 'ring', r: 24, w: 7, l: .35, c: '#8fd4ff' }); }
  const pad = p.pad; p.dcd -= dt; p.thr -= dt; if (p.kcd > 0 && (p.kcd -= dt) <= 0) { Sound.tone({ f: 660, f2: 990, t: .12, v: .05, type: 'triangle' }); part({ x: p.x, y: p.y - 55, k: 'ring', r: 24, w: 7, l: .35, c: '#d9a6ff' }); } if (pad.sp < .3 && p.dcd <= 0 && !p.hurt && !p.croc && !p.flug) {      // zu früh gedrückt? wird kurz gemerkt
    pad.sp = 9; if (p.who === 'matti') { p.wir = p.bru = p.wsr = 0; p.dash = weit('matti') ? .45 : .3; p.dcd = KRAFTZEIT; p.vy = Math.min(p.vy, 0); Sound.play('dash'); burst(p.x, p.y - 50, 8, ['#fff', '#8fd4ff', '#ffe14a'], { k: 'star', v: 200 }); part({ x: p.x, y: p.y - 50, k: 'ring', r: 14, w: 8, l: .35, c: '#bfe9ff' }); }
    else { p.croc = { x: p.x, y: p.y - 62, f: p.f, t: 0, v: weit('piet') ? 1450 : 940, hit: new Set() }; p.thr = .25; p.dcd = KRAFTZEIT; Sound.play('throw'); }
  }
  const k = p.croc; if (k) { k.t += dt; if (k.t < .42) { k.x += k.f * (k.v * (1 - k.t / .5)) * dt + p.vx * dt * .9; k.y += Math.sin(k.t * 9) * 60 * dt; } else { const dx = p.x - k.x, dy = p.y - 60 - k.y, d = Math.hypot(dx, dy) || 1, v = 620 + (k.t - .42) * 1500; k.x += dx / d * v * dt; k.y += dy / d * v * dt; if (d < Math.max(40, v * dt) || k.t > 1.6) { p.croc = null; Sound.play('land'); } } if (Math.random() < .5) part({ x: k.x, y: k.y, k: 'star', c: pick(['#8fd4ff', '#fff']), r: 4, l: .35 }); }
}

// ---------- Vollbremsung: Sprint und Säbeltornado enden immer vor Wasser und Abgrund ----------
const BREMSWEG = 118;
const brechen = q => { if (q && !q.gone && (q.morsch || q.kind === 'broesel')) q.br = q.morsch || .55; };      // bröckelt nach dem Betreten und kommt später wieder
const leer = (p, x) => G.L.ground(x, G.t) === Infinity && !G.near.some(q => !q.gone && !(q.kind === 'puff' && !q.sol) && !(q.nur && p.innen !== q.nur) && x > q.x - 8 && x < q.x + q.w + 8 && oben(q, x) > p.y - 26 && oben(q, x) < p.y + 60);
const kanteVorn = p => { for (let d = 0; d <= BREMSWEG + 24; d += 6) if (leer(p, p.x + p.f * d)) return Math.max(0, d - 24); return -1; };      // Weg bis zur Kante, -1 = alles frei
function bremsen(p, dt) { // true: steht oder rutscht gerade auf den Hacken
  const pad = p.pad; if (p.dash > 0) p.nach = .34; else p.nach -= dt;
  if (!p.br && p.nach > 0 && p.gr && Math.abs(p.vx) > 370 && p.vx * p.f > 0) { const d = kanteVorn(p); if (d >= 0) { p.br = .001; p.rest = d; p.dash = p.wir = p.nach = 0; p.duck = p.slide = 0; Sound.play('brems'); shake(3); } }
  if (!p.br) return false; const mv = pad.r - pad.l; p.br += dt;
  if (!p.gr || p.hurt > 0 || p.st || pad.d || pad.jp < .14 || p.dash > 0 || mv === -p.f || (p.br > .45 && !mv)) { p.br = 0; p.vx *= .3; return false; }      // springen, umdrehen oder loslassen beendet das Bremsen; wer weiter drückt, bleibt sicher stehen
  const v = p.rest < 1.5 ? 0 : Math.min(880, Math.sqrt(2 * 3300 * p.rest)); p.vx = p.f * v; p.rest -= v * dt; if (v > 60) for (let i = 0; i < 2; i++) { part({ x: p.x + p.f * rand(10, 34), y: p.y - 3, vx: p.f * rand(60, 260), vy: rand(-150, -20), g: 200, l: rand(.3, .55), r: rand(7, 15), c: pick(['#fff', '#efe6d2', '#d9cdb4']), k: 'puff' }); if (G.fr % 2) part({ x: p.x + p.f * 26, y: p.y - 4, vx: p.f * rand(120, 380), vy: rand(-260, -60), g: 900, l: .3, r: 4, c: pick(['#ffe14a', '#ff9a3c']), k: 'glow' }); }
  return true;
}
const RUTSCH = 390;                                                 // Laufen: 345
// Auch die Mitnahme durch eine Plattform endet an Wänden und Kisten.
function schrittX(p, dx) {
  const nx = p.x + dx, d = Math.sign(dx);
  let ok = !wandStopp(p, nx);
  if (d && ok) { const gy = G.L.ground(nx + d * p.w, G.t); if (gy < p.y - 32) { ok = false; } else for (const e of G.solid) if (!e.dead && Math.abs(nx - e.x) < 28 + p.w && p.y > e.y - 50 && p.y - 88 < e.y - 2 && Math.abs(p.x - e.x) > Math.abs(nx - e.x)) { if (p.dash > 0) breakCrate(e, p); else ok = false; } }
  if (ok) p.x = nx; else { p.vx = 0; }
  if (p.x < 30) { p.x = 30; p.vx = 0; } if (G.wallL && p.x < G.wallL) { p.x = G.wallL; p.vx = Math.max(0, p.vx); } if (G.wallR && p.x > G.wallR) { p.x = G.wallR; p.vx = Math.min(0, p.vx); }
}
function traegt(q, p) {
  return !q.gone && !q.dead && (q.kind !== 'puff' || q.sol) && (!q.nur || p.innen === q.nur);
}
// Der Toleranzrand einer Schräge darf den Fuß nicht über der benachbarten
// Dachhälfte tragen. Das gilt beim Überqueren und schon beim ersten Aufsetzen.
function dachteil(q,p) {
  if (q.kind !== 'unsichtbar' || !q.sl || (p.x >= q.x && p.x <= q.x+q.w)) return q;
  const links = p.x < q.x, rand = links ? q.x : q.x+q.w;
  return G.near.find(r => r !== q && r.kind === q.kind && r.sl && traegt(r,p)
    && (links ? r.x+r.w : r.x) === rand && Math.abs(oben(r,rand)-oben(q,rand)) < .01) || q;
}
// Kurz vor dem Aufsetzen den Tastendruck für den Bodensprung aufheben.
// Über einer Lücke oder neben dem Sims muss der Luftsprung sofort reagieren.
function kurzVorLandung(p) {
  if (p.vy <= 0 || p.pad.d || p.pad.jp >= .06) return false;
  const weg = Math.min(24, p.vy * .04), x = p.x + p.vx * .04;
  const nah = y => y >= p.y && y <= p.y + weg;
  if (nah(boden(p, p.y, G.t)) && nah(G.L.ground(x, G.t))) return true;
  for (const q of G.near) {
    if (!traegt(q, p) || (p.drop > 0 && !q.haut)) continue;
    if (Math.min(x, p.x) >= q.x - rd(q) && Math.max(x, p.x) <= q.x + q.w + rd(q) && dachteil(q,p) === q && nah(oben(q, p.x))) return true;
  }
  return G.solid.some(e => !e.dead && Math.max(Math.abs(x - e.x), Math.abs(p.x - e.x)) < 28 + p.w - 4 && nah(e.y - 56));
}
function stepFoot(p, dt) {
  if (G.L.tur && Tuerkei.schritt(p, dt)) return;
  if (G.L.kor && (Korsika.durchflug(p, dt) || Korsika.rutschen(p, dt))) return;
  const fl = flott(p), hh = hoch(p), L = G.L, pad = p.pad, t = G.t, mv = p.hurt > 0 ? 0 : (pad.r - pad.l) * (p.kehr || 1); const eng = p.gr && !p.on && unterWand(p.x, p.y); p.duck = (pad.d || eng) && p.gr && (p.hurt <= 0 || eng); if (eng && !pad.d && !p.slide) p.slide = .01; if (p.duck && p.slide <= 0 && (mv || Math.abs(p.vx) > 220)) p.slide = .01; if (!p.duck) p.slide = 0; else if (p.slide > 0) p.slide += dt;
  Kraft.schritt(p, dt); Nacht.schritt(p, dt); Dino.schritt(p, dt); Feuer.schritt(p, dt); special(p, dt); p.wind = Math.max(0, (p.wind || 0) - dt); if (p.dash <= 0) p.flug = 0;
  // Ein bewusster Absprung hat Vorrang vor der automatischen Kantenbremse.
  // Nur am Boden den Turbo lösen. Salto, Schwung und Aufladezeit bleiben.
  if (p.dash > 0 && !p.flug && p.mode === 'foot' && p.gr && !eng && !p.hurt && pad.jp === 0) {
    p.vx = p.f * (p.wir ? 640 : 880);
    p.dash = p.nach = p.br = 0;
  }
  const br = !p.flug && bremsen(p, dt);
  if (p.dash > 0 && !p.flug && !br) p.vx = p.f * (p.wir ? 640 : 880);
  if (br) p.vy = 0; else if (p.flug) fliegen(p, dt);
  else if (p.fs) Nacht.schwung(p, dt);
  else if (p.dash > 0) { p.dash -= dt; p.vy = 0; p.ph += dt * 6; if (!p.wir && Math.random() < .6) p.ghost = 1; if (p.wir) { if (Math.random() < .7) part({ x: p.x + rand(-60, 60), y: p.y - rand(10, 100), k: 'star', c: pick(['#fff', '#bfe9ff', '#ffe14a']), r: rand(3, 6), l: .35, vx: p.f * rand(-60, 200), vy: rand(-90, 40) }); if (p.dash <= 0) p.wir = 0; } }
  else {
    const slope = p.gr && !p.on ? (L.ground(p.x + 9, t) - L.ground(p.x - 9, t)) / 18 : 0, s = isFinite(slope) ? clamp(slope, -1, 1) : 0, max = 345 * fl * (p.wind > 0 && p.gr && !p.on ? 1.18 : 1) + s * p.f * 60; if (mv && !p.duck) { p.f = mv; const a = p.gr ? 2700 : 2000; if (p.vx * mv < max) p.vx = Math.min(max, p.vx * mv + a * (p.vx * mv < 0 ? 1.7 : 1) * dt) * mv; else p.vx = lerp(p.vx, mv * max, 1 - Math.exp(-(p.schwung && !p.gr ? 1.2 : 6) * dt)); } else { const fr = p.duck ? 420 - Math.abs(s) * 900 : p.gr ? 2600 : 700; if (p.duck && Math.abs(s) > .12) p.vx = clamp(p.vx + s * 1500 * dt, -760, 760); else p.vx = Math.abs(p.vx) < fr * dt ? 0 : p.vx - Math.sign(p.vx) * fr * dt; const rasch = p.duck && ((p.slide > 0 && p.slide < .7) || G.sper.some(q => (q.x - p.x) * p.f > -80 && (q.x - p.x) * p.f < 190)), zu = mv || (rasch ? p.f : 0); if (p.duck && zu && p.hurt <= 0) { const v = (rasch ? RUTSCH : 345) * fl; p.f = zu; if (p.vx * zu < v) p.vx = Math.min(v, Math.max(0, p.vx * zu) + 2700 * dt) * zu; } }      // rutschen: immer etwas schneller als laufen
    p.coy = p.gr ? .12 : p.coy - dt;
    if (pad.jp < .14 && p.hurt <= 0 && !eng) {
      if (p.coy > 0) { if (pad.d && p.on && p.on.kind !== 'schiff' && !p.on.haut && !(p.on.nur && p.on.kind === 'unsichtbar') && !p.on.solid) { p.drop = .22; p.on = null; p.gr = false; p.y += 8; } else { p.vy = -875 * hh; jumpFx(p); if (p.on) { const v = (p.on.dx || 0) / Math.max(dt, .001); p.vx += v * (p.on.pend ? .9 : .5); if (p.on.pend && v * p.f > 90) schwungAb(p, v); } } p.coy = 0; p.gr = false; p.on = null; pad.jp = 9; p.dj = true; p.cut = true; }
      else if (!p.dj && p.tj && !p.gr && !p.st) { p.vy = -1040 * hh; dritterSprung(p); p.rv = -TAU / .4 * p.f; p.cut = true; pad.jp = 9; }
      else if (p.dj && !p.gr && !p.st && !(p.lenk > 0 && (p.fest || p.vy < -300)) && !kurzVorLandung(p)) { p.vy = -770 * hh; p.dj = false; p.tj = hat(p, 'drei'); p.rv = TAU / .42 * p.f; p.rot = 0; p.cut = true; pad.jp = 9; Sound.play('salto'); burst(p.x, p.y - 20, 6, ['#fff', '#ffe9a0'], { k: 'star', v: 150 }); part({ x: p.x, y: p.y - 4, k: 'ring', r: 8, w: 5, l: .3, c: '#fff' }); if (Save.d.hat[p.who] === 'astro') { Sound.hiss({ f: 700, f2: 2600, t: .35, v: .25 }); for (let i = 0; i < 16; i++) part({ x: p.x + rand(-12, 12), y: p.y - 20, vx: rand(-60, 60), vy: rand(180, 520), l: rand(.25, .5), r: rand(5, 11), c: pick(['#ffd25e', '#ff8a2a', '#8fe6ff']), k: 'glow' }); } }
    }
    if (p.cut && !pad.j && !(pad.k && kraft(p.who, 'segel')) && p.vy < -260) { p.vy *= .52; p.cut = false; } p.vy = Math.min(p.vy + (p.vy > 0 ? 2650 : 2300) * dt, 1150);
  }
  luft(p, dt, 165);
  schrittX(p, p.vx * dt);
  vertical(p, dt, true);
  if (L.kor && !Korsika.rutschen(p, 0)) Korsika.fels(p, dt);
}
// Boden unter den Füßen: am Abgrund zählt der ganze Fuß, nicht nur die Körpermitte
function boden(p, py, t) { const L = G.L, g = L.ground(p.x, t); if (g < 1e8) return g; for (const s of [-1, 1]) { const x = p.x + s * FUSS, x2 = p.x + s * 27; let k = L.ground(x, t); if (k === Infinity && L.M[clamp(Math.round(x2 / ST), 0, L.M.length - 1)] === 'cloud') k = L.ground(x2, t); if (k < 1e8 && py <= k + 14) return k; } return Infinity; }
function vertical(p, dt, snap) { // Fallen, Landen, Mitfahren
  const L = G.L, t = G.t, py = p.y, wasGr = p.gr, vy0 = p.vy; p.drop = (p.drop || 0) - dt;
  if (p.on) {
    let q = p.on;
    if (traegt(q, p)) {
      // Erst beide in dasselbe Bezugssystem bringen, dann den Rand prüfen.
      if (q.dx) schrittX(p, q.dx);
      p.on = q = dachteil(q,p);
      if (p.x >= q.x - rd(q) - 2 && p.x <= q.x + q.w + rd(q) + 2) {
        p.y = oben(q, p.x); p.vy = 0; p.gr = true; return;
      }
    }
    p.on = null; p.gr = false;
  }
  p.y += p.vy * dt; p.gr = false; const gy = boden(p, py, t);
  if (p.vy >= 0) {
    let best = null, by = 1e9; for (const q of G.near) { if (!traegt(q, p) || (p.drop > 0 && !q.haut)) continue; const o = oben(q, p.x); if (p.x > q.x - rd(q) && p.x < q.x + q.w + rd(q) && py <= o + 10 + Math.max(0, -(q.dy || 0)) + 6 + Math.abs(q.sl || 0) * 14 && p.y >= o && o < by && dachteil(q,p) === q) { best = q; by = o; } }
    for (const e of G.solid) if (!e.dead && Math.abs(p.x - e.x) < 28 + p.w - 4 && py <= e.y - 56 + 14 && p.y >= e.y - 56 && e.y - 56 < by) { best = e.top || (e.top = { solid: 1, w: 56, dx: 0, get x() { return e.x - 28; }, get y() { return e.y - 56; }, get dead() { return e.dead; } }); by = e.y - 56; }
    if (best && by <= gy) { p.y = by; p.on = best; p.gr = true; } else if (p.y >= gy && p.y < gy + 70 + Math.abs(p.vx) * dt * 2) { p.y = gy; p.gr = true; } else if (snap && wasGr && gy < 1e8 && gy - p.y < 6 + Math.abs(p.vx) * dt * 1.6 && gy > p.y) { p.y = gy; p.gr = true; }
    if (p.gr) { p.schwung = p.kette = 0; if (p.st) stampfen(p); else if (!wasGr && vy0 > 260) { p.sq = clamp(vy0 / 2600, .1, .34); p.land = .09; Sound.play('land'); dust(p.x, p.y, 6); Nacht.landung(p); brechen(p.on); } if (p.on && !p.on.br) brechen(p.on); p.vy = 0; p.dj = true; p.rot = 0; p.rv = 0; if (!p.on && gy < 1e8) { p.sf = (p.sf || 0) + dt; if ((p.sf > .15 || L.kor && Math.abs(p.x - p.safe.x) > 420) && !unterWand(p.x, p.y, 60) && L.ground(p.x - 50, t) < 1e8 && L.ground(p.x + 50, t) < 1e8 && !L.isSea(p.x)) { p.safe = { x: p.x, y: p.y }; p.sf = 0; } } }
  } else for (const e of G.solid) if (!e.dead && Math.abs(p.x - e.x) < 30 && p.y - 104 < e.y - 2 && py - 104 >= e.y - 12) { p.vy = 120; breakCrate(e, p); }
  if (p.vy < 0 && ['foot', 'boss'].includes(p.mode) && gy < 1e8 && unterWand(p.x, p.y)) { p.y = gy; p.vy = 0; p.gr = true; }
  if (gy === Infinity) { const g = L.gaps.find(q => p.x >= q.x0 - 2 && p.x <= q.x1 + 2); if (g) {
    const grenze=L.kor && g.kind==='water' ? g.see+61 : g.yb+(g.kind==='void' ? 330 : 74);
    if(p.y>grenze) fellIn(p,g);
  } } else if (p.y > gy + 90) p.y = gy;
}
function stepRide(p, dt, m) { // Skateboard, Surfbrett, Dromedar, Sandboard; im Bonuslevel schneller und mit höheren Sprüngen
  if (p.loop) return loopFahrt(p, dt); const B = G.bonus;
  untergrund(p, dt, m);
  const L = G.L, t = G.t, pad = p.pad, lead = G.P[0], jet = m === 'surf' && zoneAt(p.x).jet;
  const base = (jet ? 835 : m === 'camel' ? 560 : m === 'surf' ? (G.id === 'atl' && !B ? 550 : 500) : m === 'skate' ? 676 : 520) * (B ? B.tempo : GR().tempo * flott(p)), hh = hoch(p) * (jet ? 1.16 : 1);
  let want = base + (pad.r * 110 - pad.l * 130) * (m === 'skate' ? 1.3 : 1); if (p !== lead) want += clamp((lead.x - 110 - p.x) * 1.4, -220, 260);
  special(p, dt); if (p.dash > 0) { p.dash -= dt; want = Math.max(1000, p.vx); p.vx = lerp(p.vx, want, 1 - Math.exp(-14 * dt)); if (Math.random() < .6) p.ghost = 1; } p.boost = Math.max(0, (p.boost || 0) - dt); const zug = B?.zug || 1; if (p.boost > 0) want += B ? 330 * zug : 240;
  const unten = m === 'skate' && G.sper?.some(q => Math.abs(p.x - q.x) < q.hb + 34 && Math.abs(p.y - q.y) < 60);      // unter dem Haus bleibt man geduckt, auch wenn man loslässt
  p.duck = p.gr && (pad.d || p.duck && unten); p.duckZ = p.duck ? (p.duckZ || 0) + dt : 0; if (p.duck && unten) p.ghost = 1; if (m === 'camel' && G.id === 'tha') ruesselStep(p, dt); if (p.gr) { const s = p.slope || 0; want += B ? clamp(s * 520 * zug, -70, 430 * zug) : clamp(s * 260, -90, 200); if (p.duck) want += B ? m === 'sand' ? 170 : 120 : 60; p.dl = pad.d; p.schirm = 0; } p.vx = lerp(p.vx, want, 1 - Math.exp(-(p.gr ? 2.6 : 1.2) * dt)); p.f = 1; p.coy = p.gr ? .13 : p.coy - dt;
  if (B && ((p.gr && !p.on && (p.gvy || 0) < -250) || (!p.gr && p.sch && p.air < .3))) pad.jp = 9;      // Bonuslevel: Von der Schanze fliegt man immer dieselbe schöne Bahn, die Sprungtaste zählt erst wieder in der Luft
  if (pad.jp < .15) { if (p.coy > 0) { const ab = p.on ? p.on.kind === 'rail' : p.gr && (p.gvy || 0) < -150; p.vy = Math.min(p.gvy || 0, 0) * .45 - (m === 'camel' ? 880 : 850) * hh; jumpFx(p); p.selbst = 1; p.gr = false; p.on = null; p.coy = 0; p.dj = true; pad.jp = 9; if (ab) absprung(p); } else if (p.dj && !p.gr && !p.st) { p.tr = null; p.vy = Math.min(p.vy, 0) * .3 - 720 * hh; p.dj = false; p.tj = false; p.fs = 0; p.rot = 0; p.rv = m === 'camel' ? 0 : TAU / .55; p.trick = p.selbst = 1; pad.jp = 9; Sound.play('salto'); burst(p.x, p.y - 10, 8, ['#fff', '#ffe14a'], { k: 'star', v: 170 }); } }
  const py = p.y, was = p.gr; p.x += p.vx * dt; p.drop = (p.drop || 0) - dt; const gy = L.ground(p.x, t);
  if (p.on) { const q = p.on; if (p.x > q.x + q.w + rd(q) || q.gone) { p.on = null; p.gr = false; p.vy = q.kind === 'rail' ? -120 : 0; p.dj = true; if (q.kind === 'rail' && absprung(p, 1)) p.vy = -640; if (B && q.kind === 'schiff') { p.vy = -780; absprung(p); } if (q.rampe) rampe(p); } else { p.y = oben(q, p.x); p.x += q.dx || 0; p.gvy = p.fs = 0; p.slope = q.sl || 0; if (q.sl) { p.tilt = lerp(p.tilt, Math.atan(q.sl), 1 - Math.exp(-14 * dt)); p.ph += dt * p.vx / 230; if (q.rampe && Math.random() < .6) part({ x: p.x - 40, y: p.y, vx: rand(-200, -60), vy: rand(-120, -10), g: 700, l: .4, r: rand(4, 7), c: '#fff', k: 'spray' }); } if (q.kind === 'rail') { p.grind += dt; if (!q.sl) p.tilt = lerp(p.tilt, 0, 1 - Math.exp(-14 * dt)); if (Math.random() < .7) part({ x: p.x + (m !== 'skate' ? -16 : p.gz === 'nose' ? 4 : p.gz === 'smith' ? -32 : -16), y: p.y, vx: rand(-260, -60), vy: rand(-240, -30), g: 900, l: .35, r: 4, c: pick(['#ffe14a', '#fff', '#ff9a3c']), k: 'glow' }); if (G.fr % 5 === 0) Sound.play('grind'); if (p.grind > .5) { p.grind = 0; addStars(p, 1); } } return; } }
  if (p.gr) { const by = py + (p.gvy || 0) * dt + 1100 * dt * dt; if (gy === Infinity || gy > by + 5) { const ab = (p.gvy || 0) < -200; p.gr = false; p.vy = clamp((p.gvy || 0) * 1.28, B ? -1020 : -760, 500); p.y = py + p.vy * dt; p.dj = true; p.air = 0; p.sch = B && ab ? 1 : 0; if (ab) absprung(p); } else { const nv = (gy - py) / Math.max(dt, .0005); p.gvy = lerp(p.gvy || 0, nv, 1 - Math.exp(-30 * dt)); p.y = gy; } }
  else { p.vy = Math.min(p.vy + (p.vy < 0 && pad.j && !p.sch ? 1750 : 2300) * dt, 1200); luft(p, dt, 230); p.y += p.vy * dt; p.air += dt; if (p.tr) p.tr.t += dt; if (p.vy >= 0) for (const q of G.near) if (!q.gone && p.x > q.x - rd(q) && p.x < q.x + q.w + rd(q) && py <= oben(q, p.x) + (q.kind === 'rail' && m === 'skate' ? FANG : 16) + Math.abs(q.sl || 0) * 16 && p.y >= oben(q, p.x)) { p.on = q; p.y = oben(q, p.x); land(p); if (q.kind === 'rail' && m === 'skate') naechsterGrind(p); break; } if (!p.gr && p.y >= gy) { if (p.y - gy < 90) { p.y = gy; land(p); if (L.isSea(p.x)) { Sound.play('splash'); platsch(p.x, p.y, fahneArt(p.x), 1.05); burst(p.x, p.y, 7, L.lavasee ? ['#ffd25e', '#ff7a28'] : ['#fff', '#aef3ee'], { up: 220, v: 170, g: 900, k: 'spray' }); } } else p.y = gy; } }
  if (gy === Infinity && !p.on) { const g = L.gaps.find(q => p.x >= q.x0 - 2 && p.x <= q.x1 + 2); if (g && p.y > g.yb + 74) return fellIn(p, g); }
  if (p.gr && !p.on) for (const q of G.near) if (q.rampe && p.x > q.x && p.x < q.x + q.w && p.y > oben(q, p.x) && p.y < oben(q, p.x) + 60) { p.on = q; p.y = oben(q, p.x); Sound.play('land'); break; }   // aus der Welle auf die Rampe
  const s = L.ground(p.x + 12, t) - L.ground(p.x - 12, t); p.slope = isFinite(s) ? clamp(s / 24, -1.2, 1.2) : 0; p.tilt = lerp(p.tilt, p.gr ? Math.atan(p.slope) : clamp(p.vy / 2600, -.25, .3), 1 - Math.exp(-14 * dt)); p.k = lerp(p.k, p.duck ? 1 : p.land > 0 ? .8 : .25, 1 - Math.exp(-16 * dt)); p.ph += dt * p.vx / 230;
  p.man = p.gr && !p.on ? Math.max(0, (p.man || 0) - dt) : 0; if (p.gr || p.on) p.sch = 0; if (p === G.P[0]) flugsterne(p, dt);
  if (p.gr && !p.on) { if (m === 'camel') { if (!L.isSea(p.x) && Math.random() < .3) dust(p.x - 20, p.y, 1, 1); } else spur(p, dt); }
}
// Was hinter dem Brett hochfliegt: im Wasser Tropfen, auf der Wiese Gras, auf Sand und Asche Körner. Die Fontäne dazu malt fahne()
function spur(p, dt) {
  const x = p.x - rand(50, 74), art = fahneArt(x); if (!art) return; if (art === 'grasw') return grasFliegt(p, dt); if (Math.random() > dt * 15) return; const nass = art === 'gischt' || art === 'lavag';
  part({ x, y: p.y - 6, vx: p.vx * rand(.02, .25) - 60, vy: rand(-420, -190), g: 1100, l: rand(.45, .75), hinten: 1, ...(nass ? { k: 'spray', c: art === 'lavag' ? '#ffd25e' : '#fff', r: rand(4, 8) } : { k: 'korn', land: 1, asche: art === 'aschw', v: pick([0, 1]), r: rand(.8, 1.5), w: rand(-9, 9) }) });
}
function fahne(c, o, wer, t) { // gemalte Fontäne am Heck des Bretts, vier Bilder im Wechsel
  const x = o.x - 46, y = G.L.ground(x, t), art = o.gr && (o.m === 'surf' || o.m === 'sand') && Math.abs(y - o.y) < 60 && !G.P[0].bub ? fahneArt(x) : null, z = wer.fz = lerp(wer.fz || 0, art ? 1 : 0, art ? .22 : .5); if (!art || z < .1) return;
  let q = 1; if (!['gischt', 'lavag'].includes(art)) { let w = 0; while (w < 108 && !ueberWasser({ x: x - w, k: 'gras' })) w += 12; q = w / 108; if (q < .25) return; }      // Gras und Sand ragen nicht übers Wasser
  const v = Math.abs(G.P[0].vx), s = Math.atan((G.L.ground(x + 10, t) - G.L.ground(x - 10, t)) / 20); put(c, art, x, y + 5, (Math.floor(t * 11) * 3 + (wer.who === 'piet' ? 2 : 0)) % 4, q * z * (.76 + .4 * sat((v - 350) / 700)), 1, isFinite(s) ? s * .8 : 0);
}
// Das Brett reißt auf der Wiese Grasbüschel, Halme und Erdklümpchen hoch
function grasFliegt(p, dt, n = dt * 11) {
  for (n = Math.floor(n + Math.random()); n > 0; n--) { const v = pick([0, 1, 2, 3, 3, 4, 4, 5]); let x = p.x - rand(38, 62); if (ueberWasser({ x, k: 'gras' })) x = p.x - rand(0, 14); part({ x, y: p.y - 4, vx: p.vx * rand(.04, .3), vy: rand(-430, -170) + Math.min(0, (p.gvy || 0) * .5), g: 1050, l: rand(.5, .85), r: rand(.85, 1.45) * (v === 5 ? .8 : 1), v, k: 'gras', land: 1, hinten: 1, a: rand(-.6, .6), w: rand(-9, 9) }); }
}
// Auf dem Wasser wird gesurft, an Land auf dem Sandboard gerutscht. Der Elefant läuft nicht auf dem Wasser, sondern watet darin.
const WATEN = 46;
function untergrund(p, dt, m) {
  const L = G.L, nass = L.isSea(p.x) ? 1 : L.raw(p.x) === Infinity ? p.nass || 0 : 0;
  if (p.nass !== undefined && nass !== p.nass && p.gr && !p.on && (m === 'surf' || m === 'sand')) nass && platsch(p.x + 14, p.y, fahneArt(p.x + 14), .7);
  if (p.nass && !nass && p.gr && m !== 'camel' && L.M[clamp(Math.round(p.x / ST), 0, L.M.length - 1)] === 'grass') grasFliegt(p, dt, 5);
  if (p.nass === undefined || m === 'camel' || p.gr) p.nass = nass; p.wade = lerp(p.wade || 0, m === 'camel' && G.id === 'tha' && nass ? WATEN : 0, 1 - Math.exp(-7 * dt));
  if (p.wade > 20 && p.gr && Math.random() < .5) part({ x: p.x + rand(34, 62), y: p.y + 2, vx: rand(-10, 160), vy: rand(-260, -90), g: 800, l: .5, r: rand(4, 8), c: '#fff', k: 'spray' });
}
// Jeder zweite Sprung über eine Rampe oder von einer Stange wird zum Trick, reihum immer ein anderer. Matti und Piet fangen verschieden an.
const TRICKNAME = { kick: 'Kickflip', method: 'Method', dreh: '360', christ: 'Christ Air', grab: 'Nosegrab', airwalk: 'Airwalk', back: 'Backflip', heel: 'Heelflip' }, GRINDNAME = { g50: '5-0', slide: 'Boardslide', nose: 'Nosegrind', smith: 'Smith', '': '50-50' };
function naechsterTrick(p, T) {
  const L = Object.keys(TRICKNAME).filter(a => (LUFT[figKey(p.who)] || !LUFTB[a]) && (T > .8 || !['back', 'christ'].includes(a))); const neu = L.filter(a => !p.tset?.has(a)), M = neu.length ? neu : L; let a; p.tn = p.tn ?? p.i * 3; do a = M[p.tn++ % M.length]; while (a === p.ta && M.length > 1); return p.ta = a;      // noch nicht gelandete Tricks zuerst
}
function trickFertig(p) {      // Name und Sterne; wer in einem Level alle Tricks gezeigt hat, bekommt einmal mehr
  const a = p.tr.a, S = p.tset = p.tset || new Set(); S.add(a); addStars(p, 3); pop(p.x, p.y - 150, (p.mode === 'skate' ? TRICKNAME[a] + ' ' : '') + '+3', '#ffe14a', 40); Sound.play('trick');
  if (p.mode === 'skate' && !p.alle && S.size >= Object.keys(TRICKNAME).filter(a => LUFT[figKey(p.who)] || !LUFTB[a]).length) { p.alle = 1; addStars(p, 10); pop(p.x, p.y - 215, 'Alle Tricks! +10', '#8ff0ff', 52); Sound.play('win'); }
}
function absprung(p, stange) {
  if (p.mode !== 'skate' && p.mode !== 'sand') return false; p.spr = (p.spr || 0) + 1; if (p.spr % 2 && !G.bonus) return false;
  let x = p.x, y = p.y, v = stange ? -640 : p.vy, T = 0; while (T < 1.4) { T += .03; v += (v < 0 && p.pad.j ? 1750 : 2300) * .03; x += p.vx * .03; y += v * .03; if (v > 0 && (y >= G.L.ground(x, G.t) || G.L.plats.some(q => !q.gone && x > q.x && x < q.x + q.w && y >= oben(q, x) && y - v * .03 <= oben(q, x) + 4))) break; }     // so lange ist man etwa in der Luft
  if (G.bonus) { if (T < .5) return false; if (p.mode === 'sand') { p.rot = 0; p.rv = (p.spr % 2 ? -1 : 1) * TAU / clamp(T * .8, .45, 1.1); p.trick = 1; Sound.play('salto'); return true; } p.spr += p.spr % 2; }
  p.tr = { a: p.mode === 'skate' ? naechsterTrick(p, T) : p.spr % 4 === 2 ? 'kick' : 'dreh', t: 0, d: clamp(T * .94, .55, 1.05) }; Sound.play('trick'); return true;
}
// Auf jeder Stange ein anderer Grind; er bleibt bis zum Ende der Stange
function naechsterGrind(p) { const L = Object.keys(GRINDNAME).filter(a => LUFT[figKey(p.who)] || !LUFTB[a]); p.gn = (p.gn ?? p.i * 2 - 1) + 1; p.gz = L[p.gn % L.length]; p.sq = .14; pop(p.x, p.y - 165, GRINDNAME[p.gz] + '!', '#8ff0ff', 30); }
function rampe(p) { p.vy = -1100; p.trick = 0; p.air = .2; p.boost = .7; Sound.play('boing'); Sound.play('trick'); shake(5); burst(p.x, p.y, 20, ['#ffd23e', '#ff7a2e', '#8ff0ff', '#fff'], { k: 'star', v: 340 }); }
function land(p) { p.gr = true; if (G.bonus) { if (G.L.knapp && !(p.selbst && p.blauS)) { p.tr = null; p.trick = p.air = 0; } if (p.selbst && !p.blauS && G.L.bk) G.L.bk = 0; p.selbst = p.blauS = 0; }      // im Skatepark zählen Tricks nur nach eigenem Sprung mit blauem Stern; ein Sprung ohne blauen Stern beendet die Kette
  if (!p.on && ['surf', 'sand'].includes(p.mode) && ![-110, 0, 110].some(d => G.L.isSea(p.x + d))) platsch(p.x, p.y, fahneArt(p.x), .8); p.schirm = 0; if (p.st) stampfen(p); p.gvy = 0; p.sq = .18; p.land = .16; Sound.play('land'); if (p.on?.kind === 'rail') burst(p.x, p.y, 7, ['#ffe14a', '#fff', '#ff9a3c'], { v: 260, k: 'glow' }); else dust(p.x, p.y, 6); if (p.tr && p.tr.t > p.tr.d * .7) { trickFertig(p); if (!p.on && p.mode === 'skate') p.man = .75; } else if (p.trick && Math.abs(p.rot) < .01 || (p.trick && p.rv === 0)) { addStars(p, 3); pop(p.x, p.y - 150, '+3', '#ffe14a', 40); Sound.play('trick'); } else if (p.air > 1.05) { addStars(p, 2); pop(p.x, p.y - 150, '+2', '#8ff0ff', 30); } p.trick = 0; p.tr = null; p.air = 0; p.rot = 0; p.rv = 0; p.dj = true; p.grind = 0; }
function stepKite(p, dt) { // Springen halten = steigen, loslassen = gleiten, runter = Sturzflug
  if (zoneAt(p.x).schirm) return Lanzarote.flug(p, dt);
  const L = G.L, pad = p.pad, lead = G.P[0]; let want = 385 * (G.bonus ? G.bonus.tempo : flott(p)) + pad.r * 110 - pad.l * 120; if (p !== lead) want += clamp((lead.x - 130 - p.x) * 1.4, -200, 220); special(p, dt); if (p.dash > 0) { p.dash -= dt; want = 900; p.vx = lerp(p.vx, 900, 1 - Math.exp(-12 * dt)); if (Math.random() < .5) p.ghost = 1; } p.boost = Math.max(0, (p.boost || 0) - dt); if (p.boost > 0) want += 230;
  p.vx = lerp(p.vx, want, 1 - Math.exp(-3 * dt)); if (pad.jp < .1) { pad.jp = 9; p.vy = Math.min(p.vy, G.bonus ? -110 : -190); Sound.tone({ f: 300, f2: 460, t: .2, v: .05, type: 'sine' }); }
  const auf = pad.j && p.dash <= 0, ab = pad.d && !auf; p.vy = lerp(p.vy, p.dash > 0 ? 0 : auf ? G.bonus ? -460 : -500 : ab ? 620 : G.bonus ? 265 : 205, 1 - Math.exp(-(auf ? 5 : ab ? 5.5 : 2.3) * dt)); p.x += p.vx * dt; p.y += p.vy * dt; p.f = 1; p.on = null;
  const gy = L.ground(p.x, G.t), top = gy - (G.bonus ? 715 : 860); if (p.y < top + 70 && p.vy < 0) p.vy *= Math.exp(-9 * dt * (1 - sat((p.y - top) / 70))); if (p.y < top) p.y = top; if (p.y > gy - 2) { p.y = gy - 2; p.vy = -330; Sound.play('splash'); if (L.isSea(p.x)) platsch(p.x, p.y, 'gischt', .8); burst(p.x, p.y, 6, ['#fff'], { up: 180, v: 120, g: 800, k: 'spray' }); }
  if (auf && Math.random() < dt * 16) part({ x: p.x + rand(-50, 40), y: p.y + 20, vy: 160, l: .5, r: rand(3, 6), c: '#fff', k: 'puff' });
  p.gr = false; p.dj = false; p.tilt = lerp(p.tilt, clamp(p.vy / 1100, -.34, .4), 1 - Math.exp(-7 * dt)); p.rot = 0;
  const kx = p.x + 124 + Math.max(0, p.vy) * .10 + Math.min(0, p.vy) * .05 + Math.sin(G.t * 1.7) * 12, ky = p.y - 292 + Math.max(0, p.vy) * .15 + Math.cos(G.t * 2.3) * 10; p.kx = p.kx ? lerp(p.kx, kx, 1 - Math.exp(-16 * dt)) : kx; p.ky = p.ky ? lerp(p.ky, ky, 1 - Math.exp(-11 * dt)) : ky;
}
function schildLaden(p,dt) {
  if (p.lade > 0 && (p.lade -= dt) <= 0) {
    p.lade = 0; p.blase = 1; Sound.play('bubble');
    if (!G.bonus?.dive) part({ x: p.x, y: p.y - 55, k: 'ring', r: 50, w: 5, l: .4, c: '#bfeaff' });
  }
}
function stepPlayer(p, dt) {
  p.inv -= dt; p.stark = Math.max(0, p.stark - dt); p.land -= dt; p.hurt = Math.max(0, p.hurt - dt); p.sq = lerp(p.sq, 0, 1 - Math.exp(-13 * dt)); if (p.rv) { p.rot += p.rv * dt; if (Math.abs(p.rot) >= TAU) { p.rot = 0; p.rv = 0; } }
  if (p.ko > 0) { // ausruhen: liegen, durchatmen, dann geht es weiter
    const vor = p.ko; p.ko -= dt; if (p.ko > 8) return; p.vy += 2000 * dt; p.x += p.vx * dt;
    if (['foot', 'boss'].includes(p.mode)) vertical(p, dt, true); else { p.y += p.vy * dt; const g = G.L.ground(p.x, G.t); p.gr = p.y >= g - 8 && p.vy >= 0; if (p.gr) { p.y = g; p.vy = 0; } else if (g === Infinity) { const q = G.L.gaps.find(q => p.x >= q.x0 - 2 && p.x <= q.x1 + 2); if (q && p.y > q.yb + 74) fellIn(p, q); } }
    if (p.bub) return; if (p.gr) { p.vx *= Math.exp(-9 * dt); p.sq = Math.sin(G.t * 2.4) * .035; } if (vor > 1 && p.ko <= 1) { Sound.play('heart'); burst(p.x, p.y - 40, 14, ['#ffe14a', '#fff', '#ff9ab0'], { k: 'star', v: 210 }); } if (p.ko <= 0) respawn(p); return;
  }
  if (p.wurf) { if (G.st === 'play') wurfSchritt(p, dt); return; }
  if (p.bub) {
    const b = p.bub, ziel = G.P[b.partner];
    // Bis zur Ankunft dem fahrenden Partner folgen. Ein fester Zielpunkt
    // läge im Drachenflug bereits wieder hinter dem linken Bildrand.
    if (ziel && !ziel.bub && !ziel.ko) {
      const fuss = zuFuss(ziel);
      b.tx = fuss ? festland(ziel.x - 45) : ziel.x - 45;
      if (Math.abs(b.tx - ziel.x) > 160) b.tx = ziel.x;
      b.ty = Math.min(ziel.y - (fuss ? 110 : 48), G.L.ground(b.tx, G.t) - 48);
      p.innen = ziel.innen;
    }
    if (b.auf) { b.tx = b.auf.x + b.auf.w / 2; b.ty = b.auf.y - 70; }
    b.t += dt / (b.d || 1.15); const e = ease(sat(b.t)); p.x = lerp(b.sx, b.tx, e); p.y = lerp(b.sy, b.ty, e) - Math.sin(e * Math.PI) * 120 + (b.w || b.h ? Math.sin(G.t * 3.2) * 7 : 0); if (b.t >= 1 + (b.h || 0) / (b.d || 1.15)) { p.bub = null; p.inv = Math.max(p.inv, b.h ? 2.4 : 1.4); p.ko = b.ko || 0; p.mode = zoneAt(p.x).mode; p.gr = false; p.vx = zuFuss(p) || p.ko ? 0 : (ziel?.vx || 420); if (ziel?.bahn && !p.ko) p.bahn = { ...ziel.bahn, s: Math.max(0, ziel.bahn.s - 130), h: 0, vh: 0 }; Sound.play('pop'); burst(p.x, p.y - 50, 10, ['#fff', '#bfeaff'], { v: 200, k: 'spray' }); } return; }
  if (G.st === 'win') { p.br = p.wir = p.flug = 0; p.fs = p.fd = null; p.vx = lerp(p.vx, 0, 1 - Math.exp(-6 * dt)); if (G.L.raw(p.x + p.vx * dt * 8) < 1e8 && Math.abs(G.L.raw(p.x + p.vx * dt * 4) - G.L.raw(p.x)) < 20) p.x += p.vx * dt; if (p.gr) p.ph += Math.abs(p.vx) * dt / 128 / SIZE[p.who]; p.mode = 'foot'; p.dash = 0; vertical(p, dt, true); if (!p.gr) p.vy += 2300 * dt; else if (G.winT > .5 + p.i * .25) { p.vy = -560; p.gr = false; p.on = null; } return; }
  let m = zoneAt(p.x).mode; if (p.mode === 'foot' && p.landung && p.landung.art === 'matte') m = 'foot';      // nach dem letzten Sprung bleibt das Brett unter dem Arm
  if (m !== p.mode) { enterMode(p, m); p.mode = m; } schildLaden(p,dt);
  if (m === 'foot' || m === 'boss') { p.tilt = lerp(p.tilt, 0, .2); stepFoot(p, dt); if (!p.bach && p.gr && Math.abs(p.vx) > 30) { p.ph += Math.abs(p.vx) * dt / (Math.abs(p.vx) > 170 ? 128 : 88) / SIZE[p.who]; const h = Math.floor(p.ph * 2); if (h !== p.lh && Math.abs(p.vx) > 280) dust(p.x - p.f * 12, p.y, 1, p.f); p.lh = h; } p.idle = p.gr && Math.abs(p.vx) < 20 ? p.idle + dt : 0; }
  else if (m === 'kite') stepKite(p, dt); else stepRide(p, dt, m);
}
function enterMode(p, m) {
  p.br = p.wir = p.flug = p.dash = 0; p.fs = p.fd = null; p.hl = p.bru = p.swz = p.wsr = 0; p.wade = 0; p.nass = undefined; p.on = null; p.tr = null; p.st = 0; p.schirm = 0; p.duck = 0; p.trick = 0; p.air = 0; p.rot = p.rv = 0; p.kx = 0;
  if (m === 'foot' || m === 'boss') { if (p.mode === 'kite') p.vy = -200; if (!zuFuss(p)) { burst(p.x, p.y - 40, 18, ['#ffe14a', '#fff', '#8ff0ff'], { k: 'star', v: 320 }); for (let i = 0; i < 6; i++) part({ x: p.x + rand(-50, 50), y: p.y - rand(10, 60), vx: rand(-60, 60), vy: rand(-70, -10), l: .5, r: rand(9, 16), c: '#fff', k: 'puff' }); Sound.play('trick'); } return; }
  if (m === 'surf' && zoneAt(p.x).jet) {
    // Am Ufer direkt aufs Wasser gleiten. Beim Hineinspringen bleibt die Flugbahn erhalten.
    p.vx = Math.max(650, p.vx); p.gvy = p.slope = p.tilt = 0;
    if (p.gr) { p.vy = 0; p.y = G.L.ground(p.x, G.t); Sound.play('splash'); }
    return;
  }
  if (m === 'kite') { p.vy = zoneAt(p.x).schirm ? -260 : -520; Sound.play('trick'); } else { p.vy = -520; p.gr = false; Sound.play('trick'); } burst(p.x, p.y - 40, 18, ['#ffe14a', '#fff', '#8ff0ff'], { k: 'star', v: 320 }); }
function addStars(p, n) { if (G.st !== 'play') return; G.stars += n; UI.hud(); }

// ---------- Darstellung der Spieler ----------
function poseOf(p) {
  p.dz = p.duck ? p.dz ?? G.t + p.i : undefined;
  const o = { ele: p.mode === 'camel' && G.id === 'tha', spritzt: p.ruessel?.t > 0, who: p.who, x: p.x, y: p.y, f: p.f, ph: p.ph, rot: p.rot, tilt: p.tilt, k: p.k, sx: (1 + p.sq * .6) * (p.kl || 1), sy: (1 - p.sq) * (p.kl || 1), t: G.t + p.i, cv: ['foot', 'boss'].includes(p.mode) ? Math.abs(p.vx) / 380 : .95, cvy: p.gr ? 0 : p.vy / 900, m: p.mode === 'surf' || p.mode === 'sand' ? (p.nass || zoneAt(p.x).jet ? 'surf' : 'sand') : p.mode, jet: p.mode === 'surf' && zoneAt(p.x).jet, wade: p.mode === 'camel' ? p.wade || 0 : 0, sch: p.schirm, cape: kraft(p.who, 'segel'), gr: p.gr && !p.on, tr: p.tr && p.tr.t < p.tr.d ? { a: p.tr.a, u: p.tr.t / p.tr.d } : null, gz: p.mode === 'skate' && p.on?.kind === 'rail' ? p.gz : '', man: p.gr && !p.on && !p.duck && p.man > 0, kx: p.kx - p.x, ky: p.ky - p.y, segler: p.mode === 'kite' && zoneAt(p.x).schirm, teppich: p.mode === 'kite' && zoneAt(p.x).teppich, an: 'idle', lu: !p.gr && !p.on, du: !!p.duck, dz: p.dz, la: p.land > 0 };
  if (p.kopf != null) { o.kopf = p.kopf; o.sx = p.kl || 1; return o; }
  if (p.wurf) return wurfPose(p, o);
  if (p.kran || p.bahn?.b.art === 'seil') { o.an = 'gleit'; o.m = 'foot'; return o; }
  if (G.st === 'aus') o.an = 'ko'; else if (p.ko > 0) o.an = p.gr ? 'ko' : 'hurt'; else if (p.bub) { o.an = 'land'; o.bub = 1; o.m = 'foot'; o.tilt = Math.sin(G.t * 3) * .1; } else if (p.mode === 'kite') o.an = 'kite'; else if (p.mode === 'skate' || p.mode === 'surf' || p.mode === 'sand') { o.an = p.rv ? 'salto' : p.hurt > 0 ? 'hurt' : 'board'; if (!p.gr && !p.on) o.k = .75; } else if (p.mode === 'camel') { o.an = 'ride'; }
  else if (G.st === 'win') o.an = p.gr ? Math.abs(p.vx) > 90 ? 'run' : 'idle' : 'win'; else if (p.bach && !p.rv) o.an = 'slide'; else if (p.hurt > 0) o.an = 'hurt'; else if (p.flug) { o.an = 'flug'; o.fl = p.flug; } else if (p.fs) { o.an = 'schwung'; o.fw = p.fs.a ?? -1; o.fa = [p.fs.x, p.fs.y]; o.f = p.fs.f; } else if (p.bru) { o.an = 'bruell'; o.bt = p.bru; } else if (p.swz) { o.an = 'schwanz'; o.bt = p.swz; } else if (p.wsr) { o.an = 'strahl'; o.wt = p.wsr; } else if (p.dus > 0) { o.an = 'duese'; o.wt = Feuer.tief(p); } else if (p.hl && !p.fd) { o.an = 'helden'; o.hl = p.hl; } else if (p.fd) o.an = 'schuss'; else if (p.wir && p.dash > 0) { o.an = 'wirbel'; o.wir = 1; } else if (p.dash > 0) o.an = 'dash'; else if (p.br && p.br < 1.3) { o.an = 'brems'; o.br = p.br; } else if (p.st) o.an = 'duck'; else if (p.schirm > .3) o.an = o.cape ? 'segel' : 'gleit'; else if (p.sturz) { o.an = p.rv || p.durch ? 'salto' : 'top'; o.tilt = clamp(p.vx / 1500, -.3, .3); } else if (!p.gr) o.an = p.rv ? 'salto' : p.fsprung > 0 ? 'los' : p.vy < -180 ? 'up' : p.vy < 180 ? 'top' : 'down'; else if (p.duck) o.an = p.slide > 0 && Math.abs(p.vx) > 60 ? 'slide' : 'duck'; else if (p.thr > 0) o.an = 'throw'; else if (Math.abs(p.vx) > 170) o.an = 'run'; else if (Math.abs(p.vx) > 24) o.an = 'walk'; else if (p.land > 0) o.an = 'land'; else if (p.sinn > .35) o.an = 'alarm';
  { const z = G.t - (p.dusch ?? -9); if (z < 1.7 && p.gr && !p.bub && !p.ko) { if (Math.random() < .3) part({ x: p.x + rand(-26, 26), y: p.y - rand(30, 110), vx: rand(-90, 90), vy: rand(-90, 20), g: 800, l: .45, r: rand(2, 5), c: '#8fe6f5', k: 'spray' }); if (['idle', 'walk', 'land'].includes(o.an) && p.mode === 'foot') { if (z < .7) { o.an = 'duck'; o.dz = G.t; o.sy = .94 + .03 * Math.sin(G.t * 40); } else { o.an = 'idle'; o.tilt = Math.sin(z * 46) * .1 * (1.7 - z); } } } }      // geduscht: erst einziehen, dann schütteln
  return o;
}
function drawActor(c, o, a = 1) {
  const z = SIZE[o.who]; c.save(); c.globalAlpha *= a; c.translate(o.x, o.y); c.scale(z, z); if (o.kopf != null) { put(c, o.who === 'matti' ? 'tkm' : 'tkp', 0, 0, o.kopf, o.sx, o.f || 1); c.restore(); return; }
  const h = { ...o, x: 0, y: 0, a: undefined }; if (a < 1) h.a = a;
  if (o.an === 'flug' && o.fl >= .13 && a === 1) { const f = o.f || 1, s = Math.min(1, (o.fl - .13) * 7); put(c, 'heldschweif', -f * 62, 10, Math.floor(o.t * 14) & 1, s, f, -f * Math.PI / 4); }
  if (o.wir) put(c, 'schwung', 0, 4, Math.floor(o.t * 20) % 3, 1, o.f || 1);
  if (o.m === 'surf' && o.jet) jetBild(c, o, h);
  else if (o.m === 'surf') { // Figur samt Brett ist ein Bild
    c.rotate((o.tilt || 0) + .09); if (o.an === 'salto') { c.translate(0, -46); c.rotate(o.rot); c.translate(0, 46); } h.an = 'surf'; drawHero(c, o.who, { ...h, tilt: 0, rot: 0, y: 6 }); }
  else if (o.m === 'skate' || o.m === 'sand') { c.rotate(o.tilt || 0); const n = o.m === 'sand' ? 'gleiter' : 'board', by = -4, lift = o.m === 'sand' ? -11 : -17; h.an = h.an === 'hurt' ? 'hurt' : 'skate'; if (o.an === 'board' && !o.tr && (LUFTB[o.gz] || o.man)) { if (!o.gz) c.rotate(Math.sin(o.t * 9) * .05); if (luftBild(c, o.who, o.gz || 'manual')) { c.restore(); return; } } if (o.gz && !LUFTB[o.gz] && o.an === 'board') { c.rotate(Math.sin(o.t * 7) * .035); if (grindBild(c, o.who, GRINDS[o.gz] + (Math.sin(o.t * 9) > 0 ? 1 : 0))) { c.restore(); return; } } if (o.du && o.m === 'skate' && o.an === 'board' && !o.tr) { c.save(); c.translate(-6, Save.d.hat[o.who] === 'batman' ? -13 : -3); c.rotate(.36); c.scale(.9, .9); const da = grindBild(c, o.who, GRINDS.grab); c.restore(); if (da) { c.restore(); return; } }      // tiefe Hocke mit Griff ans Brett
     if (o.tr && o.an === 'board') trickBild(c, o.who, o.tr, o.t); else if (o.m === 'skate' && brettBild(c, o.who, { ...o, a: h.a })); else { if (o.an === 'salto') { c.translate(0, -54); c.rotate(o.rot); c.translate(0, 54); } else if (o.du && h.an === 'skate') { h.an = 'duck'; h.sx = 1.05; h.sy = .88; } put(c, n, 0, by, brettV(o.who)); drawHero(c, o.who, { ...h, rot: 0, tilt: 0, y: lift }); } }
  else if (o.m === 'camel') { if (o.wade) c.translate(0, o.wade / z); c.rotate((o.tilt || 0) * .7); const bat = Save.d.hat[o.who] === 'batman', n = o.ele ? 6 : 8, ef = o.spritzt ? 8 : o.gr ? Math.floor((o.ph - Math.floor(o.ph)) * n) : 3; if (o.ele) { if (o.gr && Math.abs(o.v || 0) > 40) { c.translate(0, Math.sin(o.ph * TAU) * 2.5); c.rotate(Math.sin(o.ph * TAU + .8) * .02); } put(c, 'ele', 0, 0, ef); } else drawCamel(c, o.ph, !o.gr, o.v || 0); drawHero(c, o.who, { ...h, tilt: 0, x: bat ? -14 : 0, y: (o.ele ? -([123, 117, 122, 120, 120, 122][ef] ?? 120) : -108) + (bat ? 27 : 0) }); }
  else if (o.m === 'kite' && o.segler) Lanzarote.figur(c, o, h);
  else if (o.m === 'kite' && o.teppich) teppichFigur(c, o, h);
  else if (o.m === 'kite') { // Drachen, zwei kräftige Leinen, Lenkstange in den Händen
    const X = o.kx / z, Y = o.ky / z, le = -.62 + (o.tilt || 0) * .7, Q = kiteHand(o.who, le), H = Q[0], an = Math.atan2(Y - H[1], X - H[0]), st = Q[1] ?? (an + Math.PI / 2) * .5, hb = Q[2] || 25, T = [], kr = .32 + (o.tilt || 0) * .9, v = o.who === 'piet' ? 1 : 0, am = (x, y) => [X + Math.cos(kr) * x - Math.sin(kr) * y, Y + Math.sin(kr) * x + Math.cos(kr) * y], [sx, sy] = am(1, 66);      // am: Punkt auf dem gedrehten Drachen, sx/sy seine untere Spitze
    const teil = (n, w, x, y, r, f = 1) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(f, 1); put(c, n, 0, 0, w); c.restore(); };
    for (let i = 0; i < 15; i++) T.push([sx - i * 13, sy + i * 5 + Math.sin(o.t * 7 - i * .55) * i * 1.5]);      // Schwanz: drei Bänder, Schleifen an den Knoten, Quaste am Ende
    const ri = (a, b) => Math.atan2(T[a][1] - T[b][1], T[a][0] - T[b][0]); teil('quast', v, ...T[14], ri(12, 14) + Math.PI / 2 - .35); for (const k of [8, 4, 0]) teil('band', v, ...T[k], ri(k, k + 6), -1); [[0, 1 + v], [4, 0], [8, 2 - v], [14, 0]].forEach(([k, n]) => teil('schl', n, ...T[k], Math.sin(o.t * 6 - k) * .22));
    drawHero(c, o.who, { ...h, tilt: 0, lean: le }); put(c, 'dra', X, Y, v, 1, 1, kr);
    // Je Seite teilt sich die Leine kurz unter dem Drachen an einem Ring: ein Schenkel zum silbernen Gelenk am Flügel, einer zur Spitze unten
    for (const [s, q] of [[-1, '#ffffff'], [1, '#ffe14a']]) {
      const [x0, y0] = [H[0] + Math.cos(st) * hb * s, H[1] + Math.sin(st) * hb * s], [ax, ay] = am(s * 56, -26), [tx, ty] = am(1, 62), rx = lerp((ax + tx) / 2, x0, .36), ry = lerp((ay + ty) / 2, y0, .36), mx = (x0 + rx) / 2 + Math.sin(o.t * 9 + s) * 1.5, my = (y0 + ry) / 2 + 4;
      for (const [w, cc] of [[4.2, INK], [1.9, q]]) { c.strokeStyle = cc; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(ax, ay); c.lineTo(rx, ry); c.lineTo(tx, ty); c.moveTo(rx, ry); c.quadraticCurveTo(mx, my, x0, y0); c.stroke(); } toon(c, [[el(rx, ry, 3.4), '#e8edf6']], 2);
    }
    const hut = Save.d.hat[o.who]; teil('lenk', 0, H[0], H[1], st, hb / 25);
    for (const k of Q[3] || [-6.5, 6.5]) toon(c, [[el(H[0] + Math.cos(st) * k, H[1] + Math.sin(st) * k, Q[3] ? 6.4 : 5.4), hut === 'batman' || hut === 'nacht' ? '#39404f' : hut === 'dino' ? DINO[o.who][0] : hut === 'feuer' ? o.who === 'matti' ? '#e2201c' : '#ffc21a' : hut === 'knight' ? '#c9d0dc' : '#ffb86c']], 2.4);      // Faust um die Stange
  } else { if (o.an === 'schwung' && o.fa) Nacht.faden(c, o); if (o.an === 'strahl' || o.an === 'duese') Feuer.bild(c, o); drawHero(c, o.who, h); if (o.an === 'bruell') Dino.wellen(c, o); if (o.wir) { c.globalAlpha *= .6; put(c, 'schwung', 0, 4, (Math.floor(o.t * 20) + 1) % 3, 1, -(o.f || 1)); } }
  if (o.sch > .05 && !o.cape) { const s = o.sch, X = GRIFF[0] * (o.f || 1), Y = GRIFF[1] - 48 - 10 * s, w = 1.75 * s; for (const x of [-1, 1]) { ln(c, INK, 4.4, X + x * 13, GRIFF[1], X + x * 47 * s, Y + 4); ln(c, '#f4f6fb', 1.8, X + x * 13, GRIFF[1], X + x * 47 * s, Y + 4); } ln(c, INK, 8, X - 15, GRIFF[1], X + 15, GRIFF[1]); ln(c, '#e8edf6', 4, X - 14, GRIFF[1], X + 14, GRIFF[1]); put(c, 'sp_schirm', X, Y, 0, w, 1, Math.sin(o.t * 4) * .06); }
  if (o.bub) { const r = 74 + Math.sin(o.t * 6) * 3; c.globalAlpha = 1; c.fillStyle = 'rgba(190,235,255,.28)'; c.fill(el(0, -44, r)); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 4; c.stroke(el(0, -44, r)); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(el(-r * .42, -44 - r * .5, 13, 7, -.7)); }
  c.restore();
}
function shadow(c, x, y, r = 34, max = 380) { if (G.L.tur && G.near.some(q => q.bild === 'tkorb' && x > q.x && x < q.x + q.w && Math.abs(y - q.y) < 40)) return; const g = G.L.ground(x, G.t); let sy = g; for (const q of G.near) if (!q.gone && x > q.x - rd(q) && x < q.x + q.w + rd(q) && oben(q, x) >= y - 6 && oben(q, x) < sy) sy = oben(q, x); if (sy > 1e8 || G.L.isSea(x) || G.L.kor && Korsika.imWasser(x,sy)) return; const d = sat(1 - (sy - y) / max); c.fillStyle = `rgba(18,16,48,${.3 * d})`; dot(c, x, sy + 3, r * (.5 + .5 * d), 6 * (.5 + .5 * d)); }

// ---------- Der Bruder läuft im Einzelspiel mit ----------
// Höhe zum Stehen an der Stelle x, wenn sie ungefähr auf Höhe y liegt, sonst null
function standhoehe(x, y) { const g = G.L.ground(x, G.t); if (Math.abs(g - y) < 40 && !G.L.isSea(x)) return g; for (const q of G.near) if (!q.gone && q.kind !== 'rail' && x > q.x && x < q.x + q.w && Math.abs(oben(q, x) - y) < 24) return oben(q, x); return null; }
const frei = (x, y) => standhoehe(x, y) !== null && !G.solid.some(e => !e.dead && Math.abs(e.x - x) < 52 && e.y > y - 60 && e.y - 60 < y);
const ABSTAND = 86;                                                 // so weit steht der Bruder neben einem
function buddyStep(dt) {
  const p = G.P[0], b = G.buddy; if (!b) return; const T = p.trail, ort = o => o.auf ? [o.auf.x + o.ax, o.auf.y + o.ay] : [o.x, o.y];
  if ((p.bub || p.wurf || p.ko > 0) && T.length && b.o) { // in der Blase oder am Boden: der Bruder wartet an seinem Platz; hat er dort keinen Halt, blendet er weich aus
    b.weg = !(['foot', 'boss'].includes(b.o.m) && standhoehe(b.o.x, b.o.y) !== null); b.a = clamp((b.a ?? 1) + (b.weg ? -dt * 4 : dt * 4), 0, 1); b.idle = (b.idle || 0) + dt; b.ruht = p.bub || p.wurf ? 1 : 0; b.halt = 0; b.ab = b.ab || 0; return;
  }
  if (b.ruht) { b.ruht = 0; T.length = 0; b.neu = 1; } b.a = clamp((b.a ?? 1) + dt * 4, 0, 1);
  if (!T.length) { const o = poseOf(p); b.i = 0; for (let k = 18; k > 0; k--) { const x = o.x - k * 5, g = G.L.ground(x, G.t); T.push({ ...o, x, y: g < 1e8 && Math.abs(g - o.y) < 120 ? g : o.y, gr: g < 1e8 && Math.abs(g - o.y) < 120, d: (18 - k) * 5, rest: true }); } if (b.neu && b.o) { b.neu = 0; const d = b.o.x - T[0].x; if (Math.abs(d) < 420 && b.a > .9 && Math.abs(b.o.y - T[0].y) < 60) b.ab = d; else { b.ab = 0; b.a = 0; } } }   // Bruder startet ein Stück dahinter
  const l = T[T.length - 1], [lx, ly] = ort(l), rest = p.gr || p.mode === 'kite'; if (Math.hypot(lx - p.x, ly - p.y) > 3 || (rest && !l.rest)) { const o = poseOf(p), q = p.on; if (p.bahn?.b.art === 'seil') { const z = SIZE[p.who] - SIZE[b.who], C = Math.cos(p.tilt), D = Math.sin(p.tilt); o.x += z * (16 * C + 146 * D); o.y -= z * (146 * C - 16 * D); } if (q) { o.auf = q; o.ax = p.x - q.x; o.ay = p.y - q.y; } T.push({ ...o, d: l.d + Math.hypot(o.x - lx, o.y - ly), rest }); if (T.length > 500) { T.splice(0, 100); b.i = Math.max(0, b.i - 100); } }
  const end = T[T.length - 1].d, fuss = zuFuss(p), gap = p.bahn || p.schwebt > 0 ? 128 : p.mode === 'camel' ? (G.lava ? 158 : 190) : p.mode === 'kite' ? 225 : p.fs ? 130 : fuss ? 92 : 130, cur = T[Math.min(Math.floor(b.i), T.length - 1)], lag = end - cur.d; b.mv = false;
  const go = (v, halt) => { let n = v * dt, i = Math.floor(b.i); while (i < T.length - 1 && n > 0) { n -= T[i + 1].d - T[i].d; i++; b.mv = true; if (halt && T[i].rest) break; } b.i = i; };
  const hinten = G.st === 'win' ? Math.abs(ort(cur)[0] - p.x) > 110 : lag > gap; if (hinten) go(Math.max(380, (lag - gap) * 9)); else if (lag > (p.gr || p.on ? 0 : 76) && !cur.rest && !p.fs && !(p.dus > 0) && !p.bahn && !(p.schwebt > 0)) go(520, 1); else if (lag > 0 && (fuss && !zuFuss({ mode: cur.m }) || p.on && (p.on.dx || p.on.dy) && cur.auf !== p.on)) go(520);
  if (lag > 1200) b.i = Math.max(0, T.length - 40); b.halt = clamp((b.halt || 0) + (bruderHaelt(p, b) ? dt * 7 : -dt * 6), 0, 1);
  const o = T[Math.min(Math.floor(b.i), T.length - 1)]; [o.x, o.y] = ort(o); if (b.o && zuFuss({ mode: o.m }) && !zuFuss({ mode: b.o.m })) burst(b.o.x, b.o.y - 40, 14, ['#ffe14a', '#fff', '#8ff0ff'], { k: 'star', v: 260 });
  // steht er sonst mitten im Spieler, rückt er zur Seite, sofern dort Platz ist
  let will = 0; if (fuss && zuFuss({ mode: o.m }) && !b.halt && Math.abs(o.x - p.x) < ABSTAND && Math.abs(o.y - p.y) < 190 && (p.gr || G.st === 'win' || b.ab)) { const y = o.rest ? o.y : p.y, s = Math.sign((b.ab || 0) + (o.x - p.x) * .5) || -p.f, k = [s, -s].find(s => frei(p.x + s * ABSTAND, y)); if (k) will = p.x + k * ABSTAND - o.x; }
  const alt = b.ab || 0, v = Math.max(300, Math.abs(will - alt) * 3) * dt; b.ab = Math.abs(will - alt) <= v ? will : alt + Math.sign(will - alt) * v; const q = { ...o }; q.x += b.ab;
  if (b.ab) { const h = standhoehe(q.x, o.y); if (h !== null) { q.y = h; q.gr = Math.abs(h - G.L.ground(q.x, G.t)) < 2; } else if (o.rest && !will) b.ab *= .7; if (Math.abs(b.ab - alt) > .4 && !b.mv) { b.mv = true; b.sp = (b.sp || 0) + Math.abs(b.ab - alt) / 128; q.an = 'run'; q.ph = b.sp; q.f = Math.sign(b.ab - alt); q.gr = q.gr && true; } }
  // Im Korb am Turm steigt der Bruder mit ein
  const korb = p.on?.bild === 'tkorb' ? p.on : null; if (korb) b.korb = korb; b.kb = clamp((b.kb || 0) + (korb ? 5 : -6) * dt, 0, 1); if (b.korb && b.kb > 0) { q.x = lerp(q.x, b.korb.x + 46, b.kb); q.y = lerp(q.y, b.korb.y, b.kb); if (b.kb > .8) { q.an = 'idle'; q.gr = false; b.mv = false; } }
  // Auf Louis' Wohnwagen bleibt der Bruder neben dem Spieler auf dem Dach, auch auf der Rampe und im Flug
  const dach = p.ritt?.q; if (dach) { q.x = clamp(q.x, dach.x + 24, dach.x + dach.w - 24); if (Math.abs(q.x - p.x) < 72) q.x = p.x - 72 > dach.x + 20 ? p.x - 72 : p.x + 72; const y = oben(dach, q.x); if (o.auf || q.y > y) { q.y = y; q.gr = false; if (!o.auf) q.an = 'idle'; } }
  b.idle = b.mv ? 0 : (b.idle || 0) + dt; b.o = q; for (const s of G.nstars) if (!s.got && Math.hypot(s.x - q.x, s.yy - q.y + 56) < 46) takeStar(s, p);
}
// Der Bruder macht nur mit, was sein eigenes Kostüm kann. Segelt Batman oder fliegt der Superheld, hält er sich mit beiden Händen an dessen Füßen fest.
const KLAMMER = { segel: [-10, -34, 0], flug: [-58, 8, Math.PI / 4] };      // Füße des Vordermanns und Drehung des Bruders
function bruderHaelt(p, b) { // 0 = läuft selbst, 1 = hängt; kurz vor dem Boden lässt er los
  const an = p.flug >= .13 ? 'flug' : p.schirm > .3 && kraft(p.who, 'segel') ? 'segel' : '', gy = G.L.ground(p.x, G.t), platz = Math.min(gy, ...G.near.filter(q => !q.gone && p.x > q.x && p.x < q.x + q.w && oben(q, p.x) > p.y - 6).map(q => oben(q, p.x))) - p.y;
  const ja = an && zuFuss(p) && !p.bub && !p.ko && !kraft(b.who, an === 'flug' ? 'start' : 'segel') && (an === 'flug' || platz > 88); if (ja) b.wo = an; return ja;
}
function eigen(o, who) { // geliehene Haltung ohne geliehene Kraft
  o.cape = kraft(who, 'segel'); if (o.an === 'segel' && !o.cape) { o.an = 'down'; o.sch = 0; } else if (o.an === 'gleit' && o.cape) o.an = 'segel'; if (o.an === 'wirbel' && !kraft(who, 'wirbel')) { o.an = 'run'; o.wir = 0; } if (o.an === 'flug' && !kraft(who, 'start')) { o.an = 'up'; o.fl = 0; } if (['schwung', 'los'].includes(o.an) && !kraft(who, 'faden')) o.an = 'up'; else if (o.an === 'helden' && !kraft(who, 'faden')) o.an = 'land'; else if (['bruell', 'schwanz', 'strahl', 'duese'].includes(o.an) && !kraft(who, o.an)) o.an = o.an === 'duese' || !o.gr ? 'up' : o.an === 'schwanz' ? 'duck' : 'run'; else if (o.an === 'schuss' && !kraft(who, 'schuss') || o.an === 'alarm') o.an = o.gr ? 'run' : 'up'; return o;
}
function drawBuddy(c) { if (G.L.tur && G.buddy?.o && Tuerkei.imRohr(G.buddy.o)) return;
  const b = G.buddy; if (!b || !b.o || (b.a ?? 1) < .03) return; const s = b.o, o = { ...s, who: b.who, t: G.t + 1.7, x: s.x, y: s.y }; if (s.bub || s.an === 'hurt' || s.an === 'ko') { o.an = 'up'; o.bub = 0; } if (o.an === 'dash') o.an = 'run'; if (o.kopf >= 2) o.x += 38;
  { const k = Math.exp(-14 * (b.idle || 0)); o.sx = 1 + (o.sx - 1) * k; o.sy = 1 + (o.sy - 1) * k; }      // steht er, federt er selbst wieder hoch
  const g = G.L.ground(o.x, G.t); if (s.gr && (g < 1e8)) o.y = g; if (o.an !== 'slide' && b.idle > .08 && ['foot', 'boss'].includes(o.m)) { o.an = G.st === 'win' ? (Math.sin(G.t * 7) > 0 ? 'win' : 'idle') : unterWand(o.x, o.y) ? 'duck' : 'idle'; o.f = Math.sign(G.P[0].x - o.x) || o.f; if (G.st === 'win') o.y -= Math.max(0, Math.sin(G.t * 7)) * 40; } o.ph = s.ph; eigen(o, b.who); if (s.cape && !o.cape) o.sch = 0;
  const p = G.P[0], k = b.halt || 0; if (k > .02 && b.wo) { // Griff sitzt an den Füßen, der Körper schwingt nach
    const z = SIZE[p.who], [kx, ky, kr] = KLAMMER[b.wo], e = ease(k); o.x = lerp(o.x, p.x + p.f * kx * z, e); o.y = lerp(o.y + (k < 1 ? -118 * e * (1 - e) : 0), p.y + ky * z, e); o.f = p.f; o.sch = 0; o.rot = 0; o.tilt = k > .45 ? p.f * kr + Math.sin(G.t * 5) * .09 - clamp(p.vx, -300, 300) * .00035 * (b.wo === 'segel') + (b.wo === 'flug' ? 0 : p.f * .06) : 0; o.an = k > .45 ? 'haengt' : 'up'; o.m = 'foot'; o.gr = false; if (k <= .45) o.y = Math.min(o.y, p.y + 40); }
  else shadow(c, o.x, o.y, 28);
  drawActor(c, o, b.a ?? 1);
}

// ---------- Sterne, Kisten, Gegner ----------
// Blaue Sterne dicht hintereinander: steigender Ton, jeder fünfte gibt fünf Sterne extra
function blaueKette(p) {
  const L = G.L; L.bk = G.t - (L.bt ?? -9) < 3.6 ? L.bk + 1 : 1; L.bm = Math.max(L.bm || 0, L.bk); L.bt = G.t; Sound.tone({ f: 523 * 2 ** ([0, 2, 4, 7, 9][(L.bk - 1) % 5] / 12), t: .22, v: .08, type: 'triangle' });
  if (L.bk % 5 === 0) { addStars(p, 5); UI.kette(L.bk, 'blaue Sterne! +5', 1); Sound.play('trick'); } else if (L.bk > 1) UI.kette(L.bk, 'blaue Sterne!');
}
// Blauer Stern: derselbe gemalte Stern, Gold wird zu Blau (Rot und Blau getauscht, der dunkle Rand bleibt)
const BLAU = [];
function blauStern(c, x, y, v) {
  if (!BLAU[v]) { const k = mk(150, 150), z = k.getContext('2d'); z.translate(75, 75); z.scale(2, 2); put(z, 'star', 0, 0, v); const d = z.getImageData(0, 0, 150, 150), a = d.data; for (let i = 0; i < a.length; i += 4) if (a[i] > a[i + 2] + 12) { const r = a[i]; a[i] = a[i + 2] * .7; a[i + 1] *= .92; a[i + 2] = r; } z.putImageData(d, 0, 0); if (!a.some((q, i) => i % 4 === 3 && q)) return put(c, 'star', x, y, v, 1.18); BLAU[v] = k; }
  c.drawImage(BLAU[v], x - 45, y - 45, 90, 90);
}
function takeStar(s, p) { if (G.st !== 'play' || s.got) return; s.got = 1; G.stars += s.hoch || s.sprung ? 2 : 1; if (G.bonus && !s.bahn && !s.sprung && !s.hoch) G.boden = (G.boden || 0) + 1; if (s.hoch || s.sprung) { p.blauS = 1; blaueKette(p); } Sound.play('star'); for (let i = 0; i < 4; i++) part({ x: s.x, y: s.yy, vx: rand(-130, 130), vy: rand(-150, 50), g: 300, k: 'star', r: 4, l: .45, c: pick(['#ffe14a', '#fff6b0', '#ffb01f']) }); UI.hud(); }
function breakCrate(e, p) { if (e.dead) return; e.dead = 1; Sound.play('crate'); shake(4); for (let i = 0; i < 9; i++) part({ x: e.x + rand(-20, 20), y: e.y - rand(6, 50), vx: rand(-260, 260), vy: rand(-420, -80), g: 1500, k: 'crate', bod: e.y, bx: e.x, r: rand(6, 10), l: .8, w: rand(-14, 14), a: rand(0, 6), c: pick(['#c98544', '#e3a55f', '#a8682f']) }); if (e.korb) burst(e.x, e.y - 50, 20, ['#ffc93c', '#f0662a', '#d8302f', '#35c4e0'], { k: 'puff', v: 260, up: 220, g: 260, l: .9 }); kisteLeeren(e, p); }
// Was steckt drin? Zufall: nichts, Sterne, Herz (nur wenn eins fehlt), Extra für dieses Level oder ein neues Kostüm
function kistenInhalt(e, p) {
  const sp = SPEZ.filter(s => !hat(p, s.id)), ko = OUTFITS.filter(o => !Save.d.hats.includes(o.id)), [leer, extra, herz, kost] = GR(p.who).kiste, stark = GR(p.who).stark[0], L = [['leer', e.gut ? 0 : leer], ['stern', 26], ['herz', p.hp < HPM(p) ? (e.gut ? 60 : herz) : 0], ['spez', sp.length ? extra : 0], ['kost', ko.length ? kost : 0], ['stark', stark]];
  let r = Math.random() * L.reduce((a, q) => a + q[1], 0); for (const [was, g] of L) { if ((r -= g) < 0) return { was, id: was === 'spez' ? pick(sp).id : was === 'kost' ? pick(ko).id : 0 }; } return { was: 'stern' };
}
function kisteLeeren(e, p, i = kistenInhalt(e, p)) {
  if (i.was === 'leer') { for (let k = 0; k < 6; k++) part({ x: e.x + rand(-14, 14), y: e.y - 30, vx: rand(-40, 40), vy: rand(-110, -40), l: .6, r: rand(6, 12), c: '#e9dcc4', k: 'puff' }); return; }
  if (i.was === 'kost') loadFig(p.who, i.id).catch(() => { }); Sound.play('item'); const fahrt = !['foot', 'boss'].includes(p.mode), n = i.was === 'stern' ? 3 : 1, f = p.f || 1;
  for (let k = 0; k < n; k++) G.L.ents.push({ type: 'fund', ...i, p, fahrt, x: e.x, y: e.y - 20, x0: e.x, y0: e.y, vx: f * (n > 1 ? 40 + k * 85 : 130), vy: -560 - k * 40, spur: fahrt ? [60, 175][Math.floor(Math.random() * 2)] : 0, vor: 270 + k * 80, t: 0 });
}
const fundMitte = e => e.y - (e.fahrt ? 0 : 36);                    // am Boden zählt der Fußpunkt, bei der Fahrt die Mitte
function fundNehmen(e, p) {
  if (G.st !== 'play') return;
  if (e.was === 'stern') { e.dead = 1; takeStar({ x: e.x, yy: fundMitte(e) }, p); return; }
  e.dead = 1; burst(e.x, e.y, 24, e.was === 'herz' ? ['#ff7d92', '#fff'] : ['#ffe14a', '#fff', '#8ff0ff', '#ff8ad0'], { k: 'star', v: 340 });
  if (e.was === 'herz') { Sound.play('heart'); if (p.hp < HPM(p)) { UI.zeig(p, 'herz', 0, Math.floor(p.hp)); p.hp = Math.min(HPM(p), p.hp + 1); } else addStars(p, 3); UI.hud(); return; }
  Sound.play('trick'); Sound.play('check'); shake(4);
  if (e.was === 'stark') { p.rausch = 0; p.stark = p.starkM = GR(p.who).stark[1]; UI.zeig(p, 'stark'); if (!UI.karteZeigen('stark', .3)) UI.hint('Superkraft!'); part({ x: p.x, y: p.y - 55, k: 'ring', r: 30, w: 14, l: .5, c: '#ffe14a' }); return; }
  if (e.was === 'spez') { const s = SPEZ.find(q => q.id === e.id), alt = SPEZ.find(q => q.id === p.sz); p.sz = e.id; if (!hat(p, 'drei')) p.tj = false; if (e.id === 'schild') { p.blase = 1; p.lade = 0; } UI.hudNeu(); UI.zeig(p, e.id); part({ x: p.x, y: p.y - 55, k: 'ring', r: 30, w: 14, l: .5, c: '#8ff0ff' }); if (!UI.karteZeigen(e.id, .3)) UI.hint(`${s.n}!`); return; }
  const o = OUTFITS.find(q => q.id === e.id); if (!Save.d.hats.includes(e.id)) Save.d.hats.push(e.id); Save.put(); UI.hint(`${o.n}!`);
  const d = Save.d, auftrag = UI.anziehen[p.who] = {};
  loadFig(p.who, e.id).then(() => {
    // Ein späteres Kostüm oder ein neuer Spielstand hat Vorrang vor diesem Fund.
    if (d !== Save.d || auftrag !== UI.anziehen[p.who] || !d.hats.includes(e.id)) return;
    if (G.st !== 'play' || !G.P.includes(p) || G.bonus) return;
    const alt = d.hat[p.who], m = HPM(p);
    d.hat[p.who] = e.id;
    if (!p.ko && !p.bub?.ko) p.hp = Math.min(HPM(p), p.hp + Math.max(0, HPM(p) - m));
    Save.put(); UI.hudNeu(); UI.zeig(p, 'kost');
    if (G.L.zones.some(z => z.mode === 'skate')) loadTrick(p.who).catch(() => { }); if (alt !== 'none' && alt !== e.id) delete IMG[`f_${p.who}_${alt}`]; part({ x: p.x, y: p.y - 55, k: 'ring', r: 30, w: 12, l: .5, c: '#ff8ad0' }); }).catch(() => { });
}
const bounceOn = (e, rx, top, v, fn) => {
  for (const p of G.P) {
    if (p.bub || p.ko || p.vy <= 0 || Math.abs(p.x - e.x) >= rx + 10) continue;
    const y = e.y - (typeof top === 'function' ? top(p) : top);
    if (p.y <= y - 6 || p.y >= y + 34) continue;
    p.y = y; p.vy = -v * (p.st ? 1.22 : 1); p.st = 0; p.gr = false; p.on = null; p.dj = true; p.cut = false; p.sq = -.3; e.sq = 1;
    Sound.play('boing'); burst(p.x, p.y, 7, ['#fff', '#ffe14a'], { k: 'star', v: 190 }); fn && fn(p);
  }
};
const HINTEN = { mill: 1, whale: 1, bunker: 1, turm: 1, badeturm: 1 };
// Wassersäule aus dem gemalten Strahl: vom Punkt (X, Y) h hoch
function saeule(c, X, Y, h, v, t, art = 'ejet') {
  if (art === 'dampf') { const k = h / 300, i = k < .4 ? 0 : k < .75 ? 1 : 2 + (Math.floor(t * 6) & 1), q = h / [142, 174, 200, 180][i]; c.save(); c.translate(X + Math.sin(t * 7) * 2, Y); c.scale(clamp(q, .7, 1.35), q); put(c, art, 0, 0, i); c.restore(); return; }
  const n = 2 + (Math.floor(t * 8) & 1), q = h / (n === 2 ? 156 : 146);
  c.save(); c.translate(X, Y); if (v) c.filter = 'saturate(1.5)'; c.scale(clamp(q * 1.6, .7, 1.9), q); put(c, art, 0, 0, n); c.restore();
}
const E = {
  crate: { u(e, dt) { let g = G.L.ground(e.x, G.t); for (const q of G.solid) if (q !== e && !q.dead && Math.abs(q.x - e.x) < 50 && q.y > e.y + 20) g = Math.min(g, q.y - 56); for (const q of G.near) if (!q.gone && !q.T && e.x > q.x && e.x < q.x + q.w && oben(q, e.x) > e.y - 4) g = Math.min(g, oben(q, e.x)); if (e.y < g - 1 && g < 1e8) { e.v = (e.v || 0) + 1800 * dt; e.y = Math.min(g, e.y + e.v * dt); } else e.v = 0; for (const p of G.P) { const k = p.croc; if (k && Math.abs(k.x - e.x) < 48 && Math.abs(k.y - e.y + 28) < 47) breakCrate(e, p); } }, d(c, e) { put(c, e.korb ? 'tgkorb' : 'crate', e.x, e.y + (e.korb ? 6 : 0)); } },
  sheep: { u(e, dt) { e.sq = lerp(e.sq || 0, 0, 1 - Math.exp(-6 * dt)); e.f = e.f || 1; if ((G.t + e.x0) % 6 < 3) { e.walk = 1; const nx = e.x + e.f * 26 * dt, g = G.L.ground(nx + e.f * 40, G.t); if (Math.abs(nx - e.x0) > 60 || g === Infinity || Math.abs(g - e.y) > 40) e.f *= -1; else { e.x = nx; e.y = G.L.ground(nx, G.t); } } else e.walk = 0; bounceOn(e, 44, 66, 1190, () => Sound.play('maeh', rand(260, 400))); }, d(c, e, t) { shadow(c, e.x, e.y - 2, 42); drawSheep(c, e, t); } },
  cone: { u(e) { haz(e, 13, 42); }, d(c, e) { put(c, 'cone', e.x, e.y); } }, barrier: { u(e) { haz(e, 34, 48); }, d(c, e) { put(c, 'barrier', e.x, e.y); } },
  cactus: { u(e) { haz(e, 20, 88); }, d(c, e, t) { const p = .5 + .5 * Math.sin(t * 5 + e.x0); glow(c, e.x, e.y - 52, 96, '#ff2f3c', .34 + .3 * p); put(c, 'stachel', e.x, e.y + 1, 0, .92 + p * .02, 1, Math.sin(t * 1.6 + e.x0) * .02); } }, lavastein: { u(e) { haz(e, 36, 46); }, d(c, e) { put(c, 'lavastein', e.x, e.y + 4, 1, .92); } },
  buoy: { // Auf dem Atlantik markieren nur rote und grüne Bojen den Kurs.
    u(e) {
      if (e.v === undefined) {
        const i = G.L.ents.filter(q => q.type === 'buoy').indexOf(e);
        e.v = G.id === 'atl' ? 2 * (i % 2) : i % 4;
      }
      e.y = G.L.ground(e.x, G.t);
      e.k = clamp((G.L.ground(e.x + 40, G.t) - G.L.ground(e.x - 40, G.t)) / 80, -.3, .3);
      e.v % 2 ? haz(e, 32, 48) : haz(e, 16, 58);
    },
    d(c, e, t) { const w = Math.atan(e.k || 0) * .7 + Math.sin(t * 2 + e.x0) * (e.v % 2 ? .085 : .12); if (e.v % 2) { put(c, 'boot', e.x, e.y + 17, e.v >> 1, 1, -1, w); if (G.id === 'tha') welleVorn(c, e.x, e.y + 7, 60, t); return; } put(c, 'buoy', e.x, e.y - 1, e.v >> 1, .92, 1, w); glow(c, e.x + Math.sin(w) * 100, e.y - 81, 40, e.v ? '#8affb0' : '#ffb0a0', .5 + .5 * Math.sin(t * 6)); } },
  whale: { u(e, dt) { e.y = G.L.ground(e.x, G.t); e.sp = Math.max(0, (e.sp || 0) - dt); for (const p of G.P) if (!p.bub && Math.abs(p.x - e.x + 20) < 90 && p.y > e.y - 60 && p.vy > -500 && (!e.sprung || p.vy > 60 && !p.gr)) { p.vy = -1260; p.gr = false; p.on = null; p.dj = true; p.air = .3; e.sp = 1.1; Sound.play('geyser'); Sound.play('boing'); shake(6); } e.hh = lerp(e.hh || 0, e.sp > 0 ? 250 : (G.t + e.x0) % 3 < .6 ? 85 : 0, 1 - Math.exp(-11 * dt)); if (e.sp > 0 && Math.random() < .5) part({ x: e.x - 31 + rand(-20, 20), y: e.y - 30 - e.hh * .8, vx: rand(-160, 160), vy: rand(-260, -80), g: 1100, l: .7, r: rand(4, 8), c: '#c9f5ff', k: 'spray' }); }, d(c, e, t) { drawWhale(c, e, t); if (e.hh > 14) { const [x, y] = walLoch(e, t); saeule(c, x, y, e.hh, 0, t); } } },
  geyser: {
    u(e, dt) { const u = ((G.t / 3 + (e.ph || 0)) % 1 + 1) % 1; e.act = u > .34 && u < .86; e.warn = u > .16 && u <= .34; if (e.act && !e.was && Math.abs(e.x - G.P[0].x) < 700) Sound.play('geyser'); e.was = e.act; e.hh = lerp(e.hh || 0, e.act ? e.top || 300 : 0, 1 - Math.exp(-(e.act ? 9 : 12) * dt)); const col = e.v ? ['#fff', '#bdefff', '#7cd4f5'] : ['#fff', '#e4f3fa', '#c3e0ee']; if (e.type !== 'elefant' && e.warn && Math.random() < .4) part({ x: e.x + rand(-16, 16), y: e.y - (e.v === 1 ? 66 : 8), vy: rand(-160, -60), g: 200, l: .5, r: rand(4, 7), c: col[1], k: e.v ? 'spray' : 'puff' }); if (e.type === 'geyser' && e.act && e.hh < 120 && Math.random() < .55) part({ x: e.x + rand(-34, 34), y: e.y - Math.max(e.hh, e.v === 1 ? 70 : 0) + rand(-14, 14), vx: rand(-130, 130), vy: rand(-240, -60), g: 900, l: rand(.5, .9), r: rand(5, 9), c: pick(col), k: e.v === 1 ? 'spray' : 'puff' }); if (e.act) for (const p of G.P) if (!p.bub && !p.ko && Math.abs(p.x - e.x) < 48 && p.y > e.y - e.hh - 20 && p.y < e.y + 20 - (e.fuss || 0)) { p.vy = -(e.up || 1000); p.gr = false; p.on = null; p.dj = true; p.cut = false; if (!p.gl || G.t - p.gl > .5) { Sound.play('boing'); p.sq = -.3; } p.gl = G.t; } },
    d(c, e, t) { if (e.v === 2) { c.save(); c.translate(e.x, e.y + 8); c.scale((Math.floor(t * 7) & 1 ? -1 : 1) * 1.1, .8 + .1 * Math.sin(t * 6)); put(c, 'boee', 0, 0); c.restore(); for (let i = 0; i < 4; i++) { const u = (t * (e.act ? 1 : .45) + i / 4) % 1; c.save(); c.globalAlpha *= Math.min(1, Math.sin(u * Math.PI) * 1.7) * (.55 + .45 * sat(e.hh / 250)); c.translate(e.x + Math.sin(t * 5 + i * 2) * 9, e.y + 8 - u * (90 + e.hh)); c.scale(Math.floor(t * 7 + i) & 1 ? -1 : 1, 1); put(c, 'boee', 0, 0); c.restore(); } return; } if (e.hh > 8) saeule(c, e.x, e.y, e.hh, 0, t, e.v ? 'ejet' : 'dampf'); if (e.v || SPR.dampfloch0) put(c, e.v ? 'geyserhole' : 'dampfloch', e.x + (e.warn ? Math.sin(t * 60) * 2 : 0), e.y + 4, e.v || 0); }
  },
  // Bodenwelle nach einem Stampfer: läuft am Boden entlang, man muss drüberspringen. Endet an Löchern, Wasser, Stufen und am Rand von Plattformen. gut = vom Donnerstampfer, trifft nur Gegner
  woge: {
    u(e, dt) {
      const L = G.L, nx = e.x + e.f * e.v * dt, vor = nx + e.f * 24; e.t = (e.t || 0) + dt; if (e.aus) { e.aus -= dt; if (e.aus <= 0) e.dead = 1; return; }
      const ende = () => { e.aus = .16; };
      if (e.pl) { if (e.pl.gone || vor < e.pl.x || vor > e.pl.x + e.pl.w) return ende(); e.y = oben(e.pl, nx); }
      else { const g = L.raw(nx), h = L.raw(vor); if (h === Infinity || g === Infinity || L.isSea(vor) || Math.abs(h - e.y) > 34 || Math.abs(L.raw(nx + e.f * 6) - g) > 20) return ende(); e.y = g; }
      if (Math.abs(nx - e.x0) > e.weit || G.sper.some(q => Math.abs(q.x - nx) < q.hb && Math.abs(q.x - nx) < Math.abs(q.x - e.x))) return ende(); e.x = nx;
      if (e.gut) { for (const q of G.act) if (!q.dead && !e.hit.has(q) && Math.abs(q.x - e.x) < 46 && Math.abs(q.y - e.y) < 110) { if (STAMPFBAR.includes(q.type)) { e.hit.add(q); treffer(q, e.gut, 9); } else if (q.type === 'crate') { e.hit.add(q); breakCrate(q, e.gut); } } return; }
      const s = Math.min(1, .3 + Math.abs(e.x - e.x0) / 130); for (const q of G.P) { const r = (q.x - e.x) * e.f / s; if (!q.bub && !q.ko && r > -46 && r < 42 && e.y - q.y < (47 - Math.abs(r + 4) * .36) * s && q.y < e.y + 26) hurt(q, e.f); }      // trifft, wo die gemalte Welle hoch steht; der flache Auslauf zählt nicht
    },
    d(c, e, t) { // steigt aus dem Boden, wird geschoben, sinkt am Ende wieder ein
      const L = G.L, w = L.raw(e.x + 30) - L.raw(e.x - 30), weg = Math.abs(e.x - e.x0), sx = Math.min(1, .3 + weg / 130), sy = Math.min(1, .25 + (e.t || 0) * 4.5) * (e.aus === undefined ? 1 : sat(e.aus / .16));
      const m = e.pl ? PLWOGE[e.pl.kind] || 'holz' : WOGE[L.M[clamp(Math.round(e.x / ST), 0, L.M.length - 1)]] || 'grass';
      c.save(); c.translate(e.x, e.y + 5); if (!e.pl && Math.abs(w) < 60) c.rotate(Math.atan(w / 60)); c.scale(sx * e.f, sy); put(c, 'woge_' + m, 0, 0, Math.floor(e.t * 10) & 3); c.restore();
    }
  },
  fire: { u(e) { const u = ((G.t / e.T + (e.ph || 0)) % 1 + 1) % 1; e.a = u < .62 ? u / .62 : -1; e.y = e.y0 + 70 - (e.a < 0 ? 0 : Math.sin(e.a * Math.PI) * (e.up + 70)); if (e.a >= 0) { if (Math.random() < .5) part({ x: e.x + rand(-8, 8), y: e.y, vy: 40, l: .5, r: 5, c: pick(['#ff7a28', '#ffd25e']), k: 'glow' }); for (const p of G.P) if (near(p, { x: e.x, y: e.y + 16 }, 16, 34)) hurt(p, Math.sign(p.x - e.x) || -1, KLEIN); } }, d(c, e, t) { if (e.a < 0) return; glow(c, e.x, e.y, 80, '#ff6a1e', .7); put(c, 'lavaball', e.x, e.y, 0, 1, 1, Math.sin(t * 6 + e.x0) * .14); } },
  bombs: { u(e, dt) { e.b = e.b || []; e.c = (e.c || 0) - dt; const p = G.P[0]; if (p.x > e.x0 - 260 && p.x < e.x0 + e.w && e.c <= 0) { e.c = e.fast ? .75 : 1.25; const x = p.x + (e.fast ? p.vx * 1.25 + rand(-60, 240) : rand(-80, 260)), g = G.L.ground(x, G.t); if (g < 1e8 && x < e.x0 + e.w + 200) e.b.push({ x, g, t: 0 }); } for (const b of e.b) { b.t += dt / 1.15; if (b.t >= 1 && !b.d) { b.d = 1; Sound.play('boom'); shake(6); burst(b.x, b.g, 16, ['#ffd25e', '#ff7a28', '#5a3a48'], { up: 200, v: 280, g: 900, k: 'glow' }); for (const q of G.P) if (Math.abs(q.x - b.x) < 58 && q.y > b.g - 90) hurt(q, Math.sign(q.x - b.x) || 1, KLEIN); } } e.b = e.b.filter(b => b.t < 1); }, d(c, e, t) { for (const b of e.b || []) { c.globalAlpha = .35 + .4 * Math.abs(Math.sin(t * 14)); c.strokeStyle = '#ff3a2a'; c.lineWidth = 5; c.stroke(el(b.x, b.g, 46 * (1.4 - b.t * .4), 11)); c.globalAlpha = 1; const y = b.g - (1 - b.t) * 780, x = b.x + (1 - b.t) * 190; for (let k = 1; k < 6; k++) glow(c, x + k * 7, y - k * 28, 40 - k * 5, '#ff7a28', .7 - k * .1); put(c, 'rock', x, y, 0, 1, 1, t * 7); } } },
  parasol: { u(e, dt) { e.sq = lerp(e.sq || 0, 0, 1 - Math.exp(-7 * dt)); bounceOn(e, 58, 104, 1130); }, d(c, e) { c.save(); c.translate(e.x, e.y); c.scale(1 + (e.sq || 0) * .12, 1 - (e.sq || 0) * .22); put(c, 'parasol', 0, 0, e.v || 0); c.restore(); } },
  markise: { u(e, dt) { e.sq = lerp(e.sq || 0, 0, 1 - Math.exp(-7 * dt)); bounceOn(e, 62, 8, 1100); }, d(c, e, t) { c.save(); c.translate(e.x, e.y + (e.cloud ? Math.sin(t * 2) * 5 : 0)); c.scale(1 + (e.sq || 0) * .1, 1 - (e.sq || 0) * .4); if (e.cloud) froh(c, 0, 12, 1.25); else put(c, 'markise', 0, 0, e.v || 0); c.restore(); } },
  mill: { u() { }, d(c, e, t) { for (let k = 0; k < 4; k++) put(c, 'wing', e.x, e.y, 0, e.s * .92, 1, G.millA + k * TAU / 4 + Math.PI / 2); toon(c, [[el(e.x, e.y, 13), '#d9dfea']], 3.4); } },
  ring: { u(e, dt) {
    e.got = Math.max(0, (e.got || 0) - dt);
    if (e.done || G.st !== 'play') return;
    const p = G.P.find(p => !p.ko && !p.bub && Math.abs(p.x - e.x) < 34 && Math.abs(p.y - 60 - e.y) < 92);
    if (!p) return;
    let wert = e.wert || 3;
    // Inselflug: Ringe ohne Auslassen steigern sich bis +6
    if (e.reihe) { const L = G.L; L.rn = L.rl === e.reihe - 1 ? L.rn + 1 : 1; L.rl = e.reihe; wert = Math.min(6, 1 + L.rn); Sound.tone({ f: 392 * 2 ** (Math.min(L.rn, 12) / 12), t: .25, v: .07, type: 'triangle' }); if (L.rn > 1) UI.kette(L.rn, L.rn === 48 ? 'Ringe – alle! +5' : L.rn % 10 ? 'Ringe!' : 'Ringe! +5', L.rn % 10 === 0 || L.rn === 48); if (L.rn % 10 === 0 || L.rn === 48) { addStars(p, 5); Sound.play('win'); burst(p.x, p.y - 80, 30, ['#ffe14a', '#fff', '#8ff0ff'], { k: 'star', v: 420 }); } }
    e.done = 1; e.got = .5; p.boost = .8; addStars(p, wert); if (e.rnr >= 0) rueckenwind(e, p);
    Sound.play('trick');
    if (e.sprungring) sprungTreffer(e,p,wert);
    else if (!e.reihe && !(e.rnr >= 0)) pop(e.x, e.y - 80, '+' + wert, '#8ff0ff');
    burst(e.x, e.y, 18, ['#8ff0ff', '#fff', '#ffe14a'], { k: 'star', v: 380 });
  }, d(c, e, t, back) { const a = e.done ? e.got * 2 : 1; if (a <= 0) return; c.globalAlpha = a; glow(c, e.x, e.y, 110, '#4fe3e0', .5 * a); const s = 1 + (e.done ? (1 - a) * .8 : Math.sin(t * 4) * .04); put(c, 'wring', e.x, e.y, 0, .9 * s); if (e.rnr >= 0 && !(Save.d.ringe[G.id] >> e.rnr & 1)) for (let i = 0; i < 3; i++) { const w = t * 2.2 + i * TAU / 3; put(c, 'star', e.x + Math.cos(w) * 44, e.y + Math.sin(w) * 78, Math.floor(t * 10 + i * 4) % 12, .55 * s); } if(e.sprungring) ringKrone(c,e); c.globalAlpha = 1; } },
  // Fund aus der Kiste: fliegt heraus, bleibt liegen und muss eingesammelt werden; bei der Fahrt schwebt er vor einem her
  fund: {
    u(e, dt) {
      e.t += dt; const L = G.L, q0 = e.p;
      if (e.fahrt) { const g = L.ground(e.x, G.t), kite = q0.mode === 'kite'; e.x += (q0.vx + (e.t < .6 ? e.vor : -190)) * dt; if (g < 1e8) e.gy = g; const ziel = kite ? Math.min(e.y0, (e.gy ?? e.y0 + 80) - 70) : (e.gy ?? e.y0) - e.spur; e.y = lerp(e.y, ziel - Math.max(0, .5 - e.t) * 260, 1 - Math.exp(-7 * dt)); if (e.x < G.cam.x - 130) { e.dead = 1; return; } }
      else if (e.auf) { const q = e.auf; if (q.gone || q.dead || (q.kind === 'puff' && !q.sol)) { e.auf = null; e.vx = e.vy = 0; } else { e.x += q.dx || 0; e.y = oben(q, e.x); } }
      else if (!e.liegt) {
        e.vy += 1500 * dt; const nx = e.x + e.vx * dt, g = L.ground(nx, G.t), py = e.y; if (g === Infinity || nx < 40 || (G.wallL && (nx < G.wallL + 20 || nx > G.wallR - 20))) e.vx = 0; else if (g < e.y - 24) e.vx *= -.5; else e.x = nx; e.y += e.vy * dt;
        if (e.vy > 0) { let b = L.ground(e.x, G.t), auf = null; for (const q of G.near) if (!q.gone && !(q.kind === 'puff' && !q.sol) && e.x > q.x && e.x < q.x + q.w) { const o = oben(q, e.x); if (py <= o + 8 && e.y >= o && o < b) { b = o; auf = q; } } for (const q of G.solid) if (!q.dead && Math.abs(q.x - e.x) < 30 && py <= q.y - 48 && e.y >= q.y - 56 && q.y - 56 < b) { b = q.y - 56; auf = null; }
          if (e.y >= b) { e.y = b; if (e.vy > 260) { e.vy *= -.42; e.vx *= .6; Sound.play('land'); } else if (auf) e.auf = auf; else if (b === L.ground(e.x, G.t)) e.liegt = 1; else e.vy = e.vx = 0; } }
        if (e.y > G.cam.y + VH + 500) { e.dead = 1; return; }
      }
      if (Math.random() < dt * (e.was === 'stern' ? 3 : 14)) part({ x: e.x + rand(-26, 26), y: fundMitte(e) + rand(-26, 26), l: .5, r: 4, c: pick(['#ffe14a', '#fff']), k: 'star' });
      if (e.t < .45) return; const Y = fundMitte(e);
      for (const p of G.P) { if (p.bub || p.ko) continue; const X = p.x, H = p.y - (p.mode === 'camel' ? 120 : 54), d = Math.hypot(e.x - X, Y - H); if (d < (p.mode === 'camel' ? 105 : 62) || (p.croc && Math.hypot(e.x - p.croc.x, Y - p.croc.y) < 50)) { fundNehmen(e, p); return; } if (e.was === 'stern' && d < MAGNET && hat(p, 'magnet')) { e.auf = null; e.liegt = 1; const v = Math.min(d, 620 * dt); e.x += (X - e.x) / d * v; e.y += (H - Y) / d * v; } }
    },
    d(c, e, t) { const y = fundMitte(e) + Math.sin(t * 3 + e.x0) * 4, s = Math.min(1, e.t * 5), k = 1 + Math.sin(t * 6) * .06; if (e.was === 'stern') { put(c, 'star', e.x, y, Math.floor(t * 11 + e.vor * .1) % 12, 1.1 * s); return; } glow(c, e.x, y, 110, { herz: '#ff7d92', spez: '#8ff0ff', stark: '#ffe14a' }[e.was] || '#ff8ad0', .9); rays(c, e.x, y, 84 * s, t * 12, .9); if (e.was === 'herz') put(c, 'heart', e.x, y, 0, 1.25 * s * k); else if (e.was === 'spez' || e.was === 'stark') put(c, 'sp_' + (e.id || 'stark'), e.x, y, 0, (e.id ? 1.25 : .95) * s * k); else { const f = e.p.who + '_' + e.id; if (IMG['f_' + f]) { c.save(); c.translate(e.x, y + 44); c.scale(.8 * s * k, .8 * s * k); spr(c, f, 'idle'); c.restore(); } else put(c, 'star', e.x, y, 0, 1.6); } }
  },
  // Kiste am Ballon: für alle Abschnitte, in denen gefahren oder geflogen wird
  ballon: { u(e) { e.y = e.y0 + Math.sin(G.t * 2 + e.x0) * 9; for (const p of G.P) if (!p.bub && !p.ko && (Math.hypot(e.x - p.x, e.y - 26 - p.y + (p.mode === 'camel' ? 120 : 54)) < 82 || (p.croc && Math.hypot(e.x - p.croc.x, e.y - 26 - p.croc.y) < 66))) { breakCrate(e, p); Sound.play('pop'); burst(e.x, e.y - 118, 12, ['#ff4a5a', '#ffb0b8'], { v: 260 }); return; } },
    d(c, e, t) { const w = Math.sin(t * 1.7 + e.x0) * 7; glow(c, e.x, e.y - 40, 110, '#ffe9a0', .5); ln(c, INK, 3, e.x - 18, e.y - 50, e.x + w, e.y - 92, e.x + 18, e.y - 50); toon(c, [[el(e.x + w, e.y - 124, 27, 32), '#ff4a5a'], [pl(e.x + w - 6, e.y - 90, e.x + w + 6, e.y - 90, e.x + w, e.y - 97), '#c81f3a']], 3); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(el(e.x + w - 10, e.y - 136, 6, 10, .4)); put(c, 'crate', e.x, e.y); } },
  dove: { u(e, dt) { if (!e.fl && G.P.some(p => Math.abs(p.x - e.x) < 170)) { e.fl = 1; e.vx = rand(120, 260); Sound.hiss({ f: 1200, t: .3, v: .12 }); } if (e.fl) { e.x += e.vx * dt; e.y -= (e.v2 = Math.min(420, (e.v2 || 100) + 500 * dt)) * dt; if (e.y < G.cam.y - 200) e.dead = 1; } }, d(c, e, t) { put(c, 'dove', e.x, e.y + 2, e.fl ? 1 + (Math.floor(t * 11) & 1) : 0, 1, e.fl ? 1 : (Math.sin(t + e.x0) > 0 ? 1 : -1), e.fl ? -.3 : Math.max(0, Math.sin(t * 6 + e.x0)) * .14); } }
};
function haz(e, rx, ry) {
  const treffer = p => !p.ko && !p.bub && near(p, e, rx, ry);
  // Zerstörung zuerst auswerten, damit die Reihenfolge der beiden Kinder egal ist.
  for (const p of G.P) {
    const stark = (p.dash > 0 || p.stark > 0) && treffer(p), k = p.croc;
    const wurf = k && ['cone','barrier','cactus','lavastein','sbrett','seeigel','felsen'].includes(e.type)
      && Math.abs(k.x - e.x) < rx+26 && k.y > e.y-ry-28 && k.y < e.y+28;
    if (stark || wurf) {
      e.dead = 1; Sound.play('crate');
      burst(e.x,e.y-30,12,['#fff','#ffb01f','#ff7a28'],{v:340,up:150});
      if (stark) addStars(p,1);
      return;
    }
  }
  for (const p of G.P) if (treffer(p) && hurt(p,Math.sign(p.x-e.x)||-1,KLEIN) && p.mode!=='foot') e.hit=1;
}
// ---------- Ablauf ----------
function setBG(th) { if (G.bgB === th) return; G.bgA = G.bgB || th; G.bgB = th; G.bgT = G.bgA === th ? 1 : 0; }
function camSnap() { const p = G.P[0]; G.cam.x = p.x - VW * .32; G.cam.gy = p.y; G.cam.y = p.y - VH * GL; }
function strecken(L) { const R = {}; L.zones.forEach((z, i) => { const e = L.zones[i + 1]?.x ?? L.len, r = R[z.bg]; R[z.bg] = r ? [r[0], e] : [z.x, e]; }); return R; }   // welcher Hintergrund von wo bis wo
function startLevel(id, wer) { // wer: nur beim Abwechseln, wenn der andere zum ersten Mal drankommt
  if (!wer) { G.tausch = Save.d.wechsel && !Save.d.two ? {} : null; wer = Save.d.hero; } G.wer = wer; G.hoch = 0;
  const D = LEVELS[id]; G.id = id; G.bonus = G.haupt = G.blende = null; document.body.classList.remove('bonus'); G.L = buildLevel(id); if (G.L.kor) G.L.mittel = mittelHoehe(G.L); chunks.clear(); G.rng = strecken(G.L); if (id === 'boss') G.rng.boss2 = G.rng.boss1;
  G.P = [new Player(wer, 0)]; const o = wer === 'matti' ? 'piet' : 'matti'; if (Save.d.two) G.P.push(new Player(o, 1)); G.buddy = Save.d.two || G.tausch ? null : { who: o, i: 0 };
  Object.assign(G, { parts: [], pops: [], kq: [], kraftK: 0, kraftTipp: 0, shots: [], hail: [], stars: 0, items: [0, 0, 0], time: 0, check: null, lava: null, malZeit: 0, boss: null, wallL: 0, wallR: 0, goal: null, winT: 0, zone: null, bgA: null, bgB: null, act: [], zoom: 1, stop: 0, millA: 0, paused: false, fr: 0 });
  for (const e of G.L.ents) if (e.type === 'mill') for (let k = 0; k < 4; k++) G.L.plats.push({ kind: 'fluegel', w: 116, x: e.x, y: e.y, x0: e.x, y0: e.y, dx: 0, dy: 0, rot: { x: e.x, y: e.y + 62, r: 232 * e.s * .92 - 8, a: k * TAU / 4 } });
  for (const p of G.P) { p.y = G.L.ground(p.x, 0); } setBG(G.L.zones[0].bg); view(); camSnap(); G.solid = []; G.sper = []; G.near = []; G.nstars = []; Input.clear(); Music.hot = 0; Music.play(D.song);
}
// Alle Windringe der Reise: der Sternenmagnet bleibt für immer dabei und braucht keinen Platz mehr. War er schon gekauft, gibt es die Sterne zurück
function magnetSchenken() {
  const d = Save.d; d.magnetfrei = true; if (d.specials.includes('magnet')) { d.specials = d.specials.filter(s => s !== 'magnet'); d.bank += SPEZ.find(s => s.id === 'magnet').cost; }
  for (const w of ['matti', 'piet']) { if (d.spez2[w] === 'magnet') d.spez2[w] = null; if (d.spez[w] === 'magnet') { d.spez[w] = d.spez2[w]; d.spez2[w] = null; } }
}
// ---------- Abwechselnd: jeder hat sein eigenes Level, bei leeren Herzen ist der andere dran ----------
const tauschSterne = () => G.tausch ? Object.values(G.tausch).reduce((a, h) => a + (h.p === G.P[0] ? 0 : Math.floor(h.stars / 2)), 0) : 0;      // im Ziel: die Hälfte der Sterne des anderen, wie beim Game Over
const wieWeit = (p, L) => Math.round(sat(p.x / (L.goalX < 1e8 ? L.goalX : L.bossX)) * 100);
function wechseln(p) {
  bossPause();
  const T = G.tausch, o = p.who === 'matti' ? 'piet' : 'matti', h = T[p.who] = { p }; for (const k of MERKEN) h[k] = G[k]; h.weit = wieWeit(p, G.L); p.ko = 9;
  blende(p.x, Math.min(p.y, G.cam.y + VH) - 60, () => {
    const n = T[o]; if (!n) { startLevel(G.id, o); G.st = 'play'; } else {
      const { p: q, weit, ...rest } = n; G.wer = o; umzug({ ...rest, bgA: null, bgB: null, zone: null, lava: null }); G.P = [q]; const m = zoneAt(q.x).mode, fuss = m === 'foot' || m === 'boss', x0 = fuss ? q.safe.x : q.x, x = festland(x0), g = G.L.ground(x, G.t), y = (fuss && x === x0 ? Math.min(q.safe.y, g) : g) - 50;
      hinstellen(q, x, y); Object.assign(q, { mode: zoneAt(x).mode, hp: HPM(q), inv: 2.5, safe: { x, y: y + 50 } }); setBG(zoneAt(x).bg); camSnap(); Music.hot = 0; Music.play(G.L.D.song);
    }
    G.blende = null; UI.hudInit(); UI.hud(); UI.dran();
  });
}
function goalWin() {
  if (G.st !== 'play') return; G.st = 'win'; G.winT = 0; for (const p of G.P) p.croc = null; Sound.play('win'); Sound.loop(0, 500); shake(8); if (G.bonus) { bonusZiel(); return; } UI.siegLaden(); const q = G.goal || { x: G.L.goalX, y: G.L.goalY - 110 }; burst(q.x, q.y, 40, GEM[G.L.D.gem], { k: 'star', v: 560, l: 1.6 }); part({ x: q.x, y: q.y, k: 'ring', r: 20, w: 40, l: .8, c: '#fff' });
  const d = Save.d, id = G.id; G.neuHerz = !d.done[id]; d.done[id] = 1; const it = d.items[id] || [0, 0, 0]; d.items[id] = it.map((v, i) => v || G.items[i]); d.ringe[id] = d.ringe[id] | ringMaske(G.L); G.ringNeu = !d.magnetfrei && ringAlle() === RINGE * RINGLEVEL.length; if (G.ringNeu) magnetSchenken(); G.zuschlag = Math.round(G.stars * [0, 0, .15, .3][stufe()]); d.bank += G.stars + G.zuschlag + tauschSterne(); const b = d.best[id] || {}, wer = d.two ? 'beide' : G.P[0].who; const it3 = G.items.filter(Boolean).length, q3 = G.stars / G.L.stars.length; G.med = it3 === 3 && q3 > .75 ? 3 : it3 > 0 && q3 > .5 ? 2 : 1; d.best[id] = { med: Math.max(b.med || 0, G.med), stars: Math.max(b.stars || 0, G.stars), time: Math.min(b.time || 1e9, G.time), sw: G.stars > (b.stars || 0) ? wer : b.sw, tw: G.time < (b.time || 1e9) ? wer : b.tw };
  const lauf = { p: punkte(G.stars, it3, G.time, stufe()), w: wer, z: G.time, g: stufe() }, liste = [...(d.hs[id] || []), lauf].sort((x, y) => y.p - x.p).slice(0, 3); d.hs[id] = liste; G.punkte = lauf.p; G.platz = liste.indexOf(lauf) + 1; Save.put();
}
function sim(dt) {
  if (G.bonus?.dive) return Tauchen.schritt(dt);
  const L = G.L; G.t += dt; G.zl = G.P.some(p => kann(p, 'zeit')) ? .85 : 1; Nacht.spueren(dt); Feuer.welt(dt); G.ft = (G.ft || 0) + dt * G.zl; hatT = G.t; G.bgT = Math.min(1, G.bgT + dt / (G.zone?.sanft ? 2.6 : 1.5)); const lead = G.P[0];
  if (G.st === 'play') G.time += dt; else if (G.st === 'win') { G.winT += dt; if (Math.random() < .5) part({ x: G.cam.x + rand(0, VW), y: G.cam.y - 10, vx: rand(-40, 40), vy: rand(120, 260), g: 30, l: 4, r: rand(5, 9), k: 'conf', w: rand(-6, 6), c: pick(['#ff4560', '#ffd23e', '#3fb8ff', '#4fd37a', '#a67bff', '#ff8a3c']) }); if (G.winT > (G.bonus ? 2.8 : 3.4) && !G.shown) { G.shown = 1; G.bonus ? bonusRaus() : UI.result(); } }
  // Bereich, Musik, Hintergrund
  const z = L.bossX != null ? bossZone() : zoneAt((G.P.find(q => !q.ko && !q.bub) || lead).x);
  if (z !== G.zone) { G.zone = z; setBG(z.bg); Music.hot = z.hot ? 1 : 0; if (z.karte) UI.karteZeigen(z.karte); if (z.mode === 'boss') mkBoss(); if (z.chase && !G.lava) G.lava = { x: Math.max(z.x + 100, lead.x) - 860 }; if (z.safe && G.lava) G.lava.stop = z.x + 60; }
  // Plattformen
  G.millA -= dt * .42; for (const q of L.plats) { const ox = q.x, oy = q.y; if (q.T && q.ax !== undefined) { const s = clamp(Math.sin(TAU * (G.t / q.T + (q.ph || 0))) * (q.halt ? 1.25 : 1), -1, 1); q.x = q.x0 + q.ax * s; q.y = q.y0 - q.ay * (s + 1) / 2; } else if (q.pend) { const e = q.pend, a = e.a * Math.sin(TAU * (G.t / e.T + e.ph)); q.x = e.x + Math.sin(a) * e.r - q.w / 2; q.y = e.y + Math.cos(a) * e.r; } else if (q.rot) { const a = G.millA + q.rot.a, r = q.rot; q.x = r.x + Math.cos(a) * r.r - q.w / 2; q.y = r.y + Math.sin(a) * r.r; } else if (q.lat) laterneStep(q, dt); q.dx = q.x - ox; q.dy = q.y - oy; if (q.kind === 'puff') { const u = ((G.t / q.T + (q.ph || 0)) % 1 + 1) % 1; q.sol = u < .68; q.warn = u > .5 && u < .68; } if (q.br) { q.br -= dt; if (q.br <= .0 && !q.gone) { q.br = .001; q.fall = (q.fall || 0) + 900 * dt; q.y = q.y0 + q.fall * 0; if (q.fall > 30) { q.gone = 1; q.bk = 2.6; Sound.play('crate'); burst(q.x + q.w / 2, q.y + 20, 10, q.morsch && q.kind !== 'basalt' ? ['#dd9549', '#8f5526'] : ['#6b5062', '#ff8a2a'], { k: 'crate', v: 200, g: 1300 }); } } if (q.gone) { q.br = .001; q.bk -= dt; if (q.bk <= 0) { q.gone = 0; q.br = 0; q.fall = 0; } } } }
  const cx = G.cam.x, x0 = Math.min(cx, lead.x) - 500, x1 = Math.max(cx + VW, lead.x) + 700; G.near = L.plats.filter(q => q.x < x1 && q.x + q.w > x0);
  // Auch wenn die Mitte weit außerhalb liegt, müssen Stege und Bunker bis zum letzten Brett sichtbar bleiben.
  G.act = L.ents.filter(e => {
    const r = (e.bw || 0) / 2;
    return !e.dead && ((e.x + r > x0 && e.x - r < x1) || e.type === 'bombs');
  });
  G.solid = G.act.filter(e => e.solid); G.sper = G.act.filter(e => e.type === 'sperre'); G.nstars = L.stars.filter(s => !s.got && s.x > x0 && s.x < x1);
  for (const p of G.P) { stepPlayer(p, dt); if (p.ghost && G.fr % 3 === 0) { p.ghosts = p.ghosts || []; p.ghosts.push({ o: poseOf(p), t: .28 }); p.ghost = 0; } }
  if (L.verst.length) versteckSchritt(dt); else if (L.tur) baden(dt);
  for (const e of G.act) if (!e.dead) E[e.type].u(e, ZAEH.has(e.type) && !e.gut ? dt * G.zl : dt); if (G.boss) bossStep(dt * G.zl); UI.kraftKarte(); if (G.kq.length) UI.karteDran();
  for (const s of G.nstars) { s.yy = (s.fl ? L.ground(s.x, G.t) - s.hug : s.y) + Math.sin(G.t * 3 + s.x * .02) * 4; if (s.got || G.st !== 'play') continue; for (const p of G.P) { if (p.bub || p.ko || (s.nur && p.innen !== s.nur)) continue; let d = Math.hypot(s.x - p.x, s.yy - p.y + 52); if (d > 0 && d < MAGNET && hat(p, 'magnet')) { if (!s.mag) { s.mag = .1; s.y = s.yy; s.fl = 0; } s.mag = Math.min(1, s.mag + dt * 2.6); const v = Math.min(d, (260 + 1100 * s.mag) * dt); s.x += (p.x - s.x) / d * v; s.y += (p.y - 52 - s.yy) / d * v; s.yy = s.y; d -= v; if (Math.random() < dt * 12) part({ x: s.x, y: s.y, l: .3, r: 3, c: '#fff6b0', k: 'star' }); } if (d < (G.bonus ? 76 : 60)) { takeStar(s, p); break; } if (p.croc && Math.hypot(s.x - p.croc.x, s.yy - p.croc.y) < 54) { takeStar(s, p); break; } if (p.dash > 0 && d < 130) { takeStar(s, p); break; } } }
  if (G.st === 'play') L.items.forEach((k, i) => { if (!G.items[i]) for (const p of G.P) if (!p.bub && !p.ko && (Math.hypot(k.x - p.x, k.y - p.y + 52) < 72 || (p.croc && Math.hypot(k.x - p.croc.x, k.y - p.croc.y) < 56))) { if (G.items[i]) break; G.items[i] = 1; Sound.play('item'); addStars(p, 5); burst(k.x, k.y, 24, ['#ffe14a', '#fff', '#8ff0ff'], { k: 'star', v: 360 }); pop(k.x, k.y - 50, `${G.items.reduce((a, b) => a + b)}/3`, '#ffe14a', 32); UI.hud(); } });
  if (G.st === 'play') for (const k of L.checks) if (!k.on && G.P.some(p => p.x > k.x && p.x < k.x + 400 && !p.bub && !p.ko)) { k.on = G.t; G.check = k; for (const p of G.P) { p.hautweg = 0;
    if (p.ko || p.bub?.ko) {
      // Die Fahne heilt auch den Bruder. Seine alte K.-o.-Zeit darf
      // die vollen Herzen nach der Wiederbelebung nicht überschreiben.
      const ziel = G.P.find(r => r !== p && !r.ko && !r.bub);
      if (ziel) bubble(p,k.x,k.y-80,{partner:ziel.i});
    }
    for (let i = Math.max(0,Math.floor(p.hp)), n = 0; i < HPM(p); i++) UI.zeig(p, 'herz', n++, i); if (p.hp < HPM(p)) { Sound.play('heart'); part({ x: p.x, y: p.y - 55, k: 'ring', r: 30, w: 14, l: .5, c: '#ff7d92' }); } p.hp = HPM(p); } Sound.play('check'); burst(k.x, k.y - 100, 20, ['#ffc928', '#fff', '#3fb8ff'], { k: 'star', v: 300 }); UI.hud(); }
  // Das gemeinsame Maximum ist eine Spielregel und gilt auch zwischen zwei Bildern.
  if (L.jubel!=null && G.time-L.jubel<2.4 && G.st==='play') sternenschweif(dt);
  if (G.st === 'play' && G.bonus) G.spitze = Math.max(G.spitze, bonusTempo());
  if (G.st === 'play' && L.goalX < 1e8 && G.P.some(p => p.x > L.goalX - 40 && !p.bub && !p.ko && p.hp > 0)) goalWin();
  // Lavawelle
  if (G.lava) { const l = G.lava, nah = G.P.reduce((a, p) => p.x < a.x ? p : a), px = nah.x, wart = nah.ko > 0 || nah.bub; if (l.stop && l.x > l.stop - 900) { l.x = lerp(l.x, l.stop - 900, .02); l.fade = (l.fade || 0) + dt; } else { const gap = px - l.x; if (l.rueck > 0) { const d = Math.min(l.rueck, 900 * dt); l.rueck -= d; l.x -= d; } else if (!wart || gap > 320) l.x += clamp((gap - (L.nah || 350)) * 2.2 + 610, 220, 1100) * dt;      // 610 ist das Reittempo: im Galopp bleibt die Welle genau im Abstand L.nah sichtbar dran
    if (!wart && gap < 120 && !(l.rueck > 0)) { let tr = false; for (const p of G.P) if (p.x - l.x < 160) tr = hurt(p, 1) || tr; if (tr) l.rueck = 260; else l.x = Math.min(l.x, px - 118); } } if (Math.random() < .7) part({ x: l.x + rand(-60, 60), y: L.ground(Math.max(0, l.x), G.t) - rand(100, 380), vx: rand(60, 340), vy: rand(-340, 0), g: 700, l: .9, r: rand(4, 9), c: pick(['#ff7a28', '#ffd25e']), k: 'glow' }); shake(1.6); }
  // zu zweit: wer zurückbleibt, kommt in der Blase nach
  if (G.P[1] && G.st === 'play') {
    const [a,b] = G.P;
    // Auf der Rutsche hängt sich das andere Kind hinten an
    if (L.tur) for (const [q, r] of [[a,b],[b,a]]) if (r.bahn && r.bahn.s > 130 && (q.x - r.bahn.b.X.at(-1)) * (r.bahn.b.X.at(-1) - r.bahn.b.X[0]) < 0 && (!q.bahn || q.bahn.b === r.bahn.b && r.bahn.b.art === 'wal' && !q.bahn.los) && !q.bub && !q.ko && !(q.schwebt > 0) && Math.hypot(q.x - r.x, q.y - r.y) > VW * .5) { q.bahn = { ...r.bahn, s: Math.max(0, r.bahn.s - 130), h: 0, vh: 0 }; q.on = null; }
    const ok = !a.bahn && !b.bahn && !(a.schwebt > 0) && !(b.schwebt > 0) && !a.bub && !b.bub && !a.ko && !b.ko && !G.wallL && !a.sturz && !b.sturz;
    G.hoch = ok && zuFuss(a) && zuFuss(b) && Math.abs(a.y - b.y) > VH * .72 && !a.lenk && !b.lenk ? (G.hoch || 0) + dt : 0;
    if (G.hoch > 1 || (ok && Math.abs(a.x - b.x) > VW * .7)) {
      const q = G.hoch > 1 ? L.tur ? (a.y > b.y ? a : b) : (a.idle > b.idle || (a.idle === b.idle && a.y > b.y) ? a : b) : (a.x < b.x ? a : b);
      const r = q === a ? b : a;
      G.hoch = 0; bubble(q, r.x - 50, r.y - 130, { partner:r.i });
    }
  }
  buddyStep(dt);
  if (G.st !== 'play' || G.paused || G.blende || lead.ko > 0 || lead.bub) Sound.loop(0, 500); else if (L.kor) Korsika.ton(lead,dt); else if (lead.bahn && lead.bahn.b.rutsche) { const v = lead.bahn.v, r = lead.bahn.b.art === 'rohr', f = lead.bahn.h > 20 ? .45 : 1; Sound.loop((.05 + .11 * sat(v / 1100)) * f, r ? 260 + v * .35 : 520 + v * 1.1); } else if (lead.mode === 'skate' && (lead.gr || lead.loop)) Sound.loop(.1, 420 + lead.vx * .3); else if (lead.mode === 'sand') Sound.loop(lead.gr ? .14 : .05, 500 + lead.vx * 1.1); else if (lead.mode === 'surf') Sound.loop(lead.gr ? .13 : .05, 900); else if (lead.mode === 'kite') Sound.loop(.07, 700 + Math.abs(lead.vy)); else if (G.lava) Sound.loop(.2, 130); else Sound.loop(0, 500);
  camera(dt);
}
// Zu Fuß bleibt das Bild stehen, solange die Höhe nur um eine Stufe schwankt. An tiefen Kanten schaut es nach unten, wenn dort etwas zum Landen liegt.
const RUHE = 36;
function ruhe(c, ref, p, dt) {
  if (c.ruhe === undefined || Math.abs(c.ruhe - c.gy) > 400) c.ruhe = ref;
  c.ruhe = clamp(c.ruhe, ref - RUHE, ref + RUHE);
  let tief = 0;
  if (p.gr && Math.abs(p.vx) < 400 && leer(p, p.x + p.f * 90)) {
    const unten = G.near.filter(q => !q.gone && !q.nur && q.y > p.y + 200 && q.y < p.y + 820 && (p.f > 0 ? q.x + q.w > p.x + 60 && q.x < p.x + 480 : q.x < p.x - 60 && q.x + q.w > p.x - 480)).map(q => q.y), g = G.L.ground(p.x + p.f * 260, G.t);
    if (g > p.y + 200 && g < p.y + 820) unten.push(g);
    if (unten.length) tief = Math.min(170, (Math.min(...unten) - p.y) * .5);
  }
  c.tiefT = tief ? (c.tiefT || 0) + dt : 0;
  return c.ruhe + (c.tiefT > .2 ? tief : 0);
}
function camera(dt) {
  if (!G.zone) G.zone = zoneAt(G.P[0].x);
  const A0 = G.P.filter(p => !p.ko && !(p.bub && G.P.some(q => q !== p && !q.ko && !q.bub && Math.hypot(q.x - p.x, q.y - p.y) > VW * .7))), wal = A0.filter(p => p.bahn?.b.art === 'wal'), A = wal.length && A0.length > 1 && Math.hypot(A0[0].x - A0[1].x, A0[0].y - A0[1].y) > VW * .7 ? [wal.sort((a, b) => b.bahn.s - a.bahn.s)[0]] : A0;      // im Walflug weit auseinander: dem Vorderen folgen, statt zwischen beiden ins Leere zu schauen
  const P = A.length ? A : G.P, ride = !['foot', 'boss'].includes(G.zone.mode), z = G.zone.mode === 'boss' ? (innerHeight < 500 ? 1.27 : 1.2) : G.lava && G.zone.chase ? 1.3 : ride ? 1.16 * (G.bonus ? 1.14 : 1) : G.L.kor ? Korsika.zoom() : G.L.tur && !G.bonus ? Tuerkei.zoom() : 1, fahrt = G.L.tur && P.some(p => p.bahn), k = 1 - Math.exp(-1.6 * dt), oz = VW, oz0 = G.zoom; G.zoom = lerp(G.zoom, z, k);
  // Ein gemeinsamer Bildausschnitt für die gesamte Breite der Arena.
  const gemeinsam = G.zone.mode === 'boss' && (G.P.length > 1 || G.boss?.finale);
  if (gemeinsam) {
    const basis = Math.max(900,(innerHeight < 500 ? 610 : 720) * W / HH);
    G.zoom = Math.max(G.zoom, 1360 / basis);
  }
  else if (G.zone.mode === 'boss' && G.boss?.weit) G.zoom = lerp(oz0, 1360 / Math.max(900,(innerHeight < 500 ? 610 : 720) * W / HH), 1 - Math.exp(-2.6 * dt));      // auch allein sieht man Grummel und seine Kugeln
  view(); const c = G.cam, kx = c.x, ky = c.y; c.x -= (VW - oz) * .3;
  const px = P.reduce((s, p) => s + (p.loop ? lerp(p.loop.x, p.x, .3) : p.bahn?.b.mx !== undefined && (p.hinten || p.y < p.bahn.b.unten && Math.abs(p.x - p.bahn.b.mx) < 300) ? lerp(p.bahn.b.mx, p.x, .25) : p.x), 0) / P.length, p = P[0]; c.f = lerp(c.f ?? 1, p.f, 1 - Math.exp(-1.5 * dt)); c.jagd = lerp(c.jagd || 0, G.lava && G.zone.chase ? .135 : 0, 1 - Math.exp(-1.6 * dt)); let tx = ride ? px - VW * (.27 + c.jagd) + clamp((p.vx - 480) * .12, -20, 60) : px - VW * (.5 - .12 * c.f) + clamp(p.vx * .12, -60, 60); if (G.zone.mode === 'boss') tx = G.zone.x + 650 - VW / 2 + clamp((px - G.zone.x - 650) * .7, -Math.max(0, 680 - VW / 2), Math.max(0, 680 - VW / 2));
  if (G.st === 'win') tx = (G.goal || { x: G.L.goalX }).x - VW * .5; c.x = lerp(c.x, tx, 1 - Math.exp(-(fahrt ? 9 : ride ? 7 : 5) * dt)); if (ride && p.dash <= 0) c.x = lerp(c.x, tx, 1 - Math.exp(-6 * dt)); if (gemeinsam && G.wallL) c.x = clamp(c.x, G.wallR + 70 - VW, G.wallL - 70);
  else if (P.length === 2 && G.st === 'play' && !P.some(q => q.bub)) {
    // Auch beim Auseinanderlaufen am schmalen Bildschirm beide Kinder im Blick behalten.
    const links = Math.min(P[0].x,P[1].x), rechts = Math.max(P[0].x,P[1].x);
    const rand = Math.min(44,(VW - rechts + links)/2);
    if (rand >= 0) c.x = clamp(c.x,rechts + rand - VW,links - rand);
  }
  c.x = clamp(c.x, 0, Math.max(0, G.L.len - VW - 20));
  // senkrecht: Boden als Bezug, ruhig bei Sprüngen
  const py = P.reduce((s, q) => s + q.y, 0) / P.length, gr = G.L.raw(p.x); let ref; if (G.zone.mode === 'kite') ref = Math.min(gr === Infinity ? c.gy : gr, py + VH * (GL - .46)); else if (G.zone.mode === 'boss') ref = G.L.raw(G.zone.x + 100); else if (ride) { const vor = G.bonus ? G.L.raw(p.x + 320) : gr, m = vor === Infinity || gr === Infinity ? gr : (gr + clamp(vor, gr - 200, gr + 300)) / 2; ref = Math.min(m === Infinity ? c.gy : m, py + VH * .34); if (G.bonus && p.gr && !p.loop) ref += clamp((p.gvy || 0) * .28, 0, 330); } else { ref = p.gr ? py + clamp((gr - py - 60) * .3, 0, VH * .11) * (gr < 1e8 && G.P.length < 2 ? 1 : 0) : Math.max(Math.min(c.gy, py + VH * .3), py - 30); if (p.on?.sicht) ref += p.on.sicht; if (py > c.gy) ref = py; if (G.t < G.malZeit) ref += 120; if (G.L.kor) ref += p.sturz ? 190 : p.vy > 340 ? Math.min(155, (p.vy - 340) * .2) : 0; if (G.L.verst.length) ref += versteckBlick(); if (G.zone.mode === 'foot') ref = ruhe(c, ref, p, dt); }
  // beim Heldenflug bleibt das Bild stehen, damit er wirklich bis zur Oberkante kommt
  if (fahrt) ref = Tuerkei.blick(p, ref, py); c.gy = lerp(c.gy, ref, 1 - Math.exp(-(fahrt ? 9 : ride ? 6 : 4.5) * dt)); c.y = c.gy - VH * GL; const fl = P.some(q => q.flug); if (fl && c.y < ky) { c.y = ky; c.gy = ky + VH * GL; } const rnd = 190 + VH * .06; c.rand = lerp(c.rand ?? rnd, fl ? 112 : rnd, 1 - Math.exp(-(fl ? 14 : 1.7) * dt)); const hi = py - (G.zone.schirm ? 540 : G.zone.mode === 'kite' ? 385 : c.rand); if (c.y > hi) c.y = hi; if (G.L.tur && py - c.y > VH * .84) c.y = py - VH * .84; if (G.bonus) for (const q of G.pops) { q.x += (c.x - kx) * .9; q.y += (c.y - ky) * .9; } c.sh = Math.max(0, c.sh - dt * 34); if (c.sh > 14) c.sh = 14;
}

// ---------- Bild ----------
let vig; function vignette(c, col, a) { if (!vig || vig.k !== col) { vig = mk(256, 144); vig.k = col; const q = vig.getContext('2d'), [R, Gc, B] = hex(col); const g = q.createRadialGradient(128, 62, 50, 128, 72, 168); g.addColorStop(0, 'rgba(10,14,34,0)'); g.addColorStop(1, 'rgba(10,14,34,.30)'); q.fillStyle = g; q.fillRect(0, 0, 256, 144); q.fillStyle = lg(q, 0, 0, 0, 90, `rgba(${R},${Gc},${B},${a * 1.8})`, `rgba(${R},${Gc},${B},0)`); q.fillRect(0, 0, 256, 144); } c.drawImage(vig, 0, 0, VW, VH); }
// Neuer Hintergrund schiebt sich mit weichem Verlauf von rechts herein (kein doppeltes Bild wie beim Überblenden)
let wischCv;
function hereinschieben(c, T, zeig, fw = VW * .2) {
  if (T <= 0) return; const cv = c.canvas, x = VW - T * (VW + fw); if (!wischCv || wischCv.width !== cv.width || wischCv.height !== cv.height) wischCv = mk(cv.width, cv.height);
  const q = wischCv.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, cv.width, cv.height); q.setTransform(S, 0, 0, S, 0, 0); zeig(q);
  q.globalCompositeOperation = 'destination-in'; q.globalAlpha = 1; q.fillStyle = lg(q, x, 0, x + fw, 0, 'rgba(0,0,0,0)', '#000'); q.fillRect(0, 0, VW + 2, VH + 2); q.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(wischCv, 0, 0); c.restore();
  // Eine helle Dunstbank zieht mit der Naht mit und verdeckt sie
  const m = x + fw / 2, b = fw * 1.5, T2 = n => (IMG['b_' + n] ? topCol(n) : 'rgb(180,205,230)').match(/\d+/g).map(Number), A = T2(G.bgA || G.bgB), B = T2(G.bgB), h = A.map((v, i) => Math.round((v * .5 + B[i] * .5) * .72 + 240 * .28)).join(','), f = a => `rgba(${h},${a})`;
  c.save(); c.fillStyle = lg(c, m - b, 0, m + b, 0, f(0), f(.42), f(.86), f(.94), f(.86), f(.42), f(0)); c.fillRect(m - b, 0, b * 2, VH); c.restore();
}
// Das Brett liegt vor der Wasserkante; nur ein schmaler Schaumsaum schwappt über seine Unterseite
function brettsaum(c, t) {
  for (const o of [G.buddy?.o, ...G.P]) {
    if (!o || (o.mode || o.m) !== 'surf' || !o.gr || o.on || o.bub || o.ko > 0 || !G.L.isSea(o.x)) continue; const g = x => G.L.ground(x, t), jet = zoneAt(o.x).jet, l = jet ? 84 : 58, u = jet ? 13 : 9; if (Math.abs(g(o.x) - o.y) > 14 || !G.L.isSea(o.x - l) || !G.L.isSea(o.x + l)) continue;
    const P = new Path2D(); for (let i = -10; i <= 10; i++) P.lineTo(o.x + i / 10 * l, g(o.x + i / 10 * l) + u + 1.6 * Math.sin(i * 1.3 + t * 9)); for (let i = 10; i >= -10; i--) P.lineTo(o.x + i / 10 * l, g(o.x + i / 10 * l) + u + (jet ? 13 : 9) * Math.sqrt(1 - (i / 10) ** 2) + 1.4 * Math.sin(i * 1.9 - t * 7)); P.closePath();
    c.fillStyle = G.L.lavasee ? '#fff0a8' : '#fff'; c.fill(P);
  }
}
function eintauchen(c, p, t) {
  const g = G.L.gaps.find(q => q.kind === 'water' && p.x > q.x0 && p.x < q.x1); if (!g) return; const y = g.yb + g.sp; if (p.y < y + 2) return;
  const x0 = Math.max(g.x0, p.x - 52), x1 = Math.min(g.x1, p.x + 52), w = x => y + Math.sin(x / 38 + t * 2.6) * 4 + Math.sin(x / 17 - t * 2) * 2, P = new Path2D(); P.moveTo(x0, w(x0)); for (let x = x0 + 8; x < x1; x += 8) P.lineTo(x, w(x)); P.lineTo(x1, w(x1)); P.quadraticCurveTo((x0 + x1) / 2, p.y * 2 - y + 30, x0, w(x0));
  c.fillStyle = G.id === 'tha' ? 'rgba(53,207,200,.82)' : 'rgba(74,147,172,.82)'; c.fill(P); c.beginPath(); for (let x = x0 - 6; x <= x1 + 6; x += 8) x === x0 - 6 ? c.moveTo(x, w(x)) : c.lineTo(x, w(x)); c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 4; c.stroke();
}
function render(dt) {
  if (G.bonus?.dive) return Tauchen.bild(dt);
  const c = ctx, L = G.L, cam = G.cam, t = G.t; c.setTransform(S, 0, 0, S, 0, 0); const GY = VH * GL; const sx = cam.sh ? rand(-1, 1) * cam.sh : 0, sy = cam.sh ? rand(-1, 1) * cam.sh * .7 : 0;
  const dy = cam.gy - (L.mittel ? L.mittel(cam.x + VW * .4) : 600), zeig = (n, a, z = c) => { const r = G.rng[n] || [0, L.len]; drawBG(z, n, VW, VH, GY, cam.x + sx, (cam.x - r[0]) / Math.max(1, r[1] - r[0] - VW * .5), dy, t, a); };
  if (L.kor) Korsika.hintergrund(c, zeig, cam); else if (G.bgT < 1) { zeig(G.bgA, 1); if (G.zone?.sanft) zeig(G.bgB, ease(G.bgT)); else hereinschieben(c, ease(G.bgT), q => zeig(G.bgB, 1, q)); } else zeig(G.bgB, 1); voegel(c, t, cam.x, VH * GL, 1); laternenFern(c, t); falter(c, t);
  c.save(); c.translate(-cam.x + sx, -cam.y + sy); const x0 = cam.x - 60, x1 = cam.x + VW + 60;
  if (L.pinien) pinienBild(c, L.pinien, false, x0, x1);
  sturmLicht(c, L);
  if (L.tur) Tuerkei.raeume(c, t);
  for (const d of L.deco) if (d.x > x0 - (d.lang || 380) && d.x < x1 + (d.lang || 380)) { c.globalAlpha = 1; if (d.n === 'seil') seil(c, d); else if (d.sockel) { toon(c, [[rr(d.x - 91, d.y - 6, 190, d.sockel + 6, 4), '#8d8791']], 4); c.fillStyle = 'rgba(30,24,44,.16)'; for (let y = 14, n = 0; y < d.sockel; y += 17, n++) { c.fillRect(d.x - 89, d.y + y, 186, 2.4); for (let x = -70 + (n & 1) * 19; x < 88; x += 38) c.fillRect(d.x + x, d.y + y, 2.4, 17); } put(c, d.n, d.x, d.y, d.v, d.s, d.f); } else if (d.watt) put(c, d.n, d.x, d.y, d.v, d.s, d.f, d.f * .14); else if (d.n === 'kutter' || d.n === 'yacht') put(c, d.n, d.x, d.y + Math.sin(t * 1.9 + d.x) * 1.8, d.v, d.s, d.f, Math.sin(t * 1.4 + d.x * .01) * .028); else put(c, d.n, d.x, d.y, d.v, d.s, d.f); if (d.weg) palmweg(c, d); if (d.n === 'oturm' || d.n === 'cordouan') glow(c, d.x, d.y - (d.n === 'oturm' ? 446 : 452) * d.s, 80 + Math.sin(t * 3) * 14, '#fff2b0', .8); }
  const back = G.act || []; for (const e of back) if (!e.dead && HINTEN[e.type]) E[e.type].d(c, e, t);
  for (const q of L.plats) if (q.halt && q.halt.x > x0-600 && q.halt.x < x1+600) tragwerk(c,q.halt);
  if (L.verst.length) versteckHinten(c, t);
  if (L.kor) Korsika.boden(c, L, x0, x1, t); else {
  const spalten = L.gaps.filter(g => g.x1 > x0 - 110 && g.x0 < x1 + 110);
  for (const g of spalten) drawGap(c, g, cam, VH, t);
  for (let k = Math.floor((cam.x - 20) / CW); k * CW < cam.x + VW + 20; k++) {
    const q = chunk(L,k); if (!q.cv) continue;
    const x = k*CW-1;
    c.drawImage(q.cv,x,q.top,CW+2,q.h);
    // Auch ganz unten im Hochformat den Materialverlauf und offene Spalten erhalten.
    if (q.bot < cam.y + VH) c.drawImage(q.cv,0,q.cv.height-5,q.cv.width,3,x,q.bot-2,CW+2,cam.y+VH-q.bot+20);
  }
  const next = Math.floor((cam.x + VW) / CW) + 1;
  if (G.fr % 12 === 0 && next * CW < L.len) chunk(L, next);
  for (const g of spalten) Ufer.spalte(c,L,g,t);
  Ufer.stufen(c,L,x0,x1,t);
  tufts(c, L, x0, x1, t); if (L.verst.length) versteckMitte(c, t); if (L.id === 'lan') Lanzarote.mitte(c, t);
  // Das Strandtuch liegt flach über der Sandkante, aber unter den Füßen.
  if (L.tuecher) for (const d of L.tuecher) if (d.x > x0-85 && d.x < x1+85) put(c, d.n, d.x, d.y, d.v, d.s, d.f);
  }
  if (L.tur || G.haupt?.L?.tur || L.zones.some(z => z.teppich)) Tuerkei.abend(c);
  nachtLicht(c, t); for (const q of G.near) drawPlat(c, q, t);
  for (const k of L.checks) if (k.x > x0 && k.x < x1) { const see = L.isSea(k.x); if (see) { k.y = L.ground(k.x, t) - 12; const n = Math.sin(t * 1.7 + k.x) * .05; c.save(); c.translate(k.x, k.y); c.rotate(n); toon(c, [[rr(-44, -7, 88, 27, 12), '#e8323c'], [rr(-15, -7, 30, 27, 1), '#fff']], 4.4); c.fillStyle = 'rgba(20,14,50,.2)'; c.fill(rr(-44, 9, 88, 11, 6)); c.restore(); }      // auf dem Meer steht die Fahne auf einer Boje
  const an = k.on && !k.weg, u = an ? sat((t - k.on) * 2.4) : 0; if (k.weg) c.globalAlpha = .55; put(c, 'flag', k.x, k.y + 2, an ? 1 + (Math.floor(t * 8) % 3) : 0, 1 + Math.sin(u * Math.PI) * .22); c.globalAlpha = 1; }
  if (L.goalX < 1e8 && L.goalX > x0 - 420 && L.goalX < x1 + 420) drawGoal(c, t); if (G.st === 'win' && G.boss) { const w = G.winT, x = G.goal.x, y = G.goal.y - ease(sat(w / 1.6)) * 60 + 20, s = ease(sat(w * 2)) * 1.5; if (s > .05) { glow(c, x, y, 260, '#ffdc56', .9); rays(c, x, y, 230, t * 14, .95); UI.sonnenkreis(c, x, y, s * .66, t * .45); } }
  L.items.forEach((k, i) => { if (!G.items[i] && k.x > x0 && k.x < x1) { const y = k.y + Math.sin(t * 2.4 + i) * 7; glow(c, k.x, y, 90, '#ffe9a0', .9); rays(c, k.x, y, 74, t * 12, .8); put(c, L.D.item, k.x, y, 0, 1.15, 1, Math.sin(t * 2) * .12); } });
  for (const s of G.nstars) if (!s.got && s.x > x0 && s.x < x1) { if (s.nur) { if (s.nur.a > .98) continue; c.globalAlpha = 1 - s.nur.a; } if (s.hoch || s.sprung) glow(c, s.x, s.yy ?? s.y, 62, '#35d6ff', .95); const v = Math.floor(t * 11 + s.x * .023) % 12; if (s.hoch || s.sprung) blauStern(c, s.x, s.yy ?? s.y, v); else put(c, 'star', s.x, s.yy ?? s.y, v, 1); c.globalAlpha = 1; }
  for (const e of back) if (!e.dead && !HINTEN[e.type] && e.type !== 'sperre' && !(e.nur && e.nur.a > .98)) { if (e.nur) c.globalAlpha = 1 - e.nur.a; E[e.type].d(c, e, t); if (e.nur) c.globalAlpha = 1; }
  if (G.boss) { const b = G.boss; if (b.z && b.z.w) { c.globalAlpha = .2 + b.z.w * .45; c.fillStyle = '#ffe14a'; c.fillRect(b.z.x - 38, cam.y, 76, b.gy - cam.y); c.globalAlpha = 1; } if (b.z && b.z.f) { glow(c, b.z.x, b.gy - 40, 200, '#fff2a0', 1); const hx = b.x + b.f * HAND[0], hy = b.y + HAND[1]; bolt(c, b.z.x, hy + 30, b.gy, 12, Math.floor(t * 30)); for (const [col, w] of [['rgba(80,190,255,.5)', 22], ['#5fd0ff', 11], ['#fff', 5]]) ln(c, col, w, hx, hy, (hx + b.z.x) / 2 + Math.sin(t * 60) * 12, hy - 18, b.z.x, hy + 30); } if (b.st === 'aim' || b.st === 'slam') { gwarn(c, b.x, b.gy, 120, t); } else { c.fillStyle = 'rgba(18,16,48,.25)'; c.fill(el(b.x, b.gy + 4, 100 * (b.sz || 1), 12)); } gvorher(c, b, t); drawBoss(c, b, t); for (const h of G.hail) { glow(c, h.x, h.y, 44, '#ffb01f', .7); c.save(); c.translate(h.x, h.y); c.rotate(h.r); gmid(c, 'stein', 0, 0, 1.3); c.restore(); } }
  const figuren = () => {
  for (const p of G.parts) if (p.hinten && p.x > x0 && p.x < x1 && !(p.land && ueberWasser(p))) flug(c, p); c.globalAlpha = 1;      // was vom Brett hochfliegt, bleibt hinter den Figuren
  if (G.buddy?.o) fahne(c, G.buddy.o, G.buddy, t); for (const p of G.P) if (['surf', 'sand'].includes(p.mode)) fahne(c, { x: p.x, y: p.y, m: p.mode, gr: p.gr && !p.on }, p, t);
  if (G.lava) drawLava(c, t);
  const vorn = G.buddy?.halt > .02 && G.buddy.wo === 'flug'; if (!vorn) drawBuddy(c);      // beim Heldenflug hängt der Bruder vor dem Schweif
  for (let i = G.P.length - 1; i >= 0; i--) { const p = G.P[i]; if (p.fort || p.bahn && Tuerkei.imRohr(p)) continue; if (p.ghosts) { for (const g of p.ghosts) { g.t -= dt; if (g.t > 0) drawActor(c, g.o, g.t * 1.6); } p.ghosts = p.ghosts.filter(g => g.t > 0); } if (p.mode !== 'kite' && !p.loop && !p.ab && !p.durch) shadow(c, p.x, p.y, p.mode === 'camel' ? 70 : 34); if (p.wurf) wurfBrett(c, p, t); const bl = p.inv > 0 && !p.ab && !p.durch && !p.wurf && !p.bub && !p.ko && Math.floor(t * 14) % 2; if (!bl) { const o = poseOf(p); if (p.boost > 0 || p.dash > 0) glow(c, p.x + Math.sin(p.tilt) * 56, p.y - Math.cos(p.tilt) * 56, 110, '#8fe0ff', .6); if (p.stark > 0 && !p.ko && !p.bub) starkSchein(c, p, t); drawActor(c, o); } if (p.blase && hat(p, 'schild') && !p.ko && !p.bub && G.st === 'play') { const gz = SIZE[p.who] * (['batman', 'pirate', 'knight'].includes(Save.d.hat[p.who]) ? 1.1 : 1), Y = p.y - (p.mode === 'camel' ? 120 - (p.wade || 0) : (p.duck ? 52 : 70) * gz), r = (p.mode === 'camel' ? 96 : (p.duck ? 66 : 84) * gz) + Math.sin(t * 3) * 2; c.fillStyle = 'rgba(150,220,255,.13)'; c.fill(el(p.x, Y, r)); c.strokeStyle = 'rgba(25,30,63,.7)'; c.lineWidth = 5.6; c.stroke(el(p.x, Y, r)); c.strokeStyle = '#bfeaff'; c.lineWidth = 2.6; c.stroke(el(p.x, Y, r)); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 6; c.beginPath(); c.arc(p.x, Y, r - 9, 3.55, 4.35); c.stroke(); c.fillStyle = '#fff'; c.fill(el(p.x + r * .52, Y + r * .46, 4.5, 4.5)); } if (p.croc) { const k = p.croc; glow(c, k.x, k.y, 50, '#8fd8ff', .5); put(c, 'croc', k.x, k.y, 0, .25 + .25 * sat(k.t * 9), k.f, k.f * k.t * 12); }; if (G.P.length > 1 && !p.ko) { c.fillStyle = i ? '#3fb8ff' : '#ffc928'; const Y = p.y - (p.mode === 'camel' ? 270 - (p.wade || 0) : 158) + Math.sin(t * 5) * 3; toon(c, [[pl(p.x - 11, Y, p.x + 11, Y, p.x, Y + 14), i ? '#3fb8ff' : '#ffc928']], 2.6); } }
  if (vorn) drawBuddy(c);
  for (const p of G.P) if (p.fd || p.sinn > 0) Nacht.davor(c, p, t);
  };
  const see = G.P.some(p => p.mode === 'surf' || p.mode === 'sand'); if (!see) figuren();      // beim Surfen kommen die Figuren erst nach dem Wasser, sonst verschwindet das Brett dahinter
  for (const e of G.sper) E.sperre.d(c, e, t);      // man verschwindet beim Ducken unter dem Haus
  for (const p of G.P) if (!p.bub) eintauchen(c, p, t);
  for (const p of G.P) if (p.ko > 0 && p.gr) for (let i = 0; i < 5; i++) { const a = t * 1.5 + i * TAU / 5; put(c, 'star', p.x + p.f * 34 * SIZE[p.who] + Math.cos(a) * 40, p.y - 74 + Math.sin(a) * 11, i * 2, .62 + .12 * Math.sin(a)); }      // Sternchen über dem Kopf
  for (const p of G.P) if (p.ko > 0 && p.gr) liegt(c, p, t);
  if (G.bonus) loopingVorn(c);
  if (L.verst.length) versteckVorn(c, t); if (L.id === 'lan') Lanzarote.vorn(c, t); if (L.tur) Tuerkei.vorn(c, t);
  for (const e of back) if (e.type === 'bunker' && !e.rampe) bunkerVorn(c, e, t);
  if (L.pinien) pinienBild(c, L.pinien, true, x0, x1);
  if (L.kor) { Korsika.wasser(c,L,t); Korsika.vorn(c,L); } else drawSea(c, L, cam, VW, VH, t); if (see) { figuren(); brettsaum(c, t); } for (const e of back) if (e.rampe) bunkerNass(c, e, t); drawParts(c, dt);
  for (let i = G.pops.length - 1; i >= 0; i--) { const q = G.pops[i]; q.t += dt; const lf = q.l || 1.1 + q.s.length * .035; if (q.t > lf) { G.pops.splice(i, 1); continue; } const u = q.t / lf, k = q.t < .16 ? q.t / .16 * 1.15 : 1; const z = Math.min(q.z, (VW - 40) / (q.s.length * .52)); c.save(); c.font = `italic 800 ${z}px "Barlow Condensed", sans-serif`; const halbe = c.measureText(q.s).width / 2, hw = halbe + (q.icon ? 58 : 14); c.translate(clamp(q.x, cam.x + hw, cam.x + VW - hw), Math.max(q.y - u * 46, cam.y + 104)); c.scale(k, k); c.globalAlpha = Math.min(1, (1 - u) * 4); c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 8; c.strokeText(q.s, 0, 0); c.fillStyle = q.c; c.fillText(q.s, 0, 0); if (q.icon) put(c,q.icon,halbe+30,9,0,.68,1,.14); c.restore(); }
  c.restore(); { const alt = G.bgT < .5 && G.bgA, th = alt ? G.bgA : G.bgB, gr = BG[th].grade; c.save(); c.globalAlpha = G.bgT < 1 ? Math.abs(2 * G.bgT - 1) : 1; weather(c, t, th); vignette(c, gr[0], gr[1]); c.restore(); }      // Wetter und Tönung wechseln weich mit dem Hintergrund
  if (G.bonus) bonusBild(c, t); else if (L.tur) Pass.bild(c, t);
}
const BUNT = ['#ff4560', '#ff9a3c', '#ffe14a', '#4fd37a', '#3fb8ff', '#a67bff'];
const WINDFARBE = ['#4fe3e0', '#8ff0ff', '#fff', '#5fd0ff', '#bfeaff', '#8ff0ff'];
function starkSchein(c, p, t) { const F = p.rausch ? WINDFARBE : BUNT; // Superkraft: bunter Schein, der Ring zeigt die restliche Zeit; am Ende blinkt er
  if (p.stark < 1.6 && Math.floor(t * 10) % 2) return; const Y = p.y - (p.mode === 'camel' ? 120 - (p.wade || 0) : 56), r = p.mode === 'camel' ? 104 : 74, k = Math.floor(t * 9); glow(c, p.x, Y, r * 1.9, F[k % 6], .75); rays(c, p.x, Y, r * 1.5, t * 40, .8);
  c.lineCap = 'round'; for (const [w, col] of [[10, INK], [5.5, F[(k + 2) % 6]]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(p.x, Y, r, -Math.PI / 2, -Math.PI / 2 + TAU * sat(p.stark / p.starkM)); c.stroke(); }
}
// Ohne Herzen am Boden: der Ring läuft ab, darin steht, was dann kommt: die Rettung an der Fahne oder das leere Herz
function liegt(c, p, t) {
  const x = p.x + p.f * 10, y = p.y - 190 + Math.sin(t * 3) * 4, u = sat(p.ko / PAUSE), k = G.check, rettung = G.tausch || k && !k.weg || G.P.some(q => q !== p && !q.ko && !q.bub); c.save(); c.globalAlpha = sat((PAUSE - p.ko) * 2); c.fillStyle = 'rgba(17,27,56,.82)'; dot(c, x, y, 47); c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(x, y, 39, 0, TAU); c.stroke(); c.strokeStyle = rettung ? '#ffc928' : '#ff4560'; c.beginPath(); c.arc(x, y, 39, -Math.PI / 2, -Math.PI / 2 + TAU * u); c.stroke();
  if (rettung) put(c, 'flag', x - 7, y + 25, 1 + Math.floor(t * 6) % 3, .42); else { c.translate(x, y + 2); c.scale(1.9, 1.9); c.translate(-12, -12.5); const P = pa('M12 21.500C5 16.500 2 12.500 2 8.500 2 5.300 4.300 3 7.200 3c2.100 0 3.800 1.100 4.800 3 1-1.900 2.700-3 4.800-3C19.700 3 22 5.300 22 8.500 22 12.500 19 16.500 12 21.500z'); c.fillStyle = '#5b6484'; c.fill(P); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke(P); c.beginPath(); c.moveTo(12, 6); c.lineTo(9.6, 10.4); c.lineTo(14, 13.4); c.lineTo(12, 20); c.stroke(); } c.restore();
}
function weather(c, t, k = G.bgB) { // Stimmung in der Luft
  const n = 26, X = (i, v, w) => ((hash(i) * 1.4 * VW + t * v - G.cam.x * w) % (VW + 40) + VW + 40) % (VW + 40);
  if (k === 'lan2') { for (let i = 0; i < n * 1.5; i++) { const x = X(i, -(40 + hash(i + 9) * 60), .4), y = VH * GL - ((t * (50 + hash(i + 3) * 80) + hash(i + 7) * 900) % (VH * GL + 40)); if (i & 1 && SPR.glut0) { c.save(); c.globalAlpha *= .75; put(c, 'glut', x + Math.sin(t * 2 + i) * 8, y, i % 6, .55 + hash(i + 5) * .5, 1, Math.sin(t * 2.4 + i * 2) * .6); c.restore(); } } }
  else if (k === 'ost1' || k === 'atl1') { c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < n * .6; i++) dot(c, X(i, 14 + hash(i + 9) * 30, .5), VH * GL * (.2 + .7 * hash(i + 3)) + Math.sin(t + i) * 16, 1.5 + hash(i) * 1.6); }
  else if (k === 'tha2') for (let i = 0; i < n * .5; i++) glow(c, X(i, 10 + hash(i + 9) * 26, .5), VH * GL * (.15 + .75 * hash(i + 3)) + Math.sin(t * 1.3 + i) * 22, 13 + 5 * Math.sin(t * 3 + i), '#e8ff8a', .8);
  else if (k === 'boss1') { c.strokeStyle = 'rgba(190,200,255,.4)'; c.lineWidth = 1.7; c.beginPath(); for (let i = 0; i < n * 1.8; i++) { const y = (hash(i) * 900 + t * 900) % (VH * GL), x = X(i + 5, -190, .8); c.moveTo(x, y); c.lineTo(x - 6, y + 28); } c.stroke(); }
}
function falter(c, t) { // Schmetterlinge im Dschungel, hinter allem anderen: vier Flügel mit Kontur, die auf- und zuklappen
  if (G.bgB !== 'tha2') return; for (let i = 0; i < 6; i++) { const W = VW + 80, x = ((hash(i + 30) * 1.4 * VW + t * (12 + hash(i) * 26) - G.cam.x * .3) % W + W) % W - 40, y = VH * GL * (.2 + .55 * hash(i + 3)) + Math.sin(t * 1.1 + i) * 26, k = .35 + .65 * Math.abs(Math.sin(t * 8 + i * 2)), q = [['#ff8ad0', '#ffd0ee'], ['#ffb01f', '#ffe39a'], ['#5fc8ff', '#c8eeff']][i % 3];
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * .9 + i) * .3); for (const s of [-1, 1]) { c.save(); c.scale(s * k, 1); toon(c, [[el(10, -7, 9.5, 8, -.5), q[0]], [el(8, 6, 6.5, 6, .5), q[1]]], 2.6); c.restore(); } ln(c, INK, 4.4, 0, -9, 0, 9); ln(c, INK, 1.6, 0, -8, -5, -16); ln(c, INK, 1.6, 0, -8, 5, -16); c.restore(); }
}
function voegel(c, t, cx, GY) { // Möwenschwarm weit hinten
  if (!['ost1', 'ost2', 'atl1', 'atl2', 'lan3', 'lan4', 'dus1', 'dus2', 'tha1', 'tha3'].includes(G.bgB)) return; const W = VW + 400; for (let i = 0; i < 6; i++) { const x = ((hash(i + 60) * 300 + t * (22 + i * 2) - cx * .05 + (i > 3 ? W * .55 : 0)) % W + W) % W - 200, y = GY * (.22 + hash(i + 8) * .22) + Math.sin(t * .7 + i) * 12, f = Math.sin(t * (6 + i * .4) + i * 2) * 5, s = .8 + hash(i) * .5; c.lineCap = c.lineJoin = 'round'; for (const [w, col] of [[4.6, 'rgba(30,44,70,.55)'], [2.6, '#fff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x - 13 * s, y - f - 2); c.quadraticCurveTo(x - 6 * s, y - 5 - f * .4, x, y); c.quadraticCurveTo(x + 6 * s, y - 5 - f * .4, x + 13 * s, y - f - 2); c.stroke(); } }
}
function tufts(c, L, x0, x1, t) { // Gras, das sich im Wind wiegt und beim Vorbeilaufen biegt
  const P = [new Path2D(), new Path2D(), new Path2D()], I = new Path2D(); let any = 0; for (let j = Math.floor(x0 / 15); j * 15 < x1; j++) { const x = j * 15 + hash(j) * 12; if (L.M[clamp(Math.round(x / ST), 0, L.M.length - 1)] !== 'grass' || (!G.bonus && Math.abs(x - L.goalX) < 316)) continue; const y = L.ground(x, t); if (y > 1e8) continue; any = 1; let b = Math.sin(t * 2 + x * .01) * 5 + Math.sin(t * 5 + x) * 1.4; for (const p of G.P) { const d = x - p.x; if (Math.abs(d) < 44 && Math.abs(p.y - y) < 30) b += Math.sign(d || 1) * (44 - Math.abs(d)) * .45; } const h = 13 + hash(j + 5) * 15; halm(I, x, y + 4, h + 3, 4.6, b); halm(P[Math.abs(j) % 3], x, y + 4, h, 3.2, b); if (hash(j + 11) > .92) { c.fillStyle = INK; const X = x + b, Y = y - h - 5; dot(c, X, Y, 9.4); c.fillStyle = pick(['#ff6a9a', '#ffffff', '#ffd23e', '#ffffff'], () => hash(j + 2)); for (let i = 0; i < 6; i++) dot(c, X + Math.cos(i * TAU / 6) * 4.6, Y + Math.sin(i * TAU / 6) * 4.6, 3); c.fillStyle = '#ffb01f'; dot(c, X, Y, 3.2); } }
  if (any) { c.fillStyle = '#143a14'; c.fill(I); P.forEach((q, i) => { c.fillStyle = [GRAS[2], GRAS[3], GRAS[4]][i]; c.fill(q); }); }
}
function drawGoal(c, t) {
  if (G.bonus) return bonusTor(c, t);
  const L = G.L, x = L.goalX, y = L.goalY; put(c, 'empore', x, L.empY + 3); for (const s of [-1, 1]) glow(c, x + s * 288, L.empY - 58, 62 + 7 * Math.sin(t * 9 + s), '#ff9a2a', .6); const w = G.st === 'win' ? G.winT : 0, gy = y - 112 - Math.sin(t * 2) * 8 - ease(sat(w / 2)) * 190, col = GEM[L.D.gem][0]; glow(c, x, gy, 150 + w * 200, col, .9); rays(c, x, gy, 120 + w * 220, t * 14, .95); put(c, 'gem', x, gy, L.D.gem, 1 + sat(w) * .5, 1, Math.sin(t * 1.5) * .08);
}
function drawLava(c, t) { // Lawine aus glühender Lava, die sich hinter den Dromedaren herwälzt
  const l = G.lava, a = 1 - sat((l.fade || 0) / 2.5); if (a <= 0 || l.x < G.cam.x - 460) return; const L = G.L, x = l.x, g = L.raw(clamp(x, 0, L.len - 20)), y = g === Infinity ? G.cam.gy : g, X0 = G.cam.x - 60; c.save(); c.globalAlpha = a; glow(c, x + 60, y - 180, 640, '#ff5a1a', a);
  for (let i = 0; i < 5; i++) { const u = (t * .2 + i / 5) % 1; c.globalAlpha = a * Math.min(1, u * 5, (1 - u) * 2.2); put(c, 'rauch', x - 120 - hash(i) * 190 - u * 90, y - 250 - u * 250, i % 3, .7 + u * .9); } c.globalAlpha = a;      // Rauch über dem Kamm
  // gemalte Welle mit hohem Kamm: folgt der geglätteten Bodenhöhe und -neigung, nach links gespiegelt fortgesetzt; davor schwappt die glühende Masse
  const sp = SPR['lavaw' + Math.floor(t * 8) % 4]; if (sp) { const [n, sx, sy, sw, sh, w, h] = sp, im = IMG[n], vorn = x + 140; const boden = X => { let a = 0, m = 0; for (let k = -5; k <= 5; k++) { const q = L.raw(clamp(X + k * 36, 0, L.len - 20)); if (q !== Infinity) { a += q; m++; } } return m ? a / m : null; };
    const b1 = boden(x) ?? l.g1 ?? y, b0 = boden(x - 420) ?? l.g0 ?? b1, near_ = l.gx !== undefined && Math.abs(l.gx - x) < 200; l.g1 = near_ ? lerp(l.g1, b1, .14) : b1; l.g0 = near_ ? lerp(l.g0, b0, .14) : b0; l.gx = x; const k = clamp((l.g1 - l.g0) / 420, -.45, .45), Y = X => l.g1 + (X - x) * k + 8 + Math.sin(t * 4) * 2, U = G.cam.y + VH + 80, A = Math.min(X0, vorn - w - 20), auf = 1 + .05 * Math.sin(t * 2.6);
    c.save(); c.transform(1, k, 0, auf, vorn - w, Y(vorn - w)); c.drawImage(im, sx, sy, sw, sh, 0, -h, w, h); if (vorn - w > X0) { c.scale(-1, 1); c.transform(1, -2 * k, 0, 1, 0, 0); c.drawImage(im, sx, sy, sw, sh, -1, -h, w, h); } c.restore();
    const e = vorn - 70, M = new Path2D(); M.moveTo(A, Y(A) - 40); M.lineTo(e - 60, Y(e - 60) - 40); M.lineTo(e, Y(e) - 3); M.bezierCurveTo(e - 50, Y(e) + 60, e - 60, Y(e) + 150, e - 140, U); M.lineTo(A, U); M.closePath();
    c.save(); c.clip(M); const see = IMG.lavasee, B = 480, H = see ? B * see.height / see.width : 0, o = (t * 90 - x) % B; c.transform(1, k, 0, 1, 0, l.g1 - x * k + 8); c.fillStyle = '#b00812'; c.fillRect(A, H - 40, e - A, U - G.cam.y + 600);
    if (see) for (let X = Math.floor((A - o) / B) * B + o; X < e; X += B) c.drawImage(see, X, -32, B + 1, H); c.restore();
    const R = new Path2D(); R.moveTo(e, Y(e) - 3); R.bezierCurveTo(e - 50, Y(e) + 60, e - 60, Y(e) + 150, e - 140, U); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(R); }
  for (let i = 0; i < 10; i++) { const u = (t * .9 + hash(i)) % 1; glow(c, x + 60 + hash(i + 2) * 90 + u * 130, y - 300 - Math.sin(u * Math.PI) * 130 + u * 240, 30 * (1 - u) + 6, '#ff9a3a', a * (1 - u)); } c.restore();
}

// ---------- Hauptschleife ----------
let last = 0, slow = 0, nf = 0, arbeit = 0;      // arbeit: eigene Rechenzeit je Bild in Millisekunden
function frame(now) {
  requestAnimationFrame(frame); Input.menu(); let dt = clamp((now - last) / 1000, .001, .05); const echt = Math.max(0, (now - last) / 1000); last = now; if (Math.abs(dt - 1 / 60) < .003) dt = 1 / 60; if (Math.abs(dt - 1 / 120) < .0015) dt = 1 / 120; const t0 = performance.now(); tick(G.bonus?.dive ? echt : dt, now); arbeit = lerp(arbeit, performance.now() - t0, .1);
  if (G.st === 'play' && !G.paused) { nf++; if (dt > .024 && (Math.abs(dt - 1 / 30) > .002 || arbeit > 18)) slow++; if (nf > 150) { if (slow > 75 && cap > 620) { cap = Math.max(600, cap * .78); resize(); } nf = slow = 0; } }  // auf langsamen Geräten Auflösung senken; gleichmäßige 30 Bilder (Stromsparmodus) zählen nicht als langsam
}
function tick(dt) {
  if (G.st === 'title') { UI.titleDraw(dt); return; } if (!G.L || G.paused || (G.st !== 'play' && G.st !== 'win')) return; if (G.blende) { blendeSchritt(dt); return; } Input.poll(dt, Save.d.two); let left = dt; if (G.stop > 0) { G.stop -= dt; left = dt * .08; } const n = Math.max(1, Math.ceil(left / (1 / 119))); for (let i = 0; i < n; i++) { G.fr++; sim(left / n); if (G.st === 'menu') return; if (G.blende && G.bonus?.dive) break; } if (!G.skip) render(dt); UI.prog(), UI.laden(), UI.liegt();
}
