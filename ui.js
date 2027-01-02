// ============ Menüs, Anzeigen, Touch-Tasten ============
const SVGS = { l: '<svg viewBox="0 0 24 24"><path d="M15.500 4L6 12l9.500 8z"/></svg>', r: '<svg viewBox="0 0 24 24"><path d="M8.500 4L18 12l-9.500 8z"/></svg>', d: '<svg viewBox="0 0 24 24"><path d="M4 8.500L12 18l8-9.500z"/></svg>', k: '<svg viewBox="0 0 24 24"><path d="M10 3c.9 6.100 2.400 7.600 8.500 8.500-6.100.9-7.600 2.400-8.500 8.500-.9-6.100-2.400-7.600-8.500-8.500C7.600 10.600 9.100 9.100 10 3zM18.700 1.500c.4 2.700 1.100 3.400 3.800 3.800-2.700.4-3.400 1.100-3.800 3.800-.4-2.700-1.100-3.400-3.800-3.800 2.700-.4 3.400-1.100 3.800-3.800zM18.700 15c.4 2.700 1.100 3.400 3.800 3.800-2.700.4-3.400 1.100-3.800 3.800-.4-2.700-1.100-3.400-3.800-3.800 2.700-.4 3.400-1.100 3.800-3.800z"/></svg>', j: '<svg viewBox="0 0 24 24"><path d="M12 2l8.500 9.500H16V17H8v-5.500H3.500zM7 19h10v3H7z"/></svg>', matti: '<svg viewBox="0 0 24 24"><path d="M14 1L4 13.500h6L8.500 23 20 9.500h-6.500z"/></svg>', piet: '<svg viewBox="0 0 24 24"><path d="M2 14c0-3 1-7 3.500-7 2 0 2.500 2 5 3 4 1.500 11 1 11.500 5.500.2 2.500-1.500 3.500-4 3.500H6c-3 0-4-2-4-5z"/><circle cx="12" cy="13.200" r="1.200" fill="#2a6cae"/><circle cx="16" cy="14" r="1.200" fill="#2a6cae"/></svg>' };
const BILD = { note: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>', laut: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9a4 4 0 0 1 0 6M19.5 6.500a8 8 0 0 1 0 11"/></svg>' };
// Herz für die Anzeige. v: 0, ½ oder 1 gefüllt; halb: es gibt nur die linke Hälfte
const HERZ = (v, halb) => { const l = '12 21.500C5 16.500 2 12.500 2 8.500 2 5.300 4.300 3 7.200 3c2.100 0 3.800 1.100 4.800 3', r = 'c1-1.900 2.700-3 4.800-3C19.700 3 22 5.300 22 8.500 22 12.500 19 16.500 12 21.500z', leer = 'rgba(255,255,255,.22)', p = (d, f) => `<path d="${d}" fill="${f}"/>`; return `<svg viewBox="0 0 24 24">${p(`M${l}z`, v >= .5 ? '#ff4560' : leer)}${halb ? '' : p('M12 6' + r, v >= 1 ? '#ff4560' : leer)}<path d="M${l}${halb ? 'z' : r}" fill="none" stroke="#191e3f" stroke-width="1.500" stroke-linejoin="round"/></svg>`; };
const KRAFT = {   // Kostümkräfte: Text im Kaufdialog und Abzeichen
  herz: ['Ein Herz mehr', []], flink: ['Schneller und springt höher', ['kr_flink', 'kr_hoch']], sprung: ['Schneller und springt viel höher', ['kr_flink', 'kr_hoch']], zeit: ['Gegner werden langsamer', ['kr_zeit']],
  hops: ['Springt höher', ['kr_hoch']], wirbel: ['Power-Taste: Säbeltornado', ['kr_wirbel']], segel: ['Power-Taste halten: segeln', ['kr_segel']], start: ['Power-Taste: Heldenflug', ['kr_start']],
  faden: ['Power-Taste im Sprung: am Faden schwingen', ['kr_faden']], schuss: ['Power-Taste am Boden: Fadenschuss', ['kr_schuss']], sinn: ['Spürsinn: Gefahr wird kurz langsam', ['kr_sinn']],
  strahl: ['Power-Taste am Boden: Wasserstrahl, macht Lava zu Stein', ['kr_strahl']], duese: ['Power-Taste im Sprung halten: auf Wasser schweben', ['kr_duese']],
  bruell: ['Power-Taste: Brüller', ['kr_bruell']], schwanz: ['▼ am Boden: Schwanzschlag', ['kr_schwanz']], haut: ['Dickhaut: Der erste Treffer prallt ab', ['kr_haut']]
};
const AUSLOESER = {   // Kostümkräfte: Taste, wie, Name; ohne Taste wirken sie von selbst. Für die Zeichen an den Tasten und die Liste in der Pause
  wirbel: ['k', 'drücken', 'Säbeltornado'], schuss: ['k', 'am Boden', 'Fadenschuss'], strahl: ['k', 'am Boden', 'Wasserstrahl'], bruell: ['k', 'drücken', 'Brüller'],
  faden: ['k', 'im Sprung', 'Fadenschwung'], duese: ['k', 'im Sprung halten', 'Wasserdüse'], segel: ['k', 'halten', 'Segeln'], start: ['k', 'drücken', 'Heldenflug'], schwanz: ['d', 'drücken', 'Schwanzschlag'],
  herz: ['', '', 'Ein Herz mehr'], flink: ['', '', 'Schneller und höher'], sprung: ['', '', 'Schneller, viel höher'], zeit: ['', '', 'Gegner langsamer'], hops: ['', '', 'Springt höher'], sinn: ['', '', 'Gefahr wird langsam'], haut: ['', '', 'Erster Treffer prallt ab']
};
const tsd = n => n.toLocaleString('de-DE'), fehlen = n => n === 1 ? 'Noch 1 Stern!' : `Noch ${tsd(n)} Sterne!`;
const herzZahl = n => Math.floor(n) + (n % 1 ? '½' : '');
// ---------- Bilder laden und wieder freigeben ----------
let setJob = 0;
async function useSets(...orte) { // a = immer, m = nur Menüs, s = alle Level, dazu das Level selbst; große Bögen sind geteilt (ost, ost_2 …)
  const list = Object.keys(PROPSETS).filter(k => orte.includes(k) || orte.includes(k.split('_')[0]) || k === 'atl_6' && orte.includes('tur') || k === 'atl_8' && (orte.includes('ost') || orte.includes('lan'))), my = ++setJob;
  await Promise.all([...list.map(s => loadImg('p_' + s, `fig/p_${s}.webp`)), orte.includes('lan') ? loadImg('lavasee', 'fig/lavasee.webp') : delete IMG.lavasee]); if (my !== setJob) return;
  SPR = {}; for (const s of list) for (const n in PROPSETS[s]) SPR[n] = ['p_' + s, ...PROPSETS[s][n]]; for (const s in PROPSETS) if (!list.includes(s)) delete IMG['p_' + s]; propCache.clear(); umrisse.clear();
}
const freeBG = keep => { for (const k in IMG) if (/^[bn]_/.test(k) && !keep.includes(k.slice(2))) delete IMG[k]; };
const loadFigs = () => Promise.all(['matti', 'piet'].flatMap(w => [loadFig(w, 'none'), loadFig(w)]));
const POSTS = { ost: ['ost', 'grass'], dus: ['dus', 'promenade'], atl: ['atl', null], kor: ['kor', null], tur: ['tur', 'tplatz'], lan: ['lan', 'asche'], tha: ['tha', 'sand'], boss: ['boss', 'cloud'], ende: ['ende', 'cloud'] };
const loadMenu = () => Promise.all([useSets('a', 'm'), loadFigs(), loadImg('grummel', 'fig/grummel.webp'), loadImg('bande', 'fig/bande.webp'), loadImg('wesen', 'fig/wesen.webp')]).then(() => { if (!['load', 'play', 'win'].includes(G.st)) freeBG([]); });
const loadPosts = l => Promise.all(l.flatMap(k => [loadImg('post_' + k, `bg/post_${POSTS[k][0]}.webp`), POSTS[k][1] ? loadTex(POSTS[k][1]) : 0]));
const MEDAL = [null, ['Bronze', '#b0662e'], ['Silber', '#66779a'], ['Gold', '#b98500']];
const zeit = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const SCHLOSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 11V7.500a4.500 4.500 0 0 1 9 0V11"/><rect x="5" y="11" width="14" height="10" rx="2.500"/></svg>';
const START = { title: 'b-play', wahl: 'b-los', hut: 'b-hutz', punkte: 'b-hsr', einst: 'b-einz', story: 'st-w', pause: 'p-go', erg: 'e-w', aus: 'a-n', dran: 'b-dran', tk: 'tk-go', code: 'c-5' };      // Knopf, auf dem Tastatur und Gamepad beginnen
// Gesicht im Kreis oben links: Bild, Mitte und halbe Breite des Ausschnitts, gemessen an der Bildbreite
const KOPF = { matti_dino: ['face0', .58, .56, .46], piet_dino: ['face0', .58, .56, .46], matti_feuer: ['face0', .5, .56, .5], piet_feuer: ['face0', .5, .56, .5], matti_nacht: ['face0', .5, .48, .5], piet_nacht: ['face0', .5, .48, .5], matti_none: ['face0', .5, .54, .5], matti_pirate: ['face0', .53, .47, .44], matti_knight: ['face0', .5, .46, .39], matti_hero: ['face0', .5, .4, .41], matti_ninja: ['hero', .62, .3, .33], matti_batman: ['face0', .5, .58, .58], piet_none: ['face0', .5, .5, .5], piet_pirate: ['face0', .54, .48, .45], piet_knight: ['face0', .5, .5, .4], piet_hero: ['face0', .55, .41, .43], piet_ninja: ['hero', .62, .31, .34] };
function kopfRund(c, who) { const k = figKey(who), [n, x, y, r] = KOPF[k] || KOPF[who + '_' + k.split('_')[1]] || KOPF.matti_batman, f = ATLAS[k][n], s = 60 / (r * f[2]); c.arc(60, 60, 60, 0, TAU); c.clip(); c.drawImage(IMG['f_' + k], f[0], f[1], f[2], f[3], 60 - x * f[2] * s, 60 - y * f[2] * s, f[2] * s, f[3] * s); }
const UI = {
  cur: null, btns: [], ptr: new Map(), anziehen: {},
  show(id) {
    if (this.cur === 'title') $('b-play').classList.remove('wart');
    clearTimeout(this.pruefung); if (id && !['title', 'lade', 'wahl'].includes(id)) { delete IMG.t_bild; delete IMG.t_glut; } for (const b of document.querySelectorAll('.bild')) b.classList.toggle('an', b.id === id); if (id) for (const i of $(id).querySelectorAll('img[data-src]')) { i.src = i.dataset.src; i.removeAttribute('data-src'); } this.cur = id; this.wohin(); document.activeElement?.blur(); this.seit = performance.now(); if (document.body.classList.contains('tastatur')) { if (id === 'aus' || id === 'erg') setTimeout(() => this.cur === id && this.start(), 900); else this.start(); } $('ecke').hidden = id !== 'karte'; $('hud').classList.toggle('an', id === null || id === 'pause' || id === 'tk'); $('tasten').classList.toggle('an', id === null); if (id === 'title') { this.titleStart(); } if (id) Sound.loop(0, 500); if (id !== 'title' && id !== 'lade') this.merken(); },
  // ---------- Zurück: Knopf oben links, Escape, Gamepad B und die Zurück-Taste des Geräts ----------
  // Führt der Zurück-Knopf zur Levelauswahl, steht das auch darauf
  wohin() { for (const [id, ja] of [['b-wahlz', this.vonKarte], ['b-hutz', this.vonHut === 'karte']]) $(id).firstChild.innerHTML = '◀\uFE0E ' + (ja ? '<img class="sy" src="fig/sy_level.webp" alt="">Level' : 'Zurück'); },
  back() {
    if (this.cur === 'hut' && !$('kauf').hidden) { $('k-nein').click(); return; } if (this.cur === 'karte' && this.rekZu()) { Sound.play('ui'); return; }
    const Z = { wahl: () => this.vonKarte ? this.karte() : this.show('title'), karte: () => this.show('title'), code: () => this.cvon === 'einst' ? this.einst() : this.karte(), punkte: () => this.show('title'), einst: () => this.show('title'), hut: () => this.vonHut === 'wahl' ? this.wahl() : this.vonHut === 'erg' ? this.ergZeigen() : this.karte(), story: () => this.seite(-1), erg: () => this.weiter(), aus: () => this.karte(), dran: () => this.dranLos(), pause: () => this.togglePause() }[this.cur];
    if (Z) { Sound.play('ui'); Z(); } else if (!this.cur) this.togglePause();
  },
  weiter() { if (!this.ergTipp()) return; G.id === 'boss' ? this.ende(() => this.karte()) : this.karte(); },
  merken() { try { if (!history.state?.spiel) history.pushState({ spiel: 1 }, ''); } catch (e) { } },
  start() { const b = this.cur === 'hut' && !$('kauf').hidden ? $($('k-ja').disabled ? 'k-nein' : 'k-ja') : this.cur === 'karte' ? $('rkf').hidden ? document.querySelector('#land .wahl') : $('b-rkx') : $(START[this.cur] || ''); b?.focus({ preventScroll: this.cur === 'karte' }); return b; },
  ok() { if ((this.cur === 'aus' || this.cur === 'erg') && performance.now() - this.seit < 900) return; const a = document.activeElement; a?.matches('.bild.an button, #ecke button') ? a.click() : this.start(); },
  nav(dx, dy) { // nächster Knopf in Pfeilrichtung
    if (this.cur === 'punkte' && dx) { this.blatt(dx); return; }
    const B = [...document.querySelectorAll('.bild.an button, #ecke button')].filter(b => b.offsetWidth && !b.closest('[inert]')), a = document.activeElement; if (!B.includes(a)) { this.start(); return; }
    const m = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = m(a); let best = null, w = 1e9; for (const b of B) { const [X, Y] = m(b), vor = (X - x) * dx + (Y - y) * dy, quer = Math.abs((X - x) * dy) + Math.abs((Y - y) * dx); if (b !== a && vor > 8 && vor * 5 > quer && vor + quer * 2.5 < w) { w = vor + quer * 2.5; best = b; } }
    if (best) { best.focus({ preventScroll: true }); if (this.cur !== 'karte') best.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } else if (dy) document.querySelector('.bild.an .rollt')?.scrollBy({ top: dy * 140, behavior: 'smooth' });
  },
  // ---------- Titelbild: füllt jeden Bildschirm ganz, die Mitte (Figuren, Logo, Knöpfe) bleibt immer im Bild ----------
  TB: { w: 1448, h: 1086, oben: 104, e: [[482, 197], [417, 279], [983, 196], [1049, 276], [1049, 363], [645, 318]] },      // e = Edelsteine
  titleLoad() { return Promise.all([loadImg('t_bild', 'bg/titel.webp'), loadImg('t_glut', 'bg/titel_glut.webp')]); },
  titleStart() { G.st = 'title'; G.boss = null; G.L = null; G.P = []; G.parts = []; G.pops = []; chunks.clear(); G.zoom = 1; view(); Music.hot = 0; Music.play('titel'); this.sw(); this.titleLage(); this.titleLoad().catch(() => { }); this.menu = loadMenu(); this.menu.catch(() => { }); },
  titleLage() {
    const w = innerWidth, h = innerHeight, B = this.TB, s = Math.max(w / B.w, h / B.h), frei = B.h - h / s, oben = Math.min(frei, B.oben * sat(frei / 260)), x = (w - B.w * s) / 2, y = -oben * s; this.tq = { s, x, y, w, h };
    const unten = Math.min(1000, oben + h / s) - 14, P = clamp((unten - 640) * .4, 72, 118), k = clamp((unten - 640 - P) * .5, 46, 72), l = 478, b = 560, Y = Math.max(622, Math.min(664, unten - P - k - 20));
    const flach = h / s < 740, F = Math.min(96, unten - 642), K = flach ? [['b-play', 440, 642, 400, F], ['b-hs', 858, 642, 232, F], ['b-einst', 1108, 642, 264, F]] : [['b-play', l, Y, b, P], ['b-hs', l, Y + P + 14, b / 2 - 8, k], ['b-einst', l + b / 2 + 8, Y + P + 14, b / 2 - 8, k]];      // auf flachen Handys alle drei in eine Reihe, damit der Daumen trifft
    for (const [id, X, T, W, H] of K) $(id).style.cssText = `left:${x + X * s}px;top:${y + T * s}px;width:${W * s}px;height:${H * s}px;font-size:${H * s * (flach ? id === 'b-play' ? .58 : .36 : id === 'b-play' ? .56 : .5)}px`;
  },
  titleDraw(dt) {
    if (this.cur !== 'title') return; const c = ctx, B = this.TB; G.t += dt; if (!IMG.t_bild || !IMG.t_glut) { if (!this.tlad) { this.tlad = 1; this.titleLoad().finally(() => { this.tlad = 0; }); } return; } if (!this.tq || this.tq.w !== innerWidth || this.tq.h !== innerHeight) this.titleLage();
    const t = G.t, k = W / innerWidth, q = this.tq; c.setTransform(k * q.s, 0, 0, k * q.s, k * q.x, k * q.y); c.imageSmoothingQuality = 'high'; c.drawImage(IMG.t_bild, 0, 0, B.w, B.h);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = .3 + .22 * Math.sin(t * 2.3) + .08 * Math.sin(t * 7.1); c.drawImage(IMG.t_glut, 0, 0, B.w, B.h); c.globalCompositeOperation = 'source-over';      // die Lava glüht
    c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = '#eafcff'; for (let i = 0; i < 16; i++) { const p = t * .32 + i / 16 * 5, n = Math.floor(p), z = p - n, y = 672 + hash(n * 7 + i * 3) * 230, x = lerp(400 + (y - 672) * .5, 1080 - (y - 672) * .75, hash(n * 13 + i)), l = 8 + (y - 660) * .11; c.globalAlpha = Math.sin(z * Math.PI) * .6; c.beginPath(); c.moveTo(x - l + z * 14, y); c.lineTo(x + l + z * 14, y); c.stroke(); } c.globalAlpha = 1;      // Glitzern auf dem Meer
    for (let i = 0; i < 6; i++) { const p = t * .6 + i / 6, n = Math.floor(p), z = p - n, [X, Y] = B.e[(i + n) % 6], x = X + (hash(n * 7 + i) - .5) * 46, y = Y + (hash(n + i * 3) - .5) * 34, R = 20 * Math.sin(z * Math.PI); if (R > 1) { c.fillStyle = '#fffbe0'; c.beginPath(); for (let j = 0; j < 8; j++) { const w = j * Math.PI / 4, m = j % 2 ? R * .24 : R; c.lineTo(x + Math.cos(w) * m, y + Math.sin(w) * m); } c.fill(); } }
    c.setTransform(1, 0, 0, 1, 0, 0);
  },
  // ---------- Einstellungen ----------
  einst() { this.show('einst'); G.st = 'menu'; if (Save.voll) $('o-off').textContent = 'Speichern klappt gerade nicht: Speicher voll?'; this.sw(); this.gradSet(); this.weg(0); },
  gradSet(wer = Save.d.hero) {
    for (const s of document.querySelectorAll('.stufe')) { const g = Save.d.grade[s.dataset.wer]; s.dataset.g = g; s.querySelector('span').textContent = GRADE[g].n; }
    const g = Save.d.two ? GR() : GR(wer); $('o-gradt').textContent = `${NAMES[wer]}: ${herzZahl(HPM({ who: wer }))} Herzen, ${['', 'wenige', 'einige', 'viele'][g.fahnen]} Fahnen, Punkte × ${String(g.mal).replace('.', ',')}`;
  },
  weg(n) { clearTimeout(this.wt); this.wf = n; $('o-weg').textContent = n ? 'Gelöscht' : 'Spielstand löschen'; if (n) this.wt = setTimeout(() => this.weg(0), 3500); },
  loeschen() { // nur mit der Rechenaufgabe für Eltern: alles außer den Einstellungen zurücksetzen
    this.code(() => { const { music, sfx, grade } = Save.d; Save.d = { ...Save.neu(), music, sfx, grade }; Save.put(); this.einst(); this.weg(2); }, 'einst');
  },
  // ---------- Figurenwahl ----------
  wahl() { this.show('wahl'); G.st = 'menu'; this.wahlSet(); },
  heldenMalen() { // Pinselfleck gelb: spielt mit, weiß: kann noch gewählt werden
    const A = {}; for (const w of ['matti', 'piet']) { const cv = $('h-' + w).querySelector('canvas'), d = Math.min(devicePixelRatio || 1, 2.5); cv.width = cv.offsetWidth * d; cv.height = cv.offsetHeight * d; A[w] = cv; } const gr = (w, i) => { const f = fr(w + '_none', 'hero'); return f[i] * f[6]; }, hoch = w => Math.max(gr(w, 5), ATLAS[w + '_none'].hero[5]), S = Math.min(...['matti', 'piet'].map(w => A[w].height * .96 / hoch(w) / (w === 'matti' ? 1 : .88)), ...['matti', 'piet'].map(w => A[w].width * .94 / gr(w, 2)));
    for (const w of ['matti', 'piet']) { const cv = A[w], c = cv.getContext('2d'), f0 = ATLAS[w + '_none'].hero, s = S * (w === 'matti' ? 1 : .88), X = cv.width / 2, Y = cv.height * .99, hh = f0[3] * s; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = $('h-' + w).classList.contains('an') ? '#ffc928' : 'rgba(255,255,255,.72)'; c.lineWidth = hh * .06; c.beginPath(); for (let i = 0; i < 12; i++) { const y = Y - hh * .98 + i * hh * .076, q = Math.min(hh * (.24 + .05 * hash(i + w.length)), cv.width / 2 - hh * .035 - 2 - hh * .02 * hash(i)); c.lineTo(X - q, y + hh * .13); c.lineTo(X + q, y - hh * .02); } c.stroke(); c.fillStyle = 'rgba(29,43,79,.25)'; c.fill(el(X, Y - hh * .01, hh * .24, hh * .02)); c.save(); c.translate(X, Y); c.scale(s, s); this.held(c, w + '_none'); c.restore(); }          // hier immer die normalen Figuren, nie das Kostüm
  },
  held(c, w) { spr(c, w, 'hero', 0, 0); },   // Figur in Großaufnahme, Füße bei 0/0
  wahlSet() { const d = Save.d; const art = d.two ? 1 : d.wechsel ? 2 : 0; $('wahl').classList.toggle('zuzweit', art > 0); for (const w of ['matti', 'piet']) { const b = $('h-' + w), n = b.querySelector('.nr'), eins = d.hero === w; b.classList.toggle('an', eins || art > 0); b.setAttribute('aria-pressed', eins || art > 0); n.textContent = art === 2 ? (eins ? 'Fängt an' : 'Danach') : eins ? 'Spieler 1' : 'Spieler 2'; n.classList.toggle('zwei', !eins); } for (const b of $('u-two').children) { b.classList.toggle('an', +b.dataset.v === art); b.setAttribute('aria-pressed', +b.dataset.v === art); } if (this.cur === 'wahl') this.heldenMalen(); this.gradSet(); Save.put(); },
  // ---------- Postkarten ----------
  open(id) { const i = ORDER.indexOf(id); return Save.d.all || i === 0 || !!Save.d.done[ORDER[i - 1]] || !!Save.d.done[id] || (id === 'lan' && (Save.d.lanfrei || Save.d.turfrei)) || (id === 'boss' && Save.d.bossfrei); },      // schon geschaffte Level bleiben offen, auch wenn davor ein neues dazukommt
  // ---------- Rechenaufgabe für Eltern: nur damit gehen alle Level auf einmal auf oder wird der Spielstand gelöscht ----------
  code(fertig, von = 'karte') { // fertig: was nach der richtigen Lösung passiert
    this.cfertig = fertig || (() => { Save.d.all = true; Save.d.eltern = true; Save.put(); this.karte(); }); this.cvon = von;
    const Z = $('c-z'); if (!Z.firstChild) for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<']) { const b = document.createElement(k ? 'button' : 'span'); if (k) { b.id = 'c-' + (k === '<' ? 'x' : k); b.textContent = k === '<' ? '⌫' : k; if (k === '<') b.setAttribute('aria-label', 'Ziffer löschen'); b.onclick = () => { Sound.unlock(); this.ziffer(k); }; } Z.append(b); }
    this.show('code'); this.aufgabe(); this.codeZeigen();
  },
  aufgabe() { clearTimeout(this.pruefung); const z = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), alt = this.ca?.join(); do this.ca = [z(6, 9), z(12, 19)]; while (this.ca.join() === alt); this.cz = ''; },      // jedes Mal eine neue
  codeZeigen(s) { const zu = Date.now() < (this.czu || 0), n = String(this.ca[0] * this.ca[1]).length; $('c-t').textContent = s || (zu ? 'Kurz warten!' : ''); $('c-a').textContent = `${this.ca[0]} × ${this.ca[1]} =`; $('c-e').innerHTML = Array.from({ length: n }, (_, i) => `<i>${this.cz[i] || ''}</i>`).join(''); },
  ziffer(k) {
    if (this.cur !== 'code') return;
    if (k === '<') clearTimeout(this.pruefung);
    if (Date.now() < (this.czu || 0)) { Sound.play('hurt'); this.codeZeigen(); return; } if (k === '<') { this.cz = this.cz.slice(0, -1); Sound.play('ui'); this.codeZeigen(); return; } const soll = String(this.ca[0] * this.ca[1]); if (this.cz.length >= soll.length) return;
    this.cz += k; Sound.play('ui'); this.codeZeigen(); if (this.cz.length < soll.length) return;
    // Die kurze Lesepause darf weder eine Korrektur noch einen Menüwechsel überleben.
    const aufgabe = this.ca, antwort = this.cz;
    clearTimeout(this.pruefung);
    this.pruefung = setTimeout(() => {
      if (this.cur !== 'code' || this.ca !== aufgabe || this.cz !== antwort) return;
      if (antwort === soll) { this.cf = 0; Sound.play('item'); this.cfertig(); return; } this.aufgabe(); this.cf = (this.cf || 0) + 1; if (this.cf % 4 === 0) { this.czu = Date.now() + 30000; clearTimeout(this.cw); this.cw = setTimeout(() => this.cur === 'code' && this.codeZeigen(), 30100); } Sound.play('hurt'); this.codeZeigen(this.cf % 4 ? 'Leider falsch.' : ''); const p = $('c-p'); p.classList.remove('falsch'); void p.offsetWidth; p.classList.add('falsch'); }, 320);
  },
  scene(cv, id, th, fn) { // Bildmotiv für Postkarten und Geschichte
    const c = cv.getContext('2d'), T = id || th, k = cv.width / 960; c.setTransform(k, 0, 0, k, 0, 0); c.drawImage(IMG['post_' + T], 0, 0, 960, 640); if (T === 'ost') for (const [x, y, q] of [[158, 324, .36], [360, 325, .35]]) for (let i = 0; i < 4; i++) put(c, 'wing', x, y, 0, q, 1, .4 + i * TAU / 4); const m = POSTS[T][1], gy = x => 552 - Math.sin(x / 150) * 8, a = [], P = new Path2D(), S = new Path2D(); for (let x = -40; x <= 1000; x += 20) { a.push(x, gy(x)); x < 0 && a.length === 2 ? (P.moveTo(x, 700), S.moveTo(x, gy(x))) : 0; P.lineTo(x, gy(x)); S.lineTo(x, gy(x)); } P.lineTo(1000, 700); P.closePath(); if (m) { const sm = []; for (let x = -80; x <= 1040; x += 40) sm.push(x, 560); ground(c, m, P, S, a, 940, 0, 960, gy, sm); }
    if (fn) { fn(c); return; } const Q = (o, s = 1) => { c.save(); c.translate(o.x, o.y); c.scale(s, s); drawActor(c, { f: 1, t: 1, ph: 0, m: 'foot', cv: .8, ...o, x: 0, y: 0 }); c.restore(); };
    ({ kor: () => Korsika.karte(c, Q), tur: () => Tuerkei.karte(c, Q), ost: () => { Q({ who: 'matti', x: 250, y: 400, an: 'kite', m: 'kite', kx: 130, ky: -190 }, 1.25); c.save(); c.translate(790, 556); c.scale(1.2, 1.2); drawSheep(c, { x: 0, y: 0, x0: 1, f: 1 }, 1); c.restore(); Q({ who: 'piet', x: 790, y: 432, an: 'top' }, 1.3); }, dus: () => { Q({ who: 'piet', x: 270, y: 550, an: 'board', k: .4, m: 'skate', gr: 1 }, 1.35); Q({ who: 'matti', x: 620, y: 400, an: 'board', k: .8, tilt: -.3, m: 'skate' }, 1.35); }, atl: () => { const w = (o, col) => { const p = pa(`M-20 700 V${490 + o} C160 ${440 + o} 300 ${560 + o} 470 ${520 + o} C640 ${480 + o} 700 ${400 + o} 860 ${450 + o} C930 ${475 + o} 960 ${500 + o} 980 ${500 + o} V700Z`); c.fillStyle = col; c.fill(p); return p; }; const p = w(0, lg(c, 0, 400, 0, 640, ...SEE)); ln(c, '#191e3f', 5, 0, 0, 0, 0); c.strokeStyle = '#191e3f'; c.lineWidth = 5; c.stroke(p); w(34, 'rgba(8,52,84,.16)'); w(70, 'rgba(8,52,84,.2)'); for (const [x, y, s, q] of [[610, 452, 1.25, -.34], [745, 422, 1.4, -.2], [870, 455, 1.15, .3]]) put(c, 'schaum', x, y, 0, s, 1, q); Q({ who: 'matti', x: 690, y: 462, an: 'board', k: .7, tilt: -.38, m: 'surf', gr: 1 }, 1.3); Q({ who: 'piet', x: 290, y: 524, an: 'board', k: .4, tilt: .16, m: 'surf', gr: 1 }, 1.3); }, lan: () => { Q({ who: 'matti', x: 620, y: 552, ph: .1, an: 'ride', m: 'camel', gr: 1 }, 1.15); Q({ who: 'piet', x: 270, y: 552, ph: .45, an: 'ride', m: 'camel', gr: 1 }, 1.15); }, tha: () => { Q({ who: 'matti', x: 610, y: 556, ph: .1, an: 'ride', m: 'camel', gr: 1, ele: 1 }, 1.25); Q({ who: 'piet', x: 225, y: 552, an: 'run', ph: .4 }, 1.35); }, boss: () => { drawBoss(c, { x: 690, y: 500, st: '', pose: 'r3', f: -1, sz: 1.4 }, 1); Q({ who: 'matti', x: 300, y: 552, an: 'run', ph: 0 }, 1.35); Q({ who: 'piet', x: 130, y: 552, an: 'run', ph: .4 }, 1.35); } })[id]?.();
  },
  // ---------- Kleiderschrank und Extras ----------
  hut(w) {
    const alt = document.activeElement, eltern = alt?.parentNode, platz = eltern ? [...eltern.children].indexOf(alt) : -1; if (this.cur !== 'hut') this.show('hut'); this.hw = w || this.hw || Save.d.hero; this.hutBau(); if (Save.d.hats.includes(this.frisch) ? Save.d.hat[this.hw] === this.frisch : true) this.frisch = null; if (['hutfig', 'hutliste', 'hutwahl'].includes(eltern?.id)) eltern.children[platz]?.focus({ preventScroll: true });
  },
  fehlt(n) { Sound.play('hurt'); const b = $('bank'); b.textContent = fehlen(n); b.classList.add('fehlt'); clearTimeout(this.ft); this.ft = setTimeout(() => this.schatz(), 1800); },
  schatz() { clearTimeout(this.ft); $('bank').classList.remove('fehlt'); const b = $('bank'), cv = this.sternBild(120); b.textContent = tsd(Save.d.bank); b.prepend(cv); b.setAttribute('aria-label', `${Save.d.bank} ${Save.d.bank === 1 ? 'Stern' : 'Sterne'}`); },
  sternBild(n) { const cv = mk(n, n), c = cv.getContext('2d'); put(c, 'star', n / 2, n / 2, 0, n / 46); return cv; },
  reiterBild() { // Bilder auf den beiden großen Knöpfen: Kostüme und Extras
    const [a, b] = [...$('hutwahl').children].map(q => q.querySelector('canvas')), c = a.getContext('2d'), e = b.getContext('2d'), w = this.hw; c.clearRect(0, 0, 300, 190); e.clearRect(0, 0, 300, 190);
    for (const [n, x, y] of [['hero', 62, 22], ['pirate', 238, 22], ['batman', 150, 6]]) { const v = VOR[w + '_' + n], s = (n === 'batman' ? 236 : 220) / v[3]; c.drawImage(IMG.vor, v[0], v[1], v[2], v[3], x - v[2] * s / 2, y, v[2] * s, v[3] * s); }
    for (const [n, x, y, s] of [['gleit', 66, 104, 1.75], ['stampf', 234, 104, 1.75], ['magnet', 150, 94, 2.35]]) put(e, 'sp_' + n, x, y, 0, s);
  },
  hutBau() {
    const F = $('hutfig'); F.textContent = ''; for (const n of ['matti', 'piet']) { const b = document.createElement('button'); b.className = n === this.hw ? 'an' : ''; b.setAttribute('aria-label', NAMES[n]); const cv = mk(300, 340), c = cv.getContext('2d'), f = fr(n, 'hero'), s = Math.min(n === 'matti' ? .82 : .78, 284 / (f[2] * f[6])) * (figKey(n) === 'piet_batman' ? .9 : 1), li = f[4] * f[6] * s, br = f[2] * f[6] * s; c.translate(clamp(150, li + 8, Math.max(li + 8, 292 - br + li)), 14 + f[5] * f[6] * s); c.scale(s, s); this.held(c, n); b.append(cv); b.onclick = () => { Sound.play('ui'); this.hut(n); }; F.append(b); }
    this.schatz(); this.reiterBild(); const L = $('hutliste'), top = L.scrollTop; L.textContent = ''; for (const b of $('hutwahl').children) b.classList.toggle('an', (b.dataset.v === 'spez') === !!this.hs); if (this.hs) { this.plaetze(L); this.spezListe(L); L.scrollTop = top; return; } for (const h of OUTFITS) { const own = Save.d.hats.includes(h.id), b = document.createElement('button'); b.className = (this.frisch === h.id && Save.d.hat[this.hw] === h.id ? 'frisch ' : '') + (Save.d.hat[this.hw] === h.id ? 'an' : own ? 'mein' : '') + (own || Save.d.bank >= h.cost ? '' : ' arm'); const cv = mk(280, 300), c = cv.getContext('2d'), v = VOR[this.hw + '_' + h.id]; const z = 284 / v[3], x = clamp(140 - v[4] * z, 2, Math.max(2, 278 - v[2] * z)); c.fillStyle = 'rgba(29,43,79,.16)'; c.fill(el(140, 288, 62, 8)); c.drawImage(IMG.vor, v[0], v[1], v[2], v[3], x, 6, v[2] * z, v[3] * z); const nam = document.createElement('span'); nam.textContent = h.n; if (h.n.length > 10) nam.style.cssText = `font-size:min(1.45em,${h.n.length > 12 ? 20 : 25}px)`; b.append(cv, nam); if (h.kraft) b.append(this.kraftBild(h.kraft)); if (!own) { const s = document.createElement('div'); s.className = 'st'; s.setAttribute('aria-label', `${h.cost} Sterne`); s.append(this.sternBild(48), tsd(h.cost)); b.append(s); } else if (Save.d.hat[this.hw] === h.id) b.append(this.marke('Angezogen')); else { const t = document.createElement('em'); t.className = 'tun'; t.textContent = 'Anziehen'; b.append(t); }
      const wer = this.hw, an = () => {
        const d = Save.d, auftrag = this.anziehen[wer] = {};
        loadFig(wer, h.id).then(() => {
          if (d !== Save.d || auftrag !== this.anziehen[wer] || !d.hats.includes(h.id)) return;
          d.hat[wer] = h.id; Save.put(); if (this.cur === 'hut') this.hut();
        }).catch(() => { if (this.cur === 'hut' && auftrag === this.anziehen[wer]) this.hut(); });
      }; b.onclick = () => { if (own) { Sound.play('ui'); an(); } else this.kaufen(h, cv, h.kraft, () => { Save.d.hats.push(h.id); Save.put(); this.hut(); an(); }); }; L.append(b); } L.scrollTop = top;
  },
  kraftBild(l) { // Abzeichen am Kostüm: ein Herz mehr, schneller und höher, Säbeltornado, Umhang zum Segeln
    const e = document.createElement('div'); e.className = 'kraft'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', l.map(k => KRAFT[k][0]).join(', ')); for (const k of l) { if (k === 'herz') { const d = document.createElement('div'); d.innerHTML = '<b>+1</b>' + HERZ(1); e.append(d); } for (const n of KRAFT[k][1]) { const cv = mk(120, 120); put(cv.getContext('2d'), n, 60, 60, 0, 1.9); e.append(cv); } } return e;
  },
  griffe(p) { // die Kräfte des Kostüms, das gerade getragen wird
    return this.kraefte(OUTFITS.find(o => o.id === Save.d.hat[p.who])?.kraft);
  },
  kraefte(l) { return (l || []).map(k => ({ k, bild: KRAFT[k][1].at(-1), taste: AUSLOESER[k][0], wie: AUSLOESER[k][1], n: AUSLOESER[k][2] })); },
  pauseKraft() { // Pause: nur die Kräfte des getragenen Kostüms mit Bild, Taste (Touch: Tastenbild, sonst Tastenname) und wie oft
    const L = $('p-kraft'), zwei = Save.d.two, el = (t, k = '', s = '') => { const e = document.createElement(t); e.className = k; e.textContent = s; return e; };
    L.textContent = ''; const da = G.P.slice(0, zwei ? 2 : 1).map((p, i) => [p, i, this.griffe(p)]).filter(q => q[2].length), paar = da.length > 1; L.hidden = !da.length; L.classList.toggle('zwei', paar); L.parentNode.classList.toggle('breit', paar); L.parentNode.classList.toggle('ohne', !da.length);
    for (const [p, i, K] of da) {
      const u = el('ul'); u.append(el('li', 'wer', (zwei ? (p.who === 'piet' ? 'Piet: ' : 'Matti: ') : '') + OUTFITS.find(o => o.id === Save.d.hat[p.who]).n));
      this.kraftZeilen(u, K, i, p.who);
      L.append(u);
    }
  },
  kraftZeilen(u, K, i, wer) { // je Kraft: Abzeichen, Name, Taste, wie oft
    const zwei = Save.d.two, touch = document.body.classList.contains('touch'), NAME = zwei ? [{ j: 'W', s: 'E', k: 'Q', d: 'S' }, { j: '↑', s: 'Enter', k: '#', d: '↓' }] : [{ j: 'Leertaste', s: 'X', k: 'C', d: '↓' }], el = (t, k = '', s = '') => { const e = document.createElement(t); e.className = k; e.textContent = s; return e; };
    for (const g of K) {
        const z = el('li', g.taste ? '' : 'immer'); if (g.bild) { const cv = mk(120, 120); put(cv.getContext('2d'), g.bild, 60, 60, 0, 1.9); z.append(cv); } else { const s = el('span', 'eigen'); s.innerHTML = HERZ(1); z.append(s); }
        z.append(el('b', '', g.n)); if (g.taste) { const t = el('i', 't' + g.taste, touch ? '' : NAME[i][g.taste]); if (touch) t.innerHTML = SVGS[g.taste === 's' ? wer : g.taste]; z.append(t, el('em', '', g.wie)); } u.append(z);
      }
  },
  griffZeichen() { // kleines Bild der Kraft am Rand der Touch-Taste ▼ (Schwanzschlag); die Power-Taste zeigt ihr Bild selbst
    for (const p of G.P || []) p.pwz = null;
    for (const b of this.btns) { const p = G.P?.[b.p]; if (!p) continue; this.griffe(p).filter(g => b.k !== 'k' && g.taste === b.k).slice(0, 1).forEach((g, i) => { const e = document.createElement('i'), cv = mk(72, 72); e.className = 'gz g' + i; put(cv.getContext('2d'), g.bild, 36, 36, 0, 1.14); e.append(cv); b.e.append(e); }); }
  },
  marke(t) { const m = document.createElement('i'); m.className = 'marke'; m.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>'; m.append(t); return m; },
  // Rückfrage vor jedem Kauf
  kaufen(w, bild, text, fertig) {
    const zuwenig = w.cost - Save.d.bank; if (zuwenig > 0) this.fehlt(zuwenig); else Sound.play('ui'); $('kauf').classList.toggle('arm', zuwenig > 0); $('k-ja').disabled = zuwenig > 0; const cv = $('k-b'), c = cv.getContext('2d'), s = Math.min(cv.width / bild.width, cv.height / bild.height); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(bild, (cv.width - bild.width * s) / 2, (cv.height - bild.height * s) / 2, bild.width * s, bild.height * s);
    $('k-n').textContent = w.n; $('k-t').textContent = Array.isArray(text) ? '' : text || ''; $('k-t').hidden = !text; $('kauf').classList.toggle('mitkraft', Array.isArray(text)); if (Array.isArray(text)) { const l = document.createElement('ul'); this.kraftZeilen(l, this.kraefte(text), Save.d.two && this.hw !== Save.d.hero ? 1 : 0, this.hw); $('k-t').append(l); } $('k-p').textContent = zuwenig > 0 ? fehlen(zuwenig) : tsd(w.cost); $('k-p').prepend(this.sternBild(90)); $('k-p').setAttribute('aria-label', `${w.cost} Sterne`); const alt = [...$('hutliste').children].indexOf(document.activeElement);
    const d = Save.d;
    $('k-ja').onclick = () => {
      if ($('kauf').hidden || this.cur !== 'hut' || d !== Save.d) return;
      const gekauft = w.id === 'slot2' ? d.slot2 : [d.hats, d.weit, d.specials].some(l => l.includes(w.id));
      if (gekauft || d.bank < w.cost) { this.kaufZu(); this.hut(); return; }
      this.kaufZu(); Save.d.bank -= w.cost; this.frisch = w.id; Sound.play('item'); fertig(); $('hutliste').children[alt]?.focus({ preventScroll: true }); }; $('k-nein').onclick = () => { Sound.play('ui'); this.kaufZu(); $('hutliste').children[alt]?.focus({ preventScroll: true }); };
    for (const e of $('hut').children) e.inert = e.id !== 'kauf'; $('kauf').hidden = false; if (document.body.classList.contains('tastatur')) this.start();
  },
  kaufZu() { for (const e of $('hut').children) e.inert = false; $('kauf').hidden = true; },
  plaetze(L) { // was ins Level mitkommt: eigene Kraft, ein gekauftes Extra, dazu ein Fund aus den Kisten
    const wer = this.hw, d = document.createElement('div'); d.id = 'plaetze'; d.classList.toggle('vier', Save.d.slot2); const platz = (art, titel, name, bild) => { const e = document.createElement('div'), t = document.createElement('small'), b = document.createElement('b'); e.className = art; t.textContent = titel; b.textContent = name; e.append(bild, t, b); d.append(e); }, ic = h => { const e = document.createElement('span'); e.innerHTML = h; return e; };
        let eigen = ic(SVGS[wer]); if (weit(wer)) { eigen = mk(100, 100); put(eigen.getContext('2d'), 'sp_' + WEIT[wer].id, 50, 50, 0, 1.55); } platz('fest', 'Immer dabei', weit(wer) ? WEIT[wer].n : wer === 'matti' ? 'Turbo-Sprint' : 'Croc-Wurf', eigen); for (const k of Save.d.slot2 ? ['spez', 'spez2'] : ['spez']) { const s = SPEZ.find(q => q.id === Save.d[k][wer]); let bild = ic('+'); if (s) { bild = mk(100, 100); put(bild.getContext('2d'), 'sp_' + s.id, 50, 50, 0, 1.55); } platz(s ? 'voll' : 'leer', 'Mitnehmen', s ? s.n : 'Noch frei', bild); } L.append(d);
  },
  einpacken(wer, id) { // antippen: mitnehmen oder ablegen; sind alle Plätze belegt, weicht das zuerst eingepackte
    const d = Save.d; if (d.spez[wer] === id) { d.spez[wer] = d.spez2[wer]; d.spez2[wer] = null; } else if (d.spez2[wer] === id) d.spez2[wer] = null; else if (!d.spez[wer]) d.spez[wer] = id; else if (!d.slot2) d.spez[wer] = id; else { if (d.spez2[wer]) d.spez[wer] = d.spez2[wer]; d.spez2[wer] = id; } Save.put(); this.hut();
  },
  spezListe(L) { // Extras: jeder der beiden nimmt ein gekauftes mit (zwei mit dem Zusatzplatz), gekaufte gehören beiden
    const wer = this.hw; for (const s of [WEIT[wer], ...SPEZ]) { const frei = s.id === 'magnet' && Save.d.magnetfrei, immer = s === WEIT[wer] || frei, own = frei || (immer ? weit(wer) : Save.d.specials.includes(s.id)), an = immer ? own : Save.d.spez[wer] === s.id || Save.d.spez2[wer] === s.id, b = document.createElement('button'); b.className = 'spez' + (this.frisch === s.id ? ' frisch' : '') + (an ? ' an' : own ? ' mein' : '') + (own || Save.d.bank >= s.cost ? '' : ' arm'); const cv = mk(200, 200), c = cv.getContext('2d'); put(c, 'sp_' + s.id, 100, 100, 0, 3.2); const t = document.createElement('span'), p = document.createElement('small'), z = document.createElement('em'); t.textContent = s.n; p.textContent = s.t; if (own && immer) z.hidden = true; else if (own) { z.textContent = an ? 'Ablegen' : 'Mitnehmen'; z.className = 'tun'; } else { z.className = 'st'; z.setAttribute('aria-label', `${s.cost} Sterne`); z.append(this.sternBild(48), tsd(s.cost)); } b.append(cv, t, p, z); if (an) b.append(this.marke(immer ? 'Für immer' : 'Kommt mit')); if (immer) b.classList.add('immer');
      b.onclick = () => { if (own && immer) Sound.play('ui'); else if (own) { Sound.play('ui'); this.einpacken(wer, s.id); } else this.kaufen(s, cv, s.t, () => { if (immer) Save.d.weit.push(s.id); else { Save.d.specials.push(s.id); this.einpacken(wer, s.id); return; } Save.put(); this.hut(); }); }; L.append(b); }
    if (!Save.d.slot2) { const w = { id: 'slot2', n: 'Zweites Extra', t: 'Ab jetzt zwei Extras mitnehmen.', cost: 1200 }, b = document.createElement('button'), cv = mk(200, 200), c = cv.getContext('2d'), t = document.createElement('span'), p = document.createElement('small'), z = document.createElement('em'); b.className = 'spez' + (Save.d.bank >= w.cost ? '' : ' arm'); for (const [x, y, voll] of [[66, 74, 1], [134, 126, 0]]) { toon(c, [[el(x, y, 47), voll ? '#ffc928' : '#fff']], 7); if (voll) put(c, 'sp_magnet', x, y, 0, 1.25); else for (const q of [[x - 20, y, x + 20, y], [x, y - 20, x, y + 20]]) ln(c, '#2f9e54', 13, ...q); }
      t.textContent = w.n; p.textContent = w.t; z.className = 'st'; z.setAttribute('aria-label', `${w.cost} Sterne`); z.append(this.sternBild(48), tsd(w.cost)); b.append(cv, t, p, z); b.onclick = () => this.kaufen(w, cv, 'Für Matti und Piet', () => { Save.d.slot2 = true; Save.put(); this.hut(); }); L.append(b); }
  },
  // ---------- Abwechselnd ----------
  dran(start) { // das Spiel wartet, bis der Nächste bereit ist
    const p = G.P[0], T = G.tausch, w = p.who; G.paused = true; Input.clear(); $('tipp').classList.remove('an'); clearTimeout(this.ht); $('d-t').textContent = `${NAMES[w]} ${start ? 'fängt an!' : 'ist dran!'}`;
    $('dran').style.setProperty('--post', `url(bg/post_${POSTS[G.id][0]}.webp)`); $('d-p').hidden = !start; if (start) { const D = $('d-p'), k = mk(120, 120); D.innerHTML = HERZ(0).repeat(3) + SVGS.r; kopfRund(k.getContext('2d'), w === 'matti' ? 'piet' : 'matti'); D.append(k); D.setAttribute('aria-label', 'Sind die Herzen leer, ist der andere dran.'); }
    $('d-w').innerHTML = start ? '' : ['matti', 'piet'].map(n => { const v = T[n]?.weit || 0; return `<div class="${n === w ? 'an' : ''}"><b>${NAMES[n]}</b><i><u style="width:${v}%"></u></i><span>${v} %</span></div>`; }).join('');
    const cv = $('dran').querySelector('canvas'), c = cv.getContext('2d'), f = fr(w, 'hero'), s = Math.min(530 / (f[3] * f[6]), 500 / (f[2] * f[6])); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 520, 560); c.translate(260 + (f[4] - f[2] / 2) * f[6] * s, 550); c.scale(s, s); this.held(c, w); $('dran').dataset.wer = w; this.show('dran'); this.dranT = performance.now(); if (!start) Sound.play('item');
  },
  dranLos() { if (this.cur !== 'dran' || performance.now() - this.dranT < 500) return; Sound.unlock(); G.paused = false; Input.clear(); this.keys(); this.show(null); },      // kurze Sperre: wer eben noch gedrückt hat, startet nicht aus Versehen
  // ---------- Game Over ----------
  aus() {
    const id = G.id, who = G.P[0].who; $('a-z').textContent = G.halb ? `★ ${G.halb} gerettet` : ''; const cv = $('aus').querySelector('canvas');
    Promise.all([loadPosts([id]), loadImg('captain', 'fig/captain.webp')]).then(() => this.scene(cv, null, id, c => { c.fillStyle = 'rgba(16,12,52,.5)'; c.fillRect(0, 0, 960, 640); const m = IMG.captain; glow(c, 700, 230, 330, '#7a6aff', .5); c.drawImage(m, 715 - m.width * .29, 20, m.width * .58, m.height * .58); c.save(); c.translate(300, 572); c.scale(2.5, 2.5); drawActor(c, { who, x: 0, y: 0, f: 1, t: 1, ph: 0, m: 'foot', an: 'ko' }); c.restore(); for (let i = 0; i < 5; i++) put(c, 'star', 385 + Math.cos(i * TAU / 5) * 92, 428 + Math.sin(i * TAU / 5) * 24, i * 2, .95); })).catch(() => { }).finally(() => setTimeout(() => this.show('aus'), 500));
  },
  // ---------- Geschichte ----------
  story(pages, done, zurueck) { let i = -1; const cv = $('story').querySelector('canvas'); this.seite = n => { i += n; if (i < 0) { zurueck(); return; } if (i >= pages.length) { done(); return; } const p = pages[i], letzte = i === pages.length - 1; this.scene(cv, null, p.th, p.fn); $('st-t').textContent = p.t; $('st-w').firstChild.textContent = letzte ? (p.b || 'Los geht’s!') : 'Weiter'; $('st-x').hidden = letzte; }; this.ende_ = done; this.show('story'); this.seite(1); },
  intro(done, zurueck) {
    const big = (c, who, x, y, s, an, o) => { c.save(); c.translate(x, y); c.scale(s, s); drawActor(c, { who, x: 0, y: 0, f: 1, t: 1, ph: 0, m: 'foot', an, ...o }); c.restore(); }, gems = (c, x, y, r) => { for (let i = 0; i < 7; i++) { const a = -Math.PI * (.1 + i * .1333), X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; glow(c, X, Y, 90, GEM[i][0], 1); put(c, 'gem', X, Y, i, .95); } };
    Promise.all([useSets('a', 'm', 'atl_8', 'kor_6'), loadPosts(['ost', 'boss']), loadImg('captain', 'fig/captain.webp')]).then(() => this.story([{ th: 'ost', t: 'Sieben Sonnenkristalle bringen Licht in die ganze Welt. Matti und Piet passen gut auf sie auf.', fn: c => { gems(c, 480, 470, 300); big(c, 'matti', 410, 556, 2.3, 'idle'); big(c, 'piet', 590, 556, 2.3, 'idle', { f: -1 }); } }, { th: 'boss', t: 'Doch dann kommt Captain Grummel, die mürrischste Wolke der Welt – und klaut sie alle!', fn: c => { const m = IMG.captain; c.drawImage(m, 610 - m.width * .33, 80, m.width * .66, m.height * .66); [[90, 120], [250, 70], [70, 330], null, [170, 520], [330, 560], [250, 250]].forEach((q, i) => { if (!q) return; const [x, y] = q; /* den gelben hält er in der Faust */ glow(c, x, y, 90, GEM[i][0], 1); put(c, 'gem', x, y, i, .95); }); } }, {
      th: 'ost', t: 'Holt die Kristalle zurück! Wolkenwisp, Donnerknuff und Wirbelwind haben Verstärkung. Hopsi, Zapfi und Kiesel sind auch dabei!',
      fn: c => {
        big(c, 'matti', 303, 552, 1.94, 'run', { ph: .02, cv: .9 });
        big(c, 'piet', 111, 552, 1.96, 'run', { ph: .42, cv: .9 });
        gspr(c, 'wz', 162, 200, 1.6);
        gspr(c, 'tz', 820, 233, 1.64);
        gspr(c, 'kz', 495, 565, 1.87);
        // Hopsi und Zapfi springen den Brüdern entgegen, Kiesel holt schon zum Wurf aus.
        c.save(); c.translate(960, 0); c.scale(-1, 1);
        gspr(c, 'wz_h2', 574, 229, 1.47);
        gspr(c, 'wz_r1', 140, 470, 1.56);
        put(c, 'krund', 140, 313, 1, .26);
        put(c, 'krund', 140, 573, 1, .61);
        gspr(c, 'wz_z6', 329, 344, 1.64);
        c.restore();
      }
    }], done, zurueck)).catch(done);
  },
  ende(done) { const big = (c, who, x, y, s, an, o) => { c.save(); c.translate(x, y); c.scale(s, s); drawActor(c, { who, x: 0, y: 0, f: 1, t: 1, ph: 0, m: 'foot', an, ...o }); c.restore(); }; G.st = 'menu'; Promise.all([useSets('a', 'm'), loadPosts(['ende'])]).then(() => this.story([
      { th: 'ende', t: 'Rums! Captain Grummel plumpst auf die Wolken. Die sieben geretteten Sonnenkristalle leuchten zusammen und überall auf der Welt wird es wieder hell.', fn: c => { drawBoss(c, { x: 480, y: 600, st: 'dizzy', pose: 'gd0', fr: 0, sz: 1.3 }, 1); for (let i = 0; i < 7; i++) { const x = 84 + i * 132, y = i > 1 && i < 5 ? 110 : 300 - (i % 6 ? 90 : 0); glow(c, x, y, 110, GEM[i][0], 1); put(c, 'gem', x, y, i, 1); } big(c, 'matti', 150, 556, 2, 'idle'); big(c, 'piet', 820, 556, 2, 'idle', { f: -1 }); } },
      { th: 'ende', t: 'Da schnieft Captain Grummel: „Ich bin gar nicht böse. Ich war nur traurig, weil nie jemand mit mir spielen wollte.“', fn: c => { drawBoss(c, { x: 640, y: 590, st: '', pose: 'gw0', fr: 0, sz: 1.3, f: -1 }, 1); big(c, 'matti', 300, 556, 2, 'idle'); big(c, 'piet', 150, 556, 2, 'idle'); } },
      { th: 'ende', t: '„Dann spiel doch einfach mit uns!“, ruft Piet. Und Matti wirft ihm einen Stern zu. Da muss Grummel lachen – zum ersten Mal seit hundert Jahren.', fn: c => { drawBoss(c, { x: 560, y: 590, st: '', fr: 1, sz: 1.3 }, 1.2); big(c, 'piet', 170, 556, 2, 'idle'); big(c, 'matti', 845, 556, 2, 'throw', { f: -1 }); for (const [x, y, s] of [[745, 380, 1.9], [90, 150, 1.2], [860, 120, 1.3]]) { glow(c, x, y, 100, '#ffe14a', 1); put(c, 'star', x, y, 0, s); } } },
      { th: 'ende', b: 'Ende', t: 'Jetzt fliegen sie zu dritt um die Welt: Ostfriesland, Düsseldorf, Atlantik, Korsika, Türkei, Lanzarote, Thailand. Und wer noch nicht alle Sterne und Geheimverstecke gefunden hat, reist einfach nochmal hin!', fn: c => { big(c, 'piet', 150, 480, 1.8, 'top'); big(c, 'matti', 815, 470, 1.8, 'top', { f: -1 }); drawBoss(c, { x: 480, y: 600, st: '', fr: 1, sz: 1.2 }, 1.4); for (let i = 0; i < 7; i++) put(c, 'gem', 84 + i * 132, 90 + (i % 2) * 30, i, .8); } }], done, done)).catch(done); },
  // ---------- Laden ----------
  load(id, bonus) { // bonus: gleich ins schon gefundene Bonuslevel
    const D = bonus ? BONUS[id] : LEVELS[id]; G.wer = Save.d.hero; $('l-t').textContent = D.name; $('l-b').style.width = '4%'; $('l-i').hidden = bonus || id !== 'boss'; $('lade').style.setProperty('--post', `url(bg/post_${POSTS[id][0]}.webp)`); $('l-p').textContent = bonus ? D.dive ? '↑ Luft holen · ↓ Tauchen' : 'Nur Vollgas!' : ''; this.show('lade'); clearTimeout(this.ht); $('tipp').classList.remove('an'); G.st = 'load'; G.shown = 0;
    setTimeout(() => {
      cap = Math.min(1280, cap * 1.3); resize(); startLevel(id); const th = Object.keys(G.rng).filter(k => k !== 'boss2' || id === 'boss'), ms = [...new Set([...G.L.M, ...bonusStoffe(id)])].filter(m => m !== 'sea'); freeBG(th); const J = [...th.map(loadBG), ...ms.map(loadTex), loadFigs(), loadImg('bande', 'fig/bande.webp'), loadImg('wesen', 'fig/wesen.webp'), id === 'boss' ? loadImg('grummel', 'fig/grummel.webp') : Promise.resolve(delete IMG.grummel), ...['matti', 'piet'].map(w => G.L.zones.some(z => z.mode === 'skate') ? loadTrick(w) : Promise.resolve(Object.keys(IMG).forEach(k => k.startsWith('tr_' + w) && delete IMG[k]))), loadImg('post_' + id, `bg/post_${POSTS[id][0]}.webp`), !bonus && UI.karteNeu(G.L.zones[0].karte) ? UI.karteBild(G.L.zones[0].karte).catch(() => { }) : Promise.resolve(), ...(id === 'lan' ? [loadBG('lan3')] : []), ...(id === 'tur' ? [loadBG('tur5'), ...['halle', 'hamam', 'hamam2', 'sauna'].map(n => loadImg('raum_' + n, `bg/tur_${n}.webp`))] : ['halle', 'hamam', 'hamam2', 'sauna'].map(n => Promise.resolve(delete IMG['raum_' + n]))), ...(id === 'kor' ? [...['granit', 'grau', 'kalk', 'ksand', 'grass', 'kwand'].map(loadTex), loadImg('b_kor4', 'bg/kor4_0.webp'), loadImg('tauch_mitte', 'fig/tauch_mitte.webp'), loadImg('tauch_sand', 'fig/tauch_sand.webp')] : []), useSets('a', 's', id, ...(id === 'boss' ? STURMBILDER : []))], N = J.length + 5; let n = 0; const tick = () => { n++; $('l-b').style.width = `${4 + n / N * 96}%`; }; let still; const wache = new Promise((_, nein) => { still = () => { clearTimeout(this.lz); this.lz = setTimeout(nein, 20000); }; still(); }); for (const j of J) j.then(() => { tick(); still(); }, () => { });      // 20 Sekunden ohne Fortschritt: zurück zur Levelauswahl
      Promise.race([Promise.all(J), wache]).then(() => { clearTimeout(this.lz); chunks.clear(); const jobs = [0, 1, 2].map(k => () => chunk(G.L, k)), probe = mk(2, 2).getContext('2d'), gross = Object.values(IMG).filter(q => q?.naturalWidth > 500); /* jedes große Bild einmal malen: entpackt wird beim Laden, nicht mitten im Spiel */ jobs.push(() => { for (const d of G.L.deco) if (d.n !== 'seil') prop(d.n, d.v); }, () => { for (const q of G.L.plats) if (!q.bild && !['unsichtbar', 'rail', 'hebe', 'teller', 'laterne', 'rgondel', 'vorsprung'].includes(q.kind)) prop(platProp(q.kind, q.w)); }); const go = () => { const z = performance.now(); while (gross.length && performance.now() - z < 60) probe.drawImage(gross.pop(), 0, 0, 2, 2); if (gross.length) { clearTimeout(this.lz); return setTimeout(go, 0); } const j = jobs.shift(); if (j) { j(); tick(); setTimeout(go, 0); } else { this.keys(); this.show(null); Input.clear(); G.st = 'play'; this.hudInit(); this.hud(); if (bonus) bonusRein(null); else if (G.tausch) this.dran(1); if (document.hidden && !G.paused) this.togglePause(); } }; go(); }).catch(() => { $('l-p').textContent = 'Kein Internet?'; setTimeout(() => this.karte(), 2600); });
    }, 60);
  },
  // ---------- Anzeigen im Spiel ----------
  hudNeu() { const a = $('bossleiste').hidden, b = $('weg').hidden; this.hudInit(); $('bossleiste').hidden = a; $('weg').hidden = b; this.hud(); this.keys(); },      // nach einem Fund: neues Gesicht, neues Extra
  kette(n, wort, gold) {
    const k = $('kette'); clearTimeout(this.kt); k.textContent = `${n} ${wort}`; k.classList.toggle('gold', !!gold); k.classList.add('an'); this.kt = setTimeout(() => k.classList.remove('an'), gold ? 2200 : 1700);
  },
  hudInit() { clearTimeout(this.kt); $('kette').classList.remove('an'); const L = $('leben'); L.textContent = ''; for (const p of G.P) { const d = document.createElement('div'); d.className = 'leben'; const cv = mk(120, 120); kopfRund(cv.getContext('2d'), p.who); const s = document.createElement('span'); d.append(cv, s); L.append(d); p.el = s; p.lk = null; p.ic = null; p.pwz = null; p.kpz = document.createElement('i'); p.kpz.className = 'kpz'; if (Kraft.aktiv(p.who).length) d.append(p.kpz); [Save.d.spez[p.who], ...(Save.d.slot2 ? [Save.d.spez2[p.who]] : []), p.sz].forEach((sp, i, alle) => { const k = mk(72, 72), q = k.getContext('2d'); if (sp) put(q, 'sp_' + sp, 36, 36, 0, 1.14); k.className = 'spz' + (i === alle.length - 1 ? ' fund2' : '') + (sp ? ' voll' : ''); d.append(k); if (sp === 'schild') p.ic = k; }); /* Plätze: mitgenommen (einer oder zwei) und gefunden */ } const T = $('dinge'); T.textContent = ''; for (let i = 0; i < 3; i++) { const cv = mk(76, 76), c = cv.getContext('2d'); c.translate(38, 40); put(c, G.L.D.item, 0, 0); T.append(cv); } if (G.L.ringe?.length && !G.bonus) { const z = document.createElement('span'), cv = this.ringSym(38); z.className = 'rz'; z.append(cv, document.createElement('b')); T.append(z); } document.body.classList.toggle('zwei', G.P.length > 1); $('bossleiste').hidden = true; $('weg').hidden = false; this.ls = -1; },
  // Fund deutlich zeigen: groß über der Figur aufploppen, dann in die Anzeige oben fliegen, dort hüpft das Neue. was: herz, stark, kost oder ein Extra
  zeig(p, was, nr = 0, platz = 0) {
    if (!p.el || G.skip) return; const herz = was === 'herz', box = p.el.parentNode, d = document.createElement('div'), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches; d.className = 'fund' + (herz ? ' herz' : ''); d.innerHTML = '<i></i>';
    if (herz) d.insertAdjacentHTML('beforeend', HERZ(1)); else { const cv = mk(180, 180), c = cv.getContext('2d'); if (was === 'kost') { const f = fr(p.who, 'face0'), s = Math.min(170 / (f[2] * f[6]), 170 / (f[3] * f[6])); c.translate(90 + (f[4] - f[2] / 2) * f[6] * s, 175 + (f[5] - f[3]) * f[6] * s); c.scale(s, s); spr(c, p.who, 'face0', 0, 0); } else put(c, 'sp_' + was, 90, 90, 0, 2.7); d.append(cv); }
    const g = herz ? 54 : 104, x = clamp((p.x - G.cam.x) / VW * innerWidth + (herz ? (nr % 2 ? 1 : -1) * Math.ceil(nr / 2) * 44 : 0), g, innerWidth - g), y = clamp((p.y - 175 - G.cam.y) / VH * innerHeight, g + 70, innerHeight - g), ziel = () => herz ? p.el?.children[platz] : was === 'kost' ? p.el?.parentNode.querySelector('canvas') : [...(p.el?.parentNode.querySelectorAll('.spz') || [])].pop();
    d.style.cssText = `width:${g}px;height:${g}px;left:${x - g / 2}px;top:${y - g / 2}px`; $('hud').append(d); const warte = nr * 110, T = (a, b, s, o = 1) => ({ transform: `translate(${a}px,${b}px) scale(${s})`, opacity: o });
    const auf = d.animate(ruhig ? [{ opacity: 0 }, { opacity: 1 }] : [T(0, 40, .1, 0), T(0, -8, 1.35), T(0, 0, 1)], { duration: ruhig ? 150 : 380, delay: warte, easing: 'ease-out', fill: 'both' });
    auf.onfinish = () => { const z = was === 'stark' ? null : ziel(), r = z?.getBoundingClientRect(), dx = r ? r.left + r.width / 2 - x : 0, dy = r ? r.top + r.height / 2 - y : -30, s = r ? Math.max(.2, r.width / g) : 1.7;
      d.animate(ruhig ? [{ opacity: 1 }, { opacity: 0 }] : [T(0, 0, 1), r ? T(dx, dy, s, .9) : T(0, dy, s, 0)], { duration: 420, delay: herz ? 160 : 620, easing: 'ease-in', fill: 'both' }).onfinish = () => { d.remove(); const q = r && ziel(); if (q && !ruhig) q.animate([{ transform: 'scale(1)' }, { transform: 'scale(2)', filter: 'brightness(1.8)' }, { transform: 'scale(.85)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' }); }; };
    if (!ruhig) box.animate([{ boxShadow: '0 0 0 0 transparent' }, { boxShadow: `0 0 0 5px ${herz ? '#ff7d92' : '#ffe14a'}` }, { boxShadow: '0 0 0 0 transparent' }], { duration: 700, delay: warte + (herz ? 900 : 1350) });
  },
  herzen(p, hp) { const m = HPM(p), n = Math.ceil(m); p.el.className = n > 5 ? 'viele' : ''; p.el.style.setProperty('--n', n > 5 ? Math.ceil(n / 2) : n); p.el.innerHTML = Array.from({ length: n }, (_, i) => HERZ(hp - i, m - i < 1)).join(''); },
  hud() { if (!G.P[0]?.el) return; for (const p of G.P) { const k = p.hp + '/' + HPM(p); if (p.lk !== k || !p.el.firstChild) { p.lk = k; const alt = p.hpAlt ?? p.hp; this.herzen(p, p.hp); if (alt > p.hp && G.st === 'play') this.herzWeg(p, alt); p.hpAlt = p.hp; } } for (const p of G.P) if (p.ic) p.ic.classList.toggle('leer', hat(p, 'schild') && !p.blase); if (this.ls !== G.stars) { this.ls = G.stars; $('sterne').textContent = G.stars; } [...$('dinge').children].forEach((c, i) => c.classList.toggle('da', !!G.items[i])); const z = $('dinge').querySelector('.rz b'); if (z) z.textContent = `${ringZahl(ringMaske(G.L))}/${G.L.ringe.length}`; },
  herzWeg(p, alt) { // das getroffene Herz springt groß heraus und zerbricht, die Leiste blinkt rot
    if (G.skip || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const box = p.el.parentNode; box.animate([{ boxShadow: '0 0 0 0 #ff4560' }, { boxShadow: '0 0 0 6px #ff4560' }, { boxShadow: '0 0 0 0 transparent' }], { duration: 620 });
    for (let i = Math.floor(p.hp); i < Math.ceil(alt); i++) { const z = p.el.children[i]; if (!z) continue; const r = z.getBoundingClientRect(), g = r.width * 2.4, x = r.left + r.width / 2, y = r.top + r.height / 2; z.animate([{ transform: 'scale(1.9)' }, { transform: 'scale(.8)' }, { transform: 'scale(1)' }], { duration: 460, easing: 'ease-out' });
      for (const s of [-1, 1]) { const d = document.createElement('div'); d.className = 'bruch'; d.innerHTML = HERZ(1); d.style.cssText = `left:${x - g / 2}px;top:${y - g / 2}px;width:${g}px;height:${g}px;clip-path:polygon(${s < 0 ? '0 0,50% 0,40% 35%,58% 60%,50% 100%,0 100%' : '100% 0,50% 0,40% 35%,58% 60%,50% 100%,100% 100%'})`; $('hud').append(d); d.animate([{ transform: 'scale(.5)', opacity: 1 }, { transform: 'scale(1.15)', opacity: 1, offset: .3 }, { transform: `translate(${s * g * .5}px,${g * .9}px) rotate(${s * 50}deg)`, opacity: 0 }], { duration: 850, easing: 'ease-in' }).onfinish = () => d.remove(); } }
  },
  liegt() { const an = G.P.length > 0 && G.P.every(p => p.ko > 0); if (an !== this.la) { this.la = an; document.body.classList.toggle('liegt', an); } },
  laden() { this.kraftZeigen(); // Kreis um Gesicht und Krafttaste füllt sich, bis die Kraft wieder bereit ist
    G.P.forEach((p, i) => { const zu = !!G.bonus || !zuFuss(p); if (p.gzu !== zu) { p.gzu = zu; $('tasten').classList.toggle('ohne' + i, zu); }      // auf Brett und Tier und im Bonus gelten die Kräfte nicht
      const v = Math.round(100 * (1 - clamp(p.dcd / KRAFTZEIT, 0, 1))); if (p.la === v) return; p.la = v; for (const e of [p.el?.parentNode, ...(this.btns || []).filter(b => b.k === 's' && b.p === i).map(b => b.e)]) if (e) { e.style.setProperty('--la', v); e.classList.toggle('laedt', v < 100); } });
  },
  // Power-Taste: zeigt die Kraft, die ein Druck jetzt auslöst; grau ohne Kraft oder wenn sie hier nicht geht, Kreis beim Laden, Puls, wenn sie gerade richtig hilft
  kraftZeigen() {
    G.P.forEach((p, i) => {
      const k = Kraft.jetzt(p), la = Math.round(100 * (1 - clamp((p.kcd || 0) / KRAFTZEIT, 0, 1))), an = Kraft.geht(p, k), b = k || Kraft.aktiv(p.who)[0] || '', ruf = an && (G.fr % 12 ? !!p.ruf : p.ruf = Kraft.lohnt(p)), z = [b, an, la, ruf].join(); if (p.pwz === z) return;
      const neu = (p.pwz || '').split(',')[0] !== b || !p.pwz; p.pwz = z; for (const e of [p.kpz, ...this.btns.filter(q => q.k === 'k' && q.p === i).map(q => q.e)]) if (e) {
        if (neu) { e.textContent = ''; if (b) { const cv = mk(150, 150); put(cv.getContext('2d'), AUSLOESER[b] ? KRAFT[b][1].at(-1) : 'sp_' + b, 75, 75, 0, 2.3); e.append(cv); } else e.innerHTML = SVGS.k; }
        e.style.setProperty('--la', la); e.classList.toggle('aus', !an); e.classList.toggle('laedt', an && la < 100); e.classList.toggle('ruf', ruf);
      }
    });
  },
  kraftNein(p) { // geht gerade nicht: kurzes Kopfschütteln der Taste
    Sound.tone({ f: 210, f2: 170, t: .09, v: .05, type: 'triangle' }); for (const e of [p.kpz, ...this.btns.filter(q => q.k === 'k' && q.p === p.i).map(q => q.e)]) e?.animate([{ translate: '0' }, { translate: '-6px' }, { translate: '6px' }, { translate: '-3px' }, { translate: '0' }], { duration: 260 });
    if (!G.bonus && zuFuss(p) && !Kraft.aktiv(p.who).length && !G.kraftTipp) { G.kraftTipp = 1; this.hint(Save.d.hat[p.who] && Save.d.hat[p.who] !== 'none' ? 'Dieses Kostüm hilft von allein!' : 'Kostüme haben Extrakräfte!'); }
  },
  prog() { const g = G.L.goalX < 1e8 ? G.L.goalX : G.L.bossX, p = Math.round(sat(G.P[0].x / g) * 200) / 2; if (p !== this.lp) { this.lp = p; $('weg').firstChild.style.width = `calc(${p}% - 4px)`; } },
  boss(hp, weg = false) { const b = $('bossleiste'); document.body.classList.toggle('kampf', hp > 0 && !weg); $('weg').hidden = !weg; b.hidden = hp <= 0; b.innerHTML = '<span>Captain Grummel</span>' + Array.from({ length: G.boss?.max || 5 }, (_, i) => `<i class="${i < hp ? 'v' : ''}"></i>`).join(''); },
  hint(s, then) { clearTimeout(this.ht); $('tippt').textContent = s; $('tipp').classList.add('an'); this.ht = setTimeout(() => { $('tipp').classList.remove('an'); if (then) this.ht = setTimeout(then, 420); }, 1500 + s.length * 42); },
  togglePause() { if (G.st !== 'play') return; if (this.cur === 'dran') return this.dranLos(); if (this.cur === 'tk') return this.karteZu(); if (G.paused) { G.paused = false; Input.clear(); this.show(null); this.liegen(); } else { G.paused = true; Input.clear(); this.sw(); this.neuFrage(0); this.pauseKraft(); this.show('pause'); } },
  neuFrage(n) { /* n: 0 oder der Knopf, der noch einmal gedrückt werden soll */ this.nf = n; this.nz = performance.now(); for (const [id, t] of [['p-neu', 'Neu starten'], ['p-map', 'Levelauswahl']]) { const b = $(id); b.classList.toggle('rot', n === id); b.querySelector('b').textContent = n === id ? 'Wirklich?' : t; } clearTimeout(this.nt); if (n) this.nt = setTimeout(() => this.neuFrage(0), 3000); },
  sw() { for (const [i, k] of [['s-mus', 'music'], ['s-sfx', 'sfx'], ['o-mus', 'music'], ['o-sfx', 'sfx']]) { $(i).classList.toggle('an', Save.d[k]); $(i).setAttribute('aria-pressed', Save.d[k]); $(i).innerHTML = (k === 'music' ? BILD.note : BILD.laut) + (k === 'music' ? 'Musik ' : 'Geräusche ') + (Save.d[k] ? 'an' : 'aus'); } $('b-mus').classList.toggle('aus', !Save.d.music); $('b-sfx').classList.toggle('aus', !Save.d.sfx); $('b-ton').classList.toggle('stumm', !Save.d.music && !Save.d.sfx); $('b-ton').setAttribute('aria-pressed', Save.d.music || Save.d.sfx); $('b-mus').setAttribute('aria-pressed', Save.d.music); $('b-sfx').setAttribute('aria-pressed', Save.d.sfx); },
  // ---------- Touch-Tasten ----------
  keys() {
    const T = $('tasten'), w = innerWidth, h = innerHeight; T.textContent = ''; this.btns = []; const add = (p, k, x, y, r, ic) => { const e = document.createElement('div'); e.className = `tb ${k} p${p}`; e.style.cssText = `left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px`; e.innerHTML = SVGS[ic || k]; T.append(e); this.btns.push({ p, k, x, y, r, e }); }; const hero = i => G.P[i]?.who || Save.d.hero;
    // Tablet quer. Die Standlinie liegt bei 73 % der Höhe. Die Tasten bleiben
    // darunter (nur die Power-Taste ragt ein paar Punkte darüber) und lassen unten Platz für den Home-Indikator, auch mit Safari-Leiste.
    if (w >= 960 && h >= 540 && w > h && document.body.classList.contains('touch')) {
      const n = Save.d.two ? 2 : 1, feld = w / n;
      const b = clamp((h * .27 - 26) / 3.66, 34, Math.min(56, feld * .09));
      const unten = h - 24, y = unten - 1.52 * b;
      for (let i = 0; i < n; i++) {
        const x = i * feld + 22, rechts = (i + 1) * feld - 22 - b * 1.12;
        add(i, 'l', x + b, y, b);
        if (n > 1) { const s = document.createElement('div'); s.className = 'tbn p' + i; s.textContent = hero(i) === 'piet' ? 'Piet' : 'Matti'; s.style.cssText = `left:${x + 2 * b + 6}px;top:${y + b + 4}px`; T.append(s); }
        add(i, 'r', x + 3 * b + 12, y, b);
        add(i, 'd', rechts - 1.5 * b, unten - .98 * b, .84 * b);
        add(i, 's', rechts - 3.3 * b, unten - 1.2 * b, .92 * b, hero(i));
        add(i, 'k', rechts - 2.5 * b, unten - 2.98 * b, .86 * b);
        add(i, 'j', rechts, unten - 2.30 * b, 1.12 * b);
      }
      this.griffZeichen(); return;
    }
    if (!Save.d.two) { const b = clamp(h * .105, 40, 56), y = h - b - 18; add(0, 'l', b + 14, y, b); add(0, 'r', b * 3 + 26, y, b); const J = b * 1.28, d = b * .78, S = b * .92, jy = h - J - 16, dx = w - J * 2 - 24 - d; add(0, 'd', dx, h - d - 12, d); add(0, 'j', w - J - 14, jy, J); add(0, 's', dx - S * .3, h - 2 * d - S - 20, S, hero(0)); add(0, 'k', w - J - 30, jy - J - S * .88 - 10, S * .88); }
    else for (let i = 0; i < 2; i++) { const b = Math.min(w * .052, 50), x0 = i * w / 2, ww = w / 2, d = b * .66, yd = h - d - 10, yj = yd - d - b - 8, y = yj + b * .7; add(i, 'l', x0 + b + 10, y, b); add(i, 'r', x0 + b * 3 + 18, y, b); add(i, 'd', x0 + ww - b - 12, yd, d); add(i, 's', x0 + ww - b * 3 - 24, y, b * .9, hero(i)); add(i, 'j', x0 + ww - b - 12, yj, b); add(i, 'k', x0 + ww - b * 2.45 - 18, yj - b * 1.24, b * .8); }
    this.griffZeichen();
  },
  knopf(q) { let best = null, bd = 1e9; for (const b of this.btns) { if (G.bonus?.dive && 'sk'.includes(b.k)) continue; const d = Math.hypot(q.x - b.x, q.y - b.y) - b.r; if (d < (b.k === 'd' ? 62 : 26) && d < bd) { bd = d; best = b; } } return best; },
  liegen() { this.touchCalc(); for (const q of [...Input.touch, ...Input.ttipp]) q.j = q.s = q.k = 0; },      // Finger, die beim Weiterspielen schon auf ◀ ▶ ▼ liegen, zählen sofort
  touchCalc() { const a = [{}, {}], on = new Set(); for (const [, q] of this.ptr) { const best = this.knopf(q); if (best) { a[best.p][best.k] = 1; on.add(best); } else if (!Save.d.two && q.x > innerWidth * .45) a[0].j = 1; } Input.touch = a; a.forEach((q, i) => Object.assign(Input.ttipp[i], q)); for (const b of this.btns) b.e.classList.toggle('z', on.has(b)); }
};
window.UI = UI;

{ // ---------- Verdrahtung ----------
  const T = $('tasten'), P = UI.ptr, up = e => { P.delete(e.pointerId); UI.touchCalc(); }; T.addEventListener('pointerdown', e => { e.preventDefault(); Sound.unlock(); const q = { x: e.clientX, y: e.clientY }, b = UI.knopf(q); P.set(e.pointerId, q); UI.touchCalc(); if (b) Input.neu[b.p][b.k] = 1; else if (!Save.d.two && q.x > innerWidth * .45) Input.neu[0].j = 1; }); T.addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (q) { q.x = e.clientX; q.y = e.clientY; UI.touchCalc(); } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(n, up);
  const rest = e => { if (P.size <= e.touches.length) return; const da = new Set(); for (const t of e.touches) { let k = null, m = 1e9; for (const [i, q] of P) { const d = Math.hypot(q.x - t.clientX, q.y - t.clientY); if (!da.has(i) && d < m) { m = d; k = i; } } da.add(k); } for (const i of [...P.keys()]) if (!da.has(i)) P.delete(i); UI.touchCalc(); }; for (const n of ['touchstart', 'touchend', 'touchcancel']) addEventListener(n, rest, { passive: true });      // verlorene „Finger weg“-Meldungen: nur Finger behalten, die wirklich noch aufliegen
  const tch = () => document.body.classList.add('touch'); if (matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0) tch(); addEventListener('touchstart', () => { tch(); Sound.unlock(); }, { passive: true }); for (const n of ['pointerdown', 'pointerup', 'touchend']) addEventListener(n, () => Sound.unlock()); addEventListener('click', () => Sound.unlock()); for (const n of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault()); $('tasten').addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  addEventListener('storage', e => { if (e.key === Save.key && G.st !== 'play') { if (UI.cur === 'hut') UI.kaufZu(); Save.load(); if (['karte', 'wahl', 'hut'].includes(UI.cur)) UI[UI.cur](); } });      // zweites Fenster: dessen Spielstand übernehmen
  addEventListener('resize', () => { if (G.st === 'play' || G.paused) UI.keys(); if (UI.cur === 'wahl') UI.wahl(); });
  let los = -1e9;
  // Nur den vom letzten Loslassen erzeugten Folge-Klick unterdrücken.
  document.addEventListener('pointerdown', () => { los = -1e9; }, true);
  const druck = (id, f) => { const b = $(id); b.addEventListener('pointerup', e => { if (e.pointerType === 'mouse' || b.disabled) return; los = performance.now(); f(); }); b.onclick = f; };      // wirkt beim Loslassen: liegen andere Finger auf, meldet der Browser keinen Klick
  document.addEventListener('click', e => { if (e.isTrusted && e.detail && performance.now() - los < 450) { e.stopPropagation(); e.preventDefault(); } }, true);      // der Klick danach darf nicht den Knopf treffen, der jetzt an derselben Stelle liegt
  document.addEventListener('pointerup', e => { const b = e.pointerType === 'touch' && !e.isPrimary && document.elementFromPoint(e.clientX, e.clientY)?.closest('.bild.an button'); if (!b || b.disabled || b.id === 'tk-go' || !b.contains(e.target)) return; los = performance.now(); b.click(); });      // zweiter Finger in den Menüs, während der erste noch auf einer Taste liegt
  druck('tk-go', () => UI.karteZu());
  const on = (id, f) => { $(id).onclick = () => { Sound.unlock(); Sound.play('ui'); f(); }; };
  on('b-play', async () => {
    const seit = UI.seit, aktiv = () => UI.cur === 'title' && UI.seit === seit;
    const knopf = $('b-play');
    if (!aktiv() || knopf.classList.contains('wart')) return;
    knopf.classList.add('wart'); // UI.show entfernt die Markierung beim Verlassen des Titels.
    try {
      await UI.menu;
    } catch {
      if (!aktiv()) return;
      try {
        UI.menu = loadMenu();
        await UI.menu;
      } catch {
        if (!aktiv()) return;
        $('l-i').hidden = true; $('l-b').style.width = '0%';
        $('l-t').textContent = 'Matti & Piet'; $('l-p').textContent = 'Menü konnte nicht geladen werden. Internet prüfen und erneut versuchen.';
        UI.show('lade'); const ladeSeit = UI.seit;
        setTimeout(() => { if (UI.cur === 'lade' && UI.seit === ladeSeit) UI.show('title'); }, 2600);
        return;
      }
    }
    if (aktiv()) { UI.vonKarte = false; UI.wahl(); }
  }); on('h-matti', () => { Save.d.hero = 'matti'; UI.wahlSet(); }); on('h-piet', () => { Save.d.hero = 'piet'; UI.wahlSet(); }); for (const b of $('u-two').children) b.onclick = () => { Sound.play('ui'); Save.d.two = b.dataset.v === '1'; Save.d.wechsel = b.dataset.v === '2'; UI.wahlSet(); }; for (const s of document.querySelectorAll('.stufe')) for (const b of s.querySelectorAll('button')) b.onclick = () => { const w = s.dataset.wer, n = GRADE.length; Sound.play('ui'); Save.d.grade[w] = (Save.d.grade[w] + +b.dataset.d + n) % n; Save.put(); UI.gradSet(w); };
  on('b-hs', () => UI.punkte()); on('b-einst', () => UI.einst()); on('o-weg', () => UI.loeschen()); on('b-ton', () => { const an = !(Save.d.music || Save.d.sfx); Save.d.music = Save.d.sfx = an; Save.put(); Sound.setVol(); UI.sw(); });
  on('b-los', () => { if (!Save.d.intro) UI.intro(() => { Save.d.intro = true; Save.put(); UI.karte(); }, () => UI.wahl()); else UI.karte(); }); on('b-wer', () => { UI.vonKarte = true; UI.wahl(); }); for (const [k, von] of [['b-hut', 'karte'], ['b-schrank', 'wahl'], ['e-kauf', 'erg']]) on(k, () => {
    if (von === 'erg' && !UI.ergTipp()) return;
    const seit = UI.seit;
    loadImg('vor', 'fig/vorschau.webp').then(() => {
      if (UI.cur !== von || UI.seit !== seit) return;
      UI.vonHut = von; UI.hut(von === 'erg' ? G.P[0].who : Save.d.hero);
    }).catch(() => { });
  }); for (const i of ['b-wahlz', 'b-kartz', 'b-hutz', 'st-z', 'b-hsz', 'b-einz', 'b-codez']) $(i).onclick = () => { Sound.unlock(); UI.back(); };
  on('st-w', () => UI.seite(1)); on('st-x', () => UI.ende_()); on('a-w', () => UI.karte()); on('a-n', () => UI.load(G.id)); for (const b of $('hutwahl').children) b.onclick = () => { Sound.play('ui'); UI.hs = b.dataset.v === 'spez'; $('hutliste').scrollTop = 0; UI.hut(); }; on('b-frei', () => UI.code());
  addEventListener('keydown', e => { if (UI.cur === 'code' && !e.repeat) /^\d$/.test(e.key) ? UI.ziffer(e.key) : e.key === 'Backspace' && UI.ziffer('<'); });
  const tg = k => { Save.d[k] = !Save.d[k]; Save.put(); Sound.setVol(); UI.sw(); }; on('b-mus', () => tg('music')); on('b-sfx', () => tg('sfx')); for (const i of ['s-mus', 'o-mus']) on(i, () => tg('music')); for (const i of ['s-sfx', 'o-sfx']) on(i, () => tg('sfx')); on('b-dran', () => UI.dranLos()); druck('b-pause', () => { Sound.unlock(); Sound.play('ui'); UI.togglePause(); }); on('p-go', () => UI.togglePause()); on('p-neu', () => { if (UI.nf !== 'p-neu') { UI.neuFrage('p-neu'); return; } if (performance.now() - UI.nz < 500) return;      // Doppeltipp zählt nicht als Bestätigung
    UI.neuFrage(0); G.paused = false; if (G.bonus) { UI.show(null); bonusNeu(); } else UI.load(G.id); }); on('p-map', () => { if (UI.nf !== 'p-map') { UI.neuFrage('p-map'); return; } if (performance.now() - UI.nz < 500) return; UI.neuFrage(0); G.paused = false; UI.karte(); });
  on('e-w', () => UI.weiter()); const fe = document.documentElement.requestFullscreen; for (const i of ['b-full', 'o-full']) { $(i).hidden = !fe || !document.fullscreenEnabled; on(i, () => { (document.fullscreenElement ? document.exitFullscreen() : fe.call(document.documentElement)).catch(() => { }); }); }
  // Zurück-Taste am Handy: ein Menü zurück statt die Seite zu verlassen
  addEventListener('popstate', () => { if (UI.cur === 'title') { history.back(); return; } UI.back(); if (UI.cur !== 'title') UI.merken(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.st === 'play' && !G.paused) UI.togglePause(); });
  Save.heil(); UI.sw(); resize();
  UI.cur = 'startbild';
  addEventListener('keydown', e => { if (document.body.classList.contains('hoch')) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);      // hinter dem Drehhinweis startet nichts
  UI.titleLoad().catch(() => UI.titleLoad()).then(() => {
    if (UI.cur === 'startbild') { UI.show('title'); UI.titleDraw(0); }
    requestAnimationFrame(frame);
  }).catch(() => {
    $('l-t').textContent = 'Bild fehlt';
    $('l-p').textContent = 'Das Titelbild konnte nicht geladen werden. Bitte die Seite neu laden.';
    UI.show('lade');
  }).finally(() => $('ladering')?.remove());
}
