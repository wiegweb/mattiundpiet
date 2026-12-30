// Vom Sand zur Bocca di Bavella. Alle begehbaren Silhouetten stammen aus Bau.H.
const Korsika = (() => {
  function bauen(b) {
    const k = b.kor = { teile: [], fahnen: [], wasser: [], bruecken: [], wald: [], rutschen: [] }, NN = 616;      // NN: Meeresspiegel
    b.mat = 'sand';
    const ort = (name, bg, hot = false) => b.zone({ mode: 'foot', bg, name, hot });
    function platte(dx, h, w, sl, n=4) {
      b.plat(dx,h,w,'unsichtbar',{sl,granit:true});
      b.row(dx+40,h+64,n,(w-80)/(n-1),-sl);
    }
    function weg(w, up = 0, art = 'fels', buckel = 0) {
      const x = b.x, y = b.y, q = { x, y, w, art }; b.mat = ['pfad','wurzel'].includes(art) ? 'grass' : 'sand';
      k.teile.push(q);
      b._p(w, art === 'bogen' ? u => y - 84 * (1 - Math.sqrt((2 * u - 1) ** 2 + .004)) : u => y - up * ease(u) - buckel * Math.sin(Math.PI * u) ** 2);
      b.y -= up;
      return q;
    }
    function sprung(l, h, w, art = 'fels', nass = false) {
      const x = b.x, y = b.y;
      if (l > 100) b.arc(-22, 72 + Math.max(0,h), l + 44, l > 200 ? 160 : 90, 4);
      const see = k.fluss && !k.meer ? k.bach : NN;
      b.gap(l, nass ? 'water' : 'void').step(h); b.gaps[b.gaps.length - 1].see = see;
      b.H[b.H.length-1] = b.y;
      weg(w, 0, art, art === 'watt' ? 0 : art === 'flussstein' ? w*.155 : art === 'insel' ? Math.min(42,w*.14) : art === 'kugel' ? 45 : art === 'kuppel' || art === 'fels' && k.fluss && !k.meer ? w * (art === 'fels' ? .19 : .14) : Math.min(w * .09, 19));
    }
    // Speicherpunkte auf dem Aufstieg, am Gipfel, im Tal und an der Küste.
    // Die kleinen ebenen Rastflächen bleiben auch ohne Fahne erhalten.
    const speicher = [[0,1,2,4,5,6],[1,2,4,5,6],[1,4,5,6],[2,5,6]][stufe()];
    let rastplatz = 0;
    function rast(art = 'fels') {
      if (speicher.includes(rastplatz++)) k.fahnen.push(b.x + 180);
      weg(440, 0, art);
    }
    ort('Palombaggia','kor1');
    b.hug(360,64,6).crate(780);      // flache Trittsteine, danach hinauf auf das rotbraune Felsmassiv
    weg(1050,0,'sand');
    for (const [i,h] of [14,20,-14,18].entries()) sprung(50+i*10,h,[230,170,280,200][i],'kuppel',true);
    b.ent('wisp',410); weg(720,26,'sand'); k.steil = b.x;
    for (const [i,h] of [95,105,100,112,105,108].entries()) {
      sprung([60,90,50,100,70,80][i],h,[220,190,250,180,230,300][i],'fels',true); b.star(-100,100);
      if (i===2) platte(-190,150,176,-.12);
      if (i===5) b.item(-80,145);
    }
    sprung(70,b.y-654,950,'watt',true); b.hug(-860,60,9,80);      // hinab ins knietiefe Wasser
    sprung(40,54,420,'sand',true);
    for (const [i,h] of [105,112,108,115,105].entries()) { sprung(50+i%2*30,h,[200,180,220,170,260][i],'fels',true); b.star(-90,100); }
    k.berg = b.x; k.wasser.push({ x: 1050, w: b.x - 1050, y: NN, meer: true });
    ort('Forêt de l’Ospédale','kor2');
    rast('pfad');
    // Die erste Rotte führt zur Brücke. Dann zwei Wurzeln und Platz zum
    // Ausweichen: Wer hier Kiesel kennenlernt, kann nicht in eine Lücke fallen.
    const rotte = (w,h) => {
      b.ent('rotte',335,undefined,{busch:b.x+w-10});
      b.hug(80,65,7,90);
      weg(w,h,'pfad');
    };
    const kiesel = x => b.ent('kiesel',x,0,{zeit:.5,phase:'wacht',hp:2});
    rotte(970,330);
    k.bruecken.push({x:b.x,y:b.y,w:760});
    k.wasser.push({x:b.x,w:760,y:b.y+248,meer:true,bach:true,unter:b.x});
    b.arc(90,95,580,72,8); weg(760,0,'bogen');
    sprung(90,84,310,'wurzel'); b.star(-130,90);
    sprung(130,100,210,'wurzel');
    b.crate(120);
    kiesel(625);
    weg(970,0,'pfad');

    // Waldmulde: mit ↓ durch das Tal rutschen oder oben von Sims zu Sims.
    // Verpasst man beim Doppelsprung den Ring, landet man auf dem Waldweg.
    b.hug(160,64,5,114); weg(890,360,'pfad');
    platte(60,125,190,-.12);
    platte(430,164,170,.10);
    b.ent('ring',755,260);
    platte(900,115,230,.15);
    b.hug(180,63,8,90); weg(860,-290,'pfad');
    weg(680,290,'pfad');
    sprung(150,90,280); b.star(-125,96);
    sprung(70,116,200);
    sprung(120,72,330,'wurzel');
    rotte(1180,435);
    rast('pfad');

    // Erst ein breiter Graben, dann die Wahl zwischen dem Kiesel am Boden
    // und einem Aufstieg über die Felsköpfe bis zur vollen Kiste.
    const weit = [200,220,240,260][stufe()];
    sprung(weit,-34,390,'wurzel');
    platte(100,136,180,-.10);
    platte(395,274,160,-.12);
    b.plat(735,360,240,'unsichtbar',{sl:0,granit:true})
      .row(775,425,2).fundkiste(916,360);
    kiesel(690);
    weg(1320,0,'pfad');
    b.hug(165,64,5,105); weg(810,348,'pfad');
    sprung(110,110,180);
    sprung(80,94,320);
    sprung(weit,60,350);
    rotte(1120,465);

    // Die Nadeln: ein einziger steiler Turm. Den hohen Ring über der
    // Scharte erreicht man nur mit dem zweiten Sprung.
    k.bavella=b.x; ort('Aiguilles de Bavella','kor2',true);
    for(const [l,h,w] of [[90,118,210],[120,90,170],[80,116,190],[140,108,340]]) {
      sprung(l,h,w); b.star(-w/2,104);
    }
    b.ent('ring',110,315);
    sprung(weit+20,-142,430);
    b.hug(120,66,5,86); weg(740,300);
    rast();

    // Zum Gipfel über die lange Flanke. Der Schwebewisp lässt unten
    // Platz zum Durchlaufen, oben kann man sich von ihm abstoßen.
    platte(125,130,220,-.08);
    b.ent('hover',520,235,{amp:32});
    platte(710,218,180,.12);
    weg(1060);
    sprung(130,68,310);
    sprung(weit,84,350);
    b.hug(90,64,6,115); weg(920,398);
    b.plat(185,225,230,'unsichtbar',{sl:0,granit:true})
      .row(220,288,2).fundkiste(350,225);
    kiesel(740);
    weg(1090);
    sprung(110,80,240);
    sprung(70,-85,340);
    sprung(140,106,210);
    sprung(weit,48,320);
    b.hug(160,63,6,95); weg(880,375);
    rast();
    ort('Trou de la Bombe','kor2',true);
    for (const h of [104,90,112]) sprung(120,h,190);
    // Durch den freien Himmel im Tor springen. Eine Kastanie zeigt den Scheitel der Flugbahn.
    k.loch = { x:b.x+600, y:b.y-174, faktor:1.36 };
    weg(510,0,'tor');
    b.star(-68,105).item(90,207).star(216,132).gap(180,'void');
    weg(610,0,'tor');
    k.fluss = b.x;
    ort('La Solenzara','kor3');
    weg(870,-280);
    rast();
    // Unterschiedliche Abstände, Gegenanstiege und kurze Stromschnellen zwischen den langen Rinnen.
    const reihen=[
      [28,-18,42], [58,27,-34,52], [34,-32,45,19,32],
      [56,18,-41,61], [38,21,-24,36,-16,28], [41,-28,48,23,-22,35]
    ];
    const sturz = (600-b.y-6*370-3*330-reihen.flat().reduce((s,h)=>s+h,0))/6;
    for (let i=0;i<6;i++) {
      if (i===3) rast();
      const anfang=b.x;
      if (i===4) {
        // Vom ersten Stein mit einem Doppelsprung auf die Stege. Die vier
        // Pfosten stehen auf Stein 1, 3, 4 und 6. Unten bleibt die Furt frei.
        b.plat(165,216,760,'unsichtbar',{granit:true,steg:true,sl:-.055})
          .row(230,284,3,300,.055)
          .ent('ring',1090,543)
          .plat(1180,230,740,'unsichtbar',{granit:true,steg:true,sl:.08})
          .row(1240,289,3,300,-.08);
      }
      k.bach=b.y+Math.max(...reihen[i].map((_,j)=>reihen[i].slice(0,j+1).reduce((s,h)=>s+h)))+22;
      reihen[i].forEach((ab,j)=>{
        const w=[240,215,295,210,220,320][(i+j)%6];
        sprung(j?[90,120,70,130,80][(i+j)%5]:60,-ab,w,'flussstein',true);
        b.star(-w/2,104);
      });
      const laenge=b.x-anfang;
      k.wasser.push({x:anfang,w:laenge,y:k.bach,meer:true,bach:true});
      const w = [1510,1280,1990,1440,1840,1580][i];
      const start = b.x;
      // Auf der automatischen Abfahrt reichen wenige Sterne als Wegweiser.
      const n = w<1500 ? 5 : 6;
      b.hug(110,64,n,(w-180)/(n-1)); weg(w,-sturz,'rutsche');
      const pool = (tiefe, breite) => {
        b.step(-tiefe);
        k.wasser.push({x:b.x, y:b.y-55,w:breite,pool:true,fall:tiefe});
        weg(breite-170,0,'becken'); weg(170,75,'becken');
      };
      pool(0,540);
      if (i%2) {
        // An der hohen Stufe bleibt der Sprung in die tiefe Gumpe frei.
        k.rutschen.push({von:start, bis:b.x, fall:true});
        b.arc(0,90,210,65,4); pool(405,790);
      }
      const kamm = b.x;
      weg([1120,1390,1230,1720,1260,1480][i],-445,'strom');
      k.rutschen.push({von:i%2 ? kamm-300 : start, kamm, bis:b.x, stein:i<5 && i!==2, tief:!!(i%2)});
    }
    k.meer = b.x;
    // Ein durchgehender Küstenblick. Erst vor Bonifacio kommen die Kalkklippen in Sicht.
    ort('Porto-Vecchio','kor1');
    rast('sand');
    // Die Sandbank teilt die Bucht: durchs flache Wasser laufen oder
    // trockenen Fußes auf den schrägen Platten zum Ring springen.
    const insel = (l,h,w) => sprung(l,h+b.y-600,w,'insel',true);
    insel(80,5,210);
    insel(130,38,260);
    insel(160,12,320);
    sprung(90,b.y-600,300,'sand',true);
    platte(60,115,210,-.15);
    platte(420,198,160,.12);
    b.ent('ring',720,268);
    platte(885,112,220,.15);
    weg(240,-65,'watt');
    b.hug(125,65,7,90); weg(750,0,'watt');
    weg(240,65,'watt');
    weg(380,0,'sand');
    insel(weit,18,310);
    rast('insel');

    k.bonif = b.x; ort('Bonifacio','kor6');
    // Die Kalkstufen erobern und von oben über die Bucht springen.
    insel(120,108,210);
    insel(140,212,190);
    insel(80,318,330);
    b.star(-130,108);
    insel(weit+20,146,340);
    insel(170,38,250);
    insel(weit,104,300);
    insel(130,218,300);
    k.granit = b.x;
    ort('Les rochers de Santa Giulia','kor1',true);
    rast();
    for (const [i,h] of [54,87,46,-110,53,-67,-116,-105,110,94,102,-80,80,-105,-120].entries()) {
      sprung([80,140,110,160][i%4],h,[270,370,230,300][i%4],i%3?'kugel':'platte',true);
      if (i===3) b.item(-135,162);
      // Zwei Grate mit eigenen Landeflächen über den runden Felsen.
      // Vor der Bucht bleibt die Kastanie unten, oben lockt der Ring.
      if (i===2 || i===10) platte(-216,160,197,-.14);
      if (i===3) platte(-278,315,250,.07,2);
      if (i===4) {
        platte(-245,220,205,.10,2);
        b.ent('ring',92,440);
      }
      if (i===5) platte(-290,227,235,.14,2);
      if (i===6) platte(-225,174,205,.12);
      // Hinter dem Tauchgang federt der Wisp den Sprung zum letzten Sims ab.
      if (i===11) platte(-295,308,256,-.10,2);
      if (i===12) {
        b.plat(-260,264,245,'unsichtbar',{granit:true,sl:0});
        b.ent('hover',-200,326,{amp:18});
      }
      if (i===13) platte(-310,174,290,.09);
      if (i===7) {
        const x=b.x, y=b.y;
        // Nach dem letzten Granitblock läuft man über Sand ins Meer. Am Felsen
        // kann man mit ↓ abtauchen oder auf die trockene Ausstiegsplatte springen.
        weg(110,0,'sand');
        weg(300,-120,'watt');
        b.ent('spalte',142,0,{spiegel:NN,raus:[x+865,y]});
        weg(240,0,'watt');
        b.step(120); b.H[b.H.length-1]=b.y;
        weg(360,0,'fels');
      }
    }
    k.wasser.push({x:k.meer+440,w:b.x-k.meer-440,y:NN,meer:true});
    weg(1400,b.y-600,'platte');
    b.hug(140,72,7,64).goal(710);
    weg(2800,0,'sand');
    // Trockene Sandbänke unterbrechen die Wasserfläche. Nur der flache Wattboden wird überspült.
    k.wasser=k.wasser.flatMap(q=>{
      if(!q.meer || q.bach) return q;
      const seen=[]; let a=q.x;
      for(const u of k.teile) if(u.art==='sand' && u.x>=a && u.x<q.x+q.w) {
        if(u.x>a) seen.push({...q,x:a,w:u.x-a});
        a=u.x+u.w;
      }
      if(a<q.x+q.w) seen.push({...q,x:a,w:q.x+q.w-a});
      return seen;
    });
    k.raender=[];
    const belag=q=>bild(q)?'block':GRUND[q.art] || 'grau';
    for (let i=1;i<k.teile.length;i++) {
      const l=k.teile[i-1], r=k.teile[i], x=r.x, y=r.y, breite=x-l.x-Math.round(l.w/ST)*ST;
      if(breite>0) {
        l.rechts=x-breite; r.links=x;
        if(!bild(l)) k.raender.push({x:x-breite,y:b.H[(x-breite)/ST],d:1,m:belag(l),breite});
        if(!bild(r)) k.raender.push({x,y,d:-1,m:belag(r),breite});
      } else if(belag(l)!==belag(r) || Math.abs(b.H[x/ST]-y)>48) {
        const fall=b.H[x/ST]<y-80;
        if(fall) l.rechts=x;
        k.raender.push({x,y:fall?b.H[x/ST]:y,block:true,fall,d:bild(r)?1:-1});
      }
    }
    for (const q of k.teile) if (q.w>=400 && ['pfad','platte','sand','fels'].includes(q.art)
      && q.x>1200 && q.x<k.fluss-1200 && !b.ents.some(e=>Math.abs(e.x-q.x-q.w/2)<q.w*.5)) {
      b.ents.push({type:'echse', x:q.x+110, y:b.H[(q.x+110)/ST], ende:q.x+q.w-42});
    }
    pflanzen(b);
    // Sand und Watt teilen sich eine Textur. Die ganze Rampe in einem Bild
    // zeichnen, damit an den Stückgrenzen keine senkrechten Nähte entstehen.
    k.flaechen=[];
    for(const q of k.teile) {
      const links=k.flaechen.at(-1);
      if(q.art==='watt' && links?.art==='sand' && links.x+links.w===q.x)
        k.flaechen[k.flaechen.length-1]={...links,w:links.w+q.w};
      else k.flaechen.push(q);
    }
  }

  function rutschen(p,dt) {
    const L=G.L, k=L.kor;
    const bahn=p.x>=k.fluss && p.x<k.meer && k.rutschen.find(q=>p.x>=q.von && p.x<q.bis);
    if(!bahn) { p.bach=false; return false; }
    // Nach dem Klippensprung frei eintauchen. Spätestens am Scheitel greift die Strömung.
    if(!p.gr && !p.bach && bahn.tief && p.x<bahn.kamm && p.y<L.raw(p.x)-20) return false;
    p.bach=true; p.duck=true; p.f=1; p.on=null; p.slide+=dt;
    p.dash=p.br=p.nach=p.flug=p.wir=p.st=p.schirm=p.rv=p.rot=p.hurt=p.cut=0;
    p.pad.jp=p.pad.sp=9; p.dj=true;
    special(p,dt);
    const hoehe=x=>L.raw(clamp(x,bahn.von,bahn.bis-.1));
    const hang=(hoehe(p.x+14)-hoehe(p.x-14))/28;
    // Im Becken ausrollen, danach wieder beschleunigen. Die Sitzhaltung folgt dem Fels.
    const tempo=345+395*sat(hang*3);
    p.vx=clamp(tempo,Math.max(330,p.vx-810*dt),Math.max(330,p.vx)+500*dt);
    p.x+=p.vx*dt;
    const y=hoehe(p.x);
    if(!p.gr) { p.vy=Math.max(0,p.vy)+3100*dt; p.y+=p.vy*dt; }
    if(p.gr || p.y>=y-3) {
      p.gr=true; p.y=y; p.vy=0;
      p.tilt=Math.atan(hang)*.86;
      if(Math.random()<dt*2 && Save.d.sfx) Sound.hiss({f:1200,f2:4200,t:.22,v:.05});
      if(Math.random()<dt*36) part({x:p.x,y:p.y,vx:-210,vy:-180,g:720,k:'spray',c:'#caffff',l:.55,r:7});
      fels(p);
    }
    if(p.x>=bahn.bis) {
      p.bach=p.duck=false; p.slide=p.tilt=0; p.vx=345;
      if(bahn.stein || bahn.fall) {
        // Mit dem Schwung aus der Rinne auf den ersten Flussstein.
        p.gr=false; p.vy=bahn.stein ? -350 : -85; p.coy=.12;
      }
    }
    return true;
  }
  function fels(p) {
    const k=G.L.kor;
    const nass=imWasser(p.x,p.y-12);
    const h=k.loch, dx=p.x-h.x;
    if(Math.abs(dx)<133 && !p.gr && !p.bub) {
      // Der Bogen und die Sprunghöhe benutzen denselben Maßstab wie das gemalte Loch.
      const decke=h.y-140*h.faktor*Math.sqrt(1-(dx/(146*h.faktor))**2)+101*SIZE[p.who];
      if(p.y<decke) {
        p.y=decke; p.vy=Math.max(p.vy,0); p.rv=p.rot=p.dash=p.flug=0; p.cut=false;
      }
      if(!p.gipfel && Math.abs(dx)<36 && p.y<h.y+124) {
        p.gipfel=true; h.durch=G.t;
        burst(h.x,h.y,25,['#ffde70','#fffbd7','#fff'],{k:'glow',v:210,up:84});
        Sound.play('trick');
      }
    }
    if (nass && !p.imPool) {
      Sound.play('splash');
      burst(p.x,nass.y,nass.fall?44:22,['#fff','#94ffff','#49bce8'],{up:nass.fall?600:350,v:240,g:1060,k:'spray'});
    }
    p.imPool=!!nass;
  }
  function ton(p,dt) {
    const k=G.L.kor, fluss=p.x>=k.fluss && p.x<k.meer, berg=p.x>=k.berg && p.x<k.fluss;
    Sound.loop(Save.d.sfx ? .045+.018*Math.sin(G.t*1.6):0,fluss?1150:berg?420:720);
    if (berg && Save.d.sfx && Math.random()<dt*.22) Sound.tone({f:1720,f2:2360,t:.16,v:.022});
  }
  function imWasser(x,y) {
    return G.L.kor?.wasser.find(q=>x>=q.x && x<q.x+q.w && y>=q.y-3);
  }
  function zoom() { return 1+.24*sat(2-Math.abs(G.P[0].x-G.L.kor.loch.x)/600); }

  // Bonifacio steht auf einer Landzunge im durchgehenden Küstenpanorama.
  // Umriss in Bildkoordinaten (1380 × 456), ohne den eigenen Himmel und das
  // zweite Meer der Vorlage. So gleitet die Klippe am Horizont vorbei.
  const landzunge=pa('M10 304 L34 283 L48 266 L39 259 L15 250 L36 227 L52 197 L50 181 '+
    'L80 150 L96 119 L114 98 L112 70 L142 60 L161 34 Q176 21 198 22 L216 31 L244 21 L296 26 L296 18 L302 15 L306 18 L306 27 '+
    'L319 34 L319 46 L355 51 L355 39 L419 26 L436 39 L436 53 L447 47 L447 34 L453 33 L455 44 L506 56 L507 68 L531 62 L568 74 '+
    'L568 89 L582 92 L589 115 L582 122 L570 150 L565 176 Q596 172 636 179 L694 191 Q720 190 762 202 L759 228 '+
    'Q779 225 798 236 L858 243 L887 260 L886 286 L902 304 Z');
  function bonifacio(c,cam,u) {
    const bild=IMG.b_kor6;
    if(!bild) return;
    const gy=VH*GL, z=Math.max(1,(gy+46)/600,VW/2260);
    const dy=cam.gy-G.L.mittel(cam.x+VW*.4);
    const horizont=gy-.075*dy-.3*Math.min(0,dy+420)-(600-314*1.25)*z;
    c.save(); c.translate(VW-(VW+915*z)*u,horizont-302*z); c.scale(z,z);
    c.save(); c.clip(landzunge); c.drawImage(bild,0,0,1380,456); c.restore();
    c.strokeStyle='#293057'; c.lineWidth=2; c.lineJoin='round'; c.stroke(landzunge);
    c.restore();
  }
  function hintergrund(c,zeig,cam) {
    // Sanft zwischen zwei Panoramen überblenden, auch beim Zurücklaufen.
    const z=G.L.zones, mitte=cam.x+VW/2, r=Math.min(860,VW*.82);
    const k=G.L.kor;
    if(mitte>=k.bonif-r) {
      zeig('kor1',1);
      if(mitte<k.granit) bonifacio(c,cam,(mitte-k.bonif+r)/(k.granit-k.bonif+r));
      return;
    }
    let bg=z[0].bg;
    for(const ort of z) {
      if(bg===ort.bg) continue;
      const d=mitte-ort.x;
      if(d<-r) break;
      if(d<r) {
        zeig(bg,1);
        hereinschieben(c,ease(sat(.5+d/(2*r))),q=>zeig(ort.bg,1,q),VW*.36);
        return;
      }
      bg=ort.bg;
    }
    zeig(bg,1);
  }
  // Das Panorama des Tors reicht an beiden Seiten bis zum Rand des Bildbogens.
  // Den Hang entlang der Felsspalten freistellen und unten in den Weg führen.
  const linksAmTor='M226 67 Q220 83 215 103 L205 118 L190 127 L171 152 L166 182 Q136 198 127 216 L110 257 L103 287 L98 311 Q73 338 65 374 L70 396 L54 424 L40 465 L32 494 L39 515 L37 550 L20 614';
  const rechtsAmTor='1121 615 L1125 538 L1119 490 L1105 462 L1100 435 L1081 412 Q1080 390 1069 374 L1037 343 L1006 310 L988 304 Q968 293 955 275 L949 256 L937 240 L931 236';
  const umTor=pa(linksAmTor+' L285 750 L805 750 L'+rechtsAmTor+' L931 -4 L226 -4Z');
  const torRand=pa(linksAmTor+' M'+rechtsAmTor);
  function gipfel(c,h,t) {
    // Durch das natürliche Fenster sind nur der Himmel, Wolken und fernes Gebirge zu sehen.
    c.save(); c.translate(h.x,h.y); c.scale(h.faktor,h.faktor);
    c.save(); c.clip(el(0,0,171,166));
    c.fillStyle=lg(c,0,-160,0,150,'#389beb','#92defc','#fff2c6');c.fillRect(-180,-170,360,360);
    const dx=(G.cam.x+VW/2-h.x)*.09;

    const berg=IMG.b_kor3;
    if(berg) {
      // Das entfernte Massiv bewegt sich langsamer als die Laibung.
      c.drawImage(berg,-220-dx*.45,-42,1050,331);
      c.fillStyle=lg(c,0,-160,0,67,'#389beb','#75c8ff','#91daff','#91daff00');
      c.fillRect(-180,-170,360,240);
      glow(c,55-dx,-68,112,'#fff6b8',.8);
      c.fillStyle='#fffbea'; dot(c,55-dx,-68,24);
      put(c,'kwolke',-66-dx+Math.sin(t*.15)*28,-14,2,.48);
    }
    const u=(G.t-h.durch)/1.35;
    if(u>=0 && u<1) rays(c,0,0,235,t*6,.45*(1-u));
    c.restore();
    c.translate(-541,-413);
    c.clip(umTor); put(c,'ktrou',541,413);
    c.lineJoin='round'; c.strokeStyle=INK;c.lineWidth=7; c.stroke(torRand);
    c.restore();
  }
  function vorn(c,L) {
    const h=L.kor.loch, u=(G.t-h.durch)/1.35;
    if(u>=0 && u<1) {
      c.save(); c.globalAlpha=.6*(1-u);
      c.strokeStyle='#fff8bb'; c.lineWidth=7*(1-u); c.stroke(el(h.x,h.y,45+195*ease(u)));
      c.restore();
    }
  }

  // ---------- Bepflanzung: gemalte Bäume, Felsen und Kleinteile, abhängig von der Landschaft ----------
  const GRUEN = {
    strand: [['kpin0','kpin1','kmacc2','kpin2','kpin2','kpin3','kmacc2'], ['kmacc0','krosm0','kschief0','kholz0','kmacc1','kholz1','kreis0']],
    wald: [['kschw0','kschw1','kpin0','kschw1','kmacc2','kschw0','kfels0','kpin3'], ['kmacc0','karnika0','kzapf0','kmark0','kfinger0','kreis0','kfels4','kmacc1']],
    hoch: [['kschw1','kschw0','kpin3','kschw0','kfels0','kpin2'], ['kmann0','kzapf0','karnika0','kmark0','kfels4','kmacc0','kreis0']],
    tal: [['kschw0','kblock2','kschw1','kpin3','kblock5','kmacc2'], ['kschilf0','kstamm0','kfels5','kreis0','karnika0','kschilf0']],
    bucht: [['kmacc2','kpin0','kmacc2','kpin1','kmacc2'], ['kschief0','krosm0','kholz1','kmacc0']],
    kueste: [['kpin1','kblock2','kpin2','kmacc2','kpin0','kstein0'], ['krosm0','kmann0','kmacc1','kmacc0','kreis0','karnika0']]
  };
  const GROSS = { kblock: .95, kbonsai: 1.25, kfels: 1.25, kstein: .7 };
  const setz = (c,q) => { const m=q.n.length-1; put(c,q.n.slice(0,m),q.x,q.y,+q.n[m],q.s,q.f); };
  function setzAuf(k,q,H,n,x,s,f,dazu) { // Bild ganz innerhalb des Stücks, Fuß nie in der Luft
    const name=n.slice(0,-1), v=+n.slice(-1); let M; for(const t in PROPSETS) if(t.startsWith('kor') && PROPSETS[t][n]) M=PROPSETS[t][n];
    if(!M) return; const W=M[4], ax=M[6]; let g=Math.min(s,(q.w-36)/W);
    for(;g>s*.55;g*=.87) {
      const li=(f<0?W-ax:ax)*g, re=W*g-li, X=clamp(x,q.x+18+li,q.x+q.w-18-re), h=[X-li*.75,X-li*.4,X,X+re*.4,X+re*.75].map(H);
      if(h.every(y=>y===y) && Math.max(...h)-Math.min(...h)<70) return k.wald.push({n,x:X,y:Math.max(...h)+7,s:g,f,...dazu});
    }
  }
  function pflanzen(b) {
    const k=b.kor, H=x=>b.H[Math.round(x/10)];
    const simse=b.plats.filter(q=>q.granit);
    // Die ganze Krone gehört auf einen breiten Rücken. Kleine Tritte und die
    // Lücken zwischen ihnen bleiben frei, ebenso Fahnen und zweite Laufwege.
    let kronenRand=-Infinity, letzteMarke=-Infinity;
    function pinie(q,v,x) {
      const bild=Object.values(PROPSETS).find(set=>set[v])[v];
      const s=Math.min((q.w-38)/bild[4],(.90+hash(x+1)*.12)*(v.startsWith('kschw')?.88:1));
      if(s<.74) return;
      const r=bild[4]*s/2, a=Math.max(q.x+18,kronenRand+18)+r, z=q.x+q.w-r-18;
      if(a>z) return;
      const X=clamp(x,a,z);
      if(k.fahnen.some(f=>Math.abs(X-f)<r+35) || simse.some(p=>X+r>p.x-24 && X-r<p.x+p.w+24)) return;
      k.wald.push({n:v,x:X,y:H(X)+10,s,f:hash(x)<.5?-1:1,g:1});
      kronenRand=X+r;
    }
    for(const q of k.teile) {
      if(['rutsche','strom','becken','bogen','insel','kugel','kuppel','watt','flussstein','tor'].includes(q.art)) continue;
      const ort=q.x<k.berg?'strand':q.x<k.bavella?'wald':q.x<k.fluss?'hoch':q.x<k.meer?'tal':q.x<k.bonif?'bucht':'kueste', [gross,klein]=GRUEN[ort];
      let n=0; const frei=x=>Math.abs(x-k.loch.x)>640 && Math.abs(x-b.goalX)>760;
      for(let x=q.x+70+hash(q.x)*60; x<q.x+q.w-60; x+=ort==='wald'?170+hash(x)*150:260+hash(x)*250) {
        const v=gross[Math.floor(hash(x+3)*gross.length)], g=GROSS[v.slice(0,-1)]||1;
        if(!frei(x) || q.w<300 && hash(x+5)>.4) continue;
        const baum=v.startsWith('kpin') || v.startsWith('kschw');
        if(baum) pinie(q,v,x);
        else if(!simse.some(p=>x>=p.x-90 && x<=p.x+p.w+90))
          setzAuf(k,q,H,v,x,g*(.78+hash(x+1)*.42),hash(x+2)<.5?-1:1,{g:1,o:n++});
      }
      for(let x=q.x+58+hash(q.x+4)*80; x<q.x+q.w-50; x+=150+hash(x+9)*210) {
        const v=klein[Math.floor(hash(x+3)*klein.length)];
        if(!frei(x) || v.startsWith('kholz') && q.art!=='sand') continue;
        if(v==='kmark0' && x-letzteMarke<4100) continue;
        if(setzAuf(k,q,H,v,x,.86+hash(x+1)*.3,hash(x+2)<.5 && v!=='kmark0'?-1:1) && v==='kmark0') letzteMarke=x;
      }
    }
    // Die Silhouette der Bavella-Nadeln gehört ins Panorama. Vor den
    // Trittflächen stehen keine freigestellten Felskulissen mehr.
    // Uferpflanzen nur unter der begehbaren Brücke.
    for(const q of k.bruecken) { const y=q.y+262; for(const [d,n,g] of [[185,'kmacc2',1.05],[225,'kschilf0',.8],[327,'kmacc2',.7],[388,'kschilf0',.6],[455,'kmacc2',.6],[530,'kmacc2',1.1],[570,'kschilf0',.95]]) k.wald.push({n,x:q.x+d,y,s:g,f:d%4?1:-1,g:1,o:d}); }
    k.wald.sort((p,q)=>(q.g||0)-(p.g||0));
  }

  // ---------- Boden: jedes Stück einmal malen, dann als Bild behalten ----------
  const PROFIL={"kbruecke0":[0.0,1.0,[86.8,77.5,70.0,62.5,54.3,46.9,39.4,31.9,25.0,17.5,10.0,3.1,0.0,3.1,10.0,17.5,25.0,31.9,39.4,46.9,54.3,61.8,69.3,76.8,85.0]],"kmass2":[0.119,0.866,[27.9,9.9,5.0,4.3,1.2,0.6,0.6,1.9,2.5,1.9,1.9,3.1,4.3,3.1,2.5,1.2,0.6,0.6,0.6,2.5,5.0,5.0,6.8,15.5,26.7]],"kblk2":[0.221,0.945,[27.3,11.2,5.0,1.9,0.6,0.6,1.9,3.1,4.3,6.2,8.1,9.9,11.2,13.0,14.3,14.9,16.1,17.4,18.0,19.2,19.8,21.1,22.3,24.8,29.1]],"kkalk1":[0.004,0.998,[14.3,4.3,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,2.5,11.2]],"kkup1":[0.149,0.746,[21.3,17.7,14.6,10.9,8.3,6.8,5.2,4.2,3.1,1.6,0.5,0.5,0.5,0.5,1.6,2.1,3.1,4.2,4.7,5.2,6.8,8.3,11.4,15.1,21.3]],"kfet2":[0.2,0.808,[33.8,25.2,19.4,15.1,11.5,7.9,5.8,4.3,2.9,2.2,1.4,0.7,0.7,0.7,1.4,1.4,2.2,4.3,5.8,7.9,10.8,13.7,17.3,23.0,33.1]],"kfet1":[0.239,0.871,[33.8,23.0,15.8,11.5,8.6,5.8,4.3,2.9,2.2,1.4,0.7,0.7,0.7,0.7,1.4,1.4,2.9,4.3,6.5,8.6,11.5,14.4,18.7,23.8,33.8]],"kfet0":[0.213,0.844,[33.8,23.8,18.0,13.7,9.4,7.2,5.0,3.6,2.2,1.4,1.4,0.7,0.7,0.7,1.4,2.2,2.9,4.3,6.5,8.6,10.8,13.7,18.0,22.3,33.1]],"kmass1":[0.104,0.869,[24.8,9.3,5.0,3.7,1.9,0.6,0.6,1.2,1.9,2.5,1.2,0.6,0.6,0.6,1.9,3.1,4.3,3.1,2.5,1.9,1.9,3.7,4.3,5.0,10.5]],"kkup0":[0.145,0.871,[20.8,17.2,13.5,10.4,8.8,6.8,4.2,2.1,0.5,0.0,0.0,0.5,1.0,1.6,2.1,2.1,2.6,3.6,4.2,5.7,8.8,10.9,12.5,15.1,20.8]],"kkup3":[0.084,0.935,[21.8,16.6,12.0,8.8,7.3,5.7,2.6,1.0,1.0,1.6,2.1,3.1,2.1,1.0,1.0,1.6,1.0,0.5,0.5,1.0,3.6,6.8,10.4,15.6,21.8]],"kkup2":[0.099,0.903,[21.3,16.1,13.0,9.4,6.2,5.2,5.2,3.6,2.1,0.5,1.0,3.1,6.2,16.6,6.2,2.6,0.5,0.5,1.6,4.2,6.2,8.3,10.4,14.0,21.3]],"kschi2":[0.091,0.94,[9.3,2.5,0.6,0.6,0.6,0.6,1.2,0.6,0.6,0.0,0.0,0.0,0.0,0.6,0.6,0.0,0.0,0.0,0.0,0.6,0.0,0.0,0.0,1.2,5.6]],"krund2":[0.156,0.872,[29.1,22.3,16.7,12.4,8.7,6.2,4.3,2.5,1.9,1.2,0.6,0.6,0.6,0.6,0.6,0.6,1.2,1.9,2.5,4.3,6.8,9.9,14.9,21.1,29.1]],"kblk0":[0.091,0.819,[28.5,21.1,16.7,14.3,13.0,12.4,12.4,12.4,12.4,11.8,10.5,9.9,8.7,8.1,6.8,6.2,5.0,3.7,3.1,1.9,0.6,0.0,0.6,4.3,26.0]],"kblk1":[0.102,0.939,[26.7,12.4,6.2,3.1,1.9,1.2,1.2,0.6,0.6,0.6,2.5,22.3,8.1,4.3,3.1,3.1,3.7,3.7,3.1,2.5,1.2,1.2,2.5,8.1,26.7]],"kmass0":[0.138,0.884,[27.9,10.5,5.6,4.3,1.9,0.6,0.6,1.2,2.5,3.1,3.1,2.5,1.2,0.6,0.6,0.6,1.9,3.1,2.5,1.9,1.9,3.1,4.3,5.6,10.5]],"kkalk2":[0.018,0.963,[13.0,5.0,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,2.5,11.8]],"kkalk0":[0.051,0.998,[14.9,6.2,1.9,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.9,10.2]],"krund1":[0.277,0.815,[27.3,22.3,18.0,14.3,11.2,8.7,6.2,4.3,3.1,1.9,1.2,0.6,0.6,0.6,1.2,1.9,3.1,4.3,6.2,8.1,11.2,14.3,18.0,22.3,27.3]],"krund0":[0.215,0.811,[26.7,21.7,18.0,14.9,11.8,9.3,6.8,5.0,3.7,2.5,1.9,1.2,0.6,0.6,1.2,1.2,2.5,4.3,5.6,8.1,10.5,13.6,17.4,21.1,26.0]],"kschi0":[0.036,0.941,[12.4,5.6,1.9,1.9,1.9,1.9,1.9,1.9,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,1.2,0.6,0.6,0.6,0.6,0.6,1.9,6.2]],"kschi1":[0.002,0.998,[10.2,5.0,1.2,1.2,1.2,1.2,1.9,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.2,0.0,0.0,0.0,0.0,1.2,5.3]]}; // gemessene Oberkanten
  const GRUND = {watt:'sand', sand:'sand', pfad:'grass', wurzel:'grass'};
  // Ein gemalter Fels, spaltenweise so verschoben, dass seine Oberkante genau auf der Lauflinie liegt
  function felsbild(c,n,v,x,w,lauf,unten,dunkel=0) {
    const {im,s:[,sx,sy,sw,sh,,bh],p}=prop(n,v), [pa,pb,P]=PROFIL[n+v], W=w/(pb-pa), k=W/p.w, H=bh*k*clamp(unten/(bh*k),.82,1.3), X0=x-pa*W, st=1/RS*2;
    for(let d=0; d<W; d+=st) {
      const u=d/W, z=clamp((u-pa)/(pb-pa),0,1)*(P.length-1), i=Math.min(P.length-2,Math.floor(z)), o=(P[i]+(P[i+1]-P[i])*(z-i))/bh*H;
      c.drawImage(im,sx+u*sw,sy,Math.min(st/W*sw,sw-u*sw),sh,X0+d,lauf(clamp(X0+d,x,x+w))-o,st,H);
    }
    return H;
  }
  const FELSIG=['insel','kugel','kuppel','fels','platte','flussstein'];
  const bild=q=>q.art==='bogen' || FELSIG.includes(q.art) && q.w<600;
  const form=(k,q)=>q.art==='kuppel'?'kkup':q.x<k.berg||q.x>=k.meer?'kmass':q.x<k.fluss?'kfet':q.w>300?'kkup':'krund';
  // Fels bis zum Grund; reicht das Bild nicht so tief, liegt ein breiterer Block darunter
  function stapel(c,n,v,x,w,lauf,mx,h) {
    const N=PROPZAHL[n], [pa,pb]=PROFIL[n+v%N], {s,p}=prop(n,v%N), H=s[6]*w/(pb-pa)/p.w;
    if(h>H*1.35) stapel(c,n,v+1,x-w*.09,w*1.18,()=>mx+H*.74,mx+H*.74,h-H*.74);
    felsbild(c,n,v%N,x,w,lauf,h>H*1.35?H:h);
  }
  const PROPZAHL={kkup:4,kmass:3,krund:3,kschi:3,kkalk:3,kblk:3,kfet:3};
  let bilder = new Map(), bilderL = null;
  // Vom Wasser geschliffene Kuppen. Der flache Scheitel ist dieselbe Kurve wie unter den Füßen.
  function rundstein(c,x,w,lauf,meer) {
    const y=lauf(x), h=meer?Math.max(180,914-y):181;
    const k=hash(x), p=new Path2D(), ruecken=new Path2D();
    for(let i=0;i<=w;i+=5) ruecken.lineTo(x+i,lauf(x+i));
    p.addPath(ruecken);
    p.bezierCurveTo(x+w*1.13,y+16,x+w*1.19,y+h*.67,x+w*.92,y+h*.85);
    p.bezierCurveTo(x+w*.72,y+h,x+w*.17,y+h,x-w*.06,y+h*.8);
    p.bezierCurveTo(x-w*.18,y+h*.68,x-w*.18,y+28,x,y);p.closePath();
    c.save();c.clip(p);
    c.fillStyle=pattern(c,'granit');c.fill(p);
    c.fillStyle=lg(c,x+w*.43,y-w*.18,x+w*.59,y+95,...(meer?
      ['#f2d89ebd','#b379499c','#745241df','#4c4145fa']:
      ['#ffe9cbb5','#cea98e81','#948487ac','#344159de']));
    c.fill(p);
    // Schmale Sonnenkante, eine verwitterte Flanke und Einschlüsse im Granit.
    c.strokeStyle=meer?'#ffebbcaf':'#fff6dcc7';c.lineWidth=12;c.stroke(ruecken);
    c.fillStyle='#25214444';c.beginPath();c.moveTo(x+w*.84,y-10);
    c.quadraticCurveTo(x+w*.88,y+23,x+w*.43,y+55);c.lineTo(x+w*1.4,y+h);
    c.lineTo(x+w*1.4,y-15);c.fill();
    c.fillStyle=lg(c,x,y+12,x,y+100,'#b17f5600','#47383485','#2c2d4177'); c.fill(p);
    for(let j=0;j<w*.68;j++){
      const X=x+w*(hash(x+j)*1.24-.12), Y=lauf(X)+hash(x+311+j)**1.5*88;
      c.fillStyle=j%3?'#44314855':'#ffedbd80';
      dot(c,X,Y,1+hash(j+3)*2.1,1+hash(j),k-.58);
    }
    c.restore(); c.lineJoin='round'; c.strokeStyle=INK;c.lineWidth=4;c.stroke(p);
  }
  function gemalt(L,q,pts,mn,mx) {
    const {x,w,art:a}=q, k=L.kor, lauf=X=>{const u=clamp((X-x)/10,0,pts.length/2-1), i=Math.min(pts.length/2-2,Math.floor(u)); return pts[2*i+1]+(pts[2*i+3]-pts[2*i+1])*(u-i)-3;};
    const meer=x<k.berg||x>=k.meer, tal=x>=k.fluss&&x<k.meer, h=a==='bogen'?w*.52:a==='insel'?Math.max(256,912-mn):meer?Math.max(150,(a==='kuppel'?752:812)-mn):tal?330:w*1.75, r=w*.6+40;
    const cv=mk((w+2*r)*RS,(mx-mn+h+80)*RS), c=cv.getContext('2d'), top=mn-40, bot=mx+h+40; c.scale(RS,RS); c.translate(r-x,-top);
    const v=Math.floor(hash(x)*3);
    if(a==='bogen') felsbild(c,'kbruecke',0,x,w,lauf,h);
    // Hohe Stufen an der Küste liegen schon im Granitmassiv. Nur niedrige
    // Trittsteine haben eine vom Wasser rund geschliffene Kuppe.
    else if(a==='insel' && mn>520 || a==='flussstein') rundstein(c,x,w,lauf,a==='insel');
    else if(!meer&&!tal) felsbild(c,'kfet',v,x,w,lauf,h);
    else stapel(c,form(k,q),v,x,w,lauf,mx,h);
    // Die Füße der gemalten Blöcke gehen in darunterliegende Felsen oder Sand über.
    c.globalCompositeOperation='destination-in';
    c.fillStyle=lg(c,0,bot-82,0,bot,'#000','#0009','#0000');
    c.fillRect(x-r,top,w+2*r,bot-top);
    return {cv,top,x:x-r,w:w+2*r,h:bot-top,bot,rand:null,tief:null};
  }
  function malen(L,q) {
    const {x,y,w,art:a}=q, S=L.S; let alt=y;
    const boden=i=>{const h=S[Math.round((x+i)/10)]; return alt=h===h && h!==undefined && Math.abs(h-alt)<60 ? h : alt;};
    const pts=[]; for(let i=0;i<=w;i+=10) pts.push(x+i,boden(i));
    const ys=pts.filter((_,i)=>i&1), mn=Math.min(...ys), mx=Math.max(...ys), mat=GRUND[a];
    if(bild(q)) return gemalt(L,q,pts,mn,mx);
    const top=mn-70, bot=mx+560, R=200;
    const cv=mk((w+2*R)*RS,(bot-top)*RS), c=cv.getContext('2d'); c.scale(RS,RS); c.translate(R-x,-top);
    const rand=new Path2D(); for(let i=0;i<pts.length;i+=2) rand.lineTo(pts[i],pts[i+1]);
    const p=new Path2D(rand), gy=X=>{const g=L.sicht(X); return g===Infinity||X<0?null:g;};
    if(mat) {
      const P=new Path2D(rand); P.lineTo(x+w+1,bot+40); P.lineTo(x-1,bot+40); P.closePath();
      const sm=[];
      for(let X=Math.floor(x/40)*40-120;X<=x+w+160;X+=40) {
        let s=0,n=0;
        for(let d=-260;d<=260;d+=40) {const h=S[clamp(Math.round((X+d)/10),0,S.length-1)]; if(h===h && Math.abs(h-y)<400) {s+=h;n++;}}
        sm.push(X,n?s/n:y);
      }
      ground(c,mat,P,rand,pts,bot,x,w,gy,sm);
    } else {
      const ye=pts[pts.length-1];
      p.lineTo(x+w+1.5,ye); p.lineTo(x+w+1.5,bot+40); p.lineTo(x-1.5,bot+40); p.lineTo(x-1.5,pts[1]); p.closePath();      // etwas Überstand, sonst blitzt zwischen zwei Stücken der Hintergrund durch
      const nass=['rutsche','strom','becken'].includes(a), tex='grau';
      c.lineJoin='round';
      c.fillStyle=pattern(c,tex); c.fill(p); c.save(); c.clip(p);
// Schatten folgt der Oberfläche in weichen Stufen, damit benachbarte Stücke nahtlos ineinander übergehen
      c.fillStyle='rgba(44,28,74,.085)'; for(let d=70;d<520;d+=50) { const b=new Path2D(); for(let i=0;i<pts.length;i+=2) b.lineTo(pts[i],pts[i+1]+d+9*Math.sin(pts[i]/83+d)); const g=9*Math.sin(x/83+d), h=9*Math.sin((x+w)/83+d); b.lineTo(x+w+2,ye+d+h); b.lineTo(x+w+2,bot+40); b.lineTo(x-2,bot+40); b.lineTo(x-2,pts[1]+d+g); c.fill(b); }
      c.strokeStyle='rgba(255,236,212,.55)'; c.lineWidth=30; c.stroke(rand); c.strokeStyle='#fff0d4'; c.lineWidth=11; c.stroke(rand);
      c.restore();
      c.strokeStyle=INK; c.lineWidth=5; c.lineCap='round'; c.stroke(rand);
      c.fillStyle=lg(c,0,bot-180,0,bot-2,'#33305a00','#33305a');
      c.fill(p);
      if(!nass && a!=='insel') { // einzelne Grasbüschel auf dem Fels
        const I=new Path2D(), U=GRAS.map(()=>new Path2D());
        for(let i=0;i*70<w-40;i++) { const X=x+30+i*70+hash(i+x)*34; if(X>x+w-24 || hash(i*3+x)<.45) continue; const Y=pts[2*Math.round((X-x)/10)+1]+5;
          for(let j=0;j<7;j++) { const h=9+hash(i*7+j)*15, b=(j-3)*3.4; halm(I,X+j*3.2,Y,h+3.4,3.7,b); halm(U[2+j%4],X+j*3.2,Y,h,2.4,b); } }
        c.fillStyle='#143a14'; c.fill(I); U.forEach((u,i)=>{c.fillStyle=GRAS[i];c.fill(u);});
      }
    }
    return {cv,top,x:x-R,w:w+2*R,h:bot-top,bot,rand,tief:mat?MAT[mat].deep:'#33305a'};
  }
  function stein(c,L,q) {
    if(bilderL!==L) { bilder.clear(); bilderL=L; }
    let b=bilder.get(q); if(b) bilder.delete(q); else b=malen(L,q);
    bilder.set(q,b); if(bilder.size>9) bilder.delete(bilder.keys().next().value);
    c.drawImage(b.cv,b.x,b.top,b.w,b.h);
    if(b.tief && b.bot<G.cam.y+VH) {
      c.fillStyle=b.tief; c.fillRect(q.x-.5,b.bot-2,q.w+1,G.cam.y+VH-b.bot+20);
    }
  }

  // Hangschutt und gegeneinander versetzte Granitblöcke verbinden gemalte und texturierte Flächen.
  function saum(c,L,q,t) {
    const {x,y,d,m,breite}=q;
    if(!q.block) {
      const meer=m==='sand' && Math.abs(y-616)<150;
      Ufer.kante(c,x,y,d,meer?Math.min(520,breite*6):breite,m,meer?'see':0,t);
      return;
    }
    // Sanft auslaufende Felspartien, mit eigener Schattierung in der Tiefe.
    if(!saeume.has(q)) {
      const cv=mk(440,840), ctx=cv.getContext('2d');
      ctx.translate(220,0);
      const legen=(n,v,X,Y,w,f)=>{
        const p=prop(n,v).p, s=w/p.w; put(ctx,n,X,Y+p.oy*s,v,s,f);
        return p.oy*s;
      };
      const tal=x>=L.kor.fluss && x<L.kor.meer;
      for(let i=0,Y=4;Y<840 && i<10;i++) {
        const w=i ? 275+hash(x+i)*132 : 193+hash(x)*57;
        const n=tal?'krund':i%3===2?'kmass':'kblock', v=Math.floor(hash(x+12+i)*(n==='kblock'?6:3));
        const X=d*((i%2?-1:1)*27+43*hash(x+i+7)-12);
        Y+=legen(n,v,X,Y,w,i%2?d:-d)*.6;
      }
      legen('kkup',Math.floor(hash(x)*4),d*7,1,125+61*hash(x),d);
      ctx.globalCompositeOperation='source-atop';
      ctx.fillStyle=lg(ctx,0,20,0,650,'#25193500','#281f4455','#231636ae'); ctx.fillRect(-220,0,440,840);
      ctx.globalCompositeOperation='destination-in';
      ctx.fillStyle=lg(ctx,-166*d,0,194*d,0,'#0000','#0002','#000a','#000','#000','#000b','#0003','#0000'); ctx.fillRect(-220,0,440,840);
      ctx.fillStyle=lg(ctx,0,630,0,840,'#000','#0000'); ctx.fillRect(-220,0,440,840);
      saeume.set(q,cv);
      if(saeume.size>5) saeume.delete(saeume.keys().next().value);
    }
    c.drawImage(saeume.get(q),x-220,y);
  }
  const saeume=new Map();

  // Von der Seite beleuchtete Oberkante mit zwei kurzen, nach unten laufenden
  // Enden. Im Hintergrund gibt es diese Markierung nicht.
  function lichtkante(c,p,x,y,x1,y1) {
    c.save(); c.lineJoin=c.lineCap='round';
    const kanten=new Path2D(p);
    for (const [X,Y,d] of [[x,y,1],[x1,y1,-1]]) {
      kanten.moveTo(X,Y); kanten.quadraticCurveTo(X+4*d,Y+4,X+7*d,Y+13);
    }
    c.strokeStyle=INK;c.lineWidth=8;c.stroke(kanten);
    c.translate(0,3);c.strokeStyle='#ffdc99';c.lineWidth=6;c.stroke(kanten);
    c.strokeStyle='#fff5cf';c.lineWidth=3;c.stroke(p);
    c.restore();
  }
  // Zwei im Hang verankerte Pfosten mit Kopfstreben lassen den Waldweg offen.
  function waldsteg(c,L,q,x,w) {
    const a=w-30;
    for(const d of [-1,1]) {
      const u=d*a, h=L.raw(x+u)-oben(q,x+u)+22;
      const z=Math.min(h-32,a+32);
      for(const [farbe,b,dy] of [[INK,20,0],['#61363a',15,0],['#ac6540',10,-2],['#e29559',2,-6]])
        ln(c,farbe,b,u,z+dy,d*5,22+dy);
      const holz=lg(c,u-10,0,u+10,0,'#985131','#e4a462','#ab623a','#763e33','#502c32');
      toon(c,[[rr(u-10,16,20,h-16,4),holz]],4);
      for(let j=40;j<h-30;j+=39) {
        const r=u+hash(q.x+j+d)*11-6;
        ln(c,'#58242a80',1.4,r,j,r+1.5,j+13,r,j+29);
      }
      for(const i of [-1,0,1]) {
        const y=z+i*5;
        ln(c,'#482b32',7,u-11,y+2,u+11,y-2);
        ln(c,'#ebbc78',3.6,u-11,y+2,u+11,y-2);
      }
    }
    const deck=lg(c,0,0,0,30,'#ffe29a','#edb269','#c97c40','#a65632','#713538');
    toon(c,[[rr(-w,0,2*w,30,6),deck]],4.5);
    for(let i=0;i<5;i++) {
      const r=-w+8+hash(q.x+i)*w, y=9+i*3.6;
      ln(c,i%2?'#80392e96':'#ffdf9088',1.4,r,y,r+w*.25,y+1,r+w*.72,y-1);
    }
    for(const u of [-a,a])
      toon(c,[[el(u,16,4),'#897472'],[el(u-1,15,2),'#fff2cb']],2.5);
  }
  function sims(c,L,q) {
    const w=q.w/2, x=q.x+w, y=oben(q,x);
    c.save(); c.translate(x,y);
    c.transform(1,q.sl,0,1,0,0);
    if(q.steg || x>=L.kor.berg && x<L.kor.bavella) waldsteg(c,L,q,x,w);
    else {
      // Breite, natürlich geklüftete Granitflanke. Den Rücken auf die exakte
      // Schräge schneiden, den Fuß hinter der unteren Laufkante auslaufen lassen.
      const v=q.sl<0?0:q.sl>0?2:1, rock=prop('kmass',v).p;
      const h=L.raw(x)-y, f=q.sl>0?-1:1;
      const [a,b]=PROFIL['kmass'+v], breite=q.w/(b-a);
      c.save(); c.beginPath(); c.rect(-w-60,0,2*w+120,h+110); c.clip();
      c.translate(f*(.5-(a+b)/2)*breite,-7);
      c.scale(f*breite/rock.w,(h+72)/rock.h);
      put(c,'kmass',0,rock.oy,v);
      c.restore();
    }
    const p=new Path2D(); p.moveTo(-w,0); p.lineTo(w,0);
    lichtkante(c,p,-w,0,w,0);
    c.restore();
  }
  // Eine warme Lichtkante und kleine Wegmarken folgen der echten Oberfläche der Tritte.
  function tritt(c,L,q) {
    const k=L.kor;
    const fels=q.x>=k.steil && (q.x<k.fluss || q.x>=k.granit) && ['fels','wurzel','tor','kugel','platte'].includes(q.art);
    const einzeln=bild(q) && (q.links || q.rechts);
    // Einzelne Tritte durchgehend betonen, am langen Ufer nur die offenen Enden.
    if(q.w>=600 || !(fels || einzeln || q.links && q.rechts)) {
      if(q.links) Ufer.lippe(c,L,q.links,L.S[q.links/ST],-1);
      if(q.rechts) Ufer.lippe(c,L,q.rechts,L.S[q.rechts/ST],1);
      return;
    }
    const w=Math.round(q.w/ST)*ST;
    if(!q.tritt){
      const p=new Path2D();
      for(let i=0;i<=w;i+=ST) p.lineTo(q.x+i,L.S[(q.x+i)/ST]+1);
      q.tritt=p;
    }
    lichtkante(c,q.tritt,q.x,L.S[q.x/ST]+1,q.x+w,L.S[(q.x+w)/ST]+1);
    c.save();
    if(q.art==='fels' && q.x<k.fluss && q.w<=340 && hash(q.x)>.91){
      const X=q.x+36, Y=L.S[(q.x+40)/ST]+24;
      c.translate(X,Y);c.rotate(-.16);
      toon(c,[[rr(-14,-7,28,15,3),'#fff4dc']],1.6);
      c.fillStyle='#ca493e';c.fillRect(-13,0,26,7);
    }
    c.restore();
  }

  function wasserfilm(c,L,q,t) {
    // Der Auslauf des Beckens trägt den Film bis über den Scheitel der nächsten Rinne.
    const strom=q.art==='strom', a=q.x-(strom?160:0), b=q.x+q.w;
    const lauf=X=>L.S[Math.round(X/ST)];
    if(!q.film) {
      const r=new Path2D(), f=new Path2D(), punkte=[], bahnen=[];
      const bach=strom && L.kor.wasser.find(w=>w.bach && w.x===b);
      // Vor dem ersten Trittstein biegt jede Farbschicht ins Bachbett ab.
      const rand=(p,d,zurueck=false)=>{
        const x=b+30-d*.61, y=lauf(b)+d, u=b+9-d*.4, v=x-9;
        if(zurueck) {
          p.lineTo(x,bach.y+3);
          p.bezierCurveTo(v,y+33,u,y,b-20,punkte.at(-1).y+d);
        } else p.bezierCurveTo(u,y,v,y+33,x,bach.y+3);
      };
      for(let X=a;X<=(bach?b-20:b+9);X+=10) {
        const x=Math.min(X,b), y=lauf(x), dicke=ease(sat((x-a)/(strom?95:66)))*(bach?1:ease(sat((b-x)/(strom?64:36))));
        punkte.push({x,y,dicke});
      }
      for(const [oben,unten,col] of [[-8,43,'#18789668'],[-6,31,'#34b4c6cf'],[-4,19,'#6fdcd8'],[-3,7,'#c9f7ec']]) {
        const p=new Path2D();
        for(const {x,y,dicke} of punkte) p.lineTo(x,y+oben*dicke);
        if(bach) { rand(p,oben); rand(p,unten,true); }
        for(let i=punkte.length-1;i>=0;i--) {
          const {x,y,dicke}=punkte[i]; p.lineTo(x,y+unten*dicke);
        }
        bahnen.push({col,p});
      }
      for(const {x,y,dicke} of punkte) { r.lineTo(x,y); f.lineTo(x,y+14*dicke); }
      if(bach) { rand(r,0); rand(f,14); }
      q.film={r,f,bahnen,bach};
    }
    c.save(); c.lineJoin=c.lineCap='round';
    const {r,f,bahnen,bach}=q.film;
    for(const {col,p} of bahnen){c.fillStyle=col;c.fill(p);}
    c.strokeStyle='#fff'; c.lineWidth=5; c.setLineDash([46,38,14,30,70,24]); c.lineDashOffset=-t*430; c.stroke(r);
    c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=3.4; c.setLineDash([18,74,40,51]); c.lineDashOffset=-t*330; c.stroke(f);
    c.setLineDash([]);
    for(let j=0;j<2;j++) {
      if(j && bach) {
        const y=welle(bach.y,t)(b+18);
        for(let i=0;i<5;i++) {
          const u=(t*2.3+i/5)%1, x=b-12+u*(56+hash(i)*9);
          c.globalAlpha=1-u*u; c.fillStyle='#edffffaf';
          dot(c,x,lauf(b)-5-14*u+u*u*80,2.7-u,1.8,Math.atan(2.6*u-.2));
        }
        c.globalAlpha=1; c.fillStyle='#94e5e3b0'; dot(c,b+18,y+3,23,7);
        for(let i=0;i<12;i++) {
          const u=(t*1.9+i/12)%1, x=b+18+(hash(i+8)-.5)*39+4*Math.sin(i+u*TAU);
          c.fillStyle=i%2?'#eeffff':'#aaf4ed';
          dot(c,x,y-2-4*Math.sin(u*Math.PI),6+u*3,3+u*3);
          c.globalAlpha=1-u; dot(c,x+(hash(i)-.5)*21*u,y-4-u*(1-u)*(48+47*hash(i+3)),2.4-u);
          c.globalAlpha=1;
        }
        continue;
      }
      const ort=j?b-18:a+17;
      for(let i=0;i<12;i++) {
        const u=(t*1.6+i/12)%1, X=ort+u*52-20;
        c.fillStyle=i%3?'#d4fffc':'#ffffff'; c.globalAlpha=1-u;
        dot(c,X,lauf(clamp(X,a,b))-Math.sin(u*Math.PI)*(5+hash(i)*9),4+hash(i+2)*8,3+hash(i)*4);
      }
    }
    c.restore();
  }

  // Die letzte Kiesreihe verliert sich im tieferen Wasser.
  let kies;
  function flussbett(c,q) {
    if(!kies) {
      const {im,s:[,x,y,w,h]}=prop('kbett');
      kies=mk(w,h);
      const g=kies.getContext('2d');
      g.drawImage(im,x,y,w,h,0,0,w,h);
      g.globalCompositeOperation='destination-in';
      g.fillStyle=lg(g,0,h*.48,0,h-4,'#000','#000a','#0002','#0000');
      g.fillRect(0,0,w,h);
    }
    const n=Math.ceil(q.w/870), w=q.w/n, h=w*kies.height/kies.width;
    for(let i=0;i<n;i++) {
      c.save(); c.translate(q.x+(i+.5)*w,q.y+142);
      if(i%2) c.scale(-1,1);
      c.drawImage(kies,-w/2-.5,-h,w+1,h);
      c.restore();
    }
  }

  function boden(c,L,x0,x1,t) {
    const k=L.kor,h=k.loch, da=(q,r=0)=>q.x+q.w>x0-r && q.x<x1+r;
    // Meer und Becken hinter den Felsen, damit zwischen ihnen keine Kanten zu sehen sind
    for(const q of k.wasser) if(q.meer && da(q)) {
      c.fillStyle=lg(c,0,q.y,0,q.y+240,...(q.bach?['#6fb7b4','#2f7f92','#1b5470']:['#9df0e0','#4bd6cf','#2bb7c4'])); c.fillRect(q.x,q.y+5,q.w,700);
      if(q.bach && q.unter===undefined) flussbett(c,q);
      if(!q.bach) { const g=new Path2D(); for(let x=Math.max(q.x,x0-20);x<=Math.min(q.x+q.w,x1+20);x+=20) g.lineTo(x,q.y+176-62*sat((k.steil-200-x)/500)+14*Math.sin(x/170)+7*Math.sin(x/61)); g.lineTo(Math.min(q.x+q.w,x1+20),q.y+900); g.lineTo(Math.max(q.x,x0-20),q.y+900); c.fillStyle=pattern(c,'sand'); c.fill(g); }
    }
    // Abstand zur Spielfläche halten. Die hintere Felswand beginnt unterhalb der Kante.
    for(const q of k.teile) if(q.art==='fels' && q.x>=k.berg && q.x<k.fluss && da(q,230)) {
      const n=Math.ceil(q.w/250), b=q.w/n, s=b*1.35/245;
      for(let j=0;j<n;j++) {
        const m=q.x+b*(j+.5);
        for(let y=L.raw(m)+610*s+48,i=0; y-600*s<G.cam.y+VH && i<7; y+=320*s,i++)
          put(c,'kfet',m+(i%2?-1:1)*b*.06,y,(Math.floor(hash(q.x+j)*3)+i)%3,s,i%2?-1:1);
      }
    }
    if(h.x>x0-1000 && h.x<x1+1000) {
      // Schattige Tiefe unter dem Durchsprung.
      c.fillStyle=lg(c,0,h.y+176,0,h.y+510,'#394065','#191a35','#121531');
      c.fillRect(h.x-114,h.y+174,228,1230);
      gipfel(c,h,t);
      c.fillStyle=lg(c,0,h.y+172,0,h.y+393,'#22183100','#211a38bb','#14142c');
      c.fillRect(h.x-112,h.y+172,224,1240);
    }
    for(const q of k.wald) if(q.x>x0-1100 && q.x<x1+1100) setz(c,q);
    for(const q of L.plats) if(q.granit && da(q,100)) sims(c,L,q);
    for(const q of k.flaechen) if(da(q,200) && !bild(q)) stein(c,L,q);
    for(const q of k.raender) if(!q.block && q.x>x0-160 && q.x<x1+160) saum(c,L,q,t);
    for(const q of k.teile) if(da(q,Math.max(250,q.w*.6)) && bild(q)) stein(c,L,q);
    for(const q of k.raender) if(q.block && q.x>x0-230 && q.x<x1+230) saum(c,L,q,t);
    for(const q of k.teile) if(da(q,20)) tritt(c,L,q);
    for(const q of k.teile) if(da(q,170) && (q.art==='rutsche'||q.art==='strom')) wasserfilm(c,L,q,t);
    if(G.fr%5===0) { const q=k.flaechen.find(q=>q.x>x1+80 && q.x<x1+760 && !bilder.has(q)); if(q) bilder.set(q,malen(L,q)); }      // nächstes Stück vorab malen, damit nichts ruckelt
  }
  function wasser(c,L,t) {
    for(const q of L.kor.wasser) {
      const {x,y,w,fall}=q; if(x-400>G.cam.x+VW || x+w+400<G.cam.x) continue;
      if(q.hell) {
        const welleY=y+13, p=new Path2D();
        for(let i=0;i<=w+28;i+=3) p.lineTo(x+i-14,welleY+2*Math.sin(i/13+t*3));
        c.save(); c.strokeStyle='#c9fffe'; c.lineWidth=3; c.stroke(p);
        p.lineTo(x+w+14,y+102);p.lineTo(x-14,y+102);
        c.fillStyle=lg(c,0,y,0,y+100,'#69ecd9a6','#057889b8','#097ca400'); c.fill(p);
        for (const v of [...G.P,G.buddy?.o]) if(v && v.x>x && v.x<x+w && v.y>welleY) {
          c.strokeStyle='#edffffb5'; c.lineWidth=2;
          c.stroke(el(v.x,welleY+1,28+5*Math.sin(t*5),5));
        }
        c.restore(); continue;
      }
      if(q.pool) { becken(c,L,q,t); if(!fall) continue; }
      if(q.meer) { flut(c,q,Math.max(x,G.cam.x-30),Math.min(x+w,G.cam.x+VW+30),t); continue; }
      if(fall) { // Wasserfall ins tiefe Becken
        const o=y-fall+55, H=y+10-o;
        // Über die Kuppe kippt ein freier Strahl. Beide Kanten schwingen, die Gischt läuft in der Gumpe aus.
        const rand=v=>x+5+5.7*Math.sqrt(v)+4*Math.sin(v/27-t*6)+2*Math.cos(v/9-t*12);
        const innen=v=>x-26+3.1*Math.sqrt(v)+4*Math.sin(v/22-t*7);
        const p=new Path2D(); p.moveTo(x-162,o+71);
        p.bezierCurveTo(x-102,o+69,x-96,o-9,x+5,o-6);
        for(let v=0;v<=H;v+=5) p.lineTo(rand(v),o+v);
        for(let v=H;v>20;v-=5) p.lineTo(innen(v),o+v);
        p.bezierCurveTo(x-22,o-4,x-101,o+105,x-162,o+71);p.closePath();
        c.save(); c.clip(p);
        c.fillStyle=lg(c,0,o-4,0,y+8,'#49cdc9','#73deda','#a0e9ed','#e9fffb');c.fill(p);
        c.lineCap=c.lineJoin='round';
        for(let i=0;i<18;i++) {
          const u=hash(i+8), v=(t*(420+hash(i)*210)+i*131)%(H+108)-108;
          const path=new Path2D();
          for(let j=0;j<=96;j+=4){
            const h=v+j;
            if(h<0) path.lineTo(x+h*1.5-13,o+Math.min(74,.009*h*h)+u*8);
            else path.lineTo(lerp(innen(h),rand(h),u),o+h);
          }
          c.strokeStyle=i%4?'#ffffffba':'#0d95b67a'; c.lineWidth=2+u*4;c.stroke(path);
        }
        c.restore();
        c.fillStyle='#5bdbd9a1'; dot(c,x+81,y+5,126,14);
        for(let i=0;i<18;i++) {
          const u=(t*1.4+i/18)%1, X=x+65+(hash(i+4)-.45)*180;
          c.fillStyle=i%2?'#ecfffe':'#adf4f2';
          dot(c,X,y-3-Math.sin(u*Math.PI)*9,11+6*u,5+8*u);
        }
        for(let i=0;i<22;i++) {
          const u=(t*1.25+i/22)%1; c.globalAlpha=1-u; c.fillStyle='#fff';
          dot(c,x+67+(hash(i)-.41)*290*u,y-18-175*u*(1-u)*(1+hash(i+3)),6-3*u);
        }
        c.globalAlpha=1;
      }
    }
  }
  const welle=(y,t)=>i=>y+4*Math.sin(t*2.6+i/24)+2*Math.cos(t*3.4-i/11);
  function glitzern(c,a,e,y,h,t) { for(let i=Math.floor(a/64);i*64<e;i++) { const X=i*64+hash(i)*40, W=9+9*Math.sin(t*1.8+i); if(X-W<a || X+W>e) continue; c.fillStyle='rgba(255,255,255,.6)'; dot(c,X,y+16+hash(i+2)*h,W,2); } }
  const wassertiefe=(c,y,bach)=>lg(c,0,y,0,y+(bach?330:560),...(bach?
    ['rgba(150,220,214,.45)','rgba(38,112,134,.72)','rgba(16,60,86,.98)']:
    ['rgba(170,246,232,.42)','rgba(60,210,206,.52)','rgba(24,160,184,.8)','rgba(14,112,150,.99)']));
  const wasserRand=new Map();
  function saumWasser(bach) {
    if(wasserRand.has(bach)) return wasserRand.get(bach);
    const cv=mk(170,910), c=cv.getContext('2d');
    c.fillStyle=wassertiefe(c,10,bach); c.fillRect(0,0,170,910);
    c.globalCompositeOperation='destination-in';
    c.fillStyle=lg(c,0,0,165,0,'#0000','#0005','#000c','#000'); c.fillRect(0,0,170,910);
    wasserRand.set(bach,cv); return cv;
  }
  function flut(c,q,a,e,t) { // klares, flaches Meer oder dunkler Bach vor den Felsen
    if(a>=e) return; const l=welle(q.y,t), p=new Path2D(); for(let i=a;i<=e+7;i+=8) p.lineTo(Math.min(i,e),l(Math.min(i,e)));
    const f=new Path2D(p); f.lineTo(e,q.y+900); f.lineTo(a,q.y+900); f.closePath();
    // Die Wasserfarbe verläuft am Ufer auf den Steinen. Im offenen Wasser reicht eine durchgehende Fläche.
    const breite=Math.min(q.bach?108:168,q.w*.3);
    const m=c.getTransform(), px=X=>(Math.round(X*m.a+m.e)-m.e)/m.a;
    const links=px(q.x+breite), rechts=px(q.x+q.w-breite);
    c.save(); c.clip(f);
    c.fillStyle=wassertiefe(c,q.y,q.bach);
    c.fillRect(links,q.y-10,Math.max(0,rechts-links),910);
    if(a<links || e>rechts) {
      const cv=saumWasser(!!q.bach);
      if(a<links) c.drawImage(cv,q.x,q.y-10,links-q.x,910);
      if(e>rechts) { c.save(); c.translate(q.x+q.w,0); c.scale(-1,1); c.drawImage(cv,0,q.y-10,q.x+q.w-rechts,910); c.restore(); }
    }
    c.restore();
    if(q.unter!==undefined) { c.save(); c.clip(f); c.globalAlpha=.2; c.translate(q.unter+380,2*q.y); c.scale(1,-1); put(c,'kbruecke',0,q.y-22,0,1); c.restore(); }
    c.strokeStyle='rgba(255,255,255,.95)'; c.lineWidth=4.5; c.stroke(p); glitzern(c,a,e,q.y,80,t);
  }
  function becken(c,L,q,t) { // Gumpe: das Wasser liegt genau in der Felswanne
    const S=L.S, y=q.y, tief=i=>{const h=S[i]; return h===h && h!==undefined && h>y;}; let i0=Math.round(q.x/10)+4, i1=i0; while(tief(i0-1) && i0>q.x/10-45) i0--; while(tief(i1+1) && i1<(q.x+q.w)/10+45) i1++;
    const a=i0*10-8, e=i1*10+8, l=welle(y,t), p=new Path2D(); for(let i=a;i<=e+7;i+=8) p.lineTo(Math.min(i,e),l(Math.min(i,e))); const f=new Path2D(p); for(let i=i1;i>=i0;i--) f.lineTo(i*10,S[i]+3); f.closePath();
    c.fillStyle=lg(c,0,y,0,y+80,'rgba(150,240,220,.55)','rgba(48,190,190,.72)','rgba(20,128,150,.88)'); c.fill(f); c.strokeStyle='rgba(255,255,255,.95)'; c.lineWidth=4.5; c.stroke(p);
    c.save(); c.clip(f); glitzern(c,a,e,y,26,t); c.restore();
    if(!q.fall) for(let i=0;i<9;i++) { c.fillStyle='#fff'; const u=(t*.9+i/9)%1; c.globalAlpha=1-u; dot(c,a+20+u*150,y+3+Math.sin(t*7+i*2)*3,20-u*12,9-u*5); } c.globalAlpha=1;
  }
  function karte(c,Q) {
    Q({who:'piet',x:402,y:596,an:'top'},1.45); Q({who:'matti',x:628,y:600,an:'run'},1.5);
  }
  return {bauen,imWasser,rutschen,fels,ton,zoom,hintergrund,vorn,boden,wasser,karte};
})();
LEVELS.kor={name:'Korsika',sub:'Vom Meer ins Gebirge und zurück',gem:4,song:'atl',item:'kastanie',itemName:'Kastanien',build:Korsika.bauen};
E.spalte={
  u(e) {
    if(e.zu || G.blende || G.st!=='play') return;
    for(const p of G.P) if(!p.bub && !p.ko && Math.abs(e.x-p.x)<144 && p.gr && p.y>e.spiegel+24 && p.pad.d) {
      e.zu=true; blende(e.x,e.y-70,()=>bonusRein(e)); break;
    }
  },
  d(c,e,t) {
    if(e.zu) return;
    // Ein Sprudeln im Flachwasser markiert den Einstieg ohne ein zweites Wasserbild.
    c.save();
    for(let i=0;i<13;i++){
      const u=(t*.68+i/13)%1, x=e.x+Math.sin(4*i)*52+Math.sin(t*3+i)*8, y=e.y-5-u*(e.y-e.spiegel+16);
      c.globalAlpha=1-u*u;
      c.strokeStyle='#edffff'; c.lineWidth=2.2;
      c.stroke(el(x,y,2+4*u+i%3));
      c.fillStyle='#fff'; dot(c,x-1,y-2,1.3);
    }
    c.globalAlpha=1;
    if(G.P.some(p=>!p.ko && !p.bub && Math.abs(p.x-e.x)<260))
      schrift(c,'↓ Tauchen',e.x-23,e.spiegel-137+4*Math.sin(t*3),34,'#fff');
    c.restore();
  }
};

// Eine Bache mit zwei Frischlingen flieht in die Macchia.
E.rotte={
  u(e,dt) {
    if(!e.flucht && G.P.some(p=>!p.bub && Math.abs(e.x-p.x)<460)) e.flucht=true;
    if(!e.flucht) return;
    e.ft=(e.ft||0)+dt; if(e.ft<.115) return;      // erst aufschrecken, dann rennen
    e.x+=dt*Math.max(550,...G.P.map(p=>p.vx+65)); e.y=G.L.raw(e.x);
    if(e.x>e.busch) e.dead=1;
  },
  d(c,e,t) {
    const f=e.flucht, schreck=f && e.ft<.115;
    c.save(); c.globalAlpha=sat((e.busch-e.x)/70);
    for(let i=2;i>=0;i--) {
      const x=e.x-i*104, y=G.L.raw(x); if(y===Infinity) continue;
      const g=(G.L.raw(x+20)-G.L.raw(x-20))/40, rot=Math.abs(g)<1.2?Math.atan(g):0;
      const n=i?'kf':'kb', v=!f?Math.floor(t*2.2+i*.7)%2:schreck?2+Math.floor(e.ft*9)%2:Math.floor(t*10+i*1.4)%4;
      put(c,n+(f && !schreck?'r':'s'),x,y+3,v,1,1,rot);
    }
    c.restore();
  }
};

// Mauereidechsen sonnen sich, huschen dann mit kurzen Schritten unter die Steine.
// Kleine Tyrrhenische Mauereidechse. Die diagonalen Beinpaare wechseln
// zwischen Abstützen und Vorschwingen. Der Schwanz folgt dem Becken.
E.echse = {
  u(e,dt) {
    if (!e.los && G.P.some(p=>!p.ko && !p.bub && Math.abs(e.x-p.x)<253 && Math.abs(e.y-p.y)<220)) e.los=true;
    if (!e.los) return;
    const dx=dt*(484+92*Math.sin(G.t*22));
    e.schritt=(e.schritt||0)+dx*.106;
    e.x+=dx;
    if(e.x>=e.ende) e.dead=true;
    else e.y=G.L.raw(e.x);
  },
  d(c,e,t) {
    const lauf=e.schritt||0, s=e.los?Math.sin(lauf):0;
    const schlag=e.los?Math.cos(lauf):Math.sin(3*t)*.35;
    const hang=Math.atan((G.L.raw(e.x+18)-G.L.raw(e.x-18))/36);
    c.save(); c.globalAlpha*=sat((e.ende-e.x)/70);
    c.translate(e.x,e.y); c.rotate(hang);
    c.fillStyle='#32254c49';dot(c,-2,0,38,4);
    const y=-13-Math.abs(s)*3+(e.los?0:Math.sin(t*5));
    function bein(vorn,nah) {
      const ph=lauf+(vorn===nah?0:Math.PI), d=vorn?1:-1;
      const x=d*13, f=x+d*3+(e.los?12*Math.cos(ph):0), h=e.los?-7*Math.max(0,Math.sin(ph)):0;
      const knie=x+d*9+(f-x)*.45;
      for(const [w,col] of [[7,INK],[3.6,nah?'#92d635':'#4a9654']]) {
        ln(c,col,w,x,y+1,knie,y+3,f,h-2,f+5,h-2);
      }
    }
    bein(false,false); bein(true,false);
    const schwanz=new Path2D();
    schwanz.moveTo(-13,y-5);
    schwanz.bezierCurveTo(-40,y-4+7*s,-39,-1,-64,-11+8*schlag);
    schwanz.bezierCurveTo(-47,1,-37,y+7+6*s,-12,y+5);
    c.translate(0,y);
    const rumpf=pa('M-23 0 Q-13 -13 7 -8 Q15 -6 21 -12 Q31 -17 40 -6 Q44 0 34 1 L19 2 Q-4 14 -23 0Z');
    c.save();c.translate(0,-y);toon(c,[[schwanz,'#70b83e']],2.5);c.restore();
    toon(c,[[rumpf,lg(c,0,-12,0,7,'#c7ef49','#61b73c','#387c45')]],2.8);
    ln(c,'#fdf592',3,-16,1,1,3,18,-2,30,-2);
    for(let i=0;i<5;i++){c.fillStyle='#27604b';dot(c,-12+i*6,-3+i%2*2,1.8);}
    toon(c,[[el(28,-8,5,5),'#fff8cd']],1.7);
    c.fillStyle=INK;dot(c,30,-8,2.8);dot(c,38,-6,1);
    c.fillStyle='white';dot(c,30,-9,1);
    c.translate(0,-y);bein(false,true);bein(true,true);c.restore();
  }
};

// Kiesel späht hinter dem Granit hervor. Das Ziel steht schon beim Ausholen fest.
WESEN.kiesel={b:'r',stern:7,einzeln:true};
E.kiesel={
  u(e,dt) {
    if(G.st!=='play') return;
    const spieler=G.P.filter(p=>!p.ko && !p.bub && Math.abs(p.x-e.x)<560 && Math.abs(p.y-e.y)<300);
    const p=spieler.sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x))[0];
    e.frei=Math.max(0,(e.frei||0)-dt);
    const phase=(n,d)=>{e.phase=n;e.zeit=d;};
    if(e.getroffen) {e.getroffen=false;phase('versteckt',1.45);}
    const oben=e.phase!=='versteckt';
    e.h=lerp(e.h||0,oben && (p||e.phase!=='wacht') ? 1:0,1-Math.exp(-11*dt));
    if(e.h>.56) foe(e,43,125);
    if(e.getroffen || e.dead) return;
    if(!p && e.phase==='wacht') return;
    e.zeit-=dt;
    if(e.zeit>0) return;
    if(e.phase==='wacht') {
      e.f=p.x>e.x?1:-1; e.ziel=clamp(p.x+clamp(p.vx*.48,-158,158),e.x-510,e.x+250);
      e.gy=G.L.raw(e.ziel);
      phase('wurf',.68);
    } else if(e.phase==='wurf') {
      G.L.ents.push({type:'wurfstein',x:e.x,y:e.y-150,x0:e.x,y0:e.y-150,ziel:e.ziel,gy:e.gy,t:0});
      phase('pause',.72); Sound.play('throw');
    } else if(e.phase==='pause') phase('versteckt',1.55);
    else phase('wacht',.48);
  },
  d(c,e,t) {
    const h=e.h||0;
    c.save();c.beginPath();c.rect(e.x-118,e.y-210,236,212);c.clip();
    c.translate(e.x,e.y+67-114*h);c.scale(e.f||-1,1);
    gspr(c,'wz_r'+(e.phase==='wurf'?1:e.phase==='pause'?2:0),0,0,.91);
    if(e.phase==='wurf') put(c,'krund',3,-91+Math.sin(t*16)*3,1,.155);
    c.restore();
    put(c,'krund',e.x,e.y+8,1,.36);
    if(e.phase==='wurf') {
      c.save(); c.strokeStyle='#e65428';c.lineWidth=4;c.stroke(el(e.ziel,e.gy-6,32,8));
      c.fillStyle='#ffcb59aa';dot(c,e.ziel,e.gy-6,31,7); c.restore();
    }
    if(h>.6) for(let j=0;j<2;j++) toon(c,[[el(e.x-10+20*j,e.y-194,7),j<e.hp?'#ff5362':'#fffb']],2);
  }
};
E.wurfstein={
  u(e,dt) {
    const u=e.t=Math.min(1,e.t+dt/.84);
    e.x=lerp(e.x0,e.ziel,u); e.y=lerp(e.y0,e.gy-14,u)-575*u*(1-u);
    for(const p of G.P) if(!p.ko && !p.bub) {
      if(drauf(p,e.x,e.y,18)) {e.dead=true;break;}
      if(Math.abs(e.x-p.x)<33 && Math.abs(e.y-p.y+44)<56) {
        hurt(p,Math.sign(e.ziel-e.x0)||1,KLEIN);e.dead=true;break;
      }
    }
    if(u>=1 || e.dead) {
      e.dead=true;burst(e.x,e.y,6,['#f6d9a8','#a0907c'],{v:118,k:'dot',g:700});
    }
  },
  d(c,e) {c.save(); c.translate(e.x,e.y); c.rotate(9*e.t); put(c,'krund',0,19,1,.155); c.restore();}
};
