// ============ Reisekarte: Levelauswahl zum Hineinzoomen ============
// Land (bg/reise.webp, 1536 × 1024, Küsten nach echten Kartendaten von Natural Earth; Thailand hinter dem Wolkenband herangeholt) und Orte (fig/ort_*.webp) sind Bilder in einem Kasten, den die Kamera „blick“ verschiebt.
// Erstes Tippen fährt hin, das zweite oder „Los!“ startet. Offen, geschafft und gesperrt bestimmt allein UI.open.
const REISE = { // Standpunkt (Fuß, Mitte), Breite
  ost: [586, 140, 146], dus: [676, 246, 142], atl: [420, 408, 152], kor: [588, 520, 132], tur: [1006, 640, 170], lan: [160, 886, 156], tha: [1344, 790, 176], boss: [1330, 334, 250]
};
const WEGE = [ // vom Ort zum nächsten: Bahn, Wohnmobil, Fähre, Flugzeuge, Regenbogen
  'M600 140C610 180 630 215 648 230', 'M640 250C560 290 480 320 440 372', 'M444 412C490 440 540 460 562 490',
  'M616 520C720 640 860 680 964 622', 'M950 650C760 760 420 720 212 872', 'M208 900C560 1010 1050 1010 1300 800', 'M1372 740C1470 620 1440 450 1352 345'
];
Object.assign(UI, {
  karte() {
    if (G.bonus?.dive) Tauchen.aufraeumen();
    this.rekZu(); this.show('karte'); G.st = 'menu'; Music.hot = 0; Music.play('titel');
    const offen = ORDER.filter(id => this.open(id)), neu = ORDER.findIndex(id => this.open(id) && !Save.d.done[id]), fertig = ORDER.slice(0, -1).every(id => Save.d.done[id]);
    $('b-frei').hidden = fertig || Save.d.all;
    this.nk = Math.max(0, neu);
    const land = $('land'), da = this.reiseDa = loadMenu();
    // Der zuletzt gezeigte Weg bleibt stehen, das neue Stück läuft beim Öffnen vor.
    const n = ORDER.filter((id, i) => i && this.open(id)).length, alt = Math.min(n, this.wegAlt ?? n), zuletzt = this.wegAlt !== undefined && ORDER.includes(G.id) ? G.id : ORDER[this.nk]; this.wegAlt = n;
    land.innerHTML = `<img class="erde" src="bg/reise.webp${VERSION}" alt="">` +
      `<svg viewBox="0 0 1536 1024" aria-hidden="true">${WEGE.map((d, i) => `<path class="spur rand" d="${d}"/><path class="spur" d="${d}"/>` + (this.open(ORDER[i + 1]) ? ['rand', 'hell', ''].map(k => `<path class="weg ${k}${i >= alt ? ' neu' : ''}" pathLength="100" d="${d}"/>`).join('') : '')).join('')}</svg>` +
      ORDER.map((id, i) => {
        const [x, y, w] = REISE[id], o = this.open(id), be = Save.d.best[id];
        return `<button class="ort${o ? '' : ' zu'}${i === this.nk && !Save.d.done[id] ? ' jetzt' : ''}" data-id="${id}" style="left:${x}px;top:${y}px;width:${w}px" aria-label="${LEVELS[id].name}${o ? '' : ', noch gesperrt'}">` +
          `<img src="fig/ort_${id}.webp${VERSION}" alt="">${o ? '' : `<img class="riegel" src="fig/ort_schloss.webp${VERSION}" alt="">`}` +
          `<span class="tafl"><span>${LEVELS[id].name}</span>${Save.d.done[id] ? '<canvas width="72" height="90"></canvas>' : ''}</span></button>`;
      }).join('') + '<canvas class="wir" width="420" height="360"></canvas>';
    for (const b of land.querySelectorAll('.ort')) {
      const id = b.dataset.id;
      b.onclick = () => { if (this.gezogen) return; Sound.unlock(); if (this.ziel === id && !this.unterwegs(.12)) this.los(id); else { Sound.play('ui'); this.waehle(id); } };
      b.onfocus = () => { if (document.body.classList.contains('tastatur') && this.ziel !== id) this.waehle(id); };
    }
    da.then(() => { for (const b of land.querySelectorAll('.tafl canvas')) this.krist(b, b.closest('.ort').dataset.id); if (this.cur === 'karte') this.wir(); }).catch(() => { });
    this.blick = null; this.ziel = null; $('ortk').classList.remove('an'); $('karte').classList.remove('ab');
    this.kamera(this.ganz()); this.waehle(zuletzt, 1); clearTimeout(this.fahrt);
    const ziel = ORDER[this.nk]; this.fahrt = setTimeout(() => {
      if (this.cur !== 'karte' || this.angefasst) return;
      this.waehle(zuletzt); if (ziel !== zuletzt && this.open(ziel) && n > alt) this.fahrt = setTimeout(() => { if (this.cur === 'karte' && !this.angefasst) { Sound.play('gem'); this.waehle(ziel); } }, 1500);
    }, 650);
    this.angefasst = 0; if (document.body.classList.contains('tastatur')) this.start();
  },
  krist(cv, id) { const c = cv.getContext('2d'); c.setTransform(.79, 0, 0, .79, 36, 45); if (id === 'boss') put(c, 'ypokal', 0, 0); else put(c, 'gem', 0, 0, LEVELS[id].gem); },
  // Matti und Piet warten am gewählten Ort
  wir() {
    const cv = $('land').querySelector('.wir'); if (!cv || !this.ziel) return; const [x, y, w] = REISE[this.ziel], c = cv.getContext('2d'); cv.style.left = x - w * .5 + 'px'; cv.style.top = y + 7 + 'px';
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 420, 360); c.setTransform(2.1, 0, 0, 2.1, 0, 0);
    for (const [who, X] of [['piet', 62], ['matti', 118]]) { c.save(); c.translate(X, 160); drawActor(c, { who, x: 0, y: 0, f: 1, t: 1, ph: 0, m: 'foot', cv: .8, }); c.restore(); }
  },
  // ---------- Kamera ----------
  mass() { const e = $('welt'); return [e.clientWidth || innerWidth, e.clientHeight || innerHeight]; },
  ganz() { const [w, h] = this.mass(); return { x: 768, y: 512, z: Math.max(w / 1536, h / 1024) }; },
  nah(id) { const [w, h] = this.mass(), [x, y, b] = REISE[id], frei = Math.max(120, ($('blatt').offsetTop + $('ortk').offsetTop || h * .7) - 14), z = Math.min(Math.max(w / 1536, h / 1024) * 1.95, frei / (b * .95 + 46)); return { x, y: y + 16 - b * .42 + (h / 2 - frei / 2 - 4) / z, z }; },      // der Ort steht in der freien Fläche über der Postkarte
  kamera(b) {
    const [w, h] = this.mass(), z = Math.max(b.z, w / 1536, h / 1024), x = clamp(b.x, w / 2 / z, 1536 - w / 2 / z), y = clamp(b.y, h / 2 / z, 1024 - h / 2 / z);
    this.blick = { x, y, z }; $('land').style.transform = `translate3d(${w / 2 - x * z}px,${h / 2 - y * z}px,0) scale(${z})`;
  },
  unterwegs(rest = 0) { return this.flug && this.flug.u < 1 - rest; },
  fliege(ziel, dauer, fertig) {
    const a = { ...this.blick }, d = Math.hypot(ziel.x - a.x, ziel.y - a.y), hub = Math.min(.34, d / 2600), t0 = performance.now(), F = this.flug = { u: 0 };
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) dauer = 1;
    const schritt = jetzt => {
      if (this.flug !== F || this.cur !== 'karte') return; const u = F.u = sat((jetzt - t0) / dauer), e = ease(u);
      this.kamera({ x: lerp(a.x, ziel.x, e), y: lerp(a.y, ziel.y, e), z: lerp(a.z, ziel.z, e) * (1 - hub * Math.sin(Math.PI * e)) });
      if (u < 1) requestAnimationFrame(schritt); else fertig?.();
    }; requestAnimationFrame(schritt);
  },
  waehle(id, still) {
    this.ziel = id; for (const b of $('land').querySelectorAll('.ort')) b.classList.toggle('wahl', b.dataset.id === id);
    const i = ORDER.indexOf(id); $('o-vor').classList.toggle('aus', !i); $('o-nach').classList.toggle('aus', i === ORDER.length - 1);
    if (IMG.bande) this.wir(); if (!still) { this.fliege(this.nah(id), 760); this.ortKarte(id); }
  },
  blaettern(n) { // Pfeile links und rechts: ein Ort zurück oder weiter in der Reihenfolge der Reise
    const id = ORDER[ORDER.indexOf(this.ziel) + n]; if (!id || $('karte').classList.contains('ab')) return; this.angefasst = 1; clearTimeout(this.fahrt); Sound.unlock(); Sound.play('ui'); this.waehle(id);
  },
  // Postkarte des gewählten Ortes mit Bestwerten und „Los!“
  ortKarte(id) {
    const o = this.open(id), be = Save.d.best[id], k = $('ortk'), i = ORDER.indexOf(id); k.classList.add('an'); k.classList.toggle('zu', !o); k.classList.toggle('rechts', id === 'lan');
    $('o-n').textContent = LEVELS[id].name; $('o-los').hidden = !o; $('o-zu').hidden = o; $('o-zu').querySelector('span').innerHTML = `${SCHLOSS}Erst ${LEVELS[ORDER[i - 1]]?.name}`;
    const m = $('o-m'), w = $('o-w'); m.textContent = ''; m.hidden = !be; w.textContent = ''; if (be) { this.reiseDa.then(() => { if (this.ziel === id) m.replaceChildren(this.sym('ymed', be.med || 1, 64)); }); m.setAttribute('aria-label', `Rekorde ${LEVELS[id].name}`); }
    if (be) w.append(this.sternBild(40), be.stars === undefined ? '' : String(be.stars), be.time ? ' · ' + zeit(be.time) : '', ...(id === 'boss' ? [] : [this.ringSym(20), `${ringZahl(Save.d.ringe[id])}/${RINGE}`])); else w.textContent = o ? 'Noch nicht entdeckt' : '';
    const cv = $('o-b'); Promise.all([this.reiseDa, loadPosts([id])]).then(() => { if (this.ziel === id && this.cur === 'karte') this.scene(cv, id); }).catch(() => { });
  },
  los(id) {
    if (!this.open(id)) { Sound.play('hurt'); const s = $('o-zu'); s.classList.remove('wackelt'); void s.offsetWidth; s.classList.add('wackelt'); const da = ORDER.findLast(o => this.open(o)); clearTimeout(this.fahrt); this.fahrt = setTimeout(() => this.cur === 'karte' && this.waehle(da), 420); return; }
    if ($('karte').classList.contains('ab')) return; clearTimeout(this.fahrt); Sound.play('ui'); $('karte').classList.add('ab');
    const [x, y, w] = REISE[id]; let weg = 0; const ab = () => { if (weg++ || this.cur !== 'karte') return; this.load(id); }; this.fliege({ x, y: y - w * .4, z: this.blick.z * 2.1 }, 620, ab); setTimeout(ab, 900);
  }
});
{ // Ziehen verschiebt die Karte, beim Loslassen rastet der nächste Ort ein
  const W = $('welt'); let z = null;
  W.addEventListener('pointerdown', e => { if (z || $('karte').classList.contains('ab')) return; UI.gezogen = false; UI.angefasst = 1; clearTimeout(UI.fahrt); z = { id: e.pointerId, x: e.clientX, y: e.clientY, b: { ...UI.blick }, t: performance.now() }; });
  addEventListener('pointermove', e => { if (!z || e.pointerId !== z.id) return; const dx = e.clientX - z.x, dy = e.clientY - z.y; if (!UI.gezogen && Math.hypot(dx, dy) < 12) return; if (!UI.gezogen) { UI.gezogen = true; UI.flug = null; z.b = { ...UI.blick }; z.x = e.clientX; z.y = e.clientY; return; } UI.kamera({ x: z.b.x - dx / z.b.z, y: z.b.y - dy / z.b.z, z: z.b.z }); });
  const auf = e => {
    if (!z || e.pointerId !== z.id) return; const s = z; z = null; if (!UI.gezogen || UI.cur !== 'karte') return; setTimeout(() => { UI.gezogen = false; }, 60);
    // Schwung mitnehmen: kurzes Wischen reicht bis zum Nachbarort
    const dt = Math.max(30, performance.now() - s.t), vx = (e.clientX - s.x) / dt, vy = (e.clientY - s.y) / dt, k = dt < 350 ? 260 : 60, X = UI.blick.x - vx * k / UI.blick.z, Y = UI.blick.y - vy * k / UI.blick.z;
    let best = UI.ziel, d = 1e9; for (const id of ORDER) { const [x, y, w] = REISE[id], q = Math.hypot(x - X, y - w * .36 - Y) + (dt < 350 && id === UI.ziel ? 200 : 0); if (q < d) { d = q; best = id; } } Sound.play('ui'); UI.waehle(best);
  };
  addEventListener('pointerup', auf); addEventListener('pointercancel', auf);
  $('o-vor').onclick = () => UI.blaettern(-1); $('o-nach').onclick = () => UI.blaettern(1);
  $('o-los').onclick = $('o-zu').onclick = () => { Sound.unlock(); UI.los(UI.ziel); }; $('o-m').onclick = () => { Sound.unlock(); Sound.play('ui'); UI.reiseDa.then(() => UI.cur === 'karte' && UI.rekAuf(UI.ziel)); };
  addEventListener('resize', () => { if (UI.cur === 'karte' && UI.ziel) { UI.flug = null; UI.kamera(UI.nah(UI.ziel)); } });
}
