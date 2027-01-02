// ============ Siegerbild: Kristall ganz groß, dann Sterne, Schätze, Zeit, Medaille und das halbe Herz nacheinander. Fast ohne Text ============
{
  let lauf = 0, fertig = true, seit = 0, sperre = 0, T = [], fz = 0;
  const F = $('e-fx'), E = $('erg'), ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, warte = ms => new Promise(r => setTimeout(r, ms));
  const mitte = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; };
  const bild = d => `fig/${d}.webp${VERSION}`, zahl = n => n.toLocaleString('de-DE');
  // ---------- Funken, Sterne und Konfetti über dem ganzen Bild ----------
  const neu = o => { if (T.length < 260) T.push({ t: 0, l: 1, vx: 0, vy: 0, g: 0, a: rand(0, TAU), w: rand(-6, 6), ...o }); };
  const funkeln = (e, n, weit = .5) => { const [x, y, w, h] = mitte(e); for (let i = 0; i < n; i++) neu({ k: 'funkel', x: x + rand(-w, w) * weit, y: y + rand(-h, h) * weit, l: rand(.45, .9), r: rand(.05, .13) * Math.max(110, w), w: rand(-1, 1) }); };
  const knall = (e, farben, n = 34) => { const [x, y, w] = mitte(e); for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(200, 780); neu({ k: i % 3 ? 'konf' : 'stern', x: x + Math.cos(a) * w * .2, y: y + Math.sin(a) * w * .2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, g: 900, l: rand(.8, 1.5), r: rand(7, 13), c: pick(farben) }); } };
  const spruehen = e => { const [x, y] = mitte(e); for (let i = 0; i < 2; i++) neu({ k: 'stern', x, y, vx: rand(-330, 330), vy: rand(-760, -380), g: 1300, l: rand(.9, 1.3), r: rand(9, 17) }); };
  const zacke = (c, r) => { c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .2 : r, a = i * TAU / 8; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
  const herzWeg = () => { $('e-mag').hidden = true; $('e-h').hidden = true; for (const a of $('e-h').getAnimations()) a.cancel(); for (const e of document.querySelectorAll('.herzflug')) e.remove(); };      // fliegendes Herz wegräumen
  function malen(jetzt) {
    if (UI.cur !== 'erg') { $('hud').classList.remove('sieg'); herzWeg(); F.width = F.height = 1; T = []; F.an = 0; return; } requestAnimationFrame(malen);
    const d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, dt = Math.min(.05, (jetzt - (F.zeit || jetzt)) / 1000), c = F.getContext('2d'); F.zeit = jetzt; if (F.width !== Math.round(W * d) || F.height !== Math.round(H * d)) { F.width = Math.round(W * d); F.height = Math.round(H * d); }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); if (ruhig()) return; if ((fz -= dt) < 0) { fz = .16; funkeln($('e-g'), 1, .46); }
    for (const p of T) {
      p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; const u = p.t / p.l; if (u >= 1) continue; c.save(); c.translate(p.x, p.y);
      if (p.k === 'stern') { c.globalAlpha = Math.min(1, (1 - u) * 3); put(c, 'star', 0, 0, Math.floor(p.t * 14 + p.a * 2) % 12 | 0, p.r / 12); }
      else if (p.k === 'funkel') { c.rotate(p.a * .1); zacke(c, p.r * Math.sin(u * Math.PI)); c.fillStyle = '#fff'; c.shadowColor = '#fff3a0'; c.shadowBlur = 14; c.fill(); }
      else { c.globalAlpha = Math.min(1, (1 - u) * 3); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.r / 2, -p.r / 2 * Math.cos(p.a * 2), p.r, p.r * Math.cos(p.a * 2)); } c.restore();
    } T = T.filter(p => p.t < p.l);
  }
  // ---------- Bausteine ----------
  const da = e => e.classList.add('da');
  // riesig in der Bildmitte aufploppen, kurz stehen, dann an den eigenen Platz fliegen
  const gross = (e, ms, teil) => { e.style.transition = 'none'; da(e); const [x, y, w, h] = mitte(e), s = teil * Math.min(innerWidth / w, innerHeight / h), q = (k, r = 0) => `translate(${innerWidth / 2 - x}px,${innerHeight / 2 - y}px) rotate(${r}deg) scale(${s * k})`; const a = e.animate([{ transform: q(0, -25), easing: 'ease-out' }, { transform: q(1.12, 5), offset: .16, easing: 'ease-in-out' }, { transform: q(.96, -2), offset: .26, easing: 'ease-in-out' }, { transform: q(1), offset: .36 }, { transform: q(1.05), offset: .72, easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: 'none' }], { duration: ms, fill: 'backwards' }); a.onfinish = () => { e.style.transition = ''; }; };
  const zaehlen = (n, bis, ms, fn) => new Promise(r => { const t0 = performance.now(); let alt = -1, ton = 0; const s = () => { if (n !== lauf || UI.cur !== 'erg') return r(); const u = Math.min(1, (performance.now() - t0) / ms), w = Math.round(bis * (1 - (1 - u) ** 2)); if (w !== alt) { alt = w; fn(w); if (performance.now() - ton > 70) { ton = performance.now(); Sound.tone({ f: hz(70 + 14 * u), t: .06, v: .07, type: 'triangle' }); } } u < 1 ? requestAnimationFrame(s) : r(); }; s(); });
  const kaufZahl = () => { const n = Save.d.bank; $('e-kz').textContent = zahl(n); $('e-kauf').setAttribute('aria-label', `Einkaufen, ${n} ${n === 1 ? 'Stern' : 'Sterne'}`); };
  // Herzen oben links in der Anzeige: vorher ohne, nachher mit dem neuen halben Herz
  const reihe = neu => { $('hud').classList.add('sieg'); for (const p of G.P) { const m = HPM(p); UI.herzen(p, m - (neu ? 0 : .5)); if (!neu && m % 1) p.el.lastChild.style.opacity = 0; } };
  async function herzFlug(weg) { // groß in der Mitte aufploppen, dann langsam kleiner werdend nach oben zu den anderen Herzen fliegen und sich dort einfügen
    const h = $('e-h'), ganz = HPM(G.P[0]) % 1 === 0, sp = ganz ? -1 : 1; h.hidden = false; reihe(0); Sound.play('heart'); const [x, y, w] = mitte(h), L = [h, ...G.P.slice(1).map(() => { const k = h.cloneNode(); k.removeAttribute('id'); k.className = 'herzflug'; return k; })], t = (a, b, s, r = 0) => ({ transform: `translate(${a}px,${b}px) rotate(${r}deg) scale(${s * sp},${s})` });
    await h.animate([{ ...t(0, 0, 0, -20), easing: 'ease-out' }, { ...t(0, 0, 1.15, 5), offset: .22 }, { ...t(0, 0, .95), offset: .36 }, { ...t(0, 0, 1), offset: .5 }, t(0, 0, 1.06)], { duration: 1050, fill: 'forwards' }).finished.catch(() => { }); if (weg()) return; h.after(...L.slice(1));
    const spur = setInterval(() => L.forEach(e => funkeln(e, 1, .4)), 70); Sound.play('bubble');
    await Promise.all(L.map((e, i) => { const [zx, zy, zw] = mitte(G.P[i].el.lastChild), dx = zx - x, dy = zy - y, s = zw / w, r = i + 1; return e.animate([t(0, 0, 1.06), { ...t(dx * .3 + 40 * r, dy * .22, .72, 8), offset: .33 }, { ...t(dx * .72 + 30 * r, dy * .68, .36, 5), offset: .68 }, t(dx, dy, s * 1.08)], { duration: 2700, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => { }); })); clearInterval(spur); L.slice(1).forEach(e => e.remove()); if (weg()) return;
    h.hidden = true; h.getAnimations().forEach(a => a.cancel()); reihe(1); Sound.play('check'); for (const p of G.P) { const z = p.el.lastChild; z.animate([{ transform: 'scale(1)' }, { transform: 'scale(2.6)', filter: 'brightness(1.7)' }, { transform: 'scale(.8)' }, { transform: 'scale(1)' }], { duration: 650, easing: 'ease-out' }); knall(z, ['#ff4560', '#ff9aac', '#fff'], 16); } await warte(650);
  }
  async function magnetFeier() { // alle Ringe der Reise: der Magnet gehört jetzt für immer dazu; kommt auch, wenn die Feier übersprungen wurde
    G.ringNeu = false; const n = lauf, m = $('e-mag'), cv = m.firstChild, c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 640, 640); glow(c, 320, 320, 320, '#8ff0ff', 1); rays(c, 320, 320, 310, 10, 1); put(c, 'sp_magnet', 320, 320, 0, 5.4); m.hidden = false; Sound.play('jubel');
    if (!ruhig()) cv.animate([{ transform: 'scale(0) rotate(-30deg)' }, { transform: 'scale(1.15) rotate(6deg)', offset: .7 }, { transform: 'none' }], { duration: 700, easing: 'ease-out' });
    for (let i = 0; i < 7 && n === lauf && UI.cur === 'erg'; i++) { if (!ruhig()) knall(cv, ['#4fe3e0', '#ffe14a', '#fff'], 24); await warte(450); } m.hidden = true;
  }
  function ende() { // alles steht, Knöpfe sind frei
    lauf++; fertig = true; E.classList.add('tafelda', 'knoepfe'); for (const e of E.querySelectorAll('.pop')) { da(e); for (const a of e.getAnimations()) try { a.finish(); } catch (x) { } } $('e-sz').textContent = zahl(G.stars); $('e-uz').textContent = zeit(G.time); herzWeg(); if (G.neuHerz) reihe(1); if (document.body.classList.contains('tastatur')) UI.start(); if (G.ringNeu) magnetFeier();
  }
  async function feier() {
    const n = ++lauf, weg = () => n !== lauf || UI.cur !== 'erg', farben = [...GEM[G.L.D.gem], '#ffe14a', '#fff'], g = $('e-g'); fertig = false; seit = performance.now(); $('e-sz').textContent = '0'; $('e-uz').textContent = '0:00';
    await Promise.race([$('e-gb').decode().catch(() => { }), warte(700)]); if (weg()) return; gross(g, 2100, .74); Sound.play('item'); await warte(330); if (weg()) return; knall(g, farben, 46);
    for (let i = 0; i < 8; i++) { funkeln(g, 4); await warte(140); if (weg()) return; } await warte(360); if (weg()) return; E.classList.add('tafelda'); Sound.play('land'); await warte(330); if (weg()) return;
    da($('e-s')); await warte(200); const spr = setInterval(() => { if (weg() || !G.stars) return; spruehen($('e-si')); }, 45); await zaehlen(n, G.stars, Math.min(1200, 300 + G.stars * 14), w => { $('e-sz').textContent = zahl(w); }); clearInterval(spr); if (weg()) return; if (G.stars) Sound.play('trick');
    for (const e of [...$('e-d').children]) { await warte(190); if (weg()) return; da(e); if (e.classList.contains('hat')) { Sound.play('star'); funkeln(e, 5); } else Sound.play('pop'); } await warte(260); if (weg()) return;
    da($('e-u')); await warte(160); await zaehlen(n, Math.floor(G.time), 650, w => { $('e-uz').textContent = zeit(w); }); if (weg()) return; await warte(180); if (weg()) return;
    da($('e-m')); Sound.play('check'); await warte(200); if (weg()) return; knall($('e-m'), ['#ffe14a', '#fff', MEDAL[G.med][1]], 18); if (!$('e-r').hidden) { await warte(240); if (weg()) return; da($('e-r')); Sound.play('trick'); funkeln($('e-r'), 6); } if (G.platz === 1) { await warte(280); if (weg()) return; da($('e-p')); Sound.play('trick'); funkeln($('e-p'), 6); } await warte(380); if (weg()) return;
    if (G.neuHerz) { setTimeout(() => weg() || knall($('e-h'), ['#ff4560', '#ff9aac', '#fff'], 40), 230); await herzFlug(weg); if (weg()) return; }
    ende(); Sound.play('pop');
  }
  Object.assign(UI, {
    // Sieben Reisewelten, sieben Kristalle. In der Burg feiern wir alle zusammen.
    sonnenkreis(c, x, y, s, t = 0) {
      put(c, 'ypokal', x, y, 0, 1.95 * s);
      for (let i = 0; i < GEM.length; i++) {
        const a = i * TAU / GEM.length + t, X = x + s * 122 * Math.cos(a), Y = y + s * 122 * Math.sin(a);
        glow(c, X, Y, s * 59, GEM[i][0], .85);
        put(c, 'gem', X, Y, i, 1.04 * s);
      }
    },
    siegLaden() {
      if (G.id !== 'boss') new Image().src = bild(`kristall_${G.L.D.gem}`);
      new Image().src = bild('halbherz');
    },      // schon beim Zieleinlauf holen
    result() {
      const D = G.L.D, it = G.items.filter(Boolean).length, md = MEDAL[G.med];
      if (G.id === 'boss') {
        const cv = mk(512, 448);
        this.sonnenkreis(cv.getContext('2d'), 256, 224, 1.5);
        $('e-gb').src = cv.toDataURL();
      } else $('e-gb').src = bild(`kristall_${D.gem}`);
      $('e-h').src = bild('halbherz'); $('hud').classList.remove('sieg'); $('e-si').replaceChildren(this.sternBild(160)); $('e-ui').replaceChildren(this.sym('yuhr', 0, 90)); $('e-m').replaceChildren(this.sym('ymed', G.med, 150)); $('e-pi').replaceChildren(this.sym('ypokal', 0, 80)); $('e-pz').textContent = zahl(G.punkte); $('e-zu').textContent = G.zuschlag ? `+${G.zuschlag} ${GR().n}` : '';
      $('e-d').replaceChildren(...[0, 1, 2].map(i => { const s = this.sym(D.item, 0, 90); s.className = 'pop' + (G.items[i] ? ' hat' : ''); return s; })); $('e-wer').replaceChildren(...(G.tausch ? [this.gesicht(G.P[0].who)] : []));
      $('e-r').hidden = G.id === 'boss'; if (G.id !== 'boss') { $('e-ri').replaceChildren(this.ringSym(90)); $('e-rz').textContent = `${ringZahl(ringMaske(G.L))}/${G.L.ringe.length}`; }
      $('e-h').hidden = true; $('e-p').hidden = G.platz !== 1; $('e-t').textContent = `${G.tausch ? NAMES[G.P[0].who] + ': ' : ''}${G.id === 'boss' ? 'Grummel besiegt!' : 'Kristall gerettet!'} ${G.stars} Sterne, ${it} von 3 ${D.itemName}, Zeit ${zeit(G.time)}, ${md[0]}medaille, ${zahl(G.punkte)} Punkte${G.id === 'boss' ? '' : `, ${ringZahl(ringMaske(G.L))} von ${G.L.ringe.length} Windringen`}${G.ringNeu ? ', der Sternenmagnet gehört euch für immer' : ''}${G.neuHerz ? ', ein halbes Herz mehr für immer' : ''}`;
      E.classList.remove('tafelda', 'knoepfe'); for (const e of E.querySelectorAll('.pop')) e.classList.remove('da'); T = []; this.ergZeigen(1); ruhig() ? ende() : feier();
    },
    ergZeigen(neuesBild) { $('e-ki').replaceChildren(this.sternBild(110)); kaufZahl(); this.show('erg'); if (!F.an) { F.an = 1; F.zeit = 0; requestAnimationFrame(malen); } if (!neuesBild) ende(); },
    ergTipp() { // antippen: gleich zum fertigen Bild springen; wer am Ziel noch springt, überspringt nicht aus Versehen
      if (fertig) return performance.now() > sperre; if (performance.now() - seit > 1600) { ende(); sperre = performance.now() + 450; } return false;
    }
  });
  E.addEventListener('pointerdown', () => { if (!fertig) UI.ergTipp(); });
}
