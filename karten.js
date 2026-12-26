// ============ Erklärkarten: ein großes Bild, ein, zwei Wörter – das Spiel steht, bis man tippt ============
const KARTEN = (() => {
  const fig = (c, x, y, o = {}, s = 1.25) => { const who = G.P[0]?.who || Save.d.hero; c.save(); c.translate(x, y); c.scale(s, s); drawActor(c, { who, x: 0, y: 0, f: 1, t: 1, ph: .1, m: 'foot', an: 'idle', sx: 1, sy: 1, ...o }); c.restore(); };
  // runder Knopf mit demselben Zeichen wie auf dem Bildschirm; n = 2: zweimal drücken
  const taste = (c, x, y, dir, n = 1) => { toon(c, [[el(x, y, 40), '#fff']], 4.4); c.save(); c.translate(x - 26.4, y - 26.4); c.scale(2.2, 2.2); c.fillStyle = '#27304f'; c.fill(new Path2D(/ d="([^"]+)"/.exec(SVGS[dir])[1])); c.restore(); if (n > 1) { toon(c, [[el(x + 34, y - 32, 25), '#ffd23e']], 4); c.fillStyle = INK; c.font = 'italic 900 30px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.fillText('2×', x + 33, y - 21); } };
  const wort = (c, s, x, y, z) => { c.font = `italic 900 ${z}px "Barlow Condensed", sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = z / 5; c.strokeText(s, x, y); c.fillStyle = '#fff'; c.fillText(s, x, y); };
  const bogen = (c, ...p) => { c.setLineDash([2, 16]); c.lineCap = 'round'; c.strokeStyle = 'rgba(39,48,79,.55)'; c.lineWidth = 6; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); c.setLineDash([]); };
  const boden = (c, y = 236) => { c.fillStyle = INK; c.fillRect(0, y - 3, 480, 3); c.fillStyle = G.id === 'atl' || G.id === 'tha' ? '#f1cd85' : G.id === 'lan' ? '#4b4e54' : G.id === 'boss' ? '#fff' : G.id === 'dus' ? '#a19a98' : '#7ccb45'; c.fillRect(0, y, 480, 60); };
  const meer = (c, y = 222) => { c.fillStyle = '#35bfc8'; const q = new Path2D(); q.moveTo(0, 290); for (let x = 0; x <= 480; x += 12) q.lineTo(x, y + Math.sin(x / 34) * 7); q.lineTo(480, 290); c.fill(q); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(q); };
  const pfeil = (c, x0, y0, x1, y1) => { const a = Math.atan2(y1 - y0, x1 - x0); ln(c, INK, 14, x0, y0, x1, y1); ln(c, '#ffe14a', 7, x0, y0, x1, y1); toon(c, [[pl(x1 + Math.cos(a) * 18, y1 + Math.sin(a) * 18, x1 + Math.cos(a + 2.4) * 20, y1 + Math.sin(a + 2.4) * 20, x1 + Math.cos(a - 2.4) * 20, y1 + Math.sin(a - 2.4) * 20), '#ffe14a']], 3.4); };
  return {
    salto: { t: 'Salto!', d(c) { boden(c); bogen(c, 80, 190, 160, 40, 270, 120); fig(c, 80, 236, { an: 'up' }); fig(c, 232, 176, { an: 'salto', rot: 2.3 }); taste(c, 390, 160, 'j', 2); } },
    ducken: { t: 'Ducken!', d(c) { boden(c); put(c, 'wand_' + G.id, 250, 242, 0, .62); fig(c, 130, 236, { an: 'slide' }); pfeil(c, 72, 116, 176, 116); taste(c, 400, 160, 'd'); } },
    spuck: { t: 'Aufpassen!', d(c) { boden(c); c.save(); c.translate(400, 196); c.scale(-1.15, 1.15); put(c, 'ws', 0, 0, 2); c.restore(); put(c, 'wball', 268, 96, 0, 1.5, -1); put(c, 'wball', 268, 206, 0, 1.5, -1); fig(c, 80, 236, { an: 'duck' }, 1.1); taste(c, 176, 98, 'd'); taste(c, 176, 196, 'j'); } },
    kokos: { t: 'Vorsicht!', d(c) { boden(c); c.strokeStyle = '#ff3a2a'; c.lineWidth = 8; c.stroke(el(310, 236, 52, 12)); put(c, 'nuss', 310, 90, 0, 1.7); pfeil(c, 310, 124, 310, 180); fig(c, 130, 236, { an: 'idle' }); wort(c, '!', 210, 130, 90); } },
    drachen: { t: 'Fliegen!', d(c) { fig(c, 120, 236, { m: 'kite', an: 'kite', kx: 175, ky: -122, tilt: 0 }, 1); taste(c, 420, 90, 'j'); taste(c, 420, 200, 'd'); } },
    skate: { t: 'Spring!', d(c) { boden(c); put(c, 'barrier', 280, 238, 0, 1.1); bogen(c, 120, 170, 260, 20, 370, 190); fig(c, 110, 236, { m: 'skate', an: 'board', k: .4 }); taste(c, 410, 120, 'j', 2); } },
    surf: { t: 'Surfen!', d(c) { meer(c); fig(c, 180, 222, { m: 'surf', an: 'board', k: .4 }, 1.35); taste(c, 390, 130, 'j', 2); } },
    reiten: { t: 'Reiten!', d(c) { boden(c, 250); fig(c, 190, 250, { m: 'camel', an: 'ride', ele: G.id === 'tha', gr: true, ph: .2 }, .95); taste(c, 410, 120, 'j', 2); } },
    sandboard: { t: 'Schneller!', d(c) { c.fillStyle = '#f1cd85'; const q = pl(0, 110, 480, 270, 480, 290, 0, 290); c.fill(q); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(q); fig(c, 190, 173, { m: 'sand', an: 'board', k: .9, tilt: .32 }); for (let i = 0; i < 3; i++) ln(c, '#fff', 6, 40 + i * 14, 70 + i * 26, 100 + i * 14, 90 + i * 26); taste(c, 400, 120, 'd'); } },
    boss: { t: 'Auf die Mütze!', d(c) { boden(c, 262); drawBoss(c, { x: 240, y: 262, st: 'dizzy', pose: 'h0', fr: 0, sz: .62 }, 1); for (let i = 0; i < 4; i++) put(c, 'star', 196 + i * 30, 96 + (i % 2) * 12, i * 3, .8); fig(c, 80, 112, { an: 'top' }, 1); bogen(c, 92, 40, 190, -20, 236, 60); pfeil(c, 228, 42, 240, 72); taste(c, 410, 150, 'j'); } },
    blitz: { t: 'Weg da!', d(c) { boden(c); glow(c, 310, 228, 110, '#fff2a0', 1); bolt(c, 310, -10, 234, 9, 7); c.strokeStyle = '#ffd23e'; c.lineWidth = 8; c.stroke(el(310, 236, 52, 12)); fig(c, 140, 236, { an: 'run', f: -1, ph: .2 }); pfeil(c, 200, 62, 80, 62); } },
    geyser: { t: 'Hoch!', d(c) { boden(c); if (G.id === 'tha') { c.save(); c.translate(150, 240); c.scale(.7, .7); put(c, 'ele', 0, 0, 8); c.restore(); saeule(c, 254, 142, 100, 0, 1); } else { saeule(c, 250, 232, 150, 0, 1, G.id === 'lan' ? 'ljet' : 'ejet'); put(c, 'geyserhole', 250, 240, G.id === 'lan' ? 0 : 1); } fig(c, 262, 82, { an: 'up' }, 1); pfeil(c, 370, 180, 370, 60); } },
    dose: { t: 'Anmalen!', d(c) { boden(c); glow(c, 190, 150, 100, '#ffd0ec', 1); put(c, 'dose', 190, 184, 0, 1.6, 1, -.2); pfeil(c, 262, 150, 322, 150); for (const [x, y, f] of [[360, 110, '#ff4a8a'], [400, 150, '#3fb8ff'], [368, 196, '#ffe14a'], [430, 104, '#4fd37a'], [436, 200, '#a67bff']]) toon(c, [[el(x, y, 22, 18), f]], 3.4); fig(c, 76, 236, { an: 'idle' }); } }
  };
})();
Object.assign(UI, {
  gesehen: new Set(),       // jede Karte nur einmal, solange das Spiel offen ist
  karteZeigen(k) {
    const K = KARTEN[k]; if (!K || G.skip || G.st !== 'play' || this.cur || this.gesehen.has(k)) return; this.gesehen.add(k);
    const c = $('tk-b').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 960, 580); c.setTransform(2, 0, 0, 2, 0, 0); try { K.d(c); } catch (e) { console.warn(e); }
    $('tk-t').textContent = K.t; G.paused = true; Input.clear(); this.tkT = performance.now(); this.show('tk'); Sound.play('item');
  },
  karteZu() { if (this.cur !== 'tk' || performance.now() - this.tkT < 650) return; Sound.unlock(); Sound.play('ui'); G.paused = false; Input.clear(); this.keys(); this.show(null); }      // kurze Sperre: wer gerade springt, tippt die Karte nicht weg
});
$('tk').addEventListener('pointerdown', e => { e.preventDefault(); UI.karteZu(); }); $('tk-go').onclick = () => UI.karteZu();
