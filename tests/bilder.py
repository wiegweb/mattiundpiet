"""Prüft die Bildbögen: jede Figur liegt vollständig in ihrem Bogen, ist sichtbar und überlappt keine andere."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

W = Path(__file__).resolve().parent.parent
text = (W / 'props.js').read_text()
def lade(name):
    return json.JSONDecoder().raw_decode(text[text.index(f'const {name} = ') + len(f'const {name} = '):])[0]
props, figuren = lade('PROPSETS'), lade('GRA')
boegen, fehler = {}, []
for satz, teile in props.items():
    for name, v in teile.items(): boegen.setdefault(f'p_{satz}', []).append((name, v[:4]))
for name, v in figuren.items(): boegen.setdefault(v[9], []).append((name, v[:4]))
for bogen, teile in boegen.items():
    pfad = W / 'fig' / f'{bogen}.webp'
    if not pfad.exists(): fehler.append(f'{bogen}: Datei fehlt'); continue
    a = np.array(Image.open(pfad).convert('RGBA'))[..., 3]; H, B = a.shape
    for name, (x, y, w, h) in teile:
        if x < 0 or y < 0 or x + w > B + 1 or y + h > H + 1: fehler.append(f'{bogen}/{name}: außerhalb des Bogens')
        elif (a[round(y):round(y + h), round(x):round(x + w)] > 60).mean() < .02: fehler.append(f'{bogen}/{name}: leer')
    for i, (n, p) in enumerate(teile):
        for m, q in teile[i + 1:]:
            bx = min(p[0] + p[2], q[0] + q[2]) - max(p[0], q[0]); by = min(p[1] + p[3], q[1] + q[3]) - max(p[1], q[1])
            if bx > 3 and by > 3 and p != q: fehler.append(f'{bogen}: {n} überlappt {m}')
# (Der Menübogen m enthält absichtlich gleiche Kopien.) Gleicher Name in zwei zugleich geladenen Sätzen einer Welt: der zweite verdrängt den ersten.
for ort in ('ost', 'dus', 'atl', 'kor', 'tur', 'lan', 'tha'):
    wo = {}
    for satz in props:
        if satz == 'a' or satz.split('_')[0] == ort:
            for name in props[satz]:
                if name in wo: fehler.append(f'{ort}: {name} in {wo[name]} und {satz}')
                wo[name] = satz
print('\n'.join(fehler) or f'OK: {sum(map(len, boegen.values()))} Bilder in {len(boegen)} Bögen'); sys.exit(bool(fehler))
