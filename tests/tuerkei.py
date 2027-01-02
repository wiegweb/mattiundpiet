"""Lokaler Integrationstest mit Python, Playwright und Chromium. Keine echten Spielstände."""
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
a = sync_playwright().start()
b = a.chromium.launch(executable_path=shutil.which('chromium'))
p = b.new_page(viewport={'width':1024, 'height':768}, has_touch=True, service_workers='block')
errors = []
p.on('pageerror', lambda e: errors.append(e.stack))
p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
p.goto('http://127.0.0.1:%s' % server.server_port)
p.wait_for_timeout(450)
ev = p.evaluate
p.wait_for_function("UI.cur==='title'")
ev("UI.load('tur')")
p.wait_for_function("G.st==='play' && G.id==='tur'")
ev("""()=>{
  G.skip=G.paused=true;
  globalThis.neu=(g,two=false)=>{Save.d=Save.neu();Save.d.two=two;Save.d.grade={matti:g,piet:g};startLevel('tur');G.st='play';G.skip=G.paused=true;UI.hudInit();UI.hud();};
  globalThis.lauf=(n,r=1,l=0)=>{for(let i=0;i<n;i++){for(const p of G.P){p.pad.r=r;p.pad.l=l;p.pad.jp+=1/60;p.pad.sp+=1/60}G.fr++;sim(1/60)}};
  globalThis.hin=(x,y)=>{for(const q of Input.pads)Object.assign(q,{l:0,r:0,d:0,j:0,s:0,jp:9,sp:9});G.P.forEach((p,i)=>Object.assign(p,{bahn:null,bahnz:0,schwebt:0,wellenflug:0,nachrutsch:0,bub:null,ko:0,hurt:0,hp:3,x:x-i*70,y:y??G.L.raw(x-i*70),vx:0,vy:0,gr:true,on:null,dash:0,px:undefined}));camSnap();};
}""")
# Jede Bahn bringt ein und zwei Kinder auf allen Stufen ohne Sturz auf festen Boden, auch mit Gegensteuern.
bahnen=ev("""()=>{
  const out=[];
  for(const g of [0,3]) for(const two of [false,true]) for(const gegen of [0,1]){
    neu(g,two); G.L.ents=G.L.ents.filter(e=>['tbahn','tturm'].includes(e.type));
    for(const b of G.L.tur.bahnen){
      hin(b.X[0]-(b.art==='lift'?0:60),b.Y[0]-4); if(b.art==='wal') G.P.forEach(p=>Tuerkei.start(p,b)); let drin=0,n=0;
      for(;n<1200;n++){const q=gegen&&G.P.every(p=>p.bahn||p.schwebt>0); lauf(1,b.art==='lift'||q||drin&&gegen?0:1,q&&b.art!=='lift'?1:0); drin||=!!G.P[0].bahn;
        if(G.P.some(p=>p.bub||!Number.isFinite(p.x+p.y))) throw Error('Sturz '+[b.name||b.art,g,two,gegen,G.P.map(p=>Math.round(p.x-b.X[0]))]);
        if(drin&&G.P.every(p=>!p.bahn&&!(p.schwebt>0)&&p.gr))break;}
      if(n>=1200) throw Error('hängt '+[b.name||b.art,g,two,gegen]);
      lauf(150); if(G.P.some(p=>p.bach&&!p.bahn)) throw Error('bleibt sitzen '+[b.name||b.art,g,two]);
      out.push(n);
    }
  }
  return out;
}""")
print('Fahrten',len(bahnen),'längste',max(bahnen)/60,'s')
# Rutschentürme: eine Richtung halten genügt, am Pfosten schwingt man herum. Erst die untere, danach die obere Rutsche, niemand fällt herunter.
assert ev("""()=>{
  neu(0); const R=G.L.tur.bahnen.filter(b=>b.rutsche);
  const fahrt=(x,y,r)=>{ hin(x,y); const p=G.P[0]; for(let i=0;i<560;i++){lauf(1,r>0?1:0,r<0?1:0); if(p.bub) throw Error('Sturz am Turm'); if(p.bahn) return p.bahn.b;} throw Error('Einstieg '+[x,Math.round(y-p.y),r]); };
  for(const q of G.L.tur.gitter){ const A=R.filter(b=>Math.abs(b.X[0]-q.x)<20), nur=A.length===1;
    for(const b of A){ if(fahrt(q.l-80,q.y,1)!==b) throw Error('falsche Rutsche '+b.name); b.fertig=1; }
    for(const b of A) b.fertig=0;
    if(fahrt(q.l+60,q.y-301,-1)!==A[0]) throw Error('nach links');       // auch links halten führt ans Ziel
    if(fahrt(q.x-40,q.y,1)!==A[0]) throw Error('unter der Treppe');      // wer an der Treppe vorbeigesprungen ist, kommt zurück
  }
  return G.L.tur.gitter.length===4 && !G.L.tur.bahnen.some(b=>b.art==='lift');
}""")
# Der große Turm: Tritt für Tritt bis aufs Dach und weiter zu den Wolken, auf jeder Stufe
for g in [0,3]:
    ev("g=>neu(g)",g)
    weg=ev("""()=>{const out=[],p=G.P[0],L=G.L; G.P.forEach(q=>q.fort=0); G.skip=true;
 const T=()=>{G.t+=1/60; for(const q of L.plats){ if(q.T&&q.ax!==undefined){const s=clamp(Math.sin(TAU*(G.t/q.T+(q.ph||0))),-1,1),ox=q.x,oy=q.y;q.x=q.x0+q.ax*s;q.y=q.y0-q.ay*(s+1)/2;q.dx=q.x-ox;q.dy=q.y-oy} if(q.kind==='puff'){const u=((G.t/q.T+(q.ph||0))%1+1)%1;q.sol=u<.68;q.warn=u>.5&&u<.68}} p.pad.jp+=1/60;p.pad.sp+=1/60; stepPlayer(p,1/60); for(const e of G.act) if(e.type==='tmarkise'||e.type==='tdach'||e.type==='tschirm'||e.type==='tpudding'||e.type==='ttoaster') E[e.type].u(e,1/60)};
 const umg=x=>{G.near=L.plats.filter(q=>q.x<x+1600&&q.x+q.w>x-1600);G.act=L.ents.filter(e=>Math.abs(e.x-x)<1600);G.solid=[];G.sper=[]};
 const sprung=(A,B)=>{ for(const t0 of [0,.7,1.5,2.3,3.1]) for(const u of [.5,.12,.88]) for(const d of [0,1]) for(const dj of [99,24,16]) { G.t=t0; for(const q of Input.pads)Object.assign(q,{l:0,r:0,d:0,j:1,s:0,jp:9,sp:9}); T(); if(A.kind==='puff'&&!A.sol)continue; Object.assign(p,{bahn:null,bahnz:0,bub:null,ko:0,hurt:0,vx:0,vy:0,x:A.x+A.w*u,y:A.y,on:A.boden?null:A,gr:true,dj:true,bach:false,glitt:null,nachrutsch:0,schwebt:0,dash:0,hp:3}); umg(p.x); p.pad.jp=0; const Z=()=>B.x+B.w/2; for(let i=0;i<130;i++){ const dx=Z()-p.x; if(d||i>8){p.pad.r=dx>25?1:0;p.pad.l=dx<-25?1:0} if(i===dj)p.pad.jp=0; T(); if(p.on===B&&p.gr)return [t0,u,d,dj]; if(i>6&&p.gr&&p.on!==B)break; if(p.bub)break } } return null};
 const Z=L.tur.bahnen[0].X[0], O=L.plats.find(q=>q.oma), t=L.plats.filter(q=>!q.oma&&(q.bild&&q.x0>Z-1060&&q.x0<Z+360&&600-q.y0>100||q.w===808&&q.kind==='unsichtbar'||q.kind==='wolke'||q.kind==='puff'&&!q.bild)).filter(q=>q.x0>Z-1840&&q.x0<Z+560).sort((a,b)=>b.y0-a.y0); const boden={boden:1,x:t[0].x0-200,w:500,y:600};
 const name=q=>q.boden?'boden':(q.bild||q.kind)+Math.round(600-q.y0)+'@'+Math.round(q.x0+q.w/2); const err=new Set([boden]); for(let k=0;k<3;k++) for(const B of t) if(!err.has(B)) for(const A of [...err].filter(a=>a.y-B.y<420&&a.y-B.y>-60).sort((a,b)=>a.y-b.y)){const g=sprung(A,B); if(g){err.add(B);out.push(name(A)+' -> '+name(B)+' '+g);break}}
 out.push('NICHT: '+t.filter(q=>!err.has(q)).map(name));
 // Omas Korb erscheint erst nach einem Absturz vom Gurt. Der Aufstieg oben ist deshalb ohne ihn geprüft.
 const e=L.ents.find(e=>e.type==='turmbau'), gurt=t.find(q=>q.bild==='tgurt'), steht=(x,y,on)=>{Object.assign(p,{x,y,on,gr:true,vx:0,vy:0,bub:null}); E.turmbau.u(e,1/60); return !O.gone}, u=O.x0+O.w/2;
 const korb=[steht(u,600,null), steht(gurt.x+gurt.w/2,gurt.y,gurt), steht(u,600,null)];
 korb.push(!!sprung({boden:1,x:u-250,w:500,y:600},O), !!sprung(O,gurt)); return [korb,...out]}""")
    assert weg[-1]=='NICHT: ', weg[-1]
    assert weg[0]==[False,False,True,True,True], ('Omas Korb',weg[0])
print('Turm und Wolken OK')
# Auf Leicht führt unten ein Weg am Turm vorbei, auf Schwer nicht. Schirme tragen auf Leicht ohne zweiten Sprung.
assert ev("[0,1,2,3].map(g=>{neu(g);const z=G.L.tur.bahnen[0].X[0];return G.L.plats.filter(q=>q.x0>z+200&&q.x0<z+2300&&600-q.y0<60).length>=6})")==[True,True,False,False]
assert ev("""()=>{
  neu(0); const U=G.L.ents.filter(e=>e.type==='tschirm'&&!e.an), g=G.L.gaps.find(g=>U[0].x>g.x0&&U[0].x<g.x1), p=G.P[0];
  hin(g.x0-300); for(let i=0;i<700&&p.x<g.x1+100;i++){if(p.gr&&G.L.raw(p.x+90)>1e6&&p.pad.jp>.2){p.pad.jp=0;p.pad.j=1} lauf(1); if(p.bub)return false;} return p.x>=g.x1;
}""")
# Hamam: Anlauf, auf dem nassen Stein rutschen, am Rand abspringen: Ziel in Metern geschafft
assert ev("""()=>{
  neu(1); return G.L.plats.filter(q=>q.glatt).every(q=>{ hin(q.x-420); const p=G.P[0]; let m=0;
    for(let i=0;i<500;i++){ if(!m&&p.x>q.x-150&&p.gr){p.pad.jp=0;p.pad.j=1;m=1} if(p.glitt&&p.x>q.x+q.w-20)p.pad.jp=0; const w=p.weite; lauf(1); if(w&&!p.weite) return (p.x-w.x)/40>=q.ziel*.85; } return false; });
}""")
# Aufguss: dreimal an den Eimer, der Dampf trägt jedes Mal höher, alle Sterne sind erreichbar
guss=ev("""()=>{ neu(1); const e=G.L.ents.find(e=>e.type==='tguss'), h=[]; for(let k=0;k<3;k++){ hin(e.x-128); lauf(36,0); hin(e.x); let m=0; for(let i=0;i<200;i++){const x=Math.sin(i/9)*70, p=G.P[0]; p.pad.r=p.x<e.x+x-8?1:0; p.pad.l=p.x>e.x+x+8?1:0; lauf(1,p.pad.r,p.pad.l); m=Math.max(m,e.y-p.y);} h.push(Math.round(m)); } const p=G.P[0]; let regal=false; hin(e.x-128); lauf(36,0); hin(e.x); for(let i=0;i<160&&!regal;i++){ lauf(1,0,p.y<e.y-440?1:0); regal=p.on?.bild==='tbrett'; } return [h,e.n,e.st.length,regal]; }""")
print('Aufguss',guss); assert guss[1]==3 and guss[0][0]<guss[0][1]<guss[0][2] and guss[2]<=4 and guss[3]
# Räume liegen in der Reihenfolge Buffet, Hamam, Sauna; der Rutschenpark beginnt gleich dahinter
assert ev("""()=>{ const R=G.L.ents.filter(e=>e.type==='traum').sort((a,b)=>a.ox-b.ox), s=R.at(-1); return R.map(r=>r.bild).join()==='halle,hamam,sauna' && Math.abs(R[1].ox+R[1].br-s.ox)<2 && G.L.tur.bahnen[1].X[0]-(s.ox+s.br)<2000; }""")
# Bonus: der Teppich fliegt, der Himmel ist da
ev("Save.d=Save.neu();UI.load('tur',true)")
p.wait_for_function("G.st==='play' && !!G.bonus",timeout=20000)
assert ev("(G.skip=G.paused=true, !!IMG.b_tur5 && G.L.zones.some(z=>z.teppich))")
assert ev("""()=>{const p=G.P[0];for(let i=0;i<2400&&G.st==='play';i++){p.pad.r=1;p.pad.j=p.y>150?1:0;if(p.pad.j&&p.pad.jp>1)p.pad.jp=0;G.fr++;p.pad.jp+=1/60;sim(1/60)}return G.st}""")=='win'
assert not errors,errors
print('Türkei OK')
b.close(); a.stop(); server.shutdown()
