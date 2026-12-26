// ============ Infokarten: ein großes Bild, wenige Wörter. Das Spiel steht, ein Balken gibt die Lesezeit vor, dann geht es mit X weiter ============
const LESEZEIT = 4000;      // so lange (ms) füllt sich der Balken, erst danach geht das X
const KARTEN = (() => {
  const fig = (c, x, y, o = {}, s = 1.25) => { const who = UI.tkW || G.P[0]?.who || Save.d.hero; c.save(); c.translate(x, y); c.scale(s, s); drawActor(c, { who, x: 0, y: 0, f: 1, t: 1, ph: .1, m: 'foot', an: 'idle', sx: 1, sy: 1, ...o }); c.restore(); };
  // runder Knopf mit demselben Zeichen wie auf dem Bildschirm; n = 2: zweimal drücken. Gemalt wird er erst in tasten(), dort drückt er sich im Takt
  const taste = (c, x, y, dir, n = 1) => UI.tkK.push([x, y, dir, n]);
  const wort = (c, s, x, y, z) => { c.font = `italic 900 ${z}px "Barlow Condensed", sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = z / 5; c.strokeText(s, x, y); c.fillStyle = '#fff'; c.fillText(s, x, y); };
  const bogen = (c, ...p) => { c.setLineDash([2, 16]); c.lineCap = 'round'; c.strokeStyle = 'rgba(39,48,79,.55)'; c.lineWidth = 6; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); c.setLineDash([]); };
  // Boden und Meer wie im Level, dahinter die Landschaft der Postkarte
  const boden = (c, y = 236) => {
    const m = POSTS[G.id][1] || 'sand', Y = y * 2, gy = x => Y + Math.sin(x / 170) * 5, a = [], sm = [], P = new Path2D(), S = new Path2D(); for (let x = -40; x <= 1000; x += 20) { a.push(x, gy(x)); x < -30 ? (P.moveTo(x, 700), S.moveTo(x, gy(x))) : 0; P.lineTo(x, gy(x)); S.lineTo(x, gy(x)); } P.lineTo(1000, 700); P.closePath(); for (let x = -80; x <= 1040; x += 40) sm.push(x, Y + 8);
    c.save(); c.scale(.5, .5); ground(c, m, P, S, a, 940, 0, 960, gy, sm); c.restore();
  };
  const meer = (c, y = 222) => { const q = new Path2D(); q.moveTo(-10, 300); for (let x = -10; x <= 490; x += 10) q.lineTo(x, y + Math.sin(x / 34) * 7); q.lineTo(490, 300); c.fillStyle = lg(c, 0, y - 20, 0, 300, ...(G.id === 'tha' ? THASEE : SEE)); c.fill(q); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(q); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(q); put(c, 'schaum', 376, 236, 0, .7); };
  const pfeil = (c, x0, y0, x1, y1) => { const a = Math.atan2(y1 - y0, x1 - x0); ln(c, INK, 14, x0, y0, x1, y1); ln(c, '#ffe14a', 7, x0, y0, x1, y1); toon(c, [[pl(x1 + Math.cos(a) * 18, y1 + Math.sin(a) * 18, x1 + Math.cos(a + 2.4) * 20, y1 + Math.sin(a + 2.4) * 20, x1 + Math.cos(a - 2.4) * 20, y1 + Math.sin(a - 2.4) * 20), '#ffe14a']], 3.4); };
  const fund = (c, id) => { glow(c, 98, 130, 130, '#fff2a0', 1); put(c, 'sp_' + id, 98, 130, 0, 2.5); };
  return {
    salto: { t: 'Salto!', s: 'Zweimal springen drücken.', d(c) { boden(c); bogen(c, 80, 190, 160, 40, 270, 120); fig(c, 80, 236, { an: 'up' }); fig(c, 232, 176, { an: 'salto', rot: 2.3 }); taste(c, 390, 160, 'j', 2); } },
    ducken: { t: 'Ducken!', s: 'Runter drücken und durchrutschen.', d(c) { boden(c); put(c, 'wand_' + G.id, 250, 242, 0, .62); fig(c, 130, 236, { an: 'slide' }); pfeil(c, 72, 116, 176, 116); taste(c, 400, 160, 'd'); } },
    spuck: { t: 'Aufpassen!', s: 'Duck dich oder spring drüber.', d(c) { boden(c); c.save(); c.translate(400, 196); c.scale(-1.15, 1.15); put(c, 'ws', 0, 0, 2); c.restore(); put(c, 'wball', 268, 96, 0, 1.5, -1); put(c, 'wball', 268, 206, 0, 1.5, -1); fig(c, 80, 236, { an: 'duck' }, 1.1); taste(c, 176, 86, 'd'); taste(c, 176, 204, 'j'); } },
    kokos: { t: 'Vorsicht!', s: 'Roter Kreis? Da fällt eine Nuss!', d(c) { boden(c); c.strokeStyle = '#ff3a2a'; c.lineWidth = 8; c.stroke(el(310, 236, 52, 12)); put(c, 'nuss', 310, 90, 0, 1.7); pfeil(c, 310, 124, 310, 180); fig(c, 130, 236, { an: 'idle' }); wort(c, '!', 210, 130, 90); } },
    drachen: { t: 'Fliegen!', s: 'Hoch und runter steuern.', d(c) { fig(c, 120, 236, { m: 'kite', an: 'kite', kx: 175, ky: -122, tilt: 0 }, 1); taste(c, 418, 84, 'j'); taste(c, 418, 204, 'd'); } },
    skate: { t: 'Spring!', s: 'Über alles drüberspringen.', d(c) { boden(c); put(c, 'barrier', 280, 238, 0, 1.1); bogen(c, 120, 170, 260, 20, 370, 190); fig(c, 110, 236, { m: 'skate', an: 'board', k: .4 }); taste(c, 392, 120, 'j', 2); } },
    surf: { t: 'Surfen!', s: 'Über alles drüberspringen.', d(c) { meer(c); fig(c, 180, 222, { m: 'surf', an: 'board', k: .4 }, 1.35); taste(c, 390, 130, 'j', 2); } },
    reiten: { t: 'Reiten!', s: 'Du kannst auch zweimal springen.', d(c) { boden(c, 250); fig(c, 165, 250, { m: 'camel', an: 'ride', ele: G.id === 'tha', gr: true, ph: .2 }, .95); taste(c, 396, 116, 'j', 2); } },
    sandboard: { t: 'Schneller!', s: 'Runter drücken macht schnell.', d(c) { c.fillStyle = '#f1cd85'; const q = pl(0, 110, 480, 270, 480, 290, 0, 290); c.fill(q); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(q); fig(c, 190, 173, { m: 'sand', an: 'board', k: .9, tilt: .32 }); for (let i = 0; i < 3; i++) ln(c, '#fff', 6, 40 + i * 14, 70 + i * 26, 100 + i * 14, 90 + i * 26); taste(c, 400, 120, 'd'); } },
    boss: { t: 'Auf die Mütze!', s: 'Ist ihm schwindelig? Spring drauf!', d(c) { boden(c, 262); drawBoss(c, { x: 240, y: 262, st: 'dizzy', pose: 'h0', fr: 0, sz: .62 }, 1); for (let i = 0; i < 4; i++) put(c, 'star', 196 + i * 30, 96 + (i % 2) * 12, i * 3, .8); fig(c, 80, 112, { an: 'top' }, 1); bogen(c, 92, 40, 190, -20, 236, 60); pfeil(c, 228, 42, 240, 72); taste(c, 410, 150, 'j'); } },
    blitz: { t: 'Weg da!', s: 'Gelber Kreis? Schnell weg!', d(c) { boden(c); glow(c, 310, 228, 110, '#fff2a0', 1); bolt(c, 310, -10, 234, 9, 7); c.strokeStyle = '#ffd23e'; c.lineWidth = 8; c.stroke(el(310, 236, 52, 12)); fig(c, 140, 236, { an: 'run', f: -1, ph: .2 }); pfeil(c, 200, 62, 80, 62); } },
    geyser: { t: 'Hoch!', s: 'Spring in den Strahl!', d(c) { boden(c); if (G.id === 'tha') { c.save(); c.translate(150, 240); c.scale(.62, .62); put(c, 'ele', 0, 0, 8); c.restore(); saeule(c, 242, 153, 40, 0, 1); } else { saeule(c, 250, 232, 110, 0, 1, G.id === 'lan' ? 'ljet' : 'ejet'); put(c, 'geyserhole', 250, 240, G.id === 'lan' ? 0 : 1); } fig(c, G.id === 'tha' ? 246 : 254, 122, { an: 'up' }, .95); pfeil(c, 370, 190, 370, 70); } },
    dose: { t: 'Anmalen!', s: 'Hol die Farbe für den Bunker.', d(c) { boden(c); glow(c, 190, 150, 100, '#ffd0ec', 1); put(c, 'dose', 190, 184, 0, 1.6, 1, -.2); pfeil(c, 262, 150, 322, 150); for (const [x, y, f] of [[360, 110, '#ff4a8a'], [400, 150, '#3fb8ff'], [368, 196, '#ffe14a'], [430, 104, '#4fd37a'], [436, 200, '#a67bff']]) toon(c, [[el(x, y, 22, 18), f]], 3.4); fig(c, 76, 236, { an: 'idle' }); } },
    // Funde aus den Kisten: jeder einmal erklärt, wenn man ihn zum ersten Mal hat
    gleit: { fund: 1, t: 'Gleitschirm', s: 'Springen gedrückt halten.', d(c) { boden(c); glow(c, 170, 90, 130, '#fff2a0', 1); put(c, 'sp_gleit', 170, 76, 0, 2.5); fig(c, 172, 220, { an: 'down' }, .95); pfeil(c, 272, 100, 272, 170); taste(c, 396, 140, 'j'); } },
    drei: { fund: 1, t: 'Dreifachsprung', s: 'Dreimal springen drücken.', d(c) { boden(c); fund(c, 'drei'); fig(c, 262, 160, { an: 'up' }, 1.15); pfeil(c, 262, 226, 262, 188); taste(c, 388, 140, 'j', 3); } },
    stampf: { fund: 1, t: 'Donnerstampfer', s: 'In der Luft runter drücken.', d(c) { boden(c); fund(c, 'stampf'); fig(c, 262, 176, { an: 'down' }, 1.15); pfeil(c, 262, 184, 262, 214); taste(c, 415, 150, 'd'); } },
    magnet: { fund: 1, t: 'Sternenmagnet', s: 'Sterne fliegen zu dir.', d(c) { boden(c); fund(c, 'magnet'); fig(c, 262, 236); for (const [x, y] of [[420, 60], [440, 140], [400, 206]]) { const a = Math.atan2(170 - y, 262 - x); put(c, 'star', x, y, 0, 1.2); for (const [q, w] of [[INK, 11], ['#ffe14a', 6]]) ln(c, q, w, x + Math.cos(a) * 34, y + Math.sin(a) * 34, x + Math.cos(a) * 66, y + Math.sin(a) * 66); } } },
    schild: { fund: 1, t: 'Schutzblase', s: 'Fängt einen Treffer ab.', d(c) { boden(c); fund(c, 'schild'); fig(c, 300, 222, {}, .95); c.fillStyle = 'rgba(150,220,255,.3)'; c.strokeStyle = '#fff'; c.lineWidth = 5; const q = el(300, 166, 84); c.fill(q); c.stroke(q); ln(c, '#fff', 9, 250, 130, 262, 112, 278, 102); } },
    stark: { fund: 1, t: 'Superkraft', s: 'Jetzt haut dich nichts um!', d(c) { boden(c); glow(c, 300, 160, 190, '#ffe14a', 1); fund(c, 'stark'); fig(c, 300, 236, { an: 'run', ph: .1 }, 1.35); } }
  };
})();
Object.assign(UI, {
  tkK: [],
  // Jede Karte kommt in jedem Level nur, bis sie einmal gelesen ist; Funde aus den Kisten gelten für alle Level
  karteOrt: k => KARTEN[k].fund ? 'fund' : G.id,
  karteNeu(k) { return !!KARTEN[k] && !(Save.d.karten[this.karteOrt(k)] || []).includes(k); },
  karteZeigen(k, wer, warte = 0) { if (!this.karteNeu(k) || G.skip || G.bonus || G.st !== 'play' || G.kq.some(q => q.k === k)) return false; G.kq.push({ k, wer, ab: G.t + warte }); return true; },
  karteDran() { // erst, wenn die Füße auf dem Boden sind: sonst fiele man danach in den Graben
    const q = G.kq[0]; if (!q || this.cur || G.t < q.ab || G.bonus || G.blende) return; if (!G.P.every(p => (p.gr || p.mode === 'kite') && !p.ko && !p.bub) && G.t < q.ab + 5) return; G.kq.shift(); this.karteAuf(q.k, q.wer);
  },
  karteAuf(k, wer) {
    const K = KARTEN[k], cv = $('tk-b'), c = cv.getContext('2d'), Z = cv.width / 480, bild = mk(cv.width, cv.height), b = bild.getContext('2d'); this.tkW = wer; this.tkK = []; this.tkN = k;
    b.scale(Z, Z); try { const P = IMG['post_' + G.id]; if (P) { b.drawImage(P, 0, 0, 960, 580, 0, 0, 480, 290); b.fillStyle = 'rgba(225,243,255,.5)'; b.fillRect(0, 0, 480, 290); } K.d(b); } catch (e) { console.warn(e); }
    $('tk-t').textContent = K.t; $('tk-t').style.setProperty('--w', Math.max(6, ...K.t.split(' ').map(q => q.length))); $('tk-p').textContent = K.s; const X = $('tk-go'), T = $('tk'); if (!X.firstChild) X.append(this.sym('yx', 0, 96)); X.disabled = true; T.classList.remove('fertig'); void T.offsetWidth; $('tk-l').firstChild.style.animationDuration = LESEZEIT + 'ms';
    G.paused = true; Input.clear(); this.tkT = performance.now(); this.show('tk'); Sound.play('item'); clearTimeout(this.tkF); this.tkF = setTimeout(() => this.karteFertig(), LESEZEIT);
    const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, mal = () => { if (this.cur !== 'tk' || this.tkN !== k) return; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bild, 0, 0); c.setTransform(Z, 0, 0, Z, 0, 0); this.tasten(c, ruhig ? 0 : performance.now() - this.tkT); if (!ruhig && this.tkK.length) setTimeout(() => requestAnimationFrame(mal), 30); }; mal();
  },
  tasten(c, t) { // die Knöpfe auf der Karte drücken sich so oft, wie man selbst drücken soll
    for (const [x, y, dir, n] of this.tkK) {
      const u = t % 1700 / 1000, an = t && Array.from({ length: n }, (_, i) => u > .35 + i * .3 && u < .52 + i * .3).some(Boolean), s = an ? 1.08 : 1.25; c.save(); c.translate(x, y + (an ? 5 : 0)); c.scale(s, s); toon(c, [[el(0, 0, 40), an ? '#ffd23e' : '#fff']], 4.4);
      c.save(); c.translate(-26.4, -26.4); c.scale(2.2, 2.2); c.fillStyle = '#27304f'; c.fill(new Path2D(/ d="([^"]+)"/.exec(SVGS[dir])[1])); c.restore(); if (n > 1) { toon(c, [[el(34, -32, 25), '#ffd23e']], 4); c.fillStyle = INK; c.font = 'italic 900 30px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.fillText(n + '×', 33, -21); } c.restore();
    }
  },
  karteFertig() { if (this.cur !== 'tk') return; const X = $('tk-go'); X.disabled = false; $('tk').classList.add('fertig'); Sound.play('check'); if (document.body.classList.contains('tastatur')) X.focus({ preventScroll: true }); },
  karteZu() { if (this.cur !== 'tk' || performance.now() - this.tkT < LESEZEIT) return; const o = this.karteOrt(this.tkN); (Save.d.karten[o] ||= []).push(this.tkN); Save.put(); Sound.unlock(); Sound.play('ui'); G.paused = false; Input.clear(); this.keys(); this.show(null); }
});
$('tk-go').onclick = () => UI.karteZu();
