// Atlantikküste – der Campingplatz im Pinienwald
Bau.prototype.pinienwald = function () {
  const x = this.x, y = this.y, hinten = [], vorn = [], staemme = [];
  const baum = (reihe, dx, v, s, f = 1) => reihe.push({ x: x + dx, y, v, s, f });
  // Die ersten Pinien stehen schon hinter den Zelten und Wohnwagen vor der Lichtung.
  const zweite = !!this.pinien;
  for (const [i, dx] of [ ...(zweite ? [-2350, -1840, -1250, -380] : [-4490, -4220, -3820, -3500, -3290, -2980, -2590, -2360, -2140,
    -1890, -1550, -1260, -1010, -730, -480, -250]), 20, 1560, 1740, 2050, 2390, 2650, 2860].entries()) {
    baum(hinten, dx, i % 3, .71 + .42 * hash(i + 8), i % 2 ? -1 : 1);
  }
  for (const [i, dx] of [...(zweite ? [-2030,-1280,-530] : [-4320,-3330,-2430,-1540,-910,-210]), 439,1165,1760,...(zweite ? [2690] : [])].entries()) {
    baum(vorn, dx, (i + 1) % 3, 1.06 + .24 * hash(40 + i), i % 2 ? 1 : -1);
  }
  // Griffpunkte auf der Rinde der vier Pinien, abhängig von der Neigung des gezeichneten Stamms.
  for (const [dx, h, v, s] of [[250, 205, 0, 1.04], [610, 260, 2, 1.15], [974, 225, 0, 1.09], [1350, 278, 2, 1.2]]) {
    baum(hinten, dx, v, s);
    staemme.push({ x: x + dx + (v === 0 ? 4 : -2), y: y - h });
  }
  const gebiet = { staemme, von:x, bis:x+1720 };
  if (!zweite) this.pinien = { hinten, vorn, ...gebiet };
  else { this.pinien.hinten.push(...hinten); this.pinien.vorn.push(...vorn); }
  // Auch am schmalen Handy darf die Verfolgung über mehrere Stämme nicht am Bildrand einfrieren.
  this.ents.push({ type: 'zapfi', gebiet, ...griff(staemme[0], 1), bw: 1720, stamm: 0, z: 'baum', zeit: .4, hp: 2, f: 1 });
  this.d('ganiv', 40, 0).d('ganiv', 830, 1).d('ganiv', 1510, 0);
  return this.row(68, 66, 4, 53).arc(480, 70, 260, 72, 6).row(940, 62, 4, 52).arc(1260, 68, 270, 75, 6).flat(1720);
};

function pinienBild(c, wald, vorn, x0, x1) {
  const mitte = (x0 + x1) / 2;
  c.save();
  for (const b of vorn ? wald.vorn : wald.hinten) {
    // Die vier Sprungziele stehen fest. Die vordere Reihe zieht etwas schneller am Bild vorbei.
    const x = vorn ? b.x + (b.x - mitte) * .08 : b.x;
    if (x + 285 * b.s < x0 || x - 285 * b.s > x1) continue;
    c.globalAlpha = vorn ? 1 : .89;
    put(c, 'pinie', x, b.y + (vorn ? 21 : 8), b.v, b.s, b.f);
  }
  c.restore();
}

// Der Aufhängepunkt bleibt unabhängig vom Pendelwinkel auf dem festen Ast.
function windpinie(c,e) {
  const {f,h}=e.pinie;
  c.save(); c.translate(e.x,e.y); c.scale(f,1);
  // Die Krone wächst mit dem Wind. Der geschwungene Stamm wurzelt am Rand der Düne.
  c.save(); c.translate(-201,92); c.rotate(.39);
  c.beginPath(); c.rect(-220,-620,540,423); c.clip();
  put(c,'pinie',0,0,1,.94); c.restore();
  const stamm = pa(`M-404 ${h+10} Q-368 ${h-5} -361 ${h-40}
    C-347 ${h*.43} -295 44 -185 -30 Q-146 -56 -83 -145
    L-70 -135 Q-109 -82 -137 -34 Q-146 -18 -124 -19
    C-92 -18 -83 3 43 -18 L48 -7 Q-44 25 -109 7
    C-239 -14 -294 ${h*.47} -313 ${h-46} Q-311 ${h-9} -266 ${h+12}Z`);
  toon(c,[[stamm,lg(c,-370,0,-128,72,'#633726','#ac5930','#d68542','#874028')]],5);
  c.save(); c.clip(stamm);
  for(let i=0;i<10;i++){
    c.strokeStyle=i%3?'#5c322b91':'#fac16e99'; c.lineWidth=3+i%3;
    c.stroke(pa(`M${-373+i*7} ${h+2} Q${-345+i*4} ${h*.15} ${-165+i*4} ${-43+i*7}`));
  }
  for(let i=0;i<5;i++){
    c.strokeStyle=i%2?'#733623':'#e19957';c.lineWidth=2+i%3;
    c.stroke(pa(`M${-232+i*13} ${33-i*5} Q${-134+i*4} -52 ${-83+i*3} -143`));
  }
  c.strokeStyle='#72331c'; c.lineWidth=3;
  c.stroke(pa('M-196 14 Q-161 -19 -114 -7 T32 -9 M-158 -19 L-135 -26 M-78 3 L-42 6'));
  ln(c,'#eeaa5e',4,-212,18,-176,-6,-123,-13,-81,-3,-9,-6,38,-13);
  c.restore();
  for(let i=-1;i<=1;i++) for(const [w,col] of [[13,INK],[8,'#ffbc32']]) ln(c,col,w,i*9-4,-12,i*9+2,9);
  c.restore();
}

// Er greift immer die Seite, von der er kommt. Die Handschuhe liegen auf der Stammmitte.
function griff(stamm, richtung) { return { x: stamm.x - richtung * 43, y: stamm.y }; }

// Zwei Treffer, einer je Landung. Der Zapfenhut bleibt auch beim freundlichen Abschied auf.
WESEN.zapfi = { b: 'z', stern: 6, einzeln: true };
E.zapfi = {
  u(e, dt) {
    if (G.st !== 'play') return;
    let p, dist = Infinity;
    for (const q of G.P) if (!q.ko && !q.bub && q.x > e.gebiet.von-240 && q.x < e.gebiet.bis+150 && Math.abs(q.x - e.x) < dist) {
      p = q; dist = Math.abs(q.x - e.x);
    }
    if (!p && e.z === 'baum') return;
    const { von, bis, staemme } = e.gebiet, aktiv = p && p.x > von - 170 && p.x < bis + 80;
    if (e.z === 'baum' && !aktiv) return;
    e.zeit -= dt;
    e.frei = Math.max(0, (e.frei || 0) - dt);
    const phase = (z, t) => { e.z = z; e.zeit = e.dauer = t; };
    const sprung = (z, ziel, t, h) => {
      Object.assign(e, { ax: e.x, ay: e.y, zx: ziel.x, zy: ziel.y, h });
      e.f = Math.sign(e.zx - e.x) || e.f;
      phase(z, t);
    };
    if (e.z === 'baum') {
      if (e.zeit > 0) return;
      if (e.gehuepft && dist < 460) {
        // Das Ziel steht vor dem Absprung fest. Wer ausweicht, kann gleich zurückspringen.
        e.zx = clamp(p.x + clamp(p.vx * .8, -305, 305), von + 80, bis - 80);
        e.zy = G.L.raw(e.zx);
        phase('ziel', .48); Sound.tone({ f: 280, f2: 720, t: .38, v: .07, type: 'triangle' });
      } else {
        const d = Math.sign(p.x - e.x) || e.f;
        e.stamm += staemme[e.stamm + d] ? d : -d;
        const baum = staemme[e.stamm];
        sprung('wechsel', griff(baum, Math.sign(baum.x - e.x)), .63, 84);
        Sound.play('jump');
      }
    } else if (e.z === 'ziel') {
      if (e.zeit <= 0) sprung('sturz', { x: e.zx, y: e.zy }, .56, 83);
    } else if (e.z === 'taumel' || e.z === 'au') {
      if (e.z === 'taumel') {
        bounceOn(e, 40, 84, 750, q => {
          if (e.dead || e.frei > 0) return;
          treffer(e, q);
          if (!e.dead) phase('au', .48);
        });
      }
      if (!e.dead && e.zeit <= 0) {
        e.stamm = staemme.reduce((i, a, j) => Math.abs(a.x - e.x) < Math.abs(staemme[i].x - e.x) ? j : i, 0);
        const baum = staemme[e.stamm], f = Math.sign(baum.x - e.x) || e.f;
        sprung('zurueck', griff(baum, f), .64, 96);
        e.f = f;
      }
    } else {
      const t = sat(1 - e.zeit / e.dauer);
      e.x = lerp(e.ax, e.zx, t); e.y = lerp(e.ay, e.zy, t) - 4 * e.h * t * (1 - t);
      if (e.z === 'sturz' && t > .45) {
        for (const q of G.P) if (!q.ko && !q.bub && near(q, e, 37, 79)) hurt(q, Math.sign(q.x - e.x) || -1);
      }
      if (e.zeit > 0) return;
      if (e.z === 'sturz') {
        phase('taumel', 1.85); Sound.play('stomp'); dust(e.x, e.y, 6, e.f);
      } else {
        e.gehuepft = e.z === 'wechsel';
        phase('baum', e.gehuepft ? .36 : .5);
      }
    }
  },
  d(c, e, t) {
    const z = e.z, bild = { baum: e.zeit < .14 ? 1 : 0, ziel: 1, taumel: 3, au: 4, sturz: 6 }[z] ?? 2;
    if (z === 'ziel' || z === 'sturz') {
      c.save(); c.globalAlpha = .73 + .24 * Math.sin(t * 19);
      c.fillStyle = '#ff682f66'; c.strokeStyle = '#af2f32'; c.lineWidth = 3;
      const ring = el(e.zx, e.zy - 3, 58, 10); c.fill(ring); c.stroke(ring);
      const y = e.zy - 21 + Math.sin(t * 15) * 5;
      toon(c, [[pl(e.zx - 14, y - 16, e.zx + 14, y - 16, e.zx, y), '#ff6432']], 2.7); c.restore();
    }
    if (z === 'taumel' || z === 'au') shadow(c, e.x, e.y, 47);
    c.save(); c.translate(e.x, e.y + 2); c.scale(e.f, 1);
    if (z === 'taumel') c.rotate(Math.sin(t * 12) * .095);
    if (z === 'ziel') c.translate(Math.sin(t * 52) * 2, 0);
    if (z === 'baum') c.scale(1, 1 + .035 * Math.sin(t * 5));
    gspr(c, 'wz_z' + bild, 0, 0, 1); c.restore();
    for (let i = 0; i < 2; i++) toon(c, [[el(e.x + i * 22 - 11, e.y - 126, 8), i < e.hp ? '#ff4554' : '#fff9']], 2.4);
  }
};
