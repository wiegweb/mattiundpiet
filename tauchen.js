// Weltkoordinaten beziehen sich hier auf die Mitte des Kopfes.
BONUS.kor = { name:'Tauchen', bonus:1, dive:true, item:'kastanie', build(b) {
  b.zone({mode:'dive',bg:'kor1'}).goal(12600).flat(15200);
} };
const Tauchen = (() => {
  const tempo=150, spiegel=155, maxLuft=12, fuellzeit=2.5;
  // Beginn, Ende und tiefster Punkt der Überhänge
  const tunnel=[[4100,4550,326],[5440,6010,375],[6910,7590,355],[8050,8490,285],
    [9640,10460,385],[11240,12140,396]];
  const welle=(x,t)=>spiegel+3*Math.sin(x/49+t*2)+1.5*Math.sin(x/17-t);
  function dach(x) {
    for(const [a,b,y] of tunnel) if(x>=a && x<=b) {
      const u=(x-a)/(b-a);
      return 40+(y-40)*Math.pow(Math.sin(Math.PI*u),.32)*(1-.36*Math.sin(u*Math.PI*2)**2);
    }
    if(x<=10460 || x>=11240) return -80; const m=Math.abs(x-10850); return m<195 ? -80 : m<250 ? lerp(-80,58,ease((m-195)/55)) : 58+10*Math.cos(x/53);
  }
  function decke(x) { // sichtbare Unterkante: in der Grotte wölbt sich derselbe Fels als Kuppel über das Wasser
    if(x<=10400 || x>=11300) return dach(x); const m=Math.abs(x-10850), y=m>225 ? lerp(34,150,ease(sat((m-225)/200)))+9*Math.sin(x/19)+5*Math.sin(x/8.3) : lerp(-30,34,ease(sat((m-150)/75)));
    return x<=10460 || x>=11240 ? Math.max(dach(x),y) : y;
  }
  // Felsen am Grund: Mitte, Höhe, halbe Breite
  const huegel=[[2300,210,310],[3330,293,360],[4240,135,125],[5130,301,290],[5830,125,155],[6540,360,240],[7080,173,162],[7460,170,170],[7860,290,220],[8350,175,160],[9060,155,250],[9830,155,160],[10260,163,160],[10800,252,360],[11450,181,173],[11940,190,160],[12800,310,470]];
  function grund(x) {
    let y=680-24*Math.sin(x/172)-17*Math.cos(x/78);
    for(const [a,h,r] of huegel) {
      if(Math.abs(x-a)<r) y-=h*(1+Math.cos(Math.PI*(x-a)/r))/2;
    }
    return y;
  }
  function start() {
    const D=BONUS.kor,L=buildLevel('kor',D);
    umzug({bonus:D,L,stars:0,items:[0,0,0],time:0,check:null,zone:L.zones[0],ende:null,spitze:0});
    G.cam.x=G.cam.y=G.cam.sh=0; G.zoom=1; view(); UI.ptr.clear();
    L.tiere=[]; L.schwarm=[];
    for(const x of [2250,3290,3890,5150,6500,7140,7830,8360,9850,11940]) L.tiere.push({x,y:grund(x)-18,art:'igel'});
    for(const x of [2720,3720,5620,6680,8060,10170,11346]) L.tiere.push({x,y:grund(x)-32,art:'rot'});
    // An der Decke sitzende Igel zwingen zum aktiven Abtauchen.
    for(const x of [4400,5590,7040,8220,9790,10255,11430,11950])
      L.tiere.push({x,y:dach(x)+17,art:'igel'});
    for(const [x,y,a] of [[2730,365,119],[3590,366,68],[4860,424,133],[6320,430,45],[7280,561,26],[8660,352,118],[10040,571,33],[11700,575,35]]) L.tiere.push({x,y,a,art:'fisch'});
    // Muränen lauern hinter Felsen, schauen heraus und schnappen im festen Takt zu
    for(const x of [2060,4760,8690,10435]) {
      const y=Math.min(grund(x),664)-31;
      L.tiere.push({art:'mur',wx:x,wy:y,x,y,v:0,aus:0});
    }
    // Weitere wohnen höher in Löchern der Felswände und Überhänge: x, y, Seite (1 schnappt nach links, −1 nach rechts), Neigung nach unten, Bild
    for(const [x,y,f,w,v] of [[3221,500,1,0,0],[5690,285,1,.25,1],[6488,470,1,0,2],[7295,275,-1,.25,0],[7813,500,1,0,3],[9968,285,1,.2,1],[11780,285,-1,.25,0]])
      L.tiere.push({art:'mur',loch:1,wx:x,wy:y,f,w,bild:v,x,y,v:0,aus:0});
    for(let i=0;i<36;i++) for(let j=0;j<5;j++) {
      const x=460+i*343+52*j;
      L.schwarm.push({x,y:lerp(Math.max(208,dach(x)+30),grund(x)-59,.23+.5*hash(i))+(j%3-1)*21,f:i%2?1:-1,v:18});
    }
    L.kiste={x:10850,y:grund(10850)+6,auf:0}; L.lotse={x:7900,y:300,};      // Fischschwarm, der zur Schatzkiste in der Grotte führt
    // Nach der ersten Welle weisen die Sterne durch die Lücken im Riff.
    // Die flachen Bögen sind vom Wasserspiegel aus beim Luftholen erreichbar.
    for(const [x,y] of [
      [420,403],[595,454],[770,373],[920,235],[1070,172],[1250,172],
      [1420,254],[1590,232],[1770,172],[1960,173],[2160,172],
      [2300,281],[2440,372],[2540,453],[2632,531],[2730,565],[2828,552],[2930,468],[3040,300],
      [3160,172],[3440,172],[3740,172],
      [3900,294],[4050,420],[4200,459],[4330,435],[4480,391],[4610,290],
      [4770,172],[4980,173],[5220,172],
      [5350,293],[5480,380],[5630,419],[5770,461],[5920,435],[6050,383],[6170,241],
      [6280,172],[6520,173],[6750,172],
      [6900,327],[7060,377],[7200,419],[7330,429],[7470,396],[7600,329],
      [7730,172],[7980,172],
      [8100,318],[8230,386],[8400,362],[8520,430],[8650,548],[8800,475],
      [8910,283],[9010,172],[9230,173],[9470,172],
      [9640,307],[9810,363],[9940,384],[10070,453],[10200,413],[10350,355],[10480,292],
      [10580,172],[10850,173],[11130,172],
      [11240,317],[11400,371],[11550,401],[11695,456],[11820,428],[11960,363],[12095,329],
      [12220,172],[12480,173]
    ]) L.stars.push({x,y});
    L.lotse.weg=[...L.stars.filter(s=>s.x>7600 && s.x<10500).map(s=>[s.x,Math.max(172,s.y)]),[10640,172],[10850,370]];
    G.P.forEach((p,i)=>{
      hinstellen(p,223-72*i,260+104*i);
      Object.assign(p,{mode:'dive',hp:HPM(p),stark:0,inv:0,ko:0});
      p.tauch={luft:maxLuft,leer:0,zug:0,warn:0,oben:false};
    });
    document.body.classList.add('tauchen');
    UI.hudInit(); UI.hud();
    for(const p of G.P) {
      const bar=document.createElement('div'); bar.className='luft';
      bar.innerHTML='<i></i><b></b>'; p.el.parentElement.append(bar); p.tauch.bar=bar;
    }
    Music.hot=0; Music.play('atl'); UI.hint('↑ Luft holen   ↓ Tauchen');
  }
  function aufraeumen() {
    Sound.loop(0,500); Input.clear(); UI.ptr.clear(); document.body.classList.remove('tauchen','bonus');
    for(const p of G.P) {p.tauch?.bar.remove(); delete p.tauch; p.imPool=false; p.mode='foot'; p.ko=0;}
    G.bonus=null; G.haupt=null; G.cam.sh=0; G.zoom=1; view();
    clearTimeout(UI.ht); $('tipp').classList.remove('an');
  }
  function atmen(p,dt) {
    const q=p.tauch;
    const vor=q.oben; q.oben=p.y-29*SIZE[p.who] < welle(p.x,G.t)+(vor?7:0); if(q.oben!==vor) q.seit=G.t;
    if(q.oben) {
      q.luft=Math.min(maxLuft,q.luft+dt*maxLuft/fuellzeit);
      if(q.luft>maxLuft-1e-8) q.luft=maxLuft;
      q.leer=0;
    } else {
      q.leer+=Math.max(0,dt-q.luft);
      q.luft=Math.max(0,q.luft-dt);
      if(q.luft<1e-8) q.luft=0;
      if(q.leer>=1-1e-8) {
        q.leer-=1; p.hp=Math.max(0,p.hp-.5); p.hurt=.32; Sound.play('hurt'); UI.hud();
      }
      q.warn-=dt;
      if(q.luft<=2 && q.warn<=0) {
        q.warn=.4+.2*q.luft;
        if(Save.d.sfx) Sound.tone({type:'sine',f:630,f2:490,t:.14,v:.075});
      }
    }
  }
  // Kopf, Rumpf und Beine drehen mit der Schwimmrichtung. Pro Kontakt gilt die normale Trefferpause.
  function beruehrt(p,o) {
    if(o.art==='mur' && o.aus<.12) return false;
    const dx=o.x-p.x, dy=o.y+(o.dy||0)-p.y, s=SIZE[p.who];
    if(Math.abs(dx)>166 || Math.abs(dy)>146) return false;
    const pose=haltung(p), steil=pose>=12 || p.tauch.oben;
    const r=o.art==='igel'?27:o.art==='mur'?17:31;
    const x=steil?-12:pose>=8?-68:-83;
    const y=steil?91:pose>=10?-20:pose>=8?64:32;
    const d=o.art==='fisch'?11:0;
    for(const u of [0,.38,.72,1]) {
      const b=r+(u===0?24:u<1?17:11)*s;
      if(((dx-x*s*u)/(b+d))**2+((dy-y*s*u)/b)**2<1) return true;
    }
    return false;
  }
  function kontakt(p,o) {
    if(!beruehrt(p,o) || !hurt(p,-1,KLEIN)) return;
    const verlust=Math.min(3,G.stars);
    G.stars-=verlust; UI.hud();
    Object.assign(p.tauch,{treffer:G.t,verlust});
    p.vy=o.y+(o.dy||0)>p.y ? -135 : 135;
    p.vx=-105;
    // Unter Wasser werden Spritzer und Rückmeldung direkt im Tauchbild gemalt.
    G.parts.length=0;
  }
  function muraene(o,dt) {
    if(o.ruhe>0) o.ruhe-=dt;
    const f=o.f||1, w=o.w||0;
    if(!o.angriff && !(o.ruhe>0) && G.P.some(p=>f>0 ? p.x>o.wx-240 && p.x<o.wx+15 : p.x>o.wx-70 && p.x<o.wx+200) && (!o.loch || G.P.some(p=>Math.abs(p.y-o.wy)<240))) o.angriff=dt;
    const t=o.angriff||0;
    // Vorwarnung, kurzer Vorstoß und Rückzug in dieselbe Spalte.
    o.aus=t<.52 ? .27*ease(t/.52) : t<.69 ? .27+.73*ease((t-.52)/.17) : 1-ease(sat((t-1.08)/.51));
    o.v=t<.52?0:t<.69?3:t<1.09?2:1;
    if(o.loch && !t) { o.aus=.115*Math.max(0,Math.sin(G.time*1.1+o.wx)); o.v=0; }      // schaut zwischendurch neugierig heraus
    const vor=12+114*o.aus, hoch=16*o.aus;
    o.x=o.wx-f*(vor*Math.cos(w)+hoch*Math.sin(w));
    o.y=o.wy+vor*Math.sin(w)-hoch*Math.cos(w);
    if(t) o.angriff+=dt;
    if(t>1.6) {o.angriff=0;o.ruhe=1.35;}
  }
  // Ein kurzer Tipp ist ein kleiner Flossenschlag, Halten baut Schub auf.
  // Gegensteuern bremst schneller als Loslassen. Alle Zeiten gelten in Sekunden.
  function flosse(v,ziel,dt) {
    if(!ziel) return Math.abs(v)<1 ? 0 : v*Math.exp(-3.35*dt);
    const rate=v*ziel<0 ? 9 : 4.85;
    return lerp(v,ziel,1-Math.exp(-rate*dt));
  }
  function schritt(dt) {
    G.t+=dt;
    if(G.st==='win') {
      G.winT+=dt;
      for(const p of G.P) {p.y=lerp(p.y,spiegel-13,1-Math.exp(-4*dt));p.tauch.zug+=dt*6;}
      if(G.winT>2.5) bonusRaus();
      return;
    }
    G.time+=dt; G.cam.x+=dt*tempo;
    const L=G.L,cx=G.cam.x;
    for(const o of L.tiere) {
      if(o.a) o.dy=o.a*Math.sin(G.time*2+o.x);
      if(o.art==='mur') muraene(o,dt);
    }
    for(const s of L.schwarm) {
      if(s.x<cx-70 || s.x>cx+VW+160) continue;
      if(G.P.some(p=>Math.hypot(s.x-p.x,s.y-p.y)<148)) s.v=266;
      s.x+=dt*s.f*s.v; s.v=lerp(s.v,18,dt*1.6);
    }
    for(const p of G.P) {
      const q=p.tauch, a=p.pad, dx=a.r-a.l, dy=a.d-a.j;
      schildLaden(p,dt);
      p.inv-=dt; p.hurt=Math.max(0,p.hurt-dt);
      q.schub=dx||dy ? Math.min(1,(q.schub||0)+dt/.16) : 0;
      const v=365*(.55+.45*q.schub)/Math.max(1,Math.hypot(dx,dy));
      p.vx=flosse(p.vx,v*dx,dt); p.vy=flosse(p.vy,v*dy,dt);
      q.zug+=dt*(q.luft===0?3:5+8*Math.hypot(p.vx,p.vy)/365);
      // Vor dem Bildrand ausgleiten. Auch auf dem Handy bleibt Zeit zum Ausweichen.
      const links=cx+124,rechts=cx+VW-Math.min(270,VW*.30),x=p.x+tempo*dt;
      p.vx=clamp(p.vx,Math.min(0,(links-x)*6),Math.max(0,(rechts-x)*6));
      p.x=clamp(x+p.vx*dt,links,rechts);
      // Strömung führt am gewölbten Fels entlang, ohne am linken Bildrand festzustecken.
      const oben=Math.max(spiegel-7,decke(p.x)+36,decke(p.x-68)+24,decke(p.x+21)+26);
      const unten=Math.min(grund(p.x)-38,grund(p.x-73)-35,grund(p.x+18)-30);
      const y=p.y+p.vy*dt;
      p.y=clamp(y,oben,unten);
      if(y!==p.y) p.vy=0;
      atmen(p,dt);
      for(const o of L.tiere) kontakt(p,o);
      for(const s of L.stars) if(!s.got && Math.hypot(s.x-p.x,s.y-p.y)<51) {
        s.got=true; addStars(p,2); Sound.play('star');
        q.fund={x:s.x,y:s.y,t:G.t};
      }
    }
    lotse(dt);
    if(!L.hinweis && G.P.some(p=>p.x>8730)) { L.hinweis=true; UI.hint('Jetzt tief Luft holen!'); }
    const aus=G.P.some(p=>p.hp<=0);
    if(aus || G.P.every(p=>p.x>=L.goalX)) {
      G.st='win'; G.winT=0; Sound.loop(0,500);
      L.erfolg=!aus;
      const d=Save.d; d.bank+=G.stars;      // gesammelte Sterne bleiben auch, wenn die Herzen ausgehen
      if(!aus) { d.bonus.kor.s=Math.max(d.bonus.kor.s,G.stars); Sound.play('win'); }
      Save.put();
    } else if(G.fr%6===0) {
      Sound.loop(Save.d.sfx ? .057 : 0,230);
      if(Save.d.sfx && Math.random()<dt*4) Sound.tone({type:'sine',f:260,f2:520,t:.1,v:.04});
    }
  }

  // Bilder: 0–7 Flossenschlag, 8/9 aufwärts, 10/11 abwärts, 12/13 auftauchen, 14/15 atmen, 16/17 abtauchen, 18 erschrocken, 19 müde
  const ZUG={matti:[1,5,2,6,7,6,3,5],piet:[1,3,5,6,7,6,5,4]}; // Reihenfolge der Schwimmbilder: Flossenschlag hin und zurück
  function haltung(p) {
    const q=p.tauch, ziel=G.st==='win' && G.L.erfolg, zwei=v=>Math.floor(G.t*v+(p.who==='piet'?.5:0))%2;
    if(p.hurt>0) return 18;
    if(ziel || q.oben) return !ziel && G.t-q.seit<.3 ? 12+Number(G.t-q.seit>.15) : 14+zwei(2.6);
    if(q.seit && G.t-q.seit<.4) return 16+Number(G.t-q.seit>.18);
    if(q.luft===0 && Math.abs(p.vx)+Math.abs(p.vy)<130) return 19+Math.floor(G.t*6)%4;
    if(p.vy<-105) return 8+zwei(6); if(p.vy>105) return 10+zwei(6);
    return ZUG[p.who][Math.floor(q.zug*1.25)%8];
  }
  // Der Lotse schwimmt voraus bis zur Kiste.
  // Er folgt der geprüften Sternspur: um Seeigel herum und rechtzeitig nach oben zum Luftholen.
  function lotsenweg(x) {
    const L=G.L, w=L.lotse.weg; let i=1; while(i<w.length-1 && w[i][0]<x) i++;
    const [a,b]=[w[i-1],w[i]]; return lerp(a[1],b[1],sat((x-a[0])/(b[0]-a[0])));
  }
  function lotse(dt) {
    const L=G.L, l=L.lotse, k=L.kiste, v=G.P.reduce((a,p)=>p.x>a.x?p:a);
    if(v.x>7700 && l.x<k.x) {
      l.x=Math.min(k.x,Math.max(l.x,v.x+105)); l.y=lerp(l.y,lotsenweg(l.x),1-Math.exp(-9*dt));
    }
    const p=!k.auf && G.P.find(p=>Math.abs(p.x-k.x)<105 && p.y>k.y-150);
    if(p) { k.auf=G.t; addStars(p,25); for(const q of G.P) q.tauch.luft=maxLuft;      // aus der Kiste sprudelt auch frische Luft
      Sound.play('win'); UI.hud(); p.tauch.fund={x:k.x,y:k.y-60,t:G.t,n:25}; }
  }
  function lotseBild(c,t) {
    const {lotse:l,kiste:k}=G.L;
    if(Math.abs(k.x-G.cam.x-VW/2)<VW) {
      glow(c,k.x,k.y-40,150,'#ffe14a',k.auf?.9:.45+.2*Math.sin(t*4)); if(!k.auf) put(c,'crate',k.x,k.y,0,1.15);
      if(!k.auf) gpfeil(c,'unten',k.x,k.y-120,t);
      else if(t-k.auf<1.6) for(let i=0;i<14;i++) { const u=(t-k.auf)/1.6, a=i*TAU/14; c.globalAlpha=1-u; put(c,'star',k.x+Math.cos(a)*u*190,k.y-50+Math.sin(a)*u*130-60*u,i%12,.6); } c.globalAlpha=1;
    }
    if(l.x>7900) for(let i=0;i<11;i++) { const da=sat((l.x-10780)/70), a=t*1.6+i*TAU/11, x=lerp(l.x-(i%4)*34-Math.floor(i/4)*17+9*Math.sin(t*2+i),k.x+Math.cos(a)*135,da), y=lerp(Math.max(spiegel+18+(i%3)*9,l.y+(Math.floor(i/4)-1)*24+8*Math.sin(t*4+i*1.7)),k.y-75+Math.sin(a)*62,da); put(c,'kfi',x,y,2+Math.floor(t*10+i)%2,.85,da>.5 && Math.sin(a)>0?-1:1); if(i%4===0) glow(c,x,y,34,'#ffe14a',.35); }
  }
  function schwimmer(c,p) {
    const q=p.tauch, n=haltung(p);
    c.save(); if(p.inv>0 && Math.floor(G.t*10)%2) c.globalAlpha=.54;
    put(c,p.who==='matti'?'tm':'tp',p.x,p.y+(q.oben?4*Math.sin(G.t*3.2+p.x*.01):0),n,SIZE[p.who]*.98,1,n<8?clamp(p.vy/900,-.12,.12):0);
    c.restore();
    if(q.fund && G.t-q.fund.t<.55) {
      const f=(G.t-q.fund.t)/.55, {x,y}=q.fund;
      c.save(); c.globalAlpha=1-f*f;
      glow(c,x,y,43*(1+f),'#ffe75c',.75);
      schrift(c,'+'+(q.fund.n||2),x,Math.max(134,y-35-42*f),30,'#ffe14a');
      c.restore();
    }
    const u=(G.t-q.treffer)/1.08;
    if(u>=0 && u<1) {
      c.save(); c.globalAlpha=1-u*u;
      for(let j=0;j<7;j++){
        const a=j*TAU/7;
        put(c,'star',p.x+Math.cos(a)*(22+u*68),p.y+Math.sin(a)*(22+u*60),j%4,.43*(1-u));
      }
      if(q.verlust) schrift(c,'−'+q.verlust+' ★',p.x,Math.max(110,p.y-57-u*65),37,'#ffe14a');
      c.restore();
    }
  }

  // ---------- Riff: gemalte Felsen, verschoben auf die Linie, an der die Taucher anstoßen ----------
  // Oberkante (bei Überhängen Unterkante) der Bilder, 33 Stützstellen, Anteil der Bildhöhe
  const RIFF={"triffk0":[0.884,0.79,0.669,0.556,0.484,0.441,0.407,0.383,0.367,0.343,0.293,0.229,0.174,0.13,0.097,0.074,0.054,0.038,0.026,0.02,0.017,0.025,0.046,0.081,0.129,0.196,0.281,0.364,0.433,0.508,0.616,0.754,0.874],"triffk1":[0.894,0.821,0.734,0.643,0.562,0.492,0.425,0.362,0.31,0.276,0.256,0.247,0.234,0.196,0.139,0.088,0.054,0.034,0.024,0.02,0.035,0.101,0.212,0.311,0.376,0.427,0.477,0.527,0.574,0.621,0.684,0.778,0.877],"triffk2":[0.771,0.638,0.521,0.429,0.329,0.226,0.149,0.097,0.059,0.033,0.018,0.012,0.016,0.03,0.056,0.09,0.133,0.187,0.241,0.274,0.29,0.313,0.362,0.425,0.475,0.508,0.544,0.598,0.665,0.726,0.774,0.826,0.887],"triffk3":[0.863,0.767,0.66,0.567,0.502,0.457,0.407,0.335,0.249,0.175,0.121,0.082,0.055,0.035,0.019,0.01,0.008,0.016,0.03,0.051,0.083,0.127,0.184,0.253,0.318,0.36,0.394,0.444,0.514,0.59,0.668,0.754,0.843],"triffm0":[0.94,0.881,0.796,0.704,0.621,0.547,0.473,0.396,0.323,0.264,0.222,0.186,0.142,0.094,0.05,0.022,0.009,0.009,0.022,0.051,0.092,0.141,0.193,0.248,0.322,0.416,0.511,0.606,0.7,0.782,0.853,0.911,0.953],"triffm1":[0.962,0.928,0.879,0.819,0.748,0.662,0.569,0.482,0.405,0.339,0.282,0.229,0.173,0.113,0.062,0.029,0.015,0.019,0.042,0.079,0.12,0.166,0.226,0.312,0.418,0.515,0.594,0.667,0.739,0.81,0.877,0.931,0.964],"triffg0":[0.94,0.887,0.822,0.746,0.66,0.573,0.495,0.424,0.349,0.28,0.225,0.178,0.131,0.088,0.052,0.026,0.013,0.015,0.032,0.059,0.098,0.142,0.19,0.253,0.331,0.418,0.517,0.623,0.717,0.793,0.861,0.919,0.957],"tdecka0":[0.414,0.444,0.49,0.55,0.618,0.679,0.728,0.769,0.81,0.855,0.894,0.921,0.941,0.96,0.978,0.99,0.995,0.992,0.985,0.973,0.956,0.936,0.914,0.888,0.858,0.829,0.802,0.776,0.752,0.722,0.679,0.632,0.594],"tdecka1":[0.413,0.556,0.676,0.744,0.79,0.831,0.865,0.892,0.915,0.935,0.951,0.964,0.977,0.988,0.994,0.992,0.983,0.968,0.948,0.927,0.905,0.882,0.859,0.833,0.795,0.746,0.703,0.675,0.641,0.578,0.487,0.395,0.317],"tdeckb0":[0.3,0.451,0.531,0.568,0.597,0.631,0.677,0.726,0.761,0.783,0.804,0.837,0.885,0.934,0.964,0.975,0.967,0.94,0.902,0.867,0.839,0.816,0.788,0.749,0.709,0.677,0.654,0.626,0.598,0.579,0.55,0.459,0.29]};
  const HOEHLE={"thoehle0": [38.2, 38.6], "thoehle1": [34.3, 39.0], "tloch0":[33,33], "tloch1":[33,33], "tloch2":[33,33], "tloch3":[33,33]};      // halbe Breite und Höhe der Öffnung
  // Vor den Muränenhöhlen ist der Sand angeweht: Der Fuß der Felsen steckt auch am Hang im Boden.
  let wehen=null, wehenL=null;
  const verwehung=()=>{ if(wehenL!==G.L) { wehenL=G.L; wehen=(G.L.tiere||[]).filter(o=>o.art==='mur' && !o.loch).map(o=>[o.wx-14,o.wy-2+61-19]); } return wehen; };
  const sandlinie=x=>{
    let y=Math.max(grund(x),652+9*Math.sin(x/90)+5*Math.sin(x/37));
    for(const [X,Y] of verwehung()) if(x>X-330 && x<X+440) { const k=ease(sat((x-X+330)/230))*ease(sat((X+440-x)/210)); y=lerp(y,Math.min(y,Y+3*Math.sin(x/23)),k); }
    return y;
  };
  const FS=1.6, gemalt=new Map(), WASSERTON=['rgba(50,176,196,.22)','rgba(24,120,166,.34)','rgba(10,70,126,.52)'];
  const felsen=[...huegel.map(([a,h,r],i)=>({n:r<180?'triffk'+i%4:r<330?'triffm'+i%2:'triffg0',x:a,w:r*2.08,f:i%3===1?-1:1})),
    ...tunnel.map(([a,b,y],i)=>({n:b-a<600?'tdecka'+i%2:'tdeckb0',x:(a+b)/2,w:(b-a)*(b-a<600?1.16:1.07),f:i%4===2?-1:1,tief:y,a,b})),
    {n:'tdeckb0',x:13130,w:900,f:-1,tief:640,frei:1}];      // die Steilküste hinter dem Ziel
  function felsbild(q) {
    let cv=gemalt.get(q); if(cv) { gemalt.delete(q); gemalt.set(q,cv); return cv; }
    const {im,s:[,sx,sy,sw,sh],p}=prop(q.n.slice(0,-1),+q.n.slice(-1)); if(!im) return null;
    const K=RIFF[q.n], k=q.w/p.w, spitze=q.tief?Math.max(...K):Math.min(...K), gipfel=q.tief||grund(q.x);
    // Höhe höchstens leicht gestreckt, damit die Steine Steine bleiben
    const H=p.h*k*clamp((q.tief?(q.tief+90)/spitze:(712-gipfel)/(1-spitze))/(p.h*k),.8,1.4), oben=gipfel-H*spitze, y0=q.tief?-20:gipfel-60, hoch=(q.tief?q.tief+90:830-y0), x0=q.x-q.w/2;
    cv=mk(q.w*FS,hoch*FS); const c=cv.getContext('2d'), n=cv.width, d=2;
    for(let X=0;X<n;X+=d) {
      const u=(X+d/2)/n, U=q.f<0?1-u:u, z=clamp((U-.01)/.98,q.tief?.09:0,q.tief?.91:1)*32, i=Math.min(31,Math.floor(z)), x=x0+u*q.w, kante=lerp(K[i],K[i+1],z-i)*H+oben, ziel=q.frei?kante:q.tief?lerp(kante,dach(clamp(x,lerp(q.a,q.b,.07),lerp(q.a,q.b,.93))),ease(sat((Math.min(u,1-u)-.03)/.2))):grund(x);
      const b=Math.min(d/n*sw,sw-X/n*sw), l=sx+(q.f<0?sw-X/n*sw-b:X/n*sw); if(q.f<0) { c.save(); c.translate(X*2+d,0); c.scale(-1,1); }
      if(q.tief) c.drawImage(im,l,sy,b,sh,X,(oben-y0)*FS,d,H*(ziel-oben)/(kante-oben)*FS); else c.drawImage(im,l,sy,b,sh,X,(oben+ziel-kante-y0)*FS,d,H*FS); if(q.f<0) c.restore();      // Überhänge werden gedehnt, Hügel verschoben
    }
    // Wasser schluckt das Licht: nach unten kühler und dunkler, über dem Spiegel bleibt der Granit warm
    c.globalCompositeOperation='source-atop'; c.setTransform(FS,0,0,FS,0,-y0*FS);
    c.fillStyle=lg(c,0,spiegel,0,720,...WASSERTON); c.fillRect(0,spiegel,q.w,900);
    if(q.tief) { c.fillStyle=lg(c,0,spiegel,0,q.tief,'rgba(8,40,96,0)','rgba(8,40,96,.34)'); c.fillRect(0,spiegel,q.w,q.tief); }
    c.setTransform(1,0,0,1,0,0); cv.y0=y0; cv.hoch=hoch; gemalt.set(q,cv); if(gemalt.size>8) gemalt.delete(gemalt.keys().next().value); return cv;
  }
  function felsenBild(c,cx,decken) {
    for(const q of felsen) { if(q.frei || (!!q.tief&&!q.frei)!==decken || q.x+q.w/2<cx-20 || q.x-q.w/2>cx+VW+20) continue; const cv=felsbild(q); if(cv) c.drawImage(cv,q.x-q.w/2,cv.y0,q.w,cv.hoch); }
    // den nächsten Felsen schon malen, bevor er ins Bild kommt
    if(G.fr%9===4) { const q=felsen.find(q=>!gemalt.has(q)&&q.x-q.w/2>cx+VW-40&&q.x-q.w/2<cx+VW+700); if(q) felsbild(q); }
  }
  function brandung(c,cx,t) {      // Schaumsaum, wo der Fels durch den Wasserspiegel ragt
    for(const [a,b] of tunnel) for(const [x,f] of [[a,-1],[b,1]]) {
      if(x<cx-60 || x>cx+VW+60 || (f>0?x===10460:x===11240)) continue;
      c.fillStyle='#fff'; for(let j=0;j<6;j++) dot(c,x+f*(j*9-8),welle(x+f*(j*9-8),t)+2,8-j*.8+1.6*Math.sin(t*3+j*2),4.6-j*.5);
    }
  }
  // Kontaktschatten, angewehter Sand und Kiesel vor dem Fuß der Höhle
  function hoehlenfuss(c,o,t) {
    const X=o.wx-14, h=i=>hash(o.wx+i);
    c.save(); c.lineCap='round';
    const p=new Path2D(); for(let x=X-84;x<=X+224;x+=11) p.lineTo(x,sandlinie(x)+7); c.strokeStyle='rgba(30,44,70,.20)'; c.lineWidth=15; c.stroke(p);
    for(let i=0;i<9;i++) { const x=X-96+i*38+h(i)*20, r=4+h(i+20)*6; toon(c,[[el(x,sandlinie(x)+4+h(i+9)*9,r*1.25,r*.8),['#b9b3a6','#8f98a4','#cfc3a8'][i%3]]],2.2); }
    for(const [d,v,s] of [[-102,0,.52],[212,1,.6],[66,2,.36]]) { c.save(); c.translate(X+d,sandlinie(X+d)+9); c.transform(1,0,-.08*Math.sin(t*1.25+X+d),1,0,0); put(c,'tdeko',0,0,v,s,d<0?-1:1); c.restore(); }
    c.restore();
  }
  function sandboden(c,cx) {
    const im=IMG.tauch_sand, w=728, h=173, n=28; c.fillStyle='#8f9f84'; c.beginPath(); for(let x=cx-20;x<cx+VW+30;x+=14) c.lineTo(x,sandlinie(x)+60); c.lineTo(cx+VW+40,VH+60); c.lineTo(cx-20,VH+60); c.fill(); if(!im) return;
    for(let x=Math.floor((cx-20)/n)*n;x<cx+VW+20;x+=n) {      // schmale Streifen folgen der Linie, jedes zweite Bild gespiegelt
      const m=((x%(2*w))+2*w)%(2*w), f=m>=w, u=f?2*w-m-n:m, a=sandlinie(x), b=sandlinie(x+n), px=im.width/w; c.save(); c.transform(1,(b-a)/n,0,1,x,a-2); if(f) { c.translate(n,0); c.scale(-1,1); }
      c.drawImage(im,clamp(u*px,1,im.width-n*px-1),0,n*px,im.height,-.4,0,n+.8,h); c.restore();
    }
    c.fillStyle=lg(c,0,640,0,VH,'rgba(24,130,165,.10)','rgba(10,72,120,.42)'); c.beginPath(); for(let x=cx-20;x<cx+VW+30;x+=14) c.lineTo(x,sandlinie(x)); c.lineTo(cx+VW+40,VH+60); c.lineTo(cx-20,VH+60); c.fill();
  }
  // Bewuchs: Posidonia wiegt sich im Sand, auf den Felsen wachsen Fächer, Schwämme und Algen. Um Gefahren herum bleibt es frei.
  function bewuchs(c,cx,t) {
    for(let i=Math.floor((cx-120)/78);i*78<cx+VW+120;i++) {
      if(hash(i+3)<.2) continue; const x=i*78+hash(i+11)*50; if(x>12300) continue; const y=grund(x), sand=y>sandlinie(x)-3, m=(grund(x+16)-grund(x-16))/32;
      if(G.L.tiere.some(o=>!o.a && Math.abs((o.wx??o.x)-x)<(o.art==='mur'?230:78) && Math.abs((o.wy??o.y)-y)<90) || Math.abs(x-G.L.kiste.x)<120) continue;
      const w=hash(i+29), s=(.9+.2*hash(i+5)), f=hash(i+7)<.5?-1:1;
      if(sand) { const v=w<.74?Math.floor(w/.74*4):[9,10,8][Math.floor((w-.74)/.26*3)%3]; c.save(); c.translate(x,sandlinie(x)+7); if(v<4) c.transform(1,0,-.09*Math.sin(t*1.25+x*.012)-.04*Math.sin(t*2.1+i),1,0,0); put(c,'tdeko',0,0,v,v===9?.55:v===10?.8:s,f); c.restore(); }
      else if(Math.abs(m)<1.05 && w<.62) { const v=[5,6,11,8,7][Math.floor(w/.62*5)%5]; c.save(); c.translate(x,y+7); c.rotate(Math.atan(m)*.55); if(v===5||v===11||v===7) c.transform(1,0,-.05*Math.sin(t*1.4+x),1,0,0); put(c,'tdeko',0,0,v,s*.72,f); c.restore(); }
    }
  }
  // Muränenhöhle: erst der Fels mit dem dunklen Loch, dann das Tier, dann wieder Dunkelheit über seinem hinteren Ende.
  // Der Fels bekommt denselben Wasserton wie das Riff, die Öffnung bleibt schwarz.
  function hoehlenfels(o,n,v,rx,ry) {
    if(o.fels) return o.fels; const {im,p}=prop(n,v); if(!im) return null;
    const cv=mk(p.w*FS,p.h*FS), c=cv.getContext('2d'), Y=o.wy-2; c.scale(FS,FS); c.translate(p.ox,p.oy); put(c,n,0,0,v);
    c.globalCompositeOperation='source-atop'; c.fillStyle=lg(c,0,spiegel-Y,0,720-Y,...WASSERTON); c.fillRect(-p.ox,-p.oy,p.w,p.h);
    c.globalCompositeOperation='source-over'; c.clip(el(0,0,rx,ry)); put(c,n,0,0,v);
    return o.fels={cv,p};
  }
  function schlupf(c,o,t) {
    const n=o.loch?'tloch':'thoehle', v=o.loch?o.bild:o.wx%8>3?1:0, [rx,ry]=HOEHLE[n+v], X=o.wx-14*(o.loch?0:1), Y=o.wy-2, b=hoehlenfels(o,n,v,rx,ry); if(!b) return;
    c.save(); c.translate(X,Y); c.scale(o.f||1,1); c.drawImage(b.cv,-b.p.ox,-b.p.oy,b.p.w,b.p.h); c.rotate(-(o.w||0));
    if(o.aus>.04) {
      const s=.56, laenge=prop('kmur',o.v).p.w*s, loch=new Path2D(), dx=o.loch?0:14; loch.rect(-300,-170,300-rx*.2,300); loch.ellipse(0,0,rx,ry,0,0,TAU);
      c.save(); c.clip(loch); const kopf=dx-25-114*o.aus; c.translate(kopf,5-16*o.aus); c.scale(Math.max(1,(12-kopf)/laenge),1); put(c,'kmur',laenge,0,o.v,s,-1); c.restore();      // der Körper reicht immer bis ins Loch zurück
      c.save(); c.beginPath(); c.ellipse(0,0,rx+1,ry+1,0,0,TAU); c.clip(); c.fillStyle=lg(c,-rx*.55,0,rx*.12,0,'rgba(7,7,22,0)','#07071a'); c.fillRect(-rx*.55,-ry-2,rx*1.6,ry*2+4); c.restore();
    } else { // zwei Augen glimmen im Dunkeln
      const z=(t*.6+o.wx)%4<.14?.15:1; c.fillStyle='#ffe77e'; for(const d of [-16,-4]) dot(c,d,-3,3.4,3.4*z);
    }
    if(o.angriff && o.angriff<.58) { c.strokeStyle='#fffc'; c.lineWidth=2.2; for(let j=0;j<3;j++) c.stroke(el(-26+4*j,-8-((t*68+12*j)%39),2+j)); }
    c.restore();
  }

  function panorama(c,im,cx,v,y0,h) { // jedes zweite Bild gespiegelt: ohne Naht wiederholt, langsamer als der Vordergrund
    const breite=im.width*(im===IMG.b_kor1 ? .662 : 1), w=h*breite/im.height; for(let i=Math.floor(cx*v/w), x=cx*(1-v)+i*w; x<cx+VW; i++, x+=w) { c.save(); if(i&1) { c.translate(2*x+w,0); c.scale(-1,1); } c.drawImage(im,0,0,breite,im.height,x-.5,y0,w+1,h); c.restore(); }
  }
  function riff(c,cx,t) {
    const end=cx+VW;
    c.save(); c.beginPath(); c.rect(cx,0,VW,spiegel+20); c.clip(); { const im=IMG.b_kor1, h=330; if(im) panorama(c,im,cx,.12,spiegel-h*.525,h); } c.restore();
    const grotte=cx<11330 && end>10370;
    if(grotte) { // Luftkammer: Rückwand, Kristalle und Simse; die Decke davor gehört zum Fels der Überhänge
      put(c,'kgrotte',10850,spiegel+14); glow(c,10850,60,230,'#fff2a0',.35+.06*Math.sin(t*1.3));
put(c,'kkris',10560,spiegel+20,5,.62); put(c,'kkris',11132,spiegel+18,5,.8,-1);
    }
    c.save(); { const p=new Path2D(); for(let x=cx;x<end+10;x+=8) p.lineTo(x,welle(x,t)); const u=new Path2D(p); p.lineTo(end+10,VH);p.lineTo(cx,VH); p.closePath(); c.clip(p);
      if(IMG.b_kor4) { panorama(c,IMG.b_kor4,cx,.22,spiegel-30,Math.max(610,VH-spiegel)+10); const m=IMG.tauch_mitte; if(m) panorama(c,m,cx,.5,404,300); } else { c.fillStyle='#1290b4'; c.fillRect(cx,0,VW,VH); }
      for(let i=Math.floor(cx*.5/190)-2;i<end/190-cx*.5/190+2;i++) { // Lichtstrahlen
        const u=cx*.5+i*190+54*Math.sin(t*.7+i); c.fillStyle=lg(c,0,155,0,600,'rgba(255,255,225,.24)','rgba(255,255,225,0)'); c.fill(pl(u,150,u+46,150,u-60,640,u-270,640));
      }
      if(grotte) { for(let i=0;i<5;i++) { const w=70+i*32; c.fillStyle=lg(c,0,spiegel,0,540-i*20,'rgba(255,220,110,.17)','rgba(255,220,110,0)'); c.fill(pl(10850-w,spiegel,10850+w,spiegel,10850+w*1.7,560,10850-w*1.7,560)); } }
      c.restore(); c.strokeStyle='#fff';c.lineWidth=6;c.stroke(u); c.save(); c.translate(0,9); c.strokeStyle='rgba(255,255,255,.4)'; c.lineWidth=3; c.stroke(u); }
    c.restore();
    { const q=felsen.at(-1), cv=end>q.x-q.w/2 && felsbild(q); if(cv) c.drawImage(cv,q.x-q.w/2,cv.y0,q.w,cv.hoch); }
    felsenBild(c,cx,false);
    for(const o of G.L.tiere) if(o.art==='mur' && !o.loch && o.wx>cx-330 && o.wx<end+260) schlupf(c,o,t);
    sandboden(c,cx); for(const o of G.L.tiere) if(o.art==='mur' && !o.loch && o.wx>cx-330 && o.wx<end+260) hoehlenfuss(c,o,t); bewuchs(c,cx,t); felsenBild(c,cx,true);
    for(const o of G.L.tiere) if(o.loch && o.wx>cx-330 && o.wx<end+330) schlupf(c,o,t);
    brandung(c,cx,t);
    for(let i=Math.floor(cx/23);i<end/23;i++) {
      const x=i*23+9*Math.sin(i+t), y=660-(hash(i)*500+t*56)%510;
      if(y<grund(x) && y>Math.max(spiegel+8,dach(x)) && hash(i+6)<.6) { c.strokeStyle='#dcffff94';c.lineWidth=2;c.stroke(el(x,y,3+hash(i+2)*5)); }
    }
    if(cx<11250 && end>10460) schrift(c,'↑ Luft holen',10850,115,32,'#fff');
  }
  function bild(dt) {
    const c=ctx,L=G.L,cx=G.cam.x, sichtbar=o=>o.x>cx-78 && o.x<cx+VW+78;
    c.setTransform(S,0,0,S,0,0);c.save();c.translate(-cx,0);
    riff(c,cx,G.t);
    L.schwarm.forEach((s,i)=>{if(sichtbar(s) && s.y>dach(s.x)+15 && s.y<grund(s.x)-14) put(c,'kfi',s.x,s.y+9*Math.sin(G.t*3+i),2*(Math.floor(i/5)%3)+Math.floor(G.t*(s.v>60?12:5)+i)%2,.72,s.f);});
    for(const o of L.tiere) if(o.art==='mur' ? o.x>cx-200 && o.x<cx+VW+300 : sichtbar(o)) {
      if(o.a) put(c,'kdra',o.x,o.y+o.dy,Math.floor(G.t*7+o.x)%2,.92,-1);
      else if(o.art==='igel') put(c,'kigel',o.x,o.y,0,.95,1,.12*Math.sin(G.t*1.3+o.x));
      else if(o.art==='mur') continue;
      else put(c,'krot',o.x,o.y+42,1,.86);
    }
    for(const s of L.stars) if(!s.got && sichtbar(s)) put(c,'star',s.x,s.y,Math.floor(G.t*11+s.x*.023)%12,.82);
    lotseBild(c,G.t);
    for(const p of G.P) {
      schwimmer(c,p);
      if(!p.tauch.oben) for(let j=0;j<4;j++) {
        const f=(G.t*1.25+j*.25)%1, y=p.y+13-f*90,x=p.x-68*f;
        if(y>Math.max(spiegel,dach(x)+5)) {c.strokeStyle='#e3ffffde';c.lineWidth=1.6;c.stroke(el(x,y,2+f*3));}
      }
      const q=p.tauch,b=q.bar, luft=q.luft;
      b.firstChild.style.transform='scaleX('+luft/maxLuft+')';
      b.firstChild.style.background=luft>4?'#118dff':luft>2?'#ffcd1b':'#f32745';
      b.style.borderColor=luft<=2 && Math.cos(G.t*(13-luft*3))>0?'white':'#152244';
      b.lastChild.textContent='O₂  '+luft.toFixed(1).replace('.',',')+' s';
    }
    if(G.st==='win') schrift(c,L.erfolg?'Geschafft!  +'+G.stars+' ★':'Zurück ans Ufer'+(G.stars?'  +'+G.stars+' ★':''),cx+VW/2,340,65,'#ffe14a');
    c.restore();
  }
  return {start,aufraeumen,schritt,bild};
})();
