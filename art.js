// ============ Grafik: Figuren, Requisiten, Hintergründe ============
const INK = '#191e3f';                // ein Dunkelblau für alle Konturen
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const rr = (x, y, w, h, r = 8) => { const p = new Path2D(); r = Math.min(r, w / 2, h / 2); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); return p; };
const el = (x, y, rx, ry = rx, a = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, TAU); return p; };
const pl = (...a) => { const p = new Path2D(); p.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) p.lineTo(a[i], a[i + 1]); p.closePath(); return p; };
const pa = s => new Path2D(s);
// Comic-Look wie bei den Figuren: erst gemeinsame dicke Kontur, dann Flächen
function toon(c, parts, lw = 3.2) {
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = lw * 1.4;
  for (const p of parts) if (!p[2]) c.stroke(p[0]);
  for (const p of parts) { c.fillStyle = p[1]; c.fill(p[0]); }
}
const dot = (c, x, y, a, b = a, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); c.fill(); };   // schnell, ohne Path2D
const ln = (c, col, w, ...a) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.stroke(); };
const lg = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
const rg = (c, x, y, r, ...st) => { const g = c.createRadialGradient(x, y, 0, x, y, r); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };

// ---------- Requisiten: gemalte Bilder aus den Bögen in props.js ----------
let RS = 1.5;                       // Pixel je Welteinheit (Boden in Stücken, world.js)
const IMG = {}; let SPR = {};       // SPR[name] = [bild, x, y, w, h, breite, höhe, ankerX, ankerY]
const VERSION = new URL(document.currentScript.src).search;      // Versionsnummer aus index.html, damit alte und neue Dateien nie gemischt werden
const loadImg = (k, src) => IMG[k] ? Promise.resolve() : new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = () => no(Error('Bild fehlt: ' + src)); i.src = src + VERSION; });
const propCache = new Map();
function prop(n, v = 0) {
  const k = n + v; let q = propCache.get(k); if (q) return q; const s = SPR[k] || SPR[n + v % 3] || SPR[n + '0'];
  if (!s) { console.error('Requisite fehlt: ' + k); return { p: { w: 0, h: 0, ox: 0, oy: 0 } }; }      // lieber ein Bild weniger als ein Absturz
  q = { im: IMG[s[0]], s, p: { w: s[5], h: s[6], ox: s[7], oy: s[8] } }; propCache.set(k, q); return q;
}
const blit = (c, q, x, y) => { const p = q.p, s = q.s; if (q.im) c.drawImage(q.im, s[1], s[2], s[3], s[4], x - p.ox, y - p.oy, p.w, p.h); };
// Bilder, die in vielen Größen vorkommen, sind ohne Außenkontur gemalt. Sie bekommen hier bei jeder Größe dieselbe Linie.
const KONTUR = 2.4, NACKT = new Set('casa felsen kopalme huette brocken kstein kmass kkup kfet kblock krund kfels kandel nadel kgran kflach kbach'.split(' ')), umrisse = new Map();
function umranden(cv, r) {      // dunkle Linie der Breite r (Bildpunkte) rund um alles, was auf cv gemalt ist
  const f = mk(cv.width, cv.height), a = f.getContext('2d'), o = mk(cv.width, cv.height), b = o.getContext('2d');
  a.drawImage(cv, 0, 0); a.globalCompositeOperation = 'source-in'; a.fillStyle = INK; a.fillRect(0, 0, f.width, f.height);
  for (let i = 0; i < 8; i++) b.drawImage(f, Math.cos(i * TAU / 8) * r, Math.sin(i * TAU / 8) * r); b.drawImage(cv, 0, 0); return o;
}
function umriss(n, v, q, s) {
  const g = 1.12 ** Math.round(Math.log(s) / Math.log(1.12)), k = n + v + '|' + g.toFixed(2); let u = umrisse.get(k);
  if (u) { umrisse.delete(k); umrisse.set(k, u); return u; } if (!q.im) return null;
  const p = q.p, z = Math.min(2, 1.25 * q.s[3] / p.w / g), R = KONTUR + 1.5, cv = mk((p.w * g + 2 * R) * z, (p.h * g + 2 * R) * z), c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(q.im, q.s[1], q.s[2], q.s[3], q.s[4], R * z, R * z, p.w * g * z, p.h * g * z);
  u = { cv: umranden(cv, KONTUR * z), g, w: cv.width / z, h: cv.height / z, x: p.ox * g + R, y: p.oy * g + R }; umrisse.set(k, u); if (umrisse.size > 70) umrisse.delete(umrisse.keys().next().value); return u;
}
function put(c, n, x, y, v = 0, s = 1, f = 1, rot = 0) {
  const q = prop(n, v); if (NACKT.has(n)) { const u = umriss(n, v, q, s); if (u) { const k = s / u.g; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(k * f, k); c.drawImage(u.cv, -u.x, -u.y, u.w, u.h); c.restore(); return; } } if (s === 1 && f === 1 && !rot) { blit(c, q, x, y); return; }
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s * f, s); blit(c, q, 0, 0); c.restore();
}
const glowC = {};
function glow(c, x, y, r, col, a = 1) {
  let g = glowC[col]; if (!g) { g = glowC[col] = mk(128, 128); const q = g.getContext('2d'); const [R, G, B] = hex(col); q.fillStyle = rg(q, 64, 64, 64, `rgba(${R},${G},${B},1)`, `rgba(${R},${G},${B},.42)`, `rgba(${R},${G},${B},.12)`, `rgba(${R},${G},${B},0)`); q.fillRect(0, 0, 128, 128); }
  const o = c.globalCompositeOperation, ga = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = ga * a; c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = o; c.globalAlpha = ga;
}

// ---------- Matti & Piet ----------
const CS = .556;                    // Sprite-Pixel → Welteinheiten
const OUTFITS = [   // kraft: herz = ein Herz mehr, flink = 15 % schneller und 15 % höher, sprung = 15 % schneller und 50 % höher, hops = 20 % höher, zeit = Gegner und Geschosse 15 % langsamer, wirbel = Säbeltornado, segel = mit dem Umhang gleiten, start = Heldenflug; ausgelöst mit der Power-Taste (Kraft in kostueme.js)
  { id: 'none', n: 'Alltag', cost: 0 }, { id: 'pirate', n: 'Pirat', cost: 350, kraft: ['wirbel'] }, { id: 'feuer', n: 'Feuerwehrmann', cost: 400, kraft: ['strahl', 'duese'] },
  { id: 'knight', n: 'Ritter', cost: 500, kraft: ['herz'] }, { id: 'hero', n: 'Superheld', cost: 700, kraft: ['flink', 'start'] }, { id: 'dino', n: 'Dino', cost: 800, kraft: ['bruell', 'schwanz', 'haut'] }, { id: 'ninja', n: 'Ninja', cost: 1000, kraft: ['sprung', 'zeit'] }, { id: 'batman', n: 'Batman', cost: 1000, kraft: ['herz', 'hops', 'segel'] },
  { id: 'nacht', n: 'Nachtspinne', cost: 1200, kraft: ['faden', 'schuss', 'sinn'] }      // siehe nacht.js; Feuerwehrmann und Dino: kostueme.js
];
const SPEZ = [   // Extras aus dem Kleiderschrank, zusätzlich zu Turbo-Sprint und Croc-Wurf; nach Preis sortiert
  { id: 'gleit', n: 'Gleitschirm', t: 'Springen halten', cost: 150 }, { id: 'drei', n: 'Dreifachsprung', t: 'Dreimal springen', cost: 200 },
  { id: 'stampf', n: 'Donnerstampfer', t: 'Im Sprung ▼ drücken', cost: 250 }, { id: 'magnet', n: 'Sternenmagnet', t: 'Zieht Sterne an', cost: 300 },
  { id: 'schild', n: 'Schutzblase', t: 'Hält einen Treffer ab', cost: 400 }
];
const WEIT = {   // einmal gekauft, für immer dabei; braucht keinen Platz
  matti: { id: 'weitm', n: 'Langer Sprint', t: 'Sprintet viel weiter', cost: 300 }, piet: { id: 'weitp', n: 'Weitwurf', t: 'Croc fliegt viel weiter', cost: 300 }
};
const kraft = (w, k) => !!OUTFITS.find(o => o.id === Save.d.hat[w])?.kraft?.includes(k), weit = w => Save.d.weit.includes(WEIT[w].id);
const figKey = w => w.includes('_') ? w : w + '_' + ((Save.d.hat[w] && IMG['f_' + w + '_' + Save.d.hat[w]]) ? Save.d.hat[w] : 'none');
const bogen = (w, o) => (o === 'batman' ? 'matti' : w) + '_' + o;      // Batman: beide teilen sich die Bilder, Piet wird ohnehin kleiner gezeichnet
const brettV = w => w === 'piet' && !['batman', 'nacht', 'dino', 'feuer'].includes(Save.d.hat[w]) ? 1 : 0; // Brettfarbe
const loadFig = (w, o = Save.d.hat[w] || 'none') => loadImg(`f_${w}_${o}`, `fig/${bogen(w, o)}.webp`);
const fr = (who, n) => ATLAS[figKey(who)][n];
function spr(c, who, n, x = 0, y = 0) { const k = figKey(who), f = ATLAS[k][n]; if (!f) return; const s = f[6]; c.drawImage(IMG['f_' + k], f[0], f[1], f[2], f[3], x - f[4] * s, y - f[5] * s, f[2] * s, f[3] * s); brust(c, k, n, x - f[4] * s, y - f[5] * s, s); }
// Batman: M für Matti, P für Piet auf der Brust; je Bild Mitte, halbe Breite und Neigung (Grad) des Abzeichens
const BRUST = {"run0":[204.5,156.0,21.4],"run1":[193.2,156.0,21.4],"run2":[208.5,156.0,21.1],"run3":[198.4,155.0,21.3],"run4":[219.5,156.0,21.3],"run5":[193.0,156.0,21.4],"run6":[197.0,155.8,21.1],"run7":[199.0,155.0,21.3],"idle":[125.0,152.0,22.4],"idle3":[127.5,152.5,22.4],"walk1":[147.9,155.9,22.4],"walk2":[125.0,152.0,22.4],"walk3":[147.9,155.9,22.4],"walk4":[125.0,152.0,22.4],"up":[168.0,153.5,21.8],"luft":[168.0,153.5,21.8],"down":[211.7,146.0,24.5,-8],"duck":[199.1,158.4,20.2],"land":[200.2,158.4,20.2],"slide":[178.5,142.6,24.0,-18],"hurt":[129.5,139.5,24.1,-14],"dash":[193.8,156.0,22.0,20],"turbo":[204.5,156.0,21.4],"brems0":[195.5,150.0,22.3],"brems1":[172.0,150.5,22.4],"ride":[186.5,160.0,27.5],"skate":[162.4,140.9,25.8,4],"surf":[180.5,145.2,26.5],"segel":[215.9,153.9,20.0],"sk0":[160.4,152.0,24.5,6],"sk1":[175.8,156.2,24.1,6],"sk2":[175.0,163.5,24.0,10],"sk3":[151.3,146.0,24.4],"sk4":[162.0,138.5,22.5],"sk5":[125.0,138.0,23.8],"sk6":[175.0,163.5,24.0,10],"sk7":[160.4,152.0,24.5,6],"haengt":[125.9,154.5,26.9],"kick1":[175.4,163.5,24.4,10],"kick2":[150.5,146.7,24.4],"kick3":[153.7,142.0,24.9],"kick4":[155.0,146.5,25.6],"kick5":[151.0,142.5,25.7],"kick6":[154.5,147.5,25.3],"kick7":[160.5,152.0,24.5,6],"kick8":[180.0,156.0,24.8,10],"dreh1":[126.2,150.0,23.7],"dreh2":[103.4,150.0,23.8],"dreh7":[163.5,148.5,23.8],"dreh8":[129.6,148.5,23.7],"g1":[161.0,139.0,23.8],"g2":[161.9,138.5,22.5],"g3":[125.0,138.0,23.8],"g4":[132.1,135.5,22.5],"g5":[179.0,150.0,22.3,20],"g6":[187.6,148.5,24.4,20],"g7":[199.0,146.0,28.1,8],"g8":[188.0,145.0,28.1],"l1":[196.4,161.5,29.3,-14],"l2":[179.6,146.0,31.5],"l3":[188.0,142.4,30.8,12],"l4":[127.0,149.0,23.5],"l5":[127.0,149.0,23.5],"l6":[149.0,152.5,23.3],"hero":[242.5,222.5,36]};
const ABZ = {};
function abzeichen(b) {
  if (ABZ[b]) return ABZ[b]; const cv = mk(168, 120), c = cv.getContext('2d'); c.translate(84, 60); c.beginPath(); c.ellipse(0, 0, 78, 52, 0, 0, TAU); c.fillStyle = '#0b0d16'; c.fill(); c.lineWidth = 9; c.strokeStyle = '#ffd21e'; c.stroke();
  c.fillStyle = '#ffd21e'; c.fill(new Path2D(b === 'M' ? 'M-40 30L-32-30H-16L0-2L16-30H32L40 30H22L18-4L5 20H-5L-18-4L-22 30Z' : 'M-24-32H8C40-32 40 12 8 12H-7V32H-24ZM-7-18V-2H6C17-2 17-18 6-18Z'), 'evenodd'); return ABZ[b] = cv;
}
function brust(c, k, n, x, y, s) {
  const q = k.endsWith('_batman') && BRUST[n]; if (!q) return; const m = c.getTransform(), r = q[2] * s / 78; c.save(); c.translate(x + q[0] * s, y + q[1] * s); c.rotate((q[3] || 0) * Math.PI / 180);
  c.scale(m.a * m.d - m.b * m.c < 0 ? -r : r, r); c.drawImage(abzeichen(k[0] === 'm' ? 'M' : 'P'), -84, -60); c.restore();      // gespiegelte Figur: der Buchstabe bleibt lesbar
}
// Hand an der Lenkstange, wenn sich der Oberkörper um le zurücklehnt (in Welteinheiten)
const KITE_LE = -.62;      // Grundneigung am Drachen
const GRIFF = [16, -146];      // mit beiden gestreckten Armen an der Stange (Bild haengt)
const kiteHand = () => [GRIFF];
// Kostüme: jede Haltung ist ein fertig gezeichnetes Bild
const PROBE = { brems: 'brems0', wirbel: 'wirbel0', flug: 'flug0', segel: 'segel', haengt: 'haengt', gleit: 'haengt', schwung: 'schw0', schuss: 'schuss', alarm: 'alarm', los: 'los', helden: 'hl1', bruell: 'br1', schwanz: 'sw0', strahl: 'sp0', duese: 'du0' }, ERSATZ = { bruell: 'idle', schwanz: 'duck', strahl: 'dash', duese: 'up', helden: 'land', schwung: 'up', schuss: 'dash', alarm: 'idle', los: 'top', brems: 'land', wirbel: 'run', flug: 'up', segel: 'down', haengt: 'up', gleit: 'down' };      // Spezialbilder hat nicht jedes Kostüm: der Bruder läuft die Haltung sonst einfach mit
// Turbo-Sprint: so viel tiefer sitzt das vorgebeugte Laufbild, damit die Fußspitze die Bodenlinie berührt
const SPRINT = { matti_none: 7, matti_pirate: 6, matti_feuer: 7, matti_knight: 4, matti_hero: 5, matti_dino: 9, matti_ninja: 8, matti_nacht: 4, piet_none: 3, piet_pirate: 1, piet_feuer: 6, piet_knight: 1, piet_hero: 2, piet_dino: 8, piet_ninja: 2, piet_nacht: 5 };
const GEHEN = ['walk1', 'run5', 'walk2', 'run1'];
function kostuem(c, who, p, h, t) {
  const T = ATLAS[figKey(who)], S = (n, y = 0) => spr(c, who, n, 0, y), dreh = (x, y, a) => { c.translate(x, y); c.rotate(a); c.translate(-x, -y); }, u = h - Math.floor(h);
  if (PROBE[p.an] && !T[PROBE[p.an]]) p = { ...p, an: ERSATZ[p.an] };
  switch (p.an) {
    case 'run': S('run' + Math.floor(u * 8)); break;
    case 'walk': S(T.walk4 ? 'walk' + (1 + Math.floor(u * 4)) : GEHEN[Math.floor(u * 4)]); break;
    case 'dash': if (T.turbo) { dreh(0, -90, .08); S(u < .5 ? 'turbo' : 'run3', u < .5 ? -1 : 2); break; } dreh(0, -90, .16); S('run3', SPRINT[figKey(who)] ?? 4); break;
    case 'brems': S('brems' + (p.br < .16 ? 0 : p.br < .34 ? 1 : Math.floor(t * 6) & 1)); break;      // Vollbremsung auf den Hacken
    case 'wirbel': S('wirbel' + (Math.floor(t * 26) % 6)); break;
    case 'flug': if (p.fl < .13) { S('start'); break; } dreh(0, -95, -Math.PI / 4 + Math.sin(t * 9) * .03); S('flug' + [0, 1, 0, 2][Math.floor(t * 14) & 3]); break;      // Heldenflug: liegend gemalt, im Spiel schräg nach oben gedreht
    case 'segel': dreh(0, -100, .12 + Math.sin(t * 3) * .05); S('segel'); break;
    case 'haengt': S('haengt'); break;      // Griff bei 0/0: der Bruder hält sich an den Füßen fest
    case 'gleit': c.translate(GRIFF[0] / CS, GRIFF[1] / CS); c.rotate(.12 + Math.sin(t * 2.4) * .07); S('haengt'); break;      // am Gleitschirm
    case 'schwung': c.translate(0, -Nacht.HAND / CS); c.rotate((p.fw || 0) * -.36); S('schw' + (p.fw < -.36 ? 0 : p.fw < .34 ? 1 : 2)); break;      // Nachtspinne: Griff am Faden
    case 'schuss': S(p.lu ? 'schussl' : 'schuss'); break;
    case 'alarm': case 'los': S(p.an); break;
    case 'bruell': S(p.bt < .14 ? 'br0' : p.lu ? 'br2' : Math.floor(t * 14) & 1 ? 'br3' : 'br1'); break;      // Dino
    case 'schwanz': S('sw' + (p.bt < .09 ? 0 : p.bt < .2 ? 1 : p.bt < .32 ? 2 : 0)); break;
    case 'strahl': S(p.lu ? 'sp2' : Math.floor(t * 12) & 1 ? 'sp1' : 'sp0'); break;      // Feuerwehrmann
    case 'duese': S('du' + (Math.floor(t * 5) & 1)); break;
    case 'helden': S('hl' + (p.hl < .09 ? 0 : p.hl < .5 ? 1 : 2)); break;      // Landung mit einer Hand am Boden
    case 'throw': S('dash'); break;
    case 'up': S('up'); break;
    case 'top': case 'win': S(T.luft ? 'luft' : 'salto'); break;
    case 'salto': if (T.sk0) dreh(0, -94, Math.PI); S('salto'); break;      // Batman ist im Bild kopfüber gemalt
    case 'duck': { const seit = t - (p.dz ?? t), st = seit < .09 && seit >= 0 ? .07 * Math.sin(seit / .09 * Math.PI) : 0, at = Math.sin(t * 3.9) * .015; c.scale(1 + st - at * .5, 1 - st + at); S('duck'); break; }
    case 'down': case 'land': case 'slide': case 'hurt': case 'ko': S(p.an); break;
    case 'ride': S('ride', Math.sin(h * TAU * 2) * 3); break;
    case 'kite': c.translate(GRIFF[0] / CS, GRIFF[1] / CS); c.rotate((p.lean ?? KITE_LE) - KITE_LE + .1 + Math.sin(t * 2.6) * .05); S('haengt'); break;
    case 'board': case 'skate': c.rotate(.085); c.scale(1, 1 - (p.k || 0) * .06 + Math.sin(t * 9) * .008); S('skate'); break;
    case 'surf': S('surf', Math.sin(t * 5) * 1.6); break;
    default: { const br = Math.sin(t * 2.6) * .012; c.scale(1 - br * .6, 1 + br); S(t % 3.4 < .14 ? 'idle3' : 'idle'); }
  }
}
function drawHero(c, who, p) {
  c.save(); c.translate(p.x, p.y);
  if (p.tilt) c.rotate(p.tilt);
  if (p.rot) { c.translate(0, -52); c.rotate(p.rot); c.translate(0, 52); }
  c.scale((p.f || 1) * CS * (p.sx || 1), CS * (p.sy || 1)); if (p.a !== undefined) c.globalAlpha = p.a;
  kostuem(c, who, p, p.ph || 0, p.t || 0); c.restore();
}
// Kickflip und 360: eigene Bilderfolge je Figur und Kostüm; solange sie noch lädt, bewegen sich Figur und Brett getrennt
const loadTrick = (w, o = Save.d.hat[w] || 'none') => { const k = `tr_${w}_${o}`; for (const i in IMG) if (i.startsWith(`tr_${w}_`) && i !== k && i !== k + '_g' && i !== k + '_l') delete IMG[i]; return Promise.all([loadImg(k, `fig/tricks_${bogen(w, o)}.webp`), loadImg(k + '_g', `fig/grind_${bogen(w, o)}.webp`), ...(LUFT[`${w}_${o}`] ? [loadImg(k + '_l', `fig/luft_${bogen(w, o)}.webp`)] : [])]); };
// Grinds auf der Stange und der Nosegrab in der Luft: je zwei Bilder, i = Nummer des Bildes in GRIND
const GRINDS = { g50: 1, nose: 3, smith: 5, grab: 7 };
function grindBild(c, who, i) { const fk = figKey(who), im = IMG[`tr_${fk}_g`], T = GRIND[fk]; if (!im || !T) return false; const s = T[0], q = T[i]; c.drawImage(im, q[0], q[1], q[2], q[3], -q[4] * s, -q[5] * s, q[2] * s, q[3] * s); brust(c, fk, 'g' + i, -q[4] * s, -q[5] * s, s); return true; }
// Luftbilder: Method, Christ Air, Airwalk, Boardslide, Manual (Bild 4 im Bogen ist unbenutzt)
const LUFTB = { method: 1, christ: 2, airwalk: 3, slide: 5, manual: 6 };
function luftBild(c, who, a) { const fk = figKey(who), im = IMG[`tr_${fk}_l`], T = LUFT[fk]; if (!im || !T) return false; const s = T[0], q = T[LUFTB[a]]; c.drawImage(im, q[0], q[1], q[2], q[3], -q[4] * s, 3 - q[5] * s, q[2] * s, q[3] * s); brust(c, fk, 'l' + LUFTB[a], -q[4] * s, 3 - q[5] * s, s); return true; }
// Batman hat eigene Bilder samt Rollbrett: anschieben, rollen, Hocke, Ollie, landen
function brettBild(c, who, o) {
  if (!ATLAS[figKey(who)].sk0) return false; if (o.an === 'hurt') { c.save(); c.translate(0, 3); c.scale(CS, CS); spr(c, who, 'brett', 0, 0); c.restore(); drawHero(c, who, { ...o, x: 0, y: -17, tilt: 0, rot: 0 }); return true; } const v = (o.cvy || 0) * 900, n = o.an === 'salto' ? 2 : o.lu ? (v < -260 ? 3 : v < 160 ? 4 : 5) : o.du ? 2 : o.la ? 6 : (o.t % 3.2) < .36 ? 0 : (o.t % 1.6) < .8 ? 1 : 7;
  c.save(); c.translate(0, 3); if (o.an === 'salto') { c.translate(0, -58); c.rotate(o.rot || 0); c.translate(0, 58); } c.scale(CS, CS * (1 + (o.sq || 0))); if (o.a !== undefined) c.globalAlpha *= o.a; spr(c, who, 'sk' + n, 0, 0); c.restore(); return true;
}
function trickBild(c, who, tr, t) {
  const fk = figKey(who), im = IMG['tr_' + fk], v = brettV(who), u = sat(tr.u);
  if (LUFTB[tr.a] && u > .13 && u < .87) { const w = Math.sin((u - .13) / .74 * Math.PI); c.save(); c.translate(0, -56); c.rotate((tr.a === 'method' ? -.3 : tr.a === 'airwalk' ? .16 : .1 * Math.sin(u * 14)) * w); c.scale(.94 + .08 * w, .94 + .08 * w); c.translate(0, 56); const da = luftBild(c, who, tr.a); c.restore(); if (da) return; }
  if (tr.a === 'back') { c.translate(0, -56); c.rotate(-TAU * ease(sat((u - .06) / .86))); c.translate(0, 56); if (grindBild(c, who, GRINDS.grab + (u > .2 && u < .8 ? 1 : 0))) return; }
  if (tr.a === 'grab') { if (u > .08 && u < .93 && grindBild(c, who, GRINDS.grab + (u > .26 && u < .78 ? 1 : 0))) return; if (brettBild(c, who, { an: 'board', du: 1, t })) return; put(c, 'board', 0, -4, v); drawHero(c, who, { x: 0, y: -17, f: 1, t, an: 'skate', k: .8 }); return; }
  if (im && TRICK[fk]) { const T = TRICK[fk][tr.a] || TRICK[fk].kick, s = T[0], n = T.length - 1, i = LUFTB[tr.a] ? (u < .5 ? 1 : n - 1) : Math.min(n - 1, Math.floor(u * n)), j = 1 + (tr.a === 'heel' ? n - 1 - i : i), q = T[j]; c.drawImage(im, q[0], q[1], q[2], q[3], -q[4] * s, 3 - q[5] * s, q[2] * s, q[3] * s); brust(c, fk, (TRICK[fk][tr.a] ? tr.a : 'kick') + j, -q[4] * s, 3 - q[5] * s, s); return; }
  if (tr.a === 'dreh') { const k = Math.cos(ease(u) * TAU); c.scale(Math.abs(k) < .28 ? .28 * (Math.sign(k) || 1) : k, 1); put(c, 'board', 0, -4, v); drawHero(c, who, { x: 0, y: -17, f: 1, t, an: 'skate', k: .7 }); return; }
  const w = sat((u - .18) / .6), hoch = Math.sin(w * Math.PI) * 16; c.save(); c.translate(0, -12); c.scale(1, Math.cos(w * TAU) || .01); put(c, 'board', 0, 8, v); c.restore(); drawHero(c, who, { x: 0, y: -17 - hoch + (hoch > 5 ? 10 : 0), f: 1, t, an: hoch > 5 ? 'up' : 'skate', k: .8 });
}
let hatT = 0;

// ---------- Sammelsachen ----------
const starPath = (r, r2 = r * .52, n = 5, x = 0, y = 0) => { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r2 : r; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); return p; };
// Sonnenkristalle: v = Farbindex
const GEM = [['#7fe83a', '#d8ffa0', '#0a8a36'], ['#ff2f3c', '#ffb4b8', '#98000f'], ['#2cbcff', '#c0f6ff', '#0a5ad8'], ['#ffc928', '#fff0a8', '#d98200'], ['#9a5cff', '#e4d2ff', '#5a1ec8'], ['#ff6ac8', '#ffd6f0', '#b81a86'], ['#ff8a1e', '#ffd9a8', '#b84a00']];
