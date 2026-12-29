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
p.locator("#b-startbild").click()
ev = p.evaluate
p.wait_for_function("UI.cur==='title'")
def close():
    print('page errors:',errors[:2])
    b.close()
    a.stop()
    server.shutdown()
def load(k,bonus=False):
    ev("([k,bonus])=>{G.skip=false;UI.load(k,bonus)}",[k,bonus])
    p.wait_for_function("G.st==='play' && G.id==='%s' && !!G.bonus===%s"%(k,str(bonus).lower()),timeout=25000)
    ev("G.skip=G.paused=true")


load('boss')
ev("""()=>{
  window.pruefe=(ok,fall)=>{if(!ok) throw Error(fall+' '+G.boss?.st+' '+G.boss?.hp)};
  window.neu=(grade=1,two=false,wechsel=false)=>{
    Save.d=Save.neu();
    Object.assign(Save.d,{two,wechsel,hero:grade%2?'piet':'matti'});
    Save.d.grade.matti=Save.d.grade.piet=grade;
    startLevel('boss'); G.st='play'; G.skip=G.paused=true; UI.hudInit(); UI.hud();
    return G.P[0];
  };
  window.ticks=(n=1)=>{
    for(let i=0;i<n;i++) {
      G.fr++;
      if(G.blende) blendeSchritt(1/120); else sim(1/120);
      for(const p of G.P) p.pad.jp+=1/120;
    }
  };
  window.bis=(fn,sek=15)=>{
    for(let i=0;i<sek*120;i++){ if(fn())return; ticks() }
    throw Error('Zeit abgelaufen '+fn+' '+G.boss?.st+' '+G.st);
  };
  window.setze=(p,x)=>{
    const y=G.L.raw(x);
    hinstellen(p,x,y); Object.assign(p,{safe:{x,y},gr:true}); camSnap();
  };
  window.springe=p=>{p.pad.j=1;p.pad.jp=0};
  window.vorkampf=(p)=>{
    const a=G.L.zones.find(z=>z.mode==='boss');
    setze(p,a.x+100); ticks();
    pruefe(!G.boss.finale && G.wallL===a.x+40,'Erste Arena');
    return a;
  };
  window.flucht=p=>{
    // Hier wird die Trefferposition hergestellt. Der Sprung läuft über die Physik.
    const b=G.boss;
    Object.assign(b,{hp:2,st:'dizzy',t:0,y:b.gy});
    setze(p,b.x); springe(p); ticks(90);
    pruefe(b.st==='flucht' && b.hp===1 && !G.wallL && !G.wallR && G.st==='play','Flucht');
  };
}""")
ev("""()=>{
  const p=neu(1,true), q=G.P[1], a=vorkampf(q);
  ticks(160); pruefe(!p.bub && p.x>=G.wallL,'Bruder in Arena holen');
  flucht(q); ticks(180);
  pruefe(G.boss.x>q.x && G.boss.x<G.cam.x+VW && a.mode==='foot','Sichtbare Flucht '+[G.boss.x,q.x,G.cam.x,VW,a.mode]);
  setze(q,G.L.bossX+40); ticks(170);
  pruefe(!p.bub && G.boss.finale && G.boss.hp===GR().bossherz,'Koop im Finale');
  setze(p,G.L.bossX+650); setze(q,p.x);
  bis(()=>G.boss.stern);
  render(0);
  for(const kind of G.P){setze(kind,G.boss.stern.x); springe(kind)}
  ticks(160);
  pruefe(G.boss.hp===GR().bossherz-1,'Zwei Sprünge kosten nur ein Herz');
}""")
print('Koop, Flucht und Doppeltreffer OK')
ev("""()=>{
  let p=neu(), a=vorkampf(p);
  G.boss.hp=3; zurFahne(G.L.checks[0]); ticks(260);
  pruefe(!G.boss && !G.wallL,'Rückkehr zur Fahne');
  setze(p,a.x+90); ticks(); pruefe(G.boss.hp===3,'Erste Herzen');
  flucht(p); zurFahne(G.L.checks[0]); ticks(260);
  setze(p,a.x+90); ticks(); pruefe(!G.wallL && G.boss.st==='flucht','Kein Rückkampf');
  setze(p,G.L.bossX+40); ticks(); G.boss.hp=2;
  zurFahne(G.L.checks.at(-1)); ticks(260);
  setze(p,G.L.bossX+40); ticks(); pruefe(G.boss.hp===2 && G.boss.finale,'Finale Herzen');
  p=neu(1,false,true); a=vorkampf(p); flucht(p); wechseln(p); ticks(100);
  const q=G.P[0]; pruefe(q!==p && !G.L.flucht,'Zweites Kind');
  vorkampf(q); G.boss.hp=3; wechseln(q); ticks(100);
  pruefe(G.P[0]===p && G.boss.st==='flucht','Eigene Verfolgung');
  wechseln(p); ticks(100);
  pruefe(G.P[0]===q && G.boss.hp===3 && !G.boss.finale,'Eigene Arena');
  neu(); pruefe(!G.L.flucht && !G.wallL && !G.boss,'Neustart');
}""")
print('Fahnen, Wechsel und Neustart OK')
for grade in range(4):
    ev("""grade=>{
      const p=neu(grade);
      setze(p,G.L.bossX+80); ticks();
      const b=G.boss;
      bis(()=>b.stern);
      bis(()=>p.hp<HPM(p)); pruefe(b.hp===b.max,'Bodenwelle');
      bis(()=>b.st==='laden');
      // Ab hier nur noch links, rechts und springen. Keine Positionen setzen
      // und kein Ausrüstungsbonus. Selbst Superschwer bleibt so schaffbar.
      for(let f=0;f<120*90 && b.hp>0 && !p.ko;f++){
        const d=(b.st==='stern' && b.stern) ? b.stern.x-p.x : 0;
        p.pad.r=+(d>25); p.pad.l=+(d< -25);
        const welle=b.wellen?.some(w=>!w.dead && (p.x-w.x)*w.f>0 && (p.x-w.x)*w.f<140);
        if(p.gr && (welle || b.st==='stern' && b.stern && Math.abs(d)<156)) springe(p);
        ticks();
      }
      pruefe(b.st==='sad','Besiegt'); bis(()=>G.st==='win');
      pruefe(!!Save.d.done.boss && G.bgB==='boss2','Sieg');
    }""", grade)
print('Bodenwellen, Rückschlag und Sieg auf allen Stufen OK')
close()
assert not errors, errors
