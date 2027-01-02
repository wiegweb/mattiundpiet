// ============ Infokarten: ein großes Bild, wenige Wörter. Das Spiel steht, ein Balken gibt die Lesezeit vor, dann geht es mit X weiter ============
const LESEZEIT = 2500;      // so lange (ms) füllt sich der Balken, erst danach geht das X
// Karten ohne eigene Zeichenfunktion haben ein gemaltes Bild karten/<level>_<karte>.webp; k = Knöpfe darauf: [x, y, Zeichen, wie oft drücken (0: gedrückt halten), wie viel später], gemessen auf 480 × 290
const KARTEN = {
  hopsi: { fund: 1, bild: monsterBild, t: 'Hopsi', s: 'Wenn er landet, spring drauf!', k: [[427, 235, 'j']] },
  zapfi: { fund: 1, bild: monsterBild, t: 'Zapfi', s: 'Ausweichen! Dann draufspringen!' },
  kiesel: { fund: 1, bild: monsterBild, t: 'Kiesel', s: 'Stein im Anflug! Raus aus dem Kreis!' },
  salto: { t: 'Salto!', s: 'Zweimal springen.', k: [[412, 236, 'j', 2]] },
  ducken: { t: 'Ducken!', s: 'Runter drücken.', k: [[430, 238, 'd']] },
  spuck: { t: 'Aufpassen!', s: 'Ducken oder springen.', k: [[338, 238, 'd'], [430, 238, 'j']] },
  kokos: { t: 'Vorsicht!', s: 'Roter Kreis? Schnell weg!' },
  drachen: { t: 'Fliegen!', s: 'Halten zum Steigen, loslassen zum Sinken.', k: [[430, 238, 'j', 0]] },
  skate: { t: 'Skaten!', s: 'Spring drüber!', k: [[412, 236, 'j', 2]] },
  surf: { t: 'Surfen!', s: 'Spring drüber!', k: [[412, 236, 'j', 2]] },
  reiten: { t: 'Reiten!', s: 'Zweimal springen.', k: [[412, 236, 'j', 2]] },
  boss: { t: 'Auf die Mütze!', s: 'Schwindelig? Spring drauf!', k: [[430, 238, 'j']] },
  blitz: { t: 'Weg da!', s: 'Gelber Kreis? Schnell weg!' },
  geyser: { t: 'Hoch!', s: 'Rein in den Strahl!' },
  dose: { t: 'Anmalen!', s: 'Hol die Farbe!' },
  schirm: { bild: schirmBild, t: 'Boing!', s: 'Spring auf den Schirm!', k: [[427, 235, 'j']] },
  rutschen: { t: 'Rutschen!', s: 'Auf den Turm, rein ins Wasser!' },
  // die eigene Kraft: einmal je Bruder, kurz vor dem ersten Gegner
  matti: { fund: 1, t: 'Turbo!', s: 'Blaue Taste drücken.', k: [[430, 238, 'matti']] },
  piet: { fund: 1, t: 'Croc-Wurf!', s: 'Blaue Taste drücken.', k: [[430, 238, 'piet']] },
  // Kostümkräfte: je Kraft einmal, im ersten Level mit dem Kostüm (UI.kraftKarte)
  wirbel: { fund: 1, bild: kraftBild, t: 'Säbeltornado!', s: 'Lila Taste drücken.', k: [[427, 235, 'k']] },
  start: { fund: 1, bild: kraftBild, t: 'Heldenflug!', s: 'Lila Taste drücken.', k: [[427, 235, 'k']] },
  bruell: { fund: 1, bild: kraftBild, t: 'Brüller!', s: 'Lila Taste drücken.', k: [[427, 235, 'k']] },
  strahl: { fund: 1, bild: kraftBild, t: 'Wasserstrahl!', s: 'Lila Taste am Boden drücken.', k: [[427, 235, 'k']] },
  schuss: { fund: 1, bild: kraftBild, t: 'Fadenschuss!', s: 'Lila Taste am Boden drücken.', k: [[427, 235, 'k']] },
  duese: { fund: 1, bild: kraftBild, t: 'Wasserdüse!', s: 'Springen, dann Lila halten.', k: [[336, 238, 'j'], [430, 238, 'k', 0, .4]] },
  faden: { fund: 1, bild: kraftBild, t: 'Fadenschwung!', s: 'Springen, dann Lila halten.', k: [[336, 238, 'j'], [430, 238, 'k', 0, .4]] },
  segel: { fund: 1, bild: kraftBild, t: 'Segeln!', s: 'Lila Taste halten.', k: [[427, 235, 'k', 0]] },
  // Funde aus den Kisten: jeder einmal erklärt, wenn man ihn zum ersten Mal hat
  gleit: { fund: 1, t: 'Gleitschirm', s: 'Springen halten.', k: [[430, 238, 'j', 0]] },
  drei: { fund: 1, t: 'Dreifachsprung', s: 'Dreimal springen.', k: [[412, 236, 'j', 3]] },
  stampf: { fund: 1, t: 'Donnerstampfer', s: 'Im Sprung ▼ drücken.', k: [[338, 238, 'j'], [430, 238, 'd', 1, .5]] },
  magnet: { fund: 1, t: 'Sternenmagnet', s: 'Zieht Sterne an.' },
  ringe: { fund: 1, bild: ringBild, t: 'Windringe', s: 'Hol drei Ringe: Windrausch!' },
  schild: { fund: 1, t: 'Schutzblase', s: 'Hält einen Treffer ab.' },
  stark: { fund: 1, t: 'Superkraft', s: 'Nichts haut dich um!' }
};
// Monsterkarten verwenden die Figuren, das Kostüm und die Kulisse des laufenden Levels.
// Nur einmal malen, auch wenn die eingeblendete Taste danach weiter pulsiert.
function monsterBild(k) {
  const cv = mk(1440, 870), c = cv.getContext('2d');
  c.scale(3, 3);
  c.save();
  // Die Laterne am Rheinufer soll neben Hopsi stehen.
  if (G.id === 'dus') { c.translate(480, 0); c.scale(-1, 1); }
  c.drawImage(IMG['post_' + G.id], -20, -35, 510, 340);
  c.restore();
  c.fillStyle = '#fff6';
  c.fillRect(0, 0, 480, 290);
  if (k === 'zapfi') {
    put(c, 'pinie', 33, 263, 2, .63, -1);
    put(c, 'pinie', 426, 264, 0, .76);
  }
  const boden = pa('M-3 238 Q120 225 248 237 T483 235 V293 H-3Z');
  toon(c, [[boden, lg(c, 0, 228, 0, 290, '#fff3aa', '#f7be68', '#dc8249')]], 3);
  for (let i = 0; i < 38; i++) {
    c.fillStyle = i % 2 ? '#a64b2444' : '#fff3aeaa';
    dot(c, hash(i) * 480, 249 + hash(i + 70) * 41, 1 + i % 5, 1.4);
  }
  const schatten = (x, r) => { c.fillStyle = '#391c4566'; dot(c, x, 239, r, 8); };
  const kind = (x, y, an, f = 1) => {
    schatten(x, 47);
    c.save(); c.translate(x, y); c.scale(1.38, 1.38);
    drawActor(c, { who: G.P[0].who, x: 0, y: 0, f, t: 1, ph: .02, cv: .9, m: 'foot', an });
    c.restore();
  };
  const bahn = d => {
    c.save(); c.lineCap = 'round'; c.setLineDash([3, 14]);
    for (const [farbe, w] of [[INK, 8], ['#ffe54e', 4.5]]) {
      c.lineWidth = w; c.strokeStyle = farbe; c.stroke(pa(d));
    }
    c.restore();
  };
  if (k === 'hopsi') {
    kind(146, 196, 'down');
    schatten(292, 69);
    bahn('M184 65 Q247 18 287 79');
    toon(c, [[pl(271, 76, 303, 76, 289, 102), '#ffe54e']], 3);
    c.save(); c.translate(293, 240); c.scale(-1, 1);
    gspr(c, 'wz_h3', 0, 0, 1.03); c.restore();
  } else {
    const zapfi = k === 'zapfi';
    const x = zapfi ? 234 : 202;
    toon(c, [[el(x, 238, 56, 12), '#ff5225']], 3);
    c.fillStyle = '#ffc56c'; dot(c, x, 238, 50, 7);
    toon(c, [[pl(x - 15, 202, x + 15, 202, x, 222), '#ff6432']], 3);
    kind(97, 238, 'run', -1);
    if (zapfi) {
      bahn('M335 68 Q255 43 235 185');
      c.save(); c.translate(339, 158); c.scale(-1, 1);
      gspr(c, 'wz_z6', 0, 0, 1.3); c.restore();
    } else {
      schatten(365, 85);
      bahn('M344 82 Q233 -47 202 186');
      E.wurfstein.d(c, { x: 230, y: 79, t: .65 });
      c.save(); c.translate(362, 182); c.scale(-1, 1);
      gspr(c, 'wz_r2', 0, 0, 1.13); c.restore();
      put(c, 'krund', 362, 249, 1, .47);
    }
  }
  return cv;
}
// Drei Ringe in einer Reihe, dahinter der Magnet, den es für alle gibt
function ringBild() {
  const cv = mk(1440, 870), c = cv.getContext('2d'); c.scale(3, 3); c.drawImage(IMG['post_' + G.id], -20, -35, 510, 340); c.fillStyle = '#fff6'; c.fillRect(0, 0, 480, 290);
  for (const [i, x, y] of [[0, 222, 178], [1, 306, 132], [2, 390, 98]]) { glow(c, x, y, 92, '#4fe3e0', .8); put(c, 'wring', x, y, 0, .82 + i * .05); for (let k = 0; k < 3; k++) put(c, 'star', x + 40 * Math.cos(k * 2.1 + i), y + 66 * Math.sin(k * 2.1 + i), k * 3, .6); }
  glow(c, 96, 178, 104, '#8ff0ff', 1); rays(c, 96, 178, 96, 12, .8); c.save(); c.translate(90, 262); c.scale(1.4, 1.4); drawActor(c, { who: G.P[0].who, x: 0, y: 0, f: 1, t: 1, ph: .3, cv: 1, m: 'foot', an: 'run' }); c.restore(); return cv;
}
// Kostümkraft in Aktion: die eigene Figur vor der Postkarte des Levels, dazu die Wolke, die es erwischt
function kraftBild(k) {
  const cv = mk(1440, 870), c = cv.getContext('2d'), p = G.P.find(p => kraft(p.who, k)) || G.P[0], who = p.who, z = 1.5; c.scale(3, 3); c.drawImage(IMG['post_' + G.id], -20, -35, 510, 340); c.fillStyle = '#fff8'; c.fillRect(0, 0, 480, 290);
  const luft = ['duese', 'faden', 'segel', 'start'].includes(k), x = { wirbel: 200, bruell: 190, strahl: 84, schuss: 96, start: 190, duese: 170, faden: 190, segel: 200 }[k], y = { start: 196, duese: 204, faden: 214, segel: 252 }[k] || 258, h = SIZE[who];
  const o = { who, x: 0, y: 0, f: 1, t: .05, ph: .1, cv: 1, m: 'foot', gr: !luft, lu: luft, an: k === 'start' ? 'flug' : k === 'faden' ? 'schwung' : k, ...{ wirbel: { wir: 1 }, bruell: { bt: .32 }, strahl: { wt: .066 }, start: { fl: .3 }, duese: { wt: 40 }, faden: { fw: -.1, fa: [70, -420] }, segel: { sch: 1, cape: true } }[k] };
  if (k !== 'duese') glow(c, x, y - 76, 130, '#d9a6ff', .55); if (!luft) { c.fillStyle = '#391c4566'; dot(c, x, y + 2, 52, 9); }
  const wolke = (X, Y, r = 0) => { c.save(); c.translate(X, Y); c.rotate(r); c.scale(1.15, 1.15); E.wisp.d(c, { type: 'wisp', x: 0, y: 46, x0: 0, y0: 46, t: 0, f: -1, sq: 0 }, .4); c.restore(); };
  if (k === 'wirbel') { wolke(334, 120, .5); wolke(66, 130, -.5); } else if (k === 'bruell') { wolke(392, 120, .5); wolke(40, 130, -.5); } else if (k === 'strahl') wolke(352, 258 - 138 * h, .35); else if (k === 'schuss') { wolke(318, 118, .2); }
  if (k === 'start') for (let i = 0; i < 7; i++) put(c, 'star', x - 40 - i * 17, y + 6 + i * 13, i * 3, .7 - i * .05); if (k === 'schuss') Nacht.linie(c, FADEN[who], x + 62 * h, y - 120 * h, 300, 118, -20);
  c.save(); c.translate(x, y); c.scale(z, z); drawActor(c, o); c.restore(); return cv;
}
function schirmBild() { // ein Kind federt vom Sonnenschirm
  const cv = mk(1440, 870), c = cv.getContext('2d'); c.scale(3, 3); const im = IMG.b_tur3; if (im) c.drawImage(im, 0, 0, im.width * .5, im.height, -20, -40, 620, 410);
  toon(c, [[pa('M-3 250 Q120 243 248 248 T483 246 V293 H-3Z'), lg(c, 0, 240, 0, 290, '#ffe7a0', '#f4c46c', '#dc9a52')]], 3); glow(c, 236, 120, 130, '#fff6c0', .8); put(c, 'tschirm', 236, 272, 0, .56);
  for (const [i, x, y] of [[0, 108, 150], [1, 140, 84], [2, 332, 84], [3, 364, 150]]) put(c, 'star', x, y, i * 3, .7);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) ln(c, '#fff', 5, 236 + s * (48 + k * 17), 132 - k * 3, 236 + s * (60 + k * 19), 110 - k * 2);
  c.save(); c.translate(236, 128); c.scale(1.25, 1.25); drawActor(c, { who: G.P[0].who, x: 0, y: 0, f: 1, t: 1, ph: .3, cv: 1, m: 'foot', an: 'up' }); c.restore(); return cv;
}
const SOFORT = ['ringe', 'gleit', 'drei', 'stampf', 'magnet', 'schild', 'stark'];      // Eingesammeltes
Object.assign(UI, {
  // Jede Karte kommt in jedem Level nur, bis sie einmal gelesen ist; Funde und Monster gelten für alle Level
  karteOrt: k => KARTEN[k].fund ? 'fund' : G.id,
  karteNeu(k) { return !!KARTEN[k] && !(Save.d.karten[this.karteOrt(k)] || []).includes(k); },
  async karteBild(k) {
    if (KARTEN[k].bild) return KARTEN[k].bild(k);
    const n = `ka_${this.karteOrt(k)}_${k}`; await loadImg(n, `karten/${this.karteOrt(k)}_${k}.webp`);
    return IMG[n];
  },
  karteZeigen(k, warte = 0) { if (!this.karteNeu(k) || G.skip || G.bonus || G.st !== 'play' || G.kq.some(q => q.k === k)) return false; const q = { k, ab: G.t + warte }; G.kq.push(q); this.karteBild(k).catch(() => null).then(b => { q.bild = b; q.da = true; }); return true; },
  kraftKarte() { // Kostümkräfte: im ersten Level mit dem Kostüm, erst der Angriff, gut zwanzig Sekunden später die Luftkraft
    if (G.bonus || G.skip || G.st !== 'play' || G.t < (G.kraftK || 2.5) || G.kq.length || !G.P.every(p => p.mode === 'foot' && !p.bub && !p.ko && p.gr)) return; G.kraftK = 1e9;
    const L = G.P.map(p => Kraft.aktiv(p.who)), k = [0, 1].flatMap(i => L.map(l => l[i])).find(k => k && this.karteNeu(k)); if (k) { G.kraftK = G.t + 22; this.karteZeigen(k); }
  },
  karteDran() { // Eingesammeltes wird sofort erklärt, alles andere erst, wenn die Füße auf dem Boden sind: sonst fiele man danach in den Graben
    const q = G.kq[0]; if (!q || this.cur || G.t < q.ab || G.bonus || G.blende || !SOFORT.includes(q.k) && G.t < (G.kartenZeit || 0)) return;      // zwischen zwei Karten wird erst einmal gespielt
    // In der Rettungsblase kann man nicht landen. Der Partner braucht
    // den Hinweis schon vor dem ersten Angriff.
    const aktiv = G.P.filter(p => !p.ko && !p.bub);
    if (!aktiv.length || (!SOFORT.includes(q.k) && !aktiv.every(p => p.gr || p.mode === 'kite') && G.t < q.ab + 5)) return;
    if (!q.da && G.t < q.ab + 4) return; G.kq.shift(); this.karteAuf(q.k, q.bild);
  },
  karteAuf(k, bild) { // ohne Bild (Netz weg) bleibt die Postkarte des Levels stehen
    const K = KARTEN[k], cv = $('tk-b'), c = cv.getContext('2d'), Z = cv.width / 480, P = bild || IMG['post_' + G.id], ph = P && P.width * cv.height / cv.width; this.tkK = K.k || []; this.tkN = k;
    $('tk-t').textContent = K.t; $('tk-t').style.setProperty('--w', Math.max(6, ...K.t.split(' ').map(q => q.length))); $('tk-p').textContent = document.body.classList.contains('touch') ? K.s : K.s.replace(/(Lila|Blaue)( Taste)?/, (_, f) => 'Taste ' + (f === 'Lila' ? Save.d.two ? 'Q oder #' : 'C' : Save.d.two ? 'E oder Enter' : 'X')); const X = $('tk-go'), T = $('tk'); if (!X.firstChild) X.append(this.sym('yx', 0, 96)); X.disabled = true; T.classList.remove('fertig'); void T.offsetWidth; $('tk-l').firstChild.style.animationDuration = LESEZEIT + 'ms';
    G.paused = true; Input.clear(); this.tkT = performance.now(); this.show('tk'); Sound.play('item'); clearTimeout(this.tkF); this.tkF = setTimeout(() => this.karteFertig(), LESEZEIT);
    const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, mal = () => { if (this.cur !== 'tk' || this.tkN !== k) return; c.setTransform(1, 0, 0, 1, 0, 0); if (P) c.drawImage(P, 0, (P.height - ph) / 2, P.width, ph, 0, 0, cv.width, cv.height); c.setTransform(Z, 0, 0, Z, 0, 0); this.tasten(c, ruhig ? 0 : performance.now() - this.tkT); if (!ruhig && this.tkK.length) setTimeout(() => requestAnimationFrame(mal), 30); }; mal();
  },
  tasten(c, t) { // die Knöpfe auf der Karte drücken sich so oft, wie man selbst drücken soll
    for (const [x, y, dir, n = 1, ab = 0] of this.tkK) {
      const u = t % 1700 / 1000, an = t && (n ? Array.from({ length: n }, (_, i) => u > ab + .35 + i * .3 && u < ab + .52 + i * .3).some(Boolean) : u > .2 + ab && u < 1.45), s = an ? .92 : 1.06; c.save(); c.translate(x, y + (an ? 5 : 0)); c.scale(s, s); toon(c, [[el(0, 0, 40), dir === 'k' ? an ? '#e2c0ff' : '#9a50ee' : an ? '#ffd23e' : dir === 'matti' || dir === 'piet' ? '#3fb8ff' : '#fff']], 4.4);
      if (dir === 'k') put(c, KRAFT[this.tkN][1].at(-1), 0, 0, 0, 1.06); else { c.save(); c.translate(-26.4, -26.4); c.scale(2.2, 2.2); c.fillStyle = '#27304f'; c.fill(new Path2D(/ d="([^"]+)"/.exec(SVGS[dir])[1])); c.restore(); } if (n > 1) { toon(c, [[el(34, -32, 25), '#ffd23e']], 4); c.fillStyle = INK; c.font = 'italic 900 30px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.fillText(n + '×', 33, -21); } c.restore();
    }
  },
  karteFertig() { if (this.cur !== 'tk') return; const X = $('tk-go'); X.disabled = false; $('tk').classList.add('fertig'); Sound.play('check'); if (document.body.classList.contains('tastatur')) X.focus({ preventScroll: true }); },
  karteZu() { if (this.cur !== 'tk' || performance.now() - this.tkT < LESEZEIT) return; const o = this.karteOrt(this.tkN); (Save.d.karten[o] ||= []).push(this.tkN); delete IMG[`ka_${o}_${this.tkN}`]; Save.put(); Sound.unlock(); Sound.play('ui'); G.paused = false; G.kartenZeit = G.t + 6; for (const p of G.P) p.inv = Math.max(p.inv, 1.5); Input.clear(); this.keys(); this.show(null); this.liegen(); }
});
