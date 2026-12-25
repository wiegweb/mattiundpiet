// Offline-Speicher: legt das ganze Spiel auf dem Gerät ab. Die Liste (Datei → Prüfsumme) schreibt offline.py.
// Eine neue Fassung wird erst benutzt, wenn alle Dateien vollständig da sind; geladen wird nur, was sich geändert hat.
const LISTE = {
"art.js": "93100244db19630f",
"atlas.js": "0e17602f03202cdf",
"bg/atl1_0.webp": "06c454c13b2fcc74",
"bg/atl1_1.webp": "8507f62e46d87a53",
"bg/atl2_0.webp": "0404b69ee870341c",
"bg/boss1_0.webp": "b5114e6a19bc586b",
"bg/boss2_0.webp": "59979b0cf13b98b6",
"bg/dus1_0.webp": "4bcb5ea6d4a02d45",
"bg/dus1_1.webp": "5a1980fec5d51afb",
"bg/dus2_0.webp": "008f6cdbee564cb3",
"bg/dus2_1.webp": "98ed7021c4f53b1a",
"bg/lan1_0.webp": "b39329ae7d76732e",
"bg/lan1_1.webp": "8bc53e9d3bc67328",
"bg/lan2_0.webp": "ea4ee93f870b30e8",
"bg/lan2_1.webp": "51909f277c83327e",
"bg/lan3_0.webp": "6d204374bac71009",
"bg/lan3_1.webp": "116031f1533cb480",
"bg/ost1_0.webp": "2957e05145c735df",
"bg/ost1_1.webp": "cf01e9b7b8c50fc0",
"bg/ost2_0.webp": "90f5a20c876300b5",
"bg/post_atl.webp": "99730a02cd6d18bb",
"bg/post_boss.webp": "220005470f449e4f",
"bg/post_dus.webp": "3a6635eb0609c9ce",
"bg/post_ende.webp": "5c2ae2726fa9b09c",
"bg/post_lan.webp": "7813822f76db39dc",
"bg/post_ost.webp": "466aa07d114ad550",
"bg/post_tha.webp": "73a9d47ac22038f2",
"bg/t_asche.webp": "fa4913a4e47912e0",
"bg/t_erde.webp": "1977a34afdf0efee",
"bg/t_kai.webp": "1398d90edb9da2a4",
"bg/t_lava.webp": "7d05d88d44c22a95",
"bg/t_sand.webp": "afae887cd6068c3f",
"bg/t_steg.webp": "e84edf84e042b4b1",
"bg/t_watt.webp": "395bea48b7a1a110",
"bg/t_wolke.webp": "7129deab22a81928",
"bg/tha1_0.webp": "7416ef9e5a85bafa",
"bg/tha1_1.webp": "3b982b3c5d121b3c",
"bg/tha2_0.webp": "6b8ad7f6faa032db",
"bg/tha2_1.webp": "c347f7874efa4f7b",
"bg/tha3_0.webp": "4e453797bd8f4daa",
"bg/tha3_1.webp": "6729d47d5a991f59",
"bg/titel_h0.webp": "7499187f0424d145",
"bg/titel_h1.webp": "82863bc57f2a4afa",
"bg/titel_h2.webp": "455c294031a51fc6",
"bg/titel_h3.webp": "44744c2ae323698f",
"bg/titel_hr.webp": "4db11bc89a2e2a07",
"bg/titel_q0.webp": "e46c6c606bdc9c5a",
"bg/titel_q1.webp": "ec6b89790946799a",
"bg/titel_q2.webp": "fdf7c5592d5c1d78",
"bg/titel_q3.webp": "7ce3dae4329665a7",
"bg/titel_qr.webp": "5cb30bd9b9319f1f",
"bonus.js": "4b49046296dcd3bd",
"core.js": "afdc1a0dff6acb52",
"feinde.js": "ad5cb1a7ad80ba08",
"fig/bande.webp": "a6d00f5acfd7982e",
"fig/captain.webp": "727450ac69ce10ad",
"fig/grummel.webp": "b888bb956624f140",
"fig/matti_batman.webp": "47d0ba6132ef276f",
"fig/matti_hero.webp": "9a5e95a842be18dd",
"fig/matti_knight.webp": "4d098b14d9517bdd",
"fig/matti_ninja.webp": "e350b95c73286fdd",
"fig/matti_none.webp": "6cad4973e1c4a232",
"fig/matti_pirate.webp": "1928774bf2e96744",
"fig/p_atl.webp": "a71e80f44b944483",
"fig/p_boss.webp": "17dd43ebd7aae322",
"fig/p_bunker.webp": "aa2dfb40e61fa4a6",
"fig/p_code.webp": "8ae59ee50477583d",
"fig/p_common.webp": "4c1ff8ee04afa49b",
"fig/p_croc.webp": "f38234aa7d7938f0",
"fig/p_dus.webp": "bf0c019269ed75ae",
"fig/p_edel.webp": "d736ad53bed127d9",
"fig/p_feind.webp": "bfa5c6deada2ae04",
"fig/p_lan.webp": "55609391d5844354",
"fig/p_neu.webp": "8d321eec8664deb5",
"fig/p_ost.webp": "9042bb411c09c4dc",
"fig/p_strand.webp": "64c253aed4bcf9d8",
"fig/p_tha.webp": "f6006897d31c882b",
"fig/p_tier.webp": "443c314ccd66c85b",
"fig/piet_hero.webp": "ff3fdbffd3d096a8",
"fig/piet_knight.webp": "2eea3b1d54bec97b",
"fig/piet_ninja.webp": "3755186da1565da8",
"fig/piet_none.webp": "402111d46c5d3e83",
"fig/piet_pirate.webp": "ccac4b8ffb88bb88",
"fig/portrait.webp": "475be6b5ef0384dc",
"fig/tricks_matti_batman.webp": "73a74a2889323106",
"fig/tricks_matti_hero.webp": "ecd7491a8659a911",
"fig/tricks_matti_knight.webp": "58cb8d3989275c06",
"fig/tricks_matti_ninja.webp": "13d2926cc90e576d",
"fig/tricks_matti_none.webp": "bb9e669921b251e9",
"fig/tricks_matti_pirate.webp": "e4e95ae77cbe59c5",
"fig/tricks_piet_hero.webp": "ea4827b3aaf8ddc6",
"fig/tricks_piet_knight.webp": "05aa5b3c04811aa0",
"fig/tricks_piet_ninja.webp": "77058d0028cc7554",
"fig/tricks_piet_none.webp": "53a4180666b47ff7",
"fig/tricks_piet_pirate.webp": "e3edbf8469d8794a",
"fig/vorschau.webp": "2e0fc2403477883f",
"fig/wesen.webp": "0638850436742185",
"fonts/barlow-condensed-latin-700-normal.woff2": "3787a5a419171630",
"fonts/barlow-condensed-latin-800-italic.woff2": "59b48100622b2dea",
"fonts/barlow-condensed-latin-900-italic.woff2": "b58672f4b4057243",
"game.js": "5bd6ceaf0bfb9ee7",
"icon-192.png": "97aa192f86d3aedb",
"icon-512.png": "64e1e3183b20a7cb",
"index.html": "59820ad110a6894b",
"levels.js": "f0ee2caa5cbb05a4",
"manifest.webmanifest": "0cdbb7313ab57ae9",
"mehr.js": "1f76f9bf117d4352",
"offline.js": "1e6d0b033ffbcc57",
"props.js": "8e9a5fe85adbb572",
"strand.js": "08fd3be1b05f0234",
"style.css": "7195218cfb8ff1b0",
"thai.js": "a250124ac74e42ce",
"ui.js": "2972073c5a301747",
"wesen.js": "a929f7b2b161b7b6",
"world.js": "aa77728363e71432"
};
const LAGER = 'mattiundpiet', DATEIEN = Object.keys(LISTE), basis = new URL('./', self.location).href, schluessel = d => `${basis}${d}?h=${LISTE[d]}`;

async function pruefsumme(buf) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16); }
async function holen(lager, d) {
  const k = schluessel(d); if (await lager.match(k)) return;
  const a = await fetch(basis + d, { cache: 'no-cache' }); if (!a.ok) throw Error(d + ': ' + a.status);
  const buf = await a.arrayBuffer(); if (await pruefsumme(buf) !== LISTE[d]) throw Error(d + ': andere Fassung');      // Server liefert noch die alte Datei: später noch einmal
  await lager.put(k, new Response(buf, { headers: { 'Content-Type': a.headers.get('Content-Type') || 'application/octet-stream' } }));
}
async function melden(m) { for (const c of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) c.postMessage(m); }

self.addEventListener('install', e => e.waitUntil((async () => {
  const lager = await caches.open(LAGER), rest = [...DATEIEN]; let fertig = 0;
  await Promise.all(Array.from({ length: 5 }, async () => { while (rest.length) { await holen(lager, rest.shift()); fertig++; if (fertig % 4 === 0) melden({ laden: fertig / DATEIEN.length }); } }));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const lager = await caches.open(LAGER), gut = new Set(DATEIEN.map(schluessel));
  for (const r of await lager.keys()) if (!gut.has(r.url)) await lager.delete(r);
  await self.clients.claim(); melden({ bereit: 1 });
})()));
self.addEventListener('message', e => { if (e.data === 'jetzt') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(basis)) return;
  const d = decodeURIComponent(u.href.slice(basis.length).split(/[?#]/)[0]) || 'index.html'; if (!LISTE[d]) return;
  e.respondWith((async () => { const lager = await caches.open(LAGER); return await lager.match(schluessel(d)) || fetch(e.request); })());
});
