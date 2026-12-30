// ============ Durchschlupf-Wände und Spuckwolken ============
const SPALT = 62;      // Höhe des Durchschlupfs zu Fuß; e.sp ist bei der Fahrt mehr, weil das Brett mit hindurch muss
// steckt der Kopf unter einer Wand? (x, Füße)
const unterWand = (x, y, w = 17) => G.sper && G.sper.find(q => Math.abs(x - q.x) < q.hb + w - 5 && y > q.y - q.sp + 4 && y - 100 < q.y - q.sp);
const wandStopp = (p, nx) => G.sper && (G.sper.some(q => Math.abs(nx - q.x) < q.hb + p.w - 4 && Math.abs(nx - q.x) < Math.abs(p.x - q.x) && p.y > q.y - q.hh + (q.dach || 0) * Math.abs(nx - q.x) + 4 && p.y - (p.duck ? 56 : 94) < q.y - q.sp) || G.act.some(q => q.sperrig && Math.abs(nx - q.x) < q.sperrig + p.w - 4 && Math.abs(nx - q.x) < Math.abs(p.x - q.x) && p.y > q.y - q.hoch2 + 20));
Object.assign(E, {
  sperre: {
    u(e, dt) { for (const p of G.P) { if (p.bub || p.ko) continue; const dx = Math.abs(p.x - e.x); if (['foot', 'boss'].includes(p.mode)) { if (!e.ok && p.duck && dx < 30) { e.ok = 1; if (Math.abs(p.vx) > 150) { addStars(p, 2); pop(e.x, e.y - 150, '+2', '#8ff0ff', 30); Sound.play('trick'); } } }
      else if (dx < e.hb + 4 && p.y > e.y - e.hh + 10 && p.y - (p.duck ? 54 : 122) < e.y - e.sp) { hurt(p, -1, KLEIN); } else if (!e.ok && p.duck && dx < 30) { e.ok = 1; addStars(p, 3); pop(e.x, e.y - 150, '+3', '#8ff0ff', 30); Sound.play('trick'); }
      // Wer eine Weile davor festhängt, bekommt den Hinweis noch einmal in Worten
      if (!e.ok && p.mode === 'foot' && p.x < e.x && dx < e.hb + 70 && p.gr) { e.vor = (e.vor || 0) + dt; if (e.vor > 2.5) { e.vor = -6; UI.hint('↓ Rutschen!'); } } } },
    d(c, e, t) { const mehr = e.sp - SPALT; if (mehr) { const X = e.x - 300, y = e.y - SPALT + 14; c.save(); c.beginPath(); c.rect(X, y - 900 - mehr, 600, 900); c.clip(); put(c, 'wand_' + G.id, e.x, e.y + 6 - mehr); c.restore(); c.save(); c.beginPath(); c.rect(X, y - mehr - .5, 600, 200); c.clip(); const f = (e.y + 6 - y + mehr) / (e.y + 6 - y); c.translate(0, e.y + 6); c.scale(1, f); put(c, 'wand_' + G.id, e.x, 0); c.restore(); } else put(c, 'wand_' + G.id, e.x, e.y + 6); if (!e.ok) { const y = e.y - e.sp - 62 + Math.sin(t * 5) * 6; toon(c, [[pl(e.x - 9, y - 22, e.x + 9, y - 22, e.x + 9, y - 2, e.x + 21, y - 2, e.x, y + 20, e.x - 21, y - 2, e.x - 9, y - 2), '#ffe14a']], 5); } }
  },
  spuck: { // holt sichtbar Luft und spuckt dann eine langsame Kugel, abwechselnd hoch (ducken) und tief (springen)
    u(e, dt) {
      e.frei = Math.max(0, (e.frei || 0) - dt); const p = G.P.reduce((a, q) => Math.abs(q.x - e.x) < Math.abs(a.x - e.x) ? q : a), d = p.x - e.x, fahrt = !['foot', 'boss'].includes(p.mode); if (e.sea) e.y = G.L.ground(e.x, G.t) - (e.hoch || 0); else if (e.luft) e.y = e.y0 + Math.sin(G.ft * 1.6 + e.x0) * 26; else if (e.g) e.y = G.L.ground(e.x, G.t); e.f = fahrt ? -1 : Math.sign(d) || -1; const nah = G.st === 'play' && (fahrt ? e.x - G.cam.x < VW + 20 && d < -120 : Math.abs(d) < 780 && Math.abs(d) > 90 && Math.abs(p.y - e.y) < 330);
      e.rueck = Math.max(0, (e.rueck || 0) - dt); e.c = (e.c ?? (fahrt ? .7 : 1.1)) - (nah && !e.frei ? dt : 0); if (e.c > 1) e.lad = 0; else { if (!e.lad) Sound.tone({ f: 190, f2: 420, t: .55, v: .07, type: 'triangle' }); e.lad = 1; } e.wirf = Math.max(0, (e.wirf || 0) - dt);
      if (e.c <= 0) { e.c = fahrt ? 1.5 : GR().spuck; e.wirf = .25; e.rueck = .75; e.lad = 0; e.n = (e.n ?? (e.erst || 0)) + 1; const oben = e.n % 2 === 0; Sound.play('throw'); Sound.play('pop'); G.L.ents.push({ type: 'kugel', x: e.x + e.f * 50, y: e.y - 58, x0: e.x, y0: e.y, hoch: oben, frei: e.luft || Math.abs(p.y - e.y) > 70 ? 1 : 0, vx: e.f * (fahrt ? 90 : GR().kugel), vy: clamp((p.y - 50 - e.y + 58) / Math.max(1.4, Math.abs(d) / (fahrt ? 560 : 180)), -70, 90), t: 0 }); for (let i = 0; i < 6; i++) part({ x: e.x + e.f * 56, y: e.y - 60, vx: e.f * rand(40, 200), vy: rand(-60, 60), l: .4, r: rand(6, 12), c: '#fff', k: 'puff' }); }
      foe(e, 36, 82);
    },
    d(c, e, t) { // Timms Bilderfolgen: warten → aufladen → Backen voll → spucken → Rückstoß
      if (e.frei > 0 && Math.floor(t * 20) % 2) return; if (!e.luft && !e.sea) shadow(c, e.x, e.y - 2, 46);
      let n = 'wk', i = Math.floor(t * 6 + e.x0) % 6;
      if (e.rueck > .55) { n = 'ws'; i = 3; } else if (e.rueck > 0) { n = 'wr'; i = Math.min(5, Math.floor((.55 - e.rueck) / .55 * 6)); }
      else if (e.lad) { if (e.c > .32) { n = 'wl'; i = 1 + Math.min(4, Math.floor((1 - e.c) / .68 * 5)); } else { n = 'ws'; i = e.c > .16 ? 1 : 2; } }
      const s = 1 + Math.sin(t * 3 + e.x0) * .02; c.save(); c.translate(e.x - e.f * (e.wirf || 0) * 36, e.y - 10 + Math.sin(t * 2.5 + e.x0) * 4); c.scale(e.f * s, s); put(c, n, 0, 0, i); c.restore(); }
  },
  kugel: {
    u(e, dt) {
      e.t += dt; e.x += e.vx * dt; const g = G.L.ground(e.x, G.t); if (!e.frei && g < 1e8) { const z = g - (e.hoch ? 86 : 24); if (Math.abs(g - e.y) > 200) e.frei = 1; e.y = lerp(e.y, z, 1 - Math.exp(-4.5 * dt)); } else e.y += e.vy * dt; if (e.t > 7 || g < e.y + 4) { E.kugel.weg(e); return; } if (Math.random() < .35) part({ x: e.x, y: e.y, l: .4, r: rand(3, 6), c: '#8a86b8', k: 'puff' });
      if (G.solid.some(q => !q.dead && Math.abs(q.x - e.x) < 38 && e.y > q.y - 60 && e.y < q.y) || G.sper.some(q => Math.abs(q.x - e.x) < q.hb + 2 && e.y < q.y - q.sp + 10)) { E.kugel.weg(e); return; }
      for (const p of G.P) { if (p.bub || p.ko) continue; const k = p.croc; if (k && Math.hypot(k.x - e.x, k.y - e.y) < 46) { E.kugel.weg(e); addStars(p, 1); return; } if (drauf(p, e.x, e.y, 32)) { E.kugel.weg(e); return; } if (near(p, { x: e.x, y: e.y + 13 }, 9, 24)) { E.kugel.weg(e); if (p.dash > 0) addStars(p, 1); else hurt(p, Math.sign(e.vx), KLEIN); return; } }
    },
    weg(e) { e.dead = 1; Sound.play('pop'); burst(e.x, e.y, 9, ['#8a86b8', '#cfcbee', '#5b5780'], { v: 240, k: 'puff' }); },
    d(c, e, t) { glow(c, e.x, e.y, 40, '#3a8cff', .35); put(c, 'wball', e.x, e.y, 0, 1.12 + Math.sin(t * 14) * .06, Math.sign(e.vx) || 1); }
  }
});
