// Offline-Speicher: legt das ganze Spiel auf dem Gerät ab. Die Liste (Datei → Prüfsumme) schreibt offline.py.
// Eine neue Fassung wird erst benutzt, wenn alle Dateien vollständig da sind; geladen wird nur, was sich geändert hat.
const LISTE = {
"art.js": "8e0781c4fd8bd257",
"atlas.js": "0e17602f03202cdf",
"bg/atl1_0.webp": "ed7215f9185aa9a5",
"bg/atl1_1.webp": "7844a3354316ac82",
"bg/atl2_0.webp": "c068a6c549209523",
"bg/boss1_0.webp": "7f11c70b7b04acd2",
"bg/boss2_0.webp": "7d02278e4f034686",
"bg/dus1_0.webp": "dbd325c45ba05c1c",
"bg/dus1_1.webp": "81f723559f5d52a4",
"bg/dus2_0.webp": "98ce0c346f8c02f0",
"bg/dus2_1.webp": "d31a65e990012301",
"bg/lan1_0.webp": "78146642549f09db",
"bg/lan1_1.webp": "64b4c9775bbc5947",
"bg/lan2_0.webp": "e85ab8be605f789c",
"bg/lan2_1.webp": "0050fff37bd6df80",
"bg/lan3_0.webp": "548109b572471597",
"bg/lan3_1.webp": "a294f08a5d901d22",
"bg/ost1_0.webp": "306b91d34385c313",
"bg/ost1_1.webp": "e60ac98edc47aaf6",
"bg/ost2_0.webp": "5f5152382219d222",
"bg/post_atl.webp": "8b75853d27c957fa",
"bg/post_boss.webp": "35eb5540c94cbf16",
"bg/post_dus.webp": "6a1b6c04fca8101a",
"bg/post_ende.webp": "fbc2cbdd694676d3",
"bg/post_lan.webp": "bcf9bdbc0fcc4264",
"bg/post_ost.webp": "1f64e1163a0876ec",
"bg/post_tha.webp": "7e0025aa61887c60",
"bg/t_asche.webp": "921e878c1650ba55",
"bg/t_erde.webp": "83f1e4c36cbca1ea",
"bg/t_kai.webp": "ea7015bd070ce180",
"bg/t_lava.webp": "4983cc450e594258",
"bg/t_sand.webp": "2dbeb800e72c50d5",
"bg/t_steg.webp": "4511af07fd84c00c",
"bg/t_watt.webp": "a3a5335cb9283b52",
"bg/t_wolke.webp": "99edff1fafb03ebf",
"bg/tha1_0.webp": "54aa6e175d5e3b94",
"bg/tha1_1.webp": "9e6be027fdd2c422",
"bg/tha2_0.webp": "5cee70f5d5570294",
"bg/tha2_1.webp": "8ea918e341e72081",
"bg/tha3_0.webp": "dd94d3988ed905bc",
"bg/tha3_1.webp": "a574f8619e9a11f3",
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
"bonus.js": "9656cb6e965ef7fe",
"core.js": "d7af559b7ec2a0b6",
"feinde.js": "2bb6f244f4247e8f",
"fig/bande.webp": "21df15a0546534bc",
"fig/captain.webp": "c0ea8f6ecb57fed1",
"fig/grummel.webp": "dab196886c58928c",
"fig/lavasee.webp": "a3c6eba3c2f3e852",
"fig/matti_batman.webp": "3803fcb11b115561",
"fig/matti_hero.webp": "1bae8251b8966913",
"fig/matti_knight.webp": "838af0001c6b79a1",
"fig/matti_ninja.webp": "2301825e33dc2c07",
"fig/matti_none.webp": "bb81ac50e7b1399c",
"fig/matti_pirate.webp": "75d9b9e28af67ac1",
"fig/p_atl.webp": "b6faa5d6efb0cf1c",
"fig/p_boss.webp": "e15ca59c5cd307aa",
"fig/p_bunker.webp": "1ad23141b06e1c35",
"fig/p_code.webp": "6b3aaaaac0eeeb1a",
"fig/p_common.webp": "fc679e6d9eb1f4ea",
"fig/p_croc.webp": "f609690e2334fed1",
"fig/p_dus.webp": "198274cdab1fdd53",
"fig/p_edel.webp": "38ebbdd0b649dda2",
"fig/p_feind.webp": "b50de602e6591614",
"fig/p_jet.webp": "655fc072bb858f95",
"fig/p_lan.webp": "1857a0b1eb02ed2f",
"fig/p_lava.webp": "381e6105fae00913",
"fig/p_neu.webp": "b5888c99ac478e0b",
"fig/p_neu2.webp": "f866680f9604d4a6",
"fig/p_ost.webp": "59ff04640192f77e",
"fig/p_spritz.webp": "47fdca1b0e2e0536",
"fig/p_strand.webp": "defbc9f91a4adca8",
"fig/p_sym.webp": "17e4c5b95e7e2de5",
"fig/p_tha.webp": "c070267baa7bf859",
"fig/p_tha2.webp": "6c32d34fa7ef860d",
"fig/p_tier.webp": "dedd1428a9648cf9",
"fig/piet_hero.webp": "b7d951dabc5507a5",
"fig/piet_knight.webp": "688cec565c1f39e7",
"fig/piet_ninja.webp": "4ecad092bf82c40c",
"fig/piet_none.webp": "b8a8712d28e7d4a1",
"fig/piet_pirate.webp": "e9400054357e7d64",
"fig/tricks_matti_batman.webp": "08d7ceb97f0fdb17",
"fig/tricks_matti_hero.webp": "57bce375353f6a7e",
"fig/tricks_matti_knight.webp": "14ce5f86eeb6bd0f",
"fig/tricks_matti_ninja.webp": "ea8267d87b34492e",
"fig/tricks_matti_none.webp": "819d04dfb8814c98",
"fig/tricks_matti_pirate.webp": "06b65445017d4236",
"fig/tricks_piet_hero.webp": "8070e653178c4362",
"fig/tricks_piet_knight.webp": "f4c37c44b475e526",
"fig/tricks_piet_ninja.webp": "2d96df3a7d194795",
"fig/tricks_piet_none.webp": "a4eef78a83a8f0a9",
"fig/tricks_piet_pirate.webp": "bcdae6227512b2d2",
"fig/vorschau.webp": "2e0fc2403477883f",
"fig/wesen.webp": "5eeeeeb7df8981d4",
"fonts/barlow-condensed-latin-700-normal.woff2": "3787a5a419171630",
"fonts/barlow-condensed-latin-800-italic.woff2": "59b48100622b2dea",
"fonts/barlow-condensed-latin-900-italic.woff2": "b58672f4b4057243",
"game.js": "33ee35fdcc321271",
"icon-192.png": "ff9d56ea9d61de47",
"icon-512.png": "698f0a26726252cd",
"index.html": "0ba4571c7b4eb4f6",
"karten.js": "ce44402bd16e3482",
"levels.js": "4462f86c81f08cd9",
"manifest.webmanifest": "0cdbb7313ab57ae9",
"mehr.js": "fb76adf313dd2af4",
"offline.js": "1e6d0b033ffbcc57",
"props.js": "557cd066b57a339d",
"rekord.js": "7b2fa9deb73f2696",
"strand.js": "d8a600fbcc775bca",
"style.css": "19c450432e3ac1b2",
"thai.js": "a9d70b8149573977",
"ui.js": "b63f49221fbab483",
"wesen.js": "35093d94315c1af5",
"world.js": "27e9acab307317c6"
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
