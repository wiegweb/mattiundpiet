// Offline-Speicher: legt das ganze Spiel auf dem Gerät ab. Die Liste (Datei → Prüfsumme) schreibt offline.py.
// Eine neue Fassung wird erst benutzt, wenn alle Dateien vollständig da sind; geladen wird nur, was sich geändert hat.
const LISTE = {
"art.js": "93100244db19630f",
"atlas.js": "0e17602f03202cdf",
"bg/atl1_0.webp": "ed7215f9185aa9a5",
"bg/atl1_1.webp": "6cacfc4e4bbc19c3",
"bg/atl2_0.webp": "c068a6c549209523",
"bg/boss1_0.webp": "7f11c70b7b04acd2",
"bg/boss2_0.webp": "7d02278e4f034686",
"bg/dus1_0.webp": "dbd325c45ba05c1c",
"bg/dus1_1.webp": "8a5f4dc7ccc69413",
"bg/dus2_0.webp": "98ce0c346f8c02f0",
"bg/dus2_1.webp": "fdc42cba2820917e",
"bg/lan1_0.webp": "78146642549f09db",
"bg/lan1_1.webp": "5f12a37627af579d",
"bg/lan2_0.webp": "e85ab8be605f789c",
"bg/lan2_1.webp": "9889ceda9758516d",
"bg/lan3_0.webp": "548109b572471597",
"bg/lan3_1.webp": "e907fa5cdcfa06da",
"bg/ost1_0.webp": "306b91d34385c313",
"bg/ost1_1.webp": "2b7b51a4cbd69483",
"bg/ost2_0.webp": "5f5152382219d222",
"bg/post_atl.webp": "8b75853d27c957fa",
"bg/post_boss.webp": "35eb5540c94cbf16",
"bg/post_dus.webp": "6a1b6c04fca8101a",
"bg/post_ende.webp": "fbc2cbdd694676d3",
"bg/post_lan.webp": "bcf9bdbc0fcc4264",
"bg/post_ost.webp": "1f64e1163a0876ec",
"bg/post_tha.webp": "73a9d47ac22038f2",
"bg/t_asche.webp": "921e878c1650ba55",
"bg/t_erde.webp": "83f1e4c36cbca1ea",
"bg/t_kai.webp": "ea7015bd070ce180",
"bg/t_lava.webp": "4983cc450e594258",
"bg/t_sand.webp": "2dbeb800e72c50d5",
"bg/t_steg.webp": "4511af07fd84c00c",
"bg/t_watt.webp": "a3a5335cb9283b52",
"bg/t_wolke.webp": "99edff1fafb03ebf",
"bg/tha1_0.webp": "7416ef9e5a85bafa",
"bg/tha1_1.webp": "00151e8b60709cf1",
"bg/tha2_0.webp": "a1d3f2311b2363b3",
"bg/tha2_1.webp": "60225f3975bb6908",
"bg/tha3_0.webp": "710a33f34fb89d55",
"bg/tha3_1.webp": "de13294f47cb9cc4",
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
"fig/captain.webp": "afc38b85acb067d8",
"fig/grummel.webp": "b888bb956624f140",
"fig/matti_batman.webp": "47d0ba6132ef276f",
"fig/matti_hero.webp": "9a5e95a842be18dd",
"fig/matti_knight.webp": "4d098b14d9517bdd",
"fig/matti_ninja.webp": "e350b95c73286fdd",
"fig/matti_none.webp": "6cad4973e1c4a232",
"fig/matti_pirate.webp": "1928774bf2e96744",
"fig/p_atl.webp": "a71e80f44b944483",
"fig/p_boss.webp": "17dd43ebd7aae322",
"fig/p_bunker.webp": "59319b6981ae1a38",
"fig/p_code.webp": "8ae59ee50477583d",
"fig/p_common.webp": "4c1ff8ee04afa49b",
"fig/p_croc.webp": "f38234aa7d7938f0",
"fig/p_dus.webp": "bf0c019269ed75ae",
"fig/p_edel.webp": "d736ad53bed127d9",
"fig/p_feind.webp": "bfa5c6deada2ae04",
"fig/p_lan.webp": "55609391d5844354",
"fig/p_lava.webp": "2d35c5884fad9fb9",
"fig/p_neu.webp": "8d321eec8664deb5",
"fig/p_ost.webp": "9042bb411c09c4dc",
"fig/p_strand.webp": "55dab0dee40b22c6",
"fig/p_tha.webp": "ec3bbd69e50ebd4f",
"fig/p_tier.webp": "124bb80e694ad449",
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
"game.js": "27a10ccebe06daa1",
"icon-192.png": "97aa192f86d3aedb",
"icon-512.png": "64e1e3183b20a7cb",
"index.html": "f7b14caa1dac37a2",
"levels.js": "f0ee2caa5cbb05a4",
"manifest.webmanifest": "0cdbb7313ab57ae9",
"mehr.js": "1f76f9bf117d4352",
"offline.js": "1e6d0b033ffbcc57",
"props.js": "15c3267e3f575445",
"strand.js": "08fd3be1b05f0234",
"style.css": "7195218cfb8ff1b0",
"thai.js": "c27f9a250207732d",
"ui.js": "5b544f5d8b851a92",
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
