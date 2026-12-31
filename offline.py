#!/usr/bin/env python3
"""Schreibt die Dateiliste mit Prüfsummen in sw.js. Vor jeder Veröffentlichung einmal ausführen."""
import hashlib, json, pathlib, re
W = pathlib.Path(__file__).resolve().parent
ENDEN = {'.html', '.css', '.js', '.webmanifest', '.webp', '.png', '.woff2'}
L = {str(p.relative_to(W)): hashlib.sha256(p.read_bytes()).hexdigest()[:16] for p in sorted(W.rglob('*'))
     if p.is_file() and p.suffix in ENDEN and p.name != 'sw.js' and not any(t.startswith('.') for t in p.relative_to(W).parts)}
s = (W / 'sw.js').read_text(encoding='utf-8')
s, n = re.subn(r'const LISTE = \{.*?\};', lambda m: 'const LISTE = ' + json.dumps(L, indent=0, ensure_ascii=False) + ';', s, count=1, flags=re.S)
assert n == 1, 'LISTE in sw.js nicht gefunden'
v = re.search(r'game\.js(\?v=\w+)', (W / 'index.html').read_text(encoding='utf-8'))[1]
s, n = re.subn(r"const FASSUNG = '.*?';", f"const FASSUNG = '{v}';", s, count=1)
assert n == 1, 'FASSUNG in sw.js nicht gefunden'
(W / 'sw.js').write_text(s, encoding='utf-8')
print(len(L), 'Dateien,', round(sum((W / k).stat().st_size for k in L) / 1e6, 1), 'MB')
