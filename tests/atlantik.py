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

# Einkauf per Touch für beide Kinder und über einen Neustart hinweg.
ev("""async () => {
    await loadImg('vor', 'fig/vorschau.webp');
    UI.hs = true; Save.d.bank = 1199; UI.hut('matti');
}""")
# Der pulsierende Kaufknopf bewegt sich sonst auch bei der Stabilitätsprüfung.
p.add_style_tag(content='#k-ja { animation: none !important }')
extra = p.locator('#hutliste button').last
assert extra.locator('span').text_content() == 'Zweites Extra'
assert extra.locator('em').get_attribute('aria-label') == '1200 Sterne'
extra.tap(timeout=3000)
assert p.locator('#k-ja').is_disabled()
p.locator('#k-nein').tap()
ev("Save.d.bank = 1200; UI.hut('piet')")
extra.tap()
p.locator('#k-ja').tap()
assert ev("Save.load(); Save.d.slot2 && Save.d.bank === 0")
assert 'Zweites Extra' not in p.locator('#hutliste').text_content()
ev("Save.d = Save.neu(); UI.load('atl')")
p.wait_for_function("G.st === 'play'", timeout=15000)

# Manuelle Simulationsschritte mit der normalen Spielphysik ab ausgewählten Startpunkten.
ev("""() => {
  window.atlTick = (p, dt = 1/120) => { G.fr++; sim(dt); p.pad.jp += dt; };
  window.atlStart = (who, hat, ort) => {
    Save.d.hero = who; Save.d.hat[who] = hat;
    startLevel('atl'); G.st = 'play'; G.skip = G.paused = true;
    UI.hudInit(); UI.hud(); UI.keys();
    const p = G.P[0], x = ort(G.L), y = G.L.raw(x);
    Object.assign(p, { x, y, gr: true, safe: { x, y } });
    G.zone = zoneAt(x); G.bgA = G.bgB = G.zone.bg; G.bgT = 1;
    camSnap();
    return p;
  };
  window.atlJump = p => { p.pad.j = 1; p.pad.jp = 0; };
  G.skip = G.paused = true;
}""")

assert ev("""() => {
  const weg = G.L.ents.filter(e => e.type === 'sandsteg');
  if (!weg.length || G.L.ents.filter(e => e.type === 'chichi').length !== 1) return false;
  for (const q of weg) {
    for (const links of [q.a + 15 - VW, q.z - 15]) {
      const p = atlStart('matti', 'none', () => links + VW*.4);
      G.cam.x = links; atlTick(p);
      if (!G.act.some(e => e.type === 'sandsteg' && e.a === q.a)) return false;
      render(0);
    }
  }
  return true;
}""")

# Zwei unabhängige Reviere, keine Campingfahrzeuge am Strand.
assert ev("""()=>{
  const L=G.L,z=L.ents.filter(e=>e.type==='zapfi'), paar=L.ents.find(e=>e.type==='paar');
  const ende=L.zones.find(q=>q.x>paar.x).x;
  return z.length===2 && z[0].gebiet.bis<z[1].gebiet.von &&
    L.plats.filter(q=>q.pend?.pinie).length===5 &&
    L.checks.some(q=>q.x-paar.x===205) &&
    !L.deco.some(q=>q.n==='cordouan'||q.n==='zelt' && q.x>ende) &&
    !L.ents.some(e=>['iglu','camp'].includes(e.type) && e.x>ende);
}""")

for who in ('matti', 'piet'):
    # Vom Boden mit Doppelsprung auf das Dach der Rettungsstation.
    assert ev("""who=>{
      const p=atlStart(who,'none',L=>L.deco.find(d=>d.n==='rstation').x-60);
      const haus=G.L.deco.find(d=>d.n==='rstation'); atlJump(p); let zwei=false;
      for(let i=0;i<260;i++) { if(!zwei && p.vy>-60 && !p.gr) { p.pad.j=0; atlTick(p); atlJump(p); zwei=true; } atlTick(p); if(p.gr && i>5) break; }
      // Die Oberkante des Streifendachs liegt im Bild 252 Einheiten über der Basis.
      const dach=haus.y-252*haus.s;
      return !!p.on && Math.abs(haus.x-p.x)<146*haus.s && Math.abs(p.y-dach)<=4;
    }""",who),who
    # Der Pickup fährt mit dem Kind auf dem Dach die Düne hinunter, auch ein Sprung unterwegs landet wieder darauf.
    fahrt = ev("""who=>{
      Save.d.grade={matti:0,piet:0};
      const p=atlStart(who,'none',L=>L.ents.find(e=>e.type==='jeep').x-70), e=G.L.ents.find(e=>e.type==='jeep');
      Object.assign(p,{on:e.q,y:e.q.y,gr:true}); let sprung=0,unten=0;
      for(let i=0;i<1500 && !e.fertig;i++) {
        if(i===260||i===430){atlJump(p);sprung++;} if(p.vy>0)p.pad.j=0; atlTick(p);
        if(i>60 && G.L.raw(p.x)-p.y<120) unten++;
      }
      render(0); return [!!e.fertig, sprung, unten, p.on===e.q, Math.round(e.x-e.x0)];
    }""",who)
    assert fahrt[:4]==[True,2,0,True] and 3500<fahrt[4]<=3560,(who,fahrt)
    # Leuchtturm: jede Stufe ist mit einem Sprung erreichbar, von der Galerie führen die Kronen hinunter.
    assert ev("""()=>{
      const T=G.L.ents.find(e=>e.type==='leuchtturm2'), h=[0,...LEUCHT.sims.map(q=>q[1]),LEUCHT.galerie];
      return h.every((v,i)=>!i||v-h[i-1]<=125) && G.L.plats.filter(q=>q.sims).length===5 &&
        LEUCHT.wipfel.every((q,i,a)=>q[1]<(i?a[i-1][1]:LEUCHT.galerie)) &&
        G.L.items.some(e=>e.x===T.x && e.y<T.y-LEUCHT.galerie);
    }""")
    # Ohne Dose geht es oben weiter. Mit der Dose draußen gelangt man durch die Luke.
    bunker = ev("""who=>{
      let p=atlStart(who,'none',L=>L.verst[0].x0-85),v=G.L.verst[0];
      p.pad.r=1;
      for(let i=0;i<350 && p.x<v.x1+40;i++) atlTick(p);
      if(p.x<v.x1 || v.offen || v.haus.malt || p.y>v.yo-180) throw Error('Obergeschoss '+[p.x-v.x0,p.y-v.yo]);
      const dose=G.L.ents.find(e=>e.type==='dose'&&e.b===v.haus);
      if(!dose || dose.x>=v.haus.ox-50 || G.L.ents.some(e=>e.type==='dose' &&
          e.x>e.b.ox-45 && e.x<e.b.ox+e.b.bw+45))throw Error('Dose im Bunker');
      p=atlStart(who,'none',()=>dose.x-128);v=G.L.verst[0];
      const wait=(test,n=450)=>{
        for(let i=0;i<n&&!test();i++) atlTick(p);
        if(!test())throw Error(test+' '+[p.x-v.x0,p.y-v.yo,p.gr,p.on===v.schacht,p.on===v.klappe]);
      };
      p.pad.r=1; wait(()=>p.x>v.x0+409);
      p.pad.r=0; p.pad.d=1; wait(()=>p.y>v.yo-144); p.pad.d=0;
      wait(()=>p.gr && p.y>v.yo-3);
      if(!v.haus.malt)throw Error('Äußere Dose verfehlt');
      wait(()=>v.haus.mal===1);render(0);
      p.pad.r=1;wait(()=>p.x>v.x0+478);
      p.pad.r=0;p.pad.d=1;wait(()=>v.offen);p.pad.d=0;
      wait(()=>p.innen===v && p.y>v.yo+110);render(0);
      return true;
    }""",who)
    assert bunker,who
    fight = ev("""who => {
      const p = atlStart(who, 'none', L => L.pinien.von + 400);
      const e = G.L.ents.find(v => v.type === 'zapfi'), hp = p.hp;
      const wait = test => {
        for (let i=0; i<680 && !test(); i++) atlTick(p);
        if (!test()) throw Error(e.z + ' bei ' + Math.round(p.x - e.x) + ', Leben ' + e.hp);
        render(0);
      };
      wait(() => e.z === 'wechsel');
      wait(() => e.z === 'baum');
      if (e.stamm !== 1 || Math.abs(e.x - G.L.pinien.staemme[1].x) !== 43) return false;
      wait(() => e.z === 'sturz');
      wait(() => e.z === 'taumel');
      if (hp <= p.hp || e.hp !== 2) return false;
      for (let leben = 2; leben; leben--) {
        wait(() => p.gr);
        p.pad.l = +(p.x > e.x); p.pad.r = +(p.x < e.x);
        wait(() => Math.abs(p.x - e.x) < 48);
        p.pad.l = p.pad.r = 0;
        atlJump(p); wait(() => e.hp !== leben);
        if (e.hp !== leben - 1) return false;
        p.pad.j = 0;
        if (leben === 2) {
          wait(() => e.z === 'zurueck');
          wait(() => e.z === 'ziel');
          p.pad.l = 1;
          wait(() => p.x < e.zx - 96);
          p.pad.l = 0;
          wait(() => e.z === 'taumel');
        }
      }
      atlTick(p); render(0);
      return !!e.dead && G.L.ents.some(v => v.type === 'lieb' && v.b === 'z');
    }""", who)
    assert fight, who

# Im Zweispielermodus folgt Zapfi dem näheren Kind. Zwei gleichzeitige Treffer zählen nur einmal.
assert ev("""() => {
  Save.d.two = true;
  const m = atlStart('matti', 'none', L => L.pinien.von + 310);
  const p = G.P[1], e = G.L.ents.find(v => v.type === 'zapfi');
  Object.assign(p, { x: m.x+195, y: m.y, gr: true });
  for (let i=0; i<300 && e.z !== 'ziel'; i++) atlTick(m);
  const zielt = e.z === 'ziel' && Math.abs(e.zx - p.x) < 1;
  for (let i=0; i<300 && e.z !== 'taumel'; i++) atlTick(m);
  for (const q of G.P) {
    Object.assign(q, { x: e.x, y: e.y-89, vy: 450, vx: 0, gr: false, stark: 1 });
  }
  atlTick(m); render(0);
  Save.d.two = false;
  return zielt && e.z === 'au' && e.hp === 1 && !e.dead;
}""")

for width, height in ((390, 844), (1024, 690)):
    p.set_viewport_size(dict(width=width, height=height))
    ev("resize()")
    for who, hat in [('matti', 'knight'), ('piet', 'none'), ('matti', 'hero'),
                     ('piet', 'ninja'), ('piet', 'batman'), ('matti', 'nacht'), ('piet', 'nacht'), ('matti', 'dino'), ('piet', 'feuer')]:
        ride = ev("""([who, hat]) => {
          const jet = G.L.zones.find(q => q.jet).x, ende = G.L.zones.at(-1).x;
          const p = atlStart(who, hat, () => jet - 5120);
          const dach = G.L.ents.filter(e => e.type === 'stranddach' && e.x < jet);
          let absprung = false, treffer = 0, fahrt = 0, startOK = false;
          p.vx = 345*flott(p); p.pad.r = 1;
          for (let i=0; i<7200 && G.st === 'play'; i++) {
            if (!absprung && p.x >= jet - 5045) { atlJump(p); absprung = true; }
            if (hat === 'feuer' ? !p.gr && p.vy > -90 : p.vy > 0) p.pad.j = 0;   // ab -70 zündet die Wasserdüse und trüge über das erste Dach hinweg
            atlTick(p);
            for (const e of dach) if (e.sq === 1) treffer++;
            if (p.mode === 'surf') {
              if (!fahrt) {
                startOK = p.x - jet < 12 && p.vx >= 500 && p.gr && Math.abs(p.vy) < 1;
                p.pad.r = 0; render(0);
              }
              fahrt++;
            } else if (fahrt) break;
          }
          render(0);
          return [treffer, startOK, ende - jet, p.x >= ende && p.mode === 'foot',
              G.check?.x > jet, p.hp, Math.round(fahrt/120)];
        }""", [who, hat])
        print(width, who, hat, ride)
        assert ride[:5] == [12, True, 16550, True, True] and ride[5] > 0

# Rettungseinsatz: Wer daran vorbeifährt, bekommt eine zweite Chance; drei Gerettete jubeln am Strand.
rettung = ev("""()=>{
  const p=atlStart('matti','none',L=>L.zones.find(q=>q.jet).x+60), B=G.L.ents.filter(e=>e.type==='badender');
  p.mode='surf'; const orte=B.map(b=>b.x0), zweite=B.map(b=>b.nochmal);
  p.x=B[0].x+700; for(let i=0;i<3;i++) atlTick(p); const weiter=B[0].x===zweite[0] && !B[0].auf;
  for(const b of B) { for(let i=0;i<4&&!b.auf;i++){ G.L.ents.forEach(e=>{if(e.type==='buoy')e.dead=1}); Object.assign(p,{x:b.x-8,vy:0,gr:false,mode:'surf'}); p.y=G.L.ground(b.x,G.t)-(b.wal?285:20); atlTick(p); } }
  const n=G.L.gerettet?.n, sitze=Object.values(G.L.gerettet.sitz).map(q=>q.length).sort().join(); render(0);
  const a=G.L.ents.find(e=>e.type==='ankunft'), vor=G.stars; Object.assign(p,{x:a.x-150,y:G.L.raw(a.x-150),mode:'foot',vx:0,vy:0,gr:true}); G.zone=zoneAt(p.x); camSnap();
  p.pad.r=1; for(let i=0;i<420;i++) atlTick(p); render(0);
  return [weiter,n,sitze,!!G.L.gerettet.voll,G.stars-vor];
}""")
print('Rettung', rettung)
assert rettung[:4] == [True, 3, '1,2', True] and 12 <= rettung[4] <= 26, rettung

# Louis' Trecker: aufs Wohnwagendach, vor jeder Wolke gibt er das richtige Zeichen, am Ende +3.
fahrt = ev("""()=>[0,1,2,3].map(grad=>{
  Save.d.grad=grad; Save.d.grade={matti:grad,piet:grad};
  const p=atlStart('matti','none',L=>L.ents.find(e=>e.type==='trecker').x0-420), e=G.L.ents.find(e=>e.type==='trecker');
  const W=G.L.ents.filter(w=>(w.type==='hover'||w.type==='quer')&&w.x0>e.x0&&w.x0<e.x0+3400), posen=new Set(), hp=p.hp; let oben=0, i=0, hoch=0, unter=0, wo='';
  const wolken=G.L.ents.filter(w=>w.type==='wisp'&&w.x>e.sprung.b&&w.x<e.sprung.b+1500);
  for(;i<4200&&e.st!=='ziel';i++) {
    const q=e.q, tief=w=>w.pfeil||w.tief, w=W.find(w=>w.x>p.x-(tief(w)?165:100)&&!w.dead), d=w?w.x-p.x:1e9; posen.add(e.pose); hoch=Math.max(hoch,e.th||0); if(oben&&p.y>e.y0-60) unter++;
    if(p.on===q) oben=1; p.pad.d=0;
    if(!oben) { p.pad.r=+(p.x<e.x0); p.pad.l=+(p.x>e.x0+20); if(p.gr&&p.x>e.x0-430) atlJump(p); if(!p.gr&&!p.on&&p.dj&&p.vy>-250&&p.y>e.y0-190) atlJump(p); }
    else { p.pad.r=1; p.pad.l=0; if(w&&tief(w)&&d<240) { p.pad.d=1; p.pad.r=0; } else if(w&&!tief(w)&&p.on===q&&d<185) atlJump(p); }
    if(p.vy>0) p.pad.j=0; atlTick(p); if(p.hp<hp&&!wo) wo=[Math.round(p.x-e.x0),w?.type,Math.round(d),Math.round(e.y0-p.y)].join();
  }
  render(0); return [e.st,[...posen].sort().join(''),p.on===e.q||p.ritt===e,p.hp-hp,W.length,Math.round(hoch),unter,wolken.length>0&&wolken.every(w=>w.dead),Math.round(i/120),wo];
})""")
print('Trecker', fahrt)
for f in fahrt: assert f[0] == 'ziel' and f[2] and f[3] == 0 and f[5] > 200 and f[6] == 0 and f[7], fahrt
assert [f[1] for f in fahrt] == ['01245'] * 4 and [f[4] for f in fahrt] == [3, 3, 4, 4], fahrt
# Kleine Wolken: am Atlantik drei Sorten, nie zwei gleiche hintereinander
sorten = ev("""()=>{ const S=G.L.ents.filter(e=>e.wa&&['wisp','hover','flitz','wache'].includes(e.type)).sort((a,b)=>a.x0-b.x0).map(e=>e.wa); return [new Set(S).size,S.every((s,i)=>!i||s!==S[i-1]),S.every(s=>[0,1,2,3,'z'].every(n=>GRA[s+n]))]; }""")
assert sorten == [3, True, True], sorten

assert not errors, errors
print('Atlantik, Zapfi und Extras OK')
b.close()
a.stop()
server.shutdown()
