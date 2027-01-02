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
  for (const [i, dx] of [...(zweite ? [null,-1080,-130] : [-4320,null,-2430,-1540,-910,-210]), 439,1165,1760,...(zweite ? [2690] : [])].entries()) {
    if (dx !== null) baum(vorn, dx, (i + 1) % 3, 1.06 + .24 * hash(40 + i), i % 2 ? 1 : -1);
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

// Die Schuppen der Pinienborke folgen der Krümmung und werden zur Krone hin kleiner.
// Satz aus vier Farbflächen pro Baumhöhe. Beim Schwingen wird nichts neu ausgewürfelt.
const rindenBilder = new Map();
function rindenBild(h) {
  if (rindenBilder.has(h)) return rindenBilder.get(h);
  const schichten = ['#763620','#d67a3b','#592c21','#fbb664'].map(farbe=>[new Path2D(),farbe]);
  let k=Math.round(h*27);
  const zufall=()=>hash(++k);
  function borke(a,b,reihen,laenge) {
    function punkt(t,u) {
      const r=1-t, f=(q,i)=>r*r*r*q[i]+3*r*r*t*q[i+2]+3*r*t*t*q[i+4]+t*t*t*q[i+6];
      return [lerp(f(a,0),f(b,0),u),lerp(f(a,1),f(b,1),u)];
    }
    for(let i=0;i<reihen;i++) {
      let t=-zufall()*laenge;
      while(t<1) {
        const l=laenge*(.5+zufall()), u=(i+.28+zufall()*.45)/reihen, d=(.37+zufall()*.13)/reihen;
        const P=(x,y)=>punkt(t+l*x,u+d*y);
        const fleck=schichten[+(zufall()>.2+u*.72)][0];
        fleck.moveTo(...P(0,-.8)); fleck.lineTo(...P(.4,-1)); fleck.lineTo(...P(.5,-.6));
        fleck.lineTo(...P(.97,-.9)); fleck.lineTo(...P(.8,.7)); fleck.lineTo(...P(.3,.94));
        fleck.lineTo(...P(.34,.3)); fleck.closePath();
        const riss=schichten[2][0];
        riss.moveTo(...P(.18,.7)); riss.lineTo(...P(.4,.55)); riss.lineTo(...P(.84,.9));
        riss.lineTo(...P(.49,.08)); riss.closePath();
        if(zufall()>u*.68+.2) {
          const licht=schichten[3][0];
          licht.moveTo(...P(.14,-.7)); licht.lineTo(...P(.46,-.91));
          licht.lineTo(...P(.74,-.55)); licht.lineTo(...P(.48,-.38)); licht.closePath();
        }
        t+=l*.88;
      }
    }
  }
  borke([-401,h+3,-370,h-12,-362,h-22,-357,h-58],[-275,h+4,-303,h-12,-312,h-26,-311,h-58],9,.44);
  borke([-361,h-40,-347,h*.43,-295,44,-185,-30],[-313,h-46,-294,h*.47,-239,-14,-109,7],6,36/(h+155));
  borke([-211,-11,-173,-36,-134,-58,-103,-114],[-167,20,-158,-22,-136,-44,-91,-105],3,.2);
  borke([-146,-21,-92,-19,-83,3,44,-17],[-146,6,-85,9,-44,25,48,-7],3,.18);
  rindenBilder.set(h,schichten);
  return schichten;
}

// Der Aufhängepunkt bleibt unabhängig vom Pendelwinkel auf dem festen Ast.
function windpinie(c,e) {
  const {f,h}=e.pinie;
  c.save(); c.translate(e.x,e.y); c.scale(f,1);
  // Die Krone wächst mit dem Wind. Der geschwungene Stamm wurzelt am Rand der Düne.
  c.save(); c.translate(-198,92); c.rotate(.39);
  c.beginPath(); c.rect(-220,-620,540,400); c.clip();
  put(c,'pinie',0,0,1,.94); c.restore();
  // Offene Kontur an der Gabelung, damit keine Schnittkante durch den Kronenansatz läuft.
  const stamm = pa(`M-89 -107 Q-109 -82 -137 -34 Q-146 -18 -124 -19
    C-92 -18 -77 3 43 -18 Q50 -12 47 -6 Q-44 25 -109 7
    C-239 -14 -294 ${h*.47} -313 ${h-46}
    Q-311 ${h-15} -274 ${h+1} L-311 ${h-2} Q-325 ${h-8} -330 ${h-14}
    L-317 ${h+6} L-359 ${h+7} L-348 ${h-16} Q-371 ${h+4} -404 ${h+7}
    Q-370 ${h-9} -361 ${h-40}
    C-347 ${h*.43} -295 44 -185 -30 Q-147 -56 -104 -114`);
  toon(c,[[stamm,lg(c,-370,0,-128,72,'#6e3826','#b45c2f','#bc6931','#8d4625')]],4);
  c.save(); c.clip(stamm);
  for(const [pfad,farbe] of rindenBild(h)) { c.fillStyle=farbe; c.fill(pfad); }
  c.fillStyle='#ffbc6a91';
  c.fill(pa(`M-384 ${h+2} Q-350 ${h-28} -351 ${h-59} Q-353 ${h-20} -368 ${h-5}Z
    M-343 ${h+4} Q-331 ${h-23} -330 ${h-75} Q-320 ${h-17} -332 ${h+2}Z
    M-138 -19 Q-109 -17 -90 -10 L-121 -10Z`));
  c.fillStyle='#44252b8a';
  c.fill(pa(`M-315 ${h-56} C-294 ${h*.47} -239 -14 -109 7 Q-44 25 48 -7 L55 -16
    Q-42 10 -109 -1 C-236 -29 -315 ${h*.44} -315 ${h-56}Z`));
  toon(c,[[el(-181,-6,10,5,-.6),'#b3622b'],[el(-182,-6,5,2,-.6),'#56241e']],1.6);
  c.restore();
  if (e.lift) {
    toon(c,[[rr(-122,-17,244,20,5),'#8f4324']],3);
    ln(c,'#f5b960',5,-116,-12,116,-12);
    for(const x of [-62,62]) for(let i=-1;i<=1;i++) {
      toon(c,[[rr(x+i*7-4,-20,8,27,4),'#f5b441']],2);
    }
  } else for(let i=-1;i<=1;i++) for(const [w,col] of [[13,INK],[8,'#ffbc32']]) ln(c,col,w,i*9-4,-12,i*9+2,9);
  c.restore();
}

// Er greift immer die Seite, von der er kommt. Die Handschuhe liegen auf der Stammmitte.
function griff(stamm, richtung) { return { x: stamm.x - richtung * 43, y: stamm.y }; }

// Zwei Treffer, einer je Landung. Der Zapfenhut bleibt auch beim freundlichen Abschied auf.
const ZAPFI_ZIEL = .48, ZAPFI_FLUG = .56;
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
        // Vorwarnung und Flug dauern zusammen länger als eine Sekunde.
        // Der Ninja verlangsamt Zapfi. Das Kind läuft dabei ungebremst weiter.
        const vorlauf = (ZAPFI_ZIEL + ZAPFI_FLUG) / (G.zl || 1);
        e.zx = clamp(p.x + clamp(p.vx * vorlauf, -510, 510), von + 55, bis - 55);
        e.zy = G.L.raw(e.zx);
        phase('ziel', ZAPFI_ZIEL); Sound.tone({ f: 280, f2: 720, t: .38, v: .07, type: 'triangle' });
      } else {
        const d = Math.sign(p.x - e.x) || e.f;
        e.stamm += staemme[e.stamm + d] ? d : -d;
        const baum = staemme[e.stamm];
        sprung('wechsel', griff(baum, Math.sign(baum.x - e.x)), .63, 84);
        Sound.play('jump');
      }
    } else if (e.z === 'ziel') {
      if (e.zeit <= 0) sprung('sturz', { x: e.zx, y: e.zy }, ZAPFI_FLUG, 83);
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
