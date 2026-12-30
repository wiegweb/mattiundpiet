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
  // Antworten auf die Ausweichangriffe: springen, ducken, dagegenlaufen, ins Licht, unten durch, den Echten treffen.
  window.ausweichen=(p,b,d)=>{
    let ab=false; const mitte=b.arena.x+650; p.pad.d=0;
    if(b.st==='pust') d=(b.arena.x+650-(b.ks||1)*120)-p.x;
    if(b.st==='kugel') d=(b.arena.x+650-(b.ks||1)*300)-p.x;
    if(b.kug) for(const k of b.kug||[]) { const w=(p.x-k.x)*Math.sign(k.v); if(w>-50 && w<(k.hoch?230:135)) { if(k.hoch) {p.pad.d=1;d=0} else ab=true; } } 
    if(b.st==='feld') d=b.licht?b.licht.xs.map(x=>x-p.x).sort((u,v)=>Math.abs(u)-Math.abs(v))[0]:0;
    if(b.st==='huepf' && b.hop) { const h=b.hop,q=(b.t-h.t0)/(h.t1-h.t0); d=q<.12?0:(h.x1<mitte?1:-1)*300+h.x1-p.x; }
    if(b.st==='klon') { d=b.x-p.x; ab=b.t>1.6 && Math.abs(d)<120; }
    return [d,ab];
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
  // Nun im Finale über echte K.-o.-Pausen abwechseln.
  wechseln(q); ticks(100);
  setze(p,G.L.bossX+90); ticks(); G.boss.hp=2;
  const aus=k=>{k.hp=1; k.inv=0; hurt(k); bis(()=>G.P[0]!==k); ticks(100)};
  aus(p); pruefe(G.P[0]===q && !G.boss.finale && G.boss.hp===3,'Zurück im Vorkampf');
  aus(q); pruefe(G.P[0]===p && G.boss.finale && G.boss.hp===2,'Zurück im Finale');
  neu(); pruefe(!G.L.flucht && !G.wallL && !G.boss,'Neustart');
}""")
print('Fahnen, Wechsel und Neustart OK')
ev("""()=>{
  const p=neu(1,true), q=G.P[1], a=vorkampf(p), b=G.boss;
  ticks(160); setze(p,G.wallL+150); setze(q,G.wallR-150);
  p.inv=q.inv=0;
  Object.assign(b,{hp:b.max-2,st:'ouch',t:1.199});
  ticks(10);
  const w=G.L.ents.find(e=>e.verstaerkung);
  pruefe(w && G.P.every(k=>k.hp===HPM(k) && Math.abs(k.x-w.x)>200),'Verstärkung mit Abstand');
  // Der zweite Bruder springt im selben Schritt auf den Angreifer.
  setze(p,w.x); setze(q,w.x); q.gr=false; q.y=w.y-60; q.vy=220;
  ticks();
  pruefe(w.dead && p.hp===HPM(p) && q.vy<0,'Gemeinsame Gegnerabwehr');
  for(const k of G.P){k.hp=1; k.inv=0; hurt(k)}
  G.stars=10;
  Object.assign(b,{st:'mag',t:.28,c:0}); ticks(130);
  pruefe(G.stars===10 && !b.beute,'Kein Sternverlust während der K.-o.-Pause');
}""")
ev("""()=>{
  const p=neu(1,true), q=G.P[1], x=G.L.bossX;
  setze(p,x+180); setze(q,x+1150); ticks();
  const b=G.boss;
  bis(()=>b.st==='stern'); pruefe(b.f===-1,'Ziel links');
  bis(()=>b.st==='laden'); b.hp=2;
  bis(()=>b.nachwelle);
  pruefe(b.f===1 && b.wellen.length===1,'Ziel rechts und Warnung');
  render(0);
  bis(()=>b.wellen.length===2); pruefe(!b.nachwelle,'Zweite Welle');
}""")
print('Koop-Abwehr, K.-o.-Pause und Wellenwechsel OK')
for grade in range(4):
    ev("""grade=>{
      const p=neu(grade), a=vorkampf(p), b=G.boss, mitte=a.x+650;
      // Reproduzierbare Streuung der Steine. Ab hier nur noch gehen und springen.
      const zufall=Math.random;
      let seed=12345, letzte='', dir=1; const gesehen=new Set();
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      G.ft=0;
      try {
        for(let f=0;f<120*75 && b.st!=='flucht' && !p.ko;f++){
          let d=0;
          if(b.st==='zap' && b.z) d=b.z.x+(b.z.x<mitte?185:-185)-p.x;
          if(b.st==='aim' && letzte!==b.st) dir=p.x<mitte?1:-1;
          if(b.st==='aim' || b.st==='slam') d=b.x+dir*235-p.x;
          if(b.st==='dizzy') d=b.x-p.x;
          if(b.st==='mag' && letzte!==b.st) dir=p.x<mitte?-1:1;
          if(b.st==='mag') d=mitte+dir*(b.t<1.38?510:-510)-p.x;
          if(b.st==='wirbel') d=mitte-p.x;
          let ab=false; [d,ab]=ausweichen(p,b,d);
          gesehen.add(b.st);
          p.pad.r=+(d>25); p.pad.l=+(d< -25);
          const abstand=(p.x-b.x)*b.dir;
          const wirbel=b.st==='wirbel' && b.t>1.2 && abstand>0 && abstand<115+grade*18;
          const stein=G.hail.some(h=>Math.abs(p.x-h.x)<72 && p.y-h.y<140 && h.vy>0);
          const wisp=G.act.some(e=>!e.dead && e.type==='wisp' && Math.abs(p.x-e.x)<185);
          if(p.gr && (ab || b.st==='dizzy' && Math.abs(d)<165 || wirbel || stein || wisp)) springe(p);
          letzte=b.st; ticks();
          if(f===1200) pruefe(b.hp<b.max,'Erster Konter vor zehn Sekunden');
        }
        pruefe(b.st==='flucht' && b.hp===1,'Vorkampf Stufe '+grade);
      } finally { Math.random=zufall }
    }""", grade)
print('Vorkampf mit Lauf- und Sprungeingaben auf allen Stufen OK')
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
        let ab=false, d=(b.st==='stern' && b.stern) ? b.stern.x-p.x : b.st==='zap' && b.z ? b.z.x+(b.z.x<G.L.bossX+650?185:-185)-p.x : 0;
        [d,ab]=ausweichen(p,b,d); const stein=G.hail.some(h=>Math.abs(p.x-h.x)<90 && p.y-h.y<140);
        p.pad.r=+(d>25); p.pad.l=+(d< -25);
        const welle=b.wellen?.some(w=>!w.dead && (p.x-w.x)*w.f>0 && (p.x-w.x)*w.f<140);
        if(p.gr && (ab || stein || welle || b.st==='stern' && b.stern && Math.abs(d)<156)) springe(p);
        ticks();
      }
      pruefe(b.st==='sad','Besiegt Stufe '+grade+' Herzen '+p.hp);
      window.reste=(window.reste||[]); reste.push(p.hp); bis(()=>G.st==='win');
      pruefe(!!Save.d.done.boss && G.bgB==='boss2','Sieg');
    }""", grade)
print('Herzen am Ende',ev('reste')); print('Bodenwellen, Rückschlag und Sieg auf allen Stufen OK')
close()
assert not errors, errors
