// ============ Grummels Angriffe zum Ausweichen: springen, ducken, dagegenlaufen, ins Licht, unten durch, den Echten finden ============
// Jeder Angriff verlangt eine andere Antwort. Auf Leicht und Mittel zeigt ein Pfeil jedes Mal, welche, sonst nur beim ersten Mal.
const GKUGEL = 44, GZAUN = 92;      // Halbmesser der Donnerkugel, Breite des Blitzzauns
const gverletzt = (q, dir) => hurt(q, dir, stufe() ? {} : KLEIN);
function gzeig(b, was, x, y, dt) { // Pfeil über der Gefahr
  if (!b.gelernt) b.gelernt = {}; if (stufe() > 1 && b.gelernt[b.st] && b.gelernt[b.st] !== b.n) return; b.gelernt[b.st] = b.n; (b.pfeile ||= []).push([was, x, y]);
}
function grollen(b, dt) { // Donnerkugeln bewegen, Pfeile und Treffer
  for (const k of b.kug) {
    if (k.t < 0) { k.t = Math.min(0, k.t + dt); if (!k.t) { const q = G.P.reduce((u, v) => Math.abs(v.x - k.x) < Math.abs(u.x - k.x) ? v : u); k.v = (q.x < k.x ? -1 : 1) * 360; k.t = .01; } continue; }
    k.t += dt; k.x += k.v * dt; k.y = lerp(k.y, k.hoch ? b.gy - 122 : b.gy - GKUGEL + 4, 1 - Math.exp(-7 * dt));
    if (k.t < 1.5) gzeig(b, k.hoch ? 'runter' : 'hoch', k.x, k.y - 98);
    if (Math.random() < dt * 16) part({ x: k.x, y: k.y + rand(-30, 30), vx: -k.v * .3, vy: rand(-60, 40), l: .3, k: 'star', r: 6, c: '#ffe14a', w: 8 });
    for (const q of G.P) if (k.t > .3 && Math.abs(q.x - k.x) < 36 && q.y > k.y - 30 && q.y - (q.duck ? 56 : 92) < k.y + 32) gverletzt(q, Math.sign(k.v));
  }
  b.kug = b.kug.filter(k => k.x > G.wallL - 120 && k.x < G.wallR + 120);
}
const GA = {
  // Donnerkugeln rollen unten (springen) oder fliegen in Kopfhöhe (ducken)
  kugel(b, p, dt, { fly, go, rage, ez }) {
    const n = 3 + (rage > 2), takt = Math.max(.95, 1.25 * ez - rage * .05), los = 1.15 * ez;
    if (!b.c) { b.c = 1; b.kug = []; b.raus = 0; b.ks = b.finale ? -b.seite : p.x < b.arena.x + 650 ? 1 : -1; }
    fly(b.arena.x + 650 + b.ks * 460, b.gy - 40, 4);
    const u = b.t - los, i = Math.floor(u / takt), v = u - i * takt;
    if (u < 0) b.bild = 'gpust' + (b.t < los * .45 ? 0 : 1);
    else if (i < n) {
      b.bild = v < .28 ? 'gpust2' : v < takt - .4 ? 'gpust3' : 'gpust1'; if (b.raus <= i) {
        b.raus = i + 1; const hoch = i ? hash(b.n * 7 + i * 3) < .5 : b.n % 2 === 1; b.sq = .3; Sound.play('throw'); Sound.hiss({ f: 500, f2: 1700, t: .3, v: .14 });
        b.kug.push({ x: b.x - b.ks * 110, y: b.gy - 100, hoch, v: -b.ks * (400 + rage * 26) / Math.min(1.15, ez), t: 0 });
      }
    } else b.bild = 'gpust3';
    b.blick = -b.ks; b.f = -b.ks;
    grollen(b, dt);
    if (i >= n && !b.kug.length) { b.kug = null; go(b.finale ? 'stern' : 'dizzy'); b.lang = -.7; }
  },
  // Großer Puster: der Wind schiebt alle zum Blitzzaun. Dagegenlaufen oder ducken
  pust(b, p, dt, { fly, go, rage, ez }) {
    if (!b.c) { b.c = 1; b.ks = b.finale ? -b.seite : p.x < b.arena.x + 650 ? 1 : -1; b.stoss = []; b.kug = []; }
    fly(b.arena.x + 650 + b.ks * 455, b.gy - 60, 3.4); b.blick = b.f = -b.ks; const los = 1.35 * ez, dauer = 2.7 + rage * .12, u = b.t - los;
    b.zaun = { x: b.ks > 0 ? G.wallL : G.wallR, f: b.ks, k: sat(b.t * 2) * sat((dauer - u) * 4) };
    if (u < 0) { b.bild = 'gpust' + (b.t < los * .5 ? 0 : 1); b.sh = b.t > los * .6 ? 5 : 0; if (Math.random() < dt * 40) part({ x: b.x - b.ks * rand(120, 380), y: b.y - 100 + rand(-90, 90), vx: b.ks * 420, vy: 0, l: .45, r: 6, c: '#dfeaff', k: 'puff' }); }
    else if (u < dauer) {
      if (b.c === 1) { b.c = 2; Sound.hiss({ f: 420, f2: 1900, t: dauer, v: .24 }); shake(8); }
      b.bild = 'gpust' + (2 + Math.floor(b.t * 12) % 2); b.sq = Math.sin(b.t * 40) * .04; b.wind = -b.ks;
      for (const q of G.P) if (!q.bub && !q.ko && q.dash <= 0) q.x = clamp(q.x - b.ks * (q.duck && q.gr ? 55 : q.gr ? 205 + rage * 14 : 260 + rage * 14) / Math.min(1.2, ez) * dt, G.wallL, G.wallR);
      for (let i = 0; i < 2; i++) if (Math.random() < dt * 22) part({ x: b.x - b.ks * 120, y: b.gy - rand(8, 230), vx: -b.ks * rand(700, 1150), vy: rand(-30, 30), l: 1, r: rand(6, 14), c: pick(['#fff', '#cfe0ff']), k: 'puff' });
      // Ab Mittel weht eine Donnerkugel mit, ab Schwer zwei: drüberspringen, unter der hohen hindurchducken
      const zahl = stufe() ? stufe() > 1 ? 2 : 1 : 0; if (b.stoss.length < zahl && u > .8 + b.stoss.length * 1.05) { b.stoss.push(1); b.kug.push({ x: b.x - b.ks * 120, y: b.gy - 90, hoch: b.stoss.length === 2, v: -b.ks * (430 + rage * 12), t: 0 }); }
      if (u < 1.4) gzeig(b, b.ks > 0 ? 'rechts' : 'links', p.x + b.ks * 40, p.y - 190);
    } else { b.wind = 0; b.zaun = b.kug = null; go(b.finale ? 'stern' : 'dizzy'); b.lang = -.5; pop(b.x, b.y - 250, 'Puuuh …', '#fff', 34); return; }
    grollen(b, dt);
    if (b.zaun.k > .8) for (const q of G.P) if (Math.abs(q.x - b.zaun.x) < GZAUN - 8 && b.t > los * .8) { if (gverletzt(q, b.ks)) q.vx = b.ks * 520; }
  },
  // Gewitterfeld: überall blitzt es, nur der Sonnenfleck ist sicher
  feld(b, p, dt, { fly, go, rage, ez }) {
    const runden = b.finale ? 2 : 2 + (rage > 1) + (rage > 3), per = 1.95 * ez - rage * .06; fly(b.arena.x + 650, b.gy - 262, 3); const i = Math.floor(b.t / per);
    if (i >= runden) { b.licht = null; go(b.finale ? 'stern' : 'hover'); return; }
    if (b.c !== i + 1) {
      b.c = i + 1; const w = [250, 205, 170, 150][stufe()] + (G.P.length > 1 ? 40 : 0), weit = Math.max(150, 330 * (.74 * per - .5) + w * .3), xs = [];
      // Jedes Kind erreicht laufend einen Lichtfleck. Stehen sie weit auseinander, gibt es zwei.
      for (const q of [...G.P].sort((u, v) => (u !== p) - (v !== p))) if (!q.ko && !xs.some(x => Math.abs(x - q.x) < weit)) { const frei = [...Array(23)].map((_, j) => G.wallL + 110 + j * 50).filter(x => x < G.wallR - 100 && Math.abs(x - q.x) > 130 && Math.abs(x - q.x) < Math.min(weit, 470)), beide = frei.filter(x => G.P.every(k => k.ko || Math.abs(x - k.x) < weit)); xs.push(pick(beide.length ? beide : frei)); }
      xs.sort((u, v) => u - v); b.licht = { xs, x: xs[0], w }; Sound.tone({ f: 660, f2: 990, t: .25, v: .09, type: 'triangle' });
    }
    const L = b.licht, u = (b.t - i * per) / per; L.u = u; L.blitz = u > .74 && u < .9; b.pose = u < .3 ? 'a0' : u < .6 ? 'a1' : u < .74 ? 'a2' : 'a3'; b.sh = u > .5 && u < .74 ? 4 : 0;
    if (u < .7) for (const x of L.xs) gzeig(b, 'unten', x, b.gy - 190);
    if (L.blitz) { if (!L.an) { L.an = 1; Sound.play('zap'); Sound.play('thunder'); shake(10); } for (const q of G.P) if (L.xs.every(x => Math.abs(q.x - x) > L.w / 2 + 8) && !q.bub) gverletzt(q, Math.sign(L.x - q.x) || 1); }
  },
  // Dreimal hüpft er auf ein Kind zu. Unten durchlaufen, wenn er oben ist; nach dem letzten Aufprall ist ihm schwindlig
  huepf(b, p, dt, { go, rage, ez }) {
    const n = 3 + (rage > 2), d = Math.max(.74, .92 * ez - rage * .03);
    if (b.t < .55 && !b.c) { b.y = lerp(b.y, b.gy, 1 - Math.exp(-9 * dt)); b.pose = 'r1'; b.sq = .35; return; }
    if (!b.c || b.t >= b.hop.t1) {
      if (b.c) { b.y = b.gy; b.sq = .8; Sound.play('boom'); shake(11); staub(b); for (const q of G.P) if (Math.abs(q.x - b.x) < 104 && q.y > b.gy - 60) gverletzt(q, Math.sign(q.x - b.x) || 1); if (b.c > n) { b.hop = null; go('dizzy'); b.lang = .2; return; } }
      b.c = (b.c || 0) + 1; const z = clamp(p.x + p.vx * .3, G.wallL + 120, G.wallR - 120), weit = clamp(z - b.x, -430, 430); b.hop = { x0: b.x, x1: b.x + weit, t0: b.t + .2, t1: b.t + .2 + d }; Sound.play('geyser'); b.f = weit < 0 ? -1 : 1;
    }
    const h = b.hop, u = sat((b.t - h.t0) / d); b.x = lerp(h.x0, h.x1, u); b.y = b.gy - Math.sin(Math.PI * u) * 330; b.pose = u < .02 ? 'r1' : u < .6 ? 'm2' : 'r3'; b.tl = (h.x1 - h.x0) / 2600;
  },
  // Drei Wirbel mischen sich. Nur der Echte wirft einen Schatten und schwitzt; auf ihn springen trifft sofort
  klon(b, p, dt, { go, rage, ez }) {
    const m = b.arena.x + 650, zeit = 5 * ez;
    if (!b.c) { b.c = 1; b.platz = [0, 1, 2].sort(() => Math.random() - .5); b.falsch = [{}, {}]; b.tausch = 0; }
    const T = b.t, ort = j => m + (b.platz[j] - 1) * 350, zieh = o => { o.x = lerp(o.x ?? b.x, ort(o.j), 1 - Math.exp(-6.5 * dt)); };
    b.falsch.forEach((o, i) => { o.j = i + 1; zieh(o); o.y = b.gy - 14 - Math.abs(Math.sin(T * 3 + i)) * 20; }); b.j = 0; zieh(b); b.y = lerp(b.y, b.gy - 14 - Math.abs(Math.sin(T * 3 + 4)) * 20, 1 - Math.exp(-6 * dt));
    if (T < 1.5) { b.dreh8 = T * 20; const k = Math.floor(T / .5); if (k > b.tausch) { b.tausch = k; const [x, y, z] = b.platz; b.platz = k % 2 ? [y, x, z] : [x, z, y]; Sound.hiss({ f: 900, f2: 2600, t: .25, v: .14 }); } return; }
    b.pose = Math.floor(T * 5) % 2 ? 'v1' : 'i' + (Math.floor(T * 5) & 3); if (Math.random() < dt * 9) part({ x: b.x + rand(-80, 80), y: b.y - 230, vx: rand(-110, 110), vy: -150, g: 500, l: .65, r: 9, c: '#8fd4ff', k: 'spray' }); if (T > 3.1) gzeig(b, 'unten', b.x, b.y - 345);
    for (const q of G.P) {
      if (q.bub || q.ko || q.vy <= 0) continue; const f = b.falsch.find(o => !o.weg && Math.abs(q.x - o.x) < 105 && q.y > o.y - 270 && q.y < o.y - 60), feder = () => { q.vy = -760; q.st = 0; q.gr = false; q.on = null; q.dj = true; };
      if (Math.abs(q.x - b.x) < 118 && q.y > b.y - 290 && q.y < b.y - 50) { feder(); q.inv = Math.max(q.inv, 1); b.falsch = null; bossTreffer(b); burst(b.x, b.y - 150, 26, ['#fff', '#ffe14a', '#bcd6ff'], { k: 'star', v: 480 }); pop(b.x, b.y - 420, 'Erwischt!', '#ffe14a', 44); if (b.beute) { addStars(q, b.beute); b.beute = 0; } if (b.hp === 1) fluchtStart(b); else go('ouch'); return; }
      if (f) { f.weg = 1; feder(); Sound.play('boing'); burst(f.x, f.y - 110, 24, ['#fff', '#8a93c8', '#d5dcf0'], { k: 'puff', v: 260 }); pop(f.x, f.y - 260, 'Puff!', '#fff', 36); if (stufe()) (b.kug ||= []).push({ x: f.x, y: b.gy - 90, hoch: false, v: 0, t: -1.1 }); }
    }
    if (b.kug) grollen(b, dt);      // wer den Falschen erwischt, muss über eine Donnerkugel springen
    if (T > zeit) { for (const o of b.falsch) if (!o.weg) burst(o.x, o.y - 110, 18, ['#fff', '#8a93c8'], { k: 'puff', v: 220 }); b.falsch = null; go('hover'); }
  }
};
const GRUHE = { kugel: 1, pust: 1, feld: 1, klon: 1 };      // dabei federt man nur an ihm ab
function gaufraeumen(b) { b.kug = b.licht = b.zaun = b.falsch = b.hop = null; b.wind = 0; }
// ---------- Bild ----------
function gpfeil(c, was, x, y, t) { // weißer Pfeil mit dunklem Rand
  const r = { hoch: 0, unten: Math.PI, runter: Math.PI, rechts: Math.PI / 2, links: -Math.PI / 2 }[was], d = 8 * Math.sin(t * 9); c.save(); c.translate(x, y); c.rotate(r); c.translate(0, -d); toon(c, [[pl(-13, 30, 13, 30, 13, 2, 33, 2, 0, -34, -33, 2, -13, 2), was === 'hoch' ? '#7dff9a' : was === 'runter' ? '#8fe2ff' : '#ffe14a']], 6); c.restore();
  if (was === 'runter') { c.save(); c.translate(x, y + 42); toon(c, [[rr(-26, 0, 52, 9, 4), '#8fe2ff']], 5); c.restore(); }
}
function gblitze(c, x0, x1, y, n, t) { for (let i = 0; i < n; i++) bolt(c, lerp(x0, x1, (i + .5) / n) + Math.sin(t * 40 + i * 9) * 14, y - 640, y, 9, Math.floor(t * 30) + i * 7); }
function gwarn(c, x, y, r, t) { c.save(); c.globalAlpha = .62 + .3 * Math.sin(t * 16); c.fillStyle = '#f0213c'; c.strokeStyle = '#5a0f2c'; c.lineWidth = 5; const p = el(x, y + 5, r, 15); c.fill(p); c.stroke(p); c.restore(); }      // blinkende Landestelle
function gvorher(c, b, t) { // hinter Grummel
  const L = b.licht; if (L) {
    const warn = sat(L.u / .74), H = 900, zu = []; let von = G.wallL - 200;
    for (const x of L.xs) { if (x - L.w / 2 > von) zu.push([von, x - L.w / 2]); von = x + L.w / 2; } zu.push([von, G.wallR + 200]);
    c.save(); c.globalAlpha = .4 + .45 * warn * (.6 + .4 * Math.sin(t * 18)); for (const [l, r] of zu) { c.fillStyle = '#5a0f2c'; c.fillRect(l, b.gy - 9, r - l, 27); c.fillStyle = '#f0213c'; c.fillRect(l + 4, b.gy - 5, r - l - 8, 19); }
    for (const x of L.xs) { const l = x - L.w / 2, r = x + L.w / 2;
      c.globalAlpha = .85; c.fillStyle = lg(c, 0, b.gy - H, 0, b.gy, 'rgba(255,240,150,.15)', 'rgba(255,236,130,.62)'); c.fill(pl(l + 50, b.gy - H, r - 50, b.gy - H, r, b.gy + 6, l, b.gy + 6)); c.strokeStyle = '#fff6c4'; c.lineWidth = 5; c.stroke(el(x, b.gy + 3, L.w / 2, 13)); c.fillStyle = 'rgba(255,244,170,.75)'; c.fill(el(x, b.gy + 3, L.w / 2, 13));
      for (let i = 0; i < 7; i++) { const u = (t * .5 + i / 7) % 1; c.globalAlpha = 1 - u; put(c, 'star', x + (hash(i) - .5) * L.w * .8, b.gy - u * 330, Math.floor(t * 9 + i) % 12, .42); } }
    c.restore();
    if (L.blitz) for (const [l0, r0] of zu) { const l = Math.max(l0, G.wallL - 60), r = Math.min(r0, G.wallR + 60); if (r - l < 60) continue; glow(c, (l + r) / 2, b.gy - 60, 260, '#fff2a0', .8); gblitze(c, l + 25, r - 25, b.gy, Math.max(1, Math.round((r - l) / 130)), t); }
  }
  const z = b.zaun; if (z && z.k > 0) { c.save(); c.globalAlpha = z.k; glow(c, z.x, b.gy - 90, 190, '#ffcf3a', .7); for (const d of [-10, 38, 74]) bolt(c, z.x + z.f * d, b.gy - 330, b.gy, 10, Math.floor(t * 26) + d); c.fillStyle = 'rgba(255,70,90,.45)'; c.fill(el(z.x + z.f * 40, b.gy + 3, GZAUN - 20, 12)); c.restore(); }
  const h = b.hop; if (h) { gwarn(c, h.x1, b.gy, 112, t); }
  for (const o of b.falsch || []) if (!o.weg) { c.save(); c.globalAlpha = .95; const f = { x: o.x, y: o.y, f: b.x < o.x ? -1 : 1, st: '', sz: 1, pose: 'i' + (Math.floor(t * 4 + o.j) & 3) }; if (b.t < 1.5) f.dreh8 = b.t * 20 + o.j * 3; drawBoss(c, f, t); c.restore(); }
}
function gnachher(c, b, t) { // vor Grummel
  for (const k of b.kug || []) { glow(c, k.x, k.y, 88, '#ffc23a', .55); shadow(c, k.x, b.gy, 40); put(c, 'gkugel', k.x, k.y, Math.floor(k.t * 11 * Math.sign(k.v) + 400) & 3); }
  if (b.wind) { c.save(); c.lineCap = 'round'; for (let i = 0; i < 22; i++) { const W = G.wallR - G.wallL + 300, l = 90 + hash(i) * 150, u = (t * (900 + hash(i + 3) * 500) + hash(i + 7) * W) % W, x = b.wind > 0 ? G.wallL - 100 + u : G.wallR + 100 - u; ln(c, 'rgba(255,255,255,.62)', 2.5 + hash(i + 5) * 3, x, b.gy - 18 - hash(i + 9) * 270, x + l * b.wind, b.gy - 18 - hash(i + 9) * 270 + 5); } c.restore(); }
  for (const [w, x, y] of b.pfeile || []) gpfeil(c, w, x, y, t);
}
// Wirbelsturm: acht gemalte Ansichten, dazu Windbänder, die vor und hinter dem Trichter kreisen
function gwirbel(c, b, t) {
  const n = b.dreh8, i = ((Math.floor(n) % 8) + 8) % 8, band = vorn => { for (let j = 0; j < 4; j++) { const y = -36 - j * 72, r = 44 + j * 33, a = -n * .785 + j * 1.9, p = new Path2D(); for (let k = 0; k <= 12; k++) { const w = a + k * .17, X = Math.cos(w) * r * 1.12, Y = y + Math.sin(w) * r * .2; if (Math.sin(w) > 0 === vorn) p.lineTo(X, Y); } c.lineCap = 'round'; c.strokeStyle = 'rgba(40,52,110,.55)'; c.lineWidth = 11; c.stroke(p); c.strokeStyle = '#d9f1ff'; c.lineWidth = 6; c.stroke(p); } };
  c.save(); c.rotate(Math.sin(n * .785) * .035); band(false); put(c, 'gwirb', 0, 4, i); band(true); c.restore();
}
