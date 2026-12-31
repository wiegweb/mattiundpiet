// ============ Thailand bei Nacht: das Fest der Himmelslaternen. Von Laterne zu Laterne über die Bucht ============
Object.assign(RAND, { laterne: 12 }); PLWOGE.laterne = 'wolke'; BG.tha4 = { grade: ['#1b1560', .12] };
const LATERNE = { h: 190, sink: 26 };      // Höhe des Bildes und wie tief sie unter Gewicht nachgibt
Object.assign(Bau.prototype, {
  // hub: so weit trägt sie nach oben, solange jemand darauf steht; weit: treibt langsam hin und her
  laterne(dx, h, { w = 150, v = 0, ph = 0, hub = 0, weit = 0, aus = 0 } = {}) { this.plats.push({ x: this.x + dx, y: this.y - h, w, kind: 'laterne', lat: { v, ph, hub, weit, s: 0, u: 0 }, morsch: aus || undefined }); return this; },
  laternenfest() {
    const s = stufe(), w = [176, 164, 146, 128][s], n = 7, abstand = [345, 362, 378, 392][s], W = abstand * n + 190;
    this.zone({ mode: 'foot', bg: 'tha4', hot: 1, safe: 1 }); (this.nacht = { x: this.x });
    this.d('kopalme', 90, 1).d('huette', 330, 0).fahne(560).row(700, 60, 5).d('liege', 720, 1).ent('knuff', 1010).flat(1250);
    // Die große Laterne am Ufer trägt beide Kinder hinauf.
    this.plat(-430, 92, 170, 'bambus', { fest: 1 }).laterne(-205, 184, { w: 182, hub: 205 }).row(-164, 262, 3, 50).row(-164, 360, 3, 50);
    const H = [390, 440, 400, 470, 430, 490, 400];
    for (let i = 0; i < n; i++) {
      const x = 175 + i * abstand; this.laterne(x - w / 2, H[i], { w, v: i % 3, ph: i * .37, weit: i === 3 || i === 5 ? [30, 45, 60, 75][s] : 0, aus: s > 2 && i % 3 === 1 ? 1.6 : 0 }).row(x - 50, H[i] + 74, 3, 50);
      if (s > 1 && (i === 2 || i === 4)) this.ent('hover', x + abstand / 2, H[i] + 40);
    }
    // Windringe 10–12: über jeder zweiten Lücke einer, dazwischen schweben ab Schwer die Wolken
    this.ent('ring', 175 + abstand * 1.5, 590).ent('ring', 175 + abstand * 3.5, 620).ent('ring', 175 + abstand * 5.5, 610).gap(W, 'water');
    // drüben wartet das Lichterfest
    return this.arc(-60, 330, 240, -160, 5).d('kopalme', 130, 0).d('huette', 620, 0).d('strohhut', 860).affe(560, 430).affe(640, 370).goal(1330).d('kopalme', 2010, 1).flat(2200);
  }
});
function laterneStep(q, dt) {
  const e = q.lat, drauf = G.P.some(p => p.on === q && p.gr); e.s = lerp(e.s, drauf ? LATERNE.sink : 0, 1 - Math.exp(-(drauf ? 5 : 2) * dt));
  if (!e.hub && drauf && !e.hell) { // jede betretene Laterne bleibt hell, alle sieben zünden das Feuerwerk
    e.hell = 1; const A = G.L.plats.filter(p => p.lat && !p.lat.hub), n = A.filter(p => p.lat.hell).length; Sound.tone({ f: 330 * 2 ** ([0, 2, 4, 7, 9, 12, 14][n - 1] / 12), t: .5, v: .08, type: 'sine' }); burst(q.x + q.w / 2, q.y - 10, 12, ['#ffe14a', '#ffb04a', '#fff'], { k: 'star', v: 260 });
    if (n === A.length) { const p = G.P[0]; addStars(p, 10); pop(p.x, p.y - 230, 'Lichterfest! +10', '#ffe14a', 54); Sound.play('win'); for (let i = 0; i < 9; i++) setTimeout(() => { if (G.st !== 'play') return; const x = G.cam.x + rand(150, VW - 150), y = G.cam.y + rand(70, 280); Sound.play('pop'); burst(x, y, 34, pick([['#ffe14a', '#fff'], ['#ff7d92', '#ffd0ea'], ['#8ff0ff', '#fff'], ['#7dff9a', '#fff']]), { k: 'star', v: 420, l: 1.4 }); }, 250 + i * 330); }
  }
  if (e.hub) { const warten = drauf && G.P.length > 1 && G.P.some(p => p.on !== q && !p.bub && !p.ko && Math.abs(p.x - q.x - q.w / 2) < 420) && (e.zeit = (e.zeit || 0) + dt) < 1.2; if (!drauf) e.zeit = 0; e.u = clamp(e.u + (drauf ? warten ? 0 : 175 : -150) * dt, 0, e.hub); }
  q.x = q.x0 + e.weit * Math.sin(G.t * .8 + e.ph * TAU); q.y = q.y0 - e.u + e.s + Math.sin(G.t * 1.3 + e.ph * TAU) * 7;
}
function laterneBild(c, q, t) {
  const x = q.x + q.w / 2, y = q.y + (q.fall || 0), aus = q.br > 0, k = (q.w + 14) / 176;
  if (!aus) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y + 105 * k, (q.lat.hell ? 270 : 190) * k, q.lat.hell ? '#ffc84a' : '#ff9a3c', (q.lat.hell ? .85 : .5) + .06 * Math.sin(t * 5 + q.x0)); c.restore(); }
  c.save(); c.translate(x, y - 7); c.rotate(Math.sin(t * 1.1 + q.lat.ph * 9) * .025); put(c, 'himlat', 0, LATERNE.h * k, aus && Math.sin(t * 22) > -.3 ? 3 : q.lat.v, k); c.restore();
}
// Nachtlicht über Boden und Pflanzen, dazu aufsteigende Laternen in der Ferne
function nachtLicht(c, t) {
  const a = G.bgB === 'tha4' ? G.bgT ?? 1 : G.bgA === 'tha4' ? 1 - G.bgT : 0; if (a <= .01) return; const { x, y } = G.cam;
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.fillStyle = '#e2dff8'; c.fillRect(x - 40, y - 40, VW + 80, VH + 80);
  const g = G.cam.gy - 30; c.fillStyle = lg(c, 0, g, 0, g + 90, 'rgba(120,112,205,0)', 'rgba(120,112,205,.9)'); c.fillRect(x - 40, g, VW + 80, y + VH - g + 40); c.restore();
}
function laternenFern(c, t) {
  if (G.bgB !== 'tha4' || G.bgT < .4) return; const W = VW + 260;
  for (let i = 0; i < 16; i++) { const tief = .3 + hash(i + 7) * .5, X = ((hash(i + 91) * W * 3 - G.cam.x * tief * .4 + Math.sin(t * .4 + i) * 20) % W + W) % W - 130, Y = VH * .8 - ((t * (16 + tief * 26) + hash(i + 33) * VH * 1.2) % (VH * 1.15)); c.globalAlpha = sat((VH * .8 - Y) / 90); glow(c, X, Y - 20 * tief, 60 * tief, '#ffa04a', .7); put(c, 'himlat', X, Y, i % 3, tief * .34); }
  c.globalAlpha = 1;
}
