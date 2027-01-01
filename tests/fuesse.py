"""Füße auf dem Boden: In jeder Bodenhaltung jedes Kostüms liegt der tiefste Bildpunkt 0 bis 4 Einheiten unter der Bodenlinie."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import threading
import shutil
from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(Path(__file__).resolve().parents[1]), **kwargs)

    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
pw = sync_playwright().start()
b = pw.chromium.launch(executable_path=shutil.which('chromium'))
p = b.new_page(viewport={'width':1024, 'height':768}, has_touch=True, service_workers='block')
errors = []
p.on('pageerror', lambda e: errors.append(e.stack))
p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
p.goto('http://127.0.0.1:%s' % server.server_port)
p.wait_for_timeout(450)
ev = p.evaluate
p.wait_for_function("UI.cur==='title'")
ev("""()=>{window.MESS=(w,o)=>{const Z=4,cv=document.createElement('canvas');cv.width=1400;cv.height=1100;const c=cv.getContext('2d',{willReadFrequently:true});
 const r={},T=ATLAS[figKey(w)];const m=(n,q)=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,1400,1100);c.setTransform(Z*SIZE[w],0,0,Z*SIZE[w],700,800);drawHero(c,w,{who:w,x:0,y:0,f:1,rot:0,tilt:0,sx:1,sy:1,t:1,ph:0,...q});const d=c.getImageData(0,500,1400,600).data;let b=null;for(let y=599;y>=0&&b===null;y--){let k=0;for(let x=0;x<1400;x++)if(d[(y*1400+x)*4+3]>150)k++;if(k>=6)b=y}r[n]=+((b+501-800)/Z).toFixed(1)};
 m('idle',{an:'idle'});if(T.idle3)m('idle3',{an:'idle',t:3.45});
 for(let i=0;i<8;i++)m('run'+i,{an:'run',ph:i/8+.01});for(let i=0;i<4;i++)m('walk'+i,{an:'walk',ph:i/4+.01});
 m('duck',{an:'duck'});m('land',{an:'land'});m('slide',{an:'slide'});m('ko',{an:'ko'});m('throw',{an:'throw'});m('dash0',{an:'dash',ph:.1});m('dash1',{an:'dash',ph:.6});
 if(T.brems0)for(const b of[.1,.3,.5])m('brems'+b,{an:'brems',br:b});if(T.wirbel0)for(let i=0;i<6;i++)m('wirbel'+i,{an:'wirbel',t:(i+.3)/26});if(T.schuss)m('schuss',{an:'schuss'});if(T.alarm)m('alarm',{an:'alarm'});
 if(T.br1){m('br0',{an:'bruell',bt:.1});m('br1',{an:'bruell',bt:.3,t:.01});m('br3',{an:'bruell',bt:.3,t:.08})}if(T.sw0)for(const b of[.05,.15,.25])m('sw'+b,{an:'schwanz',bt:b});if(T.sp0){m('sp0',{an:'strahl',t:.01});m('sp1',{an:'strahl',t:.09})}if(T.hl1)for(const b of[.05,.3,.6])m('hl'+b,{an:'helden',hl:b});
 return r}}""")
falsch = []
n = 0
for w in ('matti', 'piet'):
    for o in ev("OUTFITS.map(o=>o.id)"):
        ev("async([w,o])=>{Save.d.hat[w]=o;await loadFig(w,o)}", [w, o])
        assert ev("w=>figKey(w)", w) == w + '_' + o
        for haltung, tief in ev("w=>MESS(w)", w).items():
            n += 1
            if not 0 <= tief <= 4: falsch.append((w, o, haltung, tief))
assert not falsch, falsch
assert not errors, errors
print('OK:', n, 'Haltungen stehen auf der Linie')
b.close(); pw.stop()
