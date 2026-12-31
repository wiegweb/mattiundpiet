// ============ Rekorde: ein Bild vom Rekordhalter und Zeichen statt Text. Dieselbe Tafel im Highscore-Menü und hinter der Medaille in der Levelauswahl ============
Object.assign(UI, {
  sym(n, v = 0, px = 64) { const q = prop(n, v).p, cv = mk(px * 2, px * 2), c = cv.getContext('2d'), s = px * 1.94 / Math.max(q.w, q.h, 1); c.translate(px, px); put(c, n, (q.ox - q.w / 2) * s, (q.oy - q.h / 2) * s, v, s); return cv; },
  // Porträt im Goldrahmen; wer: matti, piet, beide oder nichts (noch kein Rekord: grauer Rahmen, nur ein Umriss)
  portraet(wer) {
    const cv = mk(556, 606), c = cv.getContext('2d'), L = wer === 'beide' ? ['piet', 'matti'] : [wer || 'matti'], zwei = L.length > 1; c.scale(2.1, 2.1); c.translate(132, 147); c.save(); c.clip(el(0, 0, 86)); c.fillStyle = !wer ? '#dfe5f2' : wer === 'piet' ? '#ffd54d' : wer === 'matti' ? '#5cc4ff' : lg(c, -86, 0, 86, 0, '#5cc4ff', '#5cc4ff', '#ffd54d', '#ffd54d'); c.fillRect(-90, -90, 180, 180);
    const kopf = q => { for (const w of L) { const f = ATLAS[w + '_none'].hero, h = f[3] * f[6], s = (zwei ? 330 : 430) / h * (w === 'matti' ? 1 : .96), [dx, dy] = { matti: [2, 0], piet: [-4, 0] }[w]; q.save(); q.translate((zwei ? (w === 'matti' ? -36 : 38) : 0) + dx, (zwei ? 268 : 356) + dy); q.scale(s, s); this.held(q, w + '_none'); q.restore(); } };
    if (wer) kopf(c); else { const u = mk(400, 400), q = u.getContext('2d'); q.scale(2, 2); q.translate(100, 100); kopf(q); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#b3bfd8'; q.fillRect(-100, -100, 200, 200); c.drawImage(u, -100, -100, 200, 200); }
    c.restore(); put(c, wer ? 'yrahmen' : 'yring', 0, 0); return cv;
  },
  ringSym(px) { const cv = mk(px * 2, px * 2); loadImg('sy_ring', 'fig/sy_ring.webp').then(() => cv.getContext('2d').drawImage(IMG.sy_ring, 0, 0, px * 2, px * 2)).catch(() => { }); return cv; },      // liegt einzeln, damit Menüs nicht den ganzen Bogen laden
  gesicht(wer) { const cv = mk(96, 96), c = cv.getContext('2d'), L = wer === 'beide' ? ['piet', 'matti'] : [wer]; for (const w of L) { const f = ATLAS[w + '_none'].face0, s = (L.length > 1 ? 66 : 88) / (f[3] * f[6]); c.save(); c.translate(L.length > 1 ? (w === 'matti' ? 32 : 64) : 48, 92 + (f[5] - f[3]) * f[6] * s - (f[5] - f[3]) * f[6] * s); c.scale(s, s); spr(c, w + '_none', 'face0', 0, 0); c.restore(); } return cv; },
  tafel(id) {
    const D = LEVELS[id], be = Save.d.best[id], h = Save.d.hs[id] || [], wer = be && h[0]?.w, it = Save.d.items[id] || [0, 0, 0], bo = Save.d.bonus[id], NW = { ...NAMES, beide: 'Matti und Piet' };
    const bau = (art, k, ...kind) => { const e = document.createElement(art); if (k) e.className = k; e.append(...kind.filter(q => q || q === 0)); return e; }, sagt = (e, t) => { e.setAttribute('aria-label', t); e.setAttribute('role', 'img'); return e; };
    const klein = w => w && w !== wer ? bau('i', 'rk-g', this.gesicht(w)) : '';          // gehört dieser Wert jemand anderem, steht sein Gesicht daneben
    const zeile = (k, t, ...q) => sagt(bau('div', 'rk-r ' + k, ...q), t), zt = be && be.time < 1e9 ? be.time : 0, zw = be?.tw || h.find(q => Math.abs(q.z - zt) < .01)?.w, zahl = n => n.toLocaleString('de-DE');
    const kopf = bau('div', 'rk-k', bau('h3', 'schild', bau('span', '', D.name))); kopf.style.backgroundImage = `url(bg/post_${POSTS[id][0]}.webp)`;
    const bild = bau('div', 'rk-b', this.portraet(wer), be ? bau('i', 'rk-m', this.sym('ymed', be.med || 1, 90)) : ''); sagt(bild, be ? `Rekord: ${NW[wer] || ''}, ${MEDAL[be.med || 1][0]}` : 'Noch kein Rekord');
    const r = bau('div', 'rek' + (be ? '' : ' leer'), kopf, bau('div', 'rk-u', bau('div', 'rk-w', bild, h[0] ? zeile('rk-p', `${zahl(h[0].p)} Punkte`, this.sym('ypokal', 0, 40), bau('b', '', zahl(h[0].p))) : '', h[1] ? bau('div', 'rk-n', ...h.slice(1, 3).map((q, i) => zeile('rk-pl', `Platz ${i + 2}: ${zahl(q.p)} Punkte, ${NW[q.w] || ''}`, bau('small', '', `${i + 2}.`), q.w ? bau('i', 'rk-g', this.gesicht(q.w)) : '', bau('b', '', zahl(q.p))))) : ''), bau('div', 'rk-z',
      zeile('', be ? `${be.stars} Sterne` : 'noch keine Sterne', this.sym('star', 0, 64), bau('b', '', be ? zahl(be.stars) : '–'), klein(be?.sw)),
      zeile('rk-d', `${it.filter(Boolean).length} von 3 ${D.itemName}`, ...[0, 1, 2].map(i => { const s = this.sym(D.item, 0, 64); s.className = it[i] ? 'da' : ''; return s; })),
      LEVELS[id].bonus || id === 'boss' ? '' : zeile('rk-ri', `${ringZahl(Save.d.ringe[id])} von ${RINGE} Windringen`, this.ringSym(64), bau('b', '', `${ringZahl(Save.d.ringe[id])}/${RINGE}`)),
      zeile('', zt ? `Bestzeit ${zeit(zt)}` : 'noch keine Zeit', this.sym('yuhr', 0, 64), bau('b', '', zt ? zeit(zt) : '–'), klein(zt && zw)),
      bo?.s && id === 'kor' ? zeile('rk-o', 'Tauchen', this.sym('star', 0, 64), bau('b', '', zahl(bo.s))) : bo?.s ? zeile('rk-o', `Bonuslevel: ${bo.s} Sterne, ${bo.v} km/h`, this.sym('ytacho', 0, 64), bau('b', '', bo.v), this.sym('star', 0, 64), bau('b', '', zahl(bo.s))) : ''))); return r;
  },
  // ---------- Highscore-Menü: mit den Pfeilen durch die Level blättern ----------
  hb: 0,
  punkte() {
    this.show('punkte'); G.st = 'menu'; $('hsk').textContent = $('hsp').textContent = ''; this.menu = this.menu || loadMenu();
    this.menu.then(() => { if (this.cur !== 'punkte') return; for (const [i, d] of [['b-hsl', -1], ['b-hsr', 1]]) if (!$(i).firstChild) { $(i).append(this.sym('ypf', 0, 90)); if (d < 0) $(i).firstChild.style.transform = 'scaleX(-1)'; } for (const id of ORDER) { const g = id === 'boss' ? this.sym('ypokal', 0, 30) : this.sym('gem', LEVELS[id].gem, 30); g.classList.toggle('offen', !Save.d.done[id]); $('hsp').append(g); } this.blatt(0); }).catch(() => { this.menu = null; });
  },
  blatt(d) {
    if (this.cur !== 'punkte' || !$('hsp').firstChild) return; const n = ORDER.length; this.hb = (this.hb + d + n) % n; if (d) Sound.play('ui'); const t = this.tafel(ORDER[this.hb]); if (d) t.classList.add(d > 0 ? 'vonr' : 'vonl'); $('hsk').replaceChildren(t); [...$('hsp').children].forEach((g, i) => g.classList.toggle('hier', i === this.hb));
  },
  // ---------- Fenster hinter der Medaille in der Levelauswahl ----------
  rekAuf(id) {
    this.rkAlt = document.activeElement; if (!$('b-rkx').firstChild) $('b-rkx').append(this.sym('yx', 0, 90)); $('rkf').querySelector('.fen>div').replaceChildren(this.tafel(id)); for (const e of $('karte').children) e.inert = e.id !== 'rkf'; $('ecke').hidden = true; $('rkf').hidden = false; if (document.body.classList.contains('tastatur')) $('b-rkx').focus();
  },
  rekZu() { if ($('rkf').hidden) return false; for (const e of $('karte').children) e.inert = false; $('rkf').hidden = true; $('ecke').hidden = this.cur !== 'karte'; if (document.body.classList.contains('tastatur')) this.rkAlt?.focus({ preventScroll: true }); return true; }
});
for (const [i, d] of [['b-hsl', -1], ['b-hsr', 1]]) $(i).onclick = () => { Sound.unlock(); UI.blatt(d); };
{ let x = null; const K = $('hsk'); K.addEventListener('pointerdown', e => { x = e.clientX; }); addEventListener('pointerup', e => { if (x === null) return; const d = e.clientX - x; x = null; if (Math.abs(d) > 40) UI.blatt(d < 0 ? 1 : -1); }); addEventListener('pointercancel', () => { x = null; }); }      // Wischen geht auch
$('b-rkx').onclick = () => { Sound.unlock(); Sound.play('ui'); UI.rekZu(); }; $('rkf').addEventListener('click', e => { if (e.target === $('rkf')) UI.rekZu(); });
