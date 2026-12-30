// Vom Sand zur Bocca di Bavella. Alle begehbaren Silhouetten stammen aus Bau.H.
const Korsika = (() => {
  function bauen(b) {
    const k = b.kor = { teile: [], fahnen: [], wasser: [], bruecken: [], wald: [], rutschen: [], felsen: [] }, NN = 616, s = stufe();      // NN: Meeresspiegel
    b.mat = 'sand';
    const ort = (name, bg, hot = false) => b.zone({ mode: 'foot', bg, name, hot });
    function platte(dx, h, w, sl, n=3) {
      b.plat(dx,h,w,'unsichtbar',{sl,granit:true});
      b.row(dx+40,h+64,n,(w-80)/(n-1),-sl);
    }
    function weg(w, up = 0, art = 'fels', buckel = 0) {
      const x = b.x, y = b.y, q = { x, y, w, art }; w = Math.round(w / ST) * ST; b.mat = ['pfad','wurzel'].includes(art) ? 'grass' : 'sand';
      k.teile.push(q);
      b._p(w, art === 'bogen' ? u => y - 84 * (1 - Math.sqrt((2 * u - 1) ** 2 + .004)) : u => y - up * ease(u) - buckel * Math.sin(Math.PI * u) ** 2);
      b.y -= up;
      return q;
    }
    function sprung(l, h, w, art = 'fels', nass = false, bogen = l > 125) {
      const x = b.x, y = b.y;
      if (bogen) b.arc(-22, 72 + Math.max(0,h), l + 44, l > 200 ? 160 : 90, 3);
      const see = k.fluss && !k.meer ? k.bach : NN;
      b.gap(l, nass ? 'water' : 'void').step(h); b.gaps[b.gaps.length - 1].see = see;
      b.H[b.H.length-1] = b.y;
      weg(w, 0, art, art === 'watt' ? 0 : art === 'flussstein' ? w*.155 : art === 'insel' || art === 'flach' ? Math.min(42,w*.13) : art === 'kugel' ? 45 : art === 'kuppel' || art === 'fels' && k.fluss && !k.meer ? w * (art === 'fels' ? .19 : .14) : Math.min(w * .09, 19));
    }
    // Speicherpunkte auf dem Aufstieg, am Gipfel, im Tal und an der Küste.
    // Die kleinen ebenen Rastflächen bleiben auch ohne Fahne erhalten.
    // Vor den weiten Sprüngen von Santa Giulia (8) steht auf jeder Stufe eine Fahne.
    const speicher = [[0,1,2,4,5,6,8],[1,2,4,5,6,8],[1,4,5,6,8],[2,5,8]][s];
    let rastplatz = 0;
    function rast(art = 'fels') {
      if (speicher.includes(rastplatz++)) k.fahnen.push(b.x + 180);
      weg(440, 0, art);
    }
    // Maße je Schwierigkeitsgrad, von … bis. Der Wechsel macht benachbarte Sprünge verschieden.
    const mass = (tab,j) => Math.round(lerp(...tab[s],[.2,.85,.45,1,.05,.65][j%6])/ST)*ST;
    const kiesel = (x,ab=0,warte=.5) => { if (s >= ab) b.ent('kiesel',x,0,{zeit:warte,phase:'wacht',hp:2}); };
    ort('Palombaggia','kor1');
    b.hug(360,64,6).crate(780);      // flache Trittsteine, danach hinauf auf das rotbraune Felsmassiv
    weg(1050,0,'sand');
    // Brocken im klaren Wasser. Hinter der Mitte ragt die zerklüftete Felsgruppe auf:
    // oben über Schulter und Gipfel, unten von Brocken zu Brocken.
    const lx=[[100,130],[130,170],[150,210],[170,260]], bx=[[200,280],[170,250],[140,210],[120,180]], hf=[1,1.2,1.5,1.8][s];
    [18,24,-22,-18,8,-6,26,-12].forEach((h,i)=>{
      if (i===3) k.gruppe={x:b.x-200,y:806};
      sprung(i===3 && s<2 ? 60 : mass(lx,i),h*hf,mass(bx,i+2),'kuppel',true);
    });
    const {x:gx,y:gy}=k.gruppe, stand=(q,x,y,w,o={})=>b.plats.push({x,y,w,kind:'unsichtbar',...o});
    for(const [x,h,w] of [[284,293,196],[498,392,58],[594,475,268],[936,255,206]]) stand(0,gx+x,gy-h,w);
    for(const [x,h] of [[330,365],[432,365],[528,470],[930,480],[1010,395],[1085,330]]) b.star(gx+x-b.x,h+b.y-gy);
    b.fundkiste(gx+735-b.x,475+b.y-gy);
    b.ent('wisp',410); weg(720,26,'sand'); k.steil = b.x;
    for (const [i,h] of [95,105,100,112,105,108].entries()) {
      sprung([60,90,50,100,70,80][i],h,[220,190,250,180,230,300][i],'fels',true); b.star(-100,100);
      if (i===2) platte(-190,150,176,-.12);
      if (i===5) b.item(-80,145);
    }
    sprung(70,b.y-654,950,'watt',true); b.hug(-860,60,9,80);      // hinab ins knietiefe Wasser
    sprung(40,54,420,'sand',true);
    for (const [i,h] of [105,112,108,115,105].entries()) { sprung(50+i%2*30,h,[200,180,220,170,260][i],'fels',true); if (i%2) b.star(-90,100); }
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
    rotte(970,330);
    k.bruecken.push({x:b.x,y:b.y,w:760});
    k.wasser.push({x:b.x,w:760,y:b.y+248,meer:true,bach:true,unter:b.x});
    b.arc(90,95,580,72,6); weg(760,0,'bogen');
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
    b.hug(180,63,6,120); weg(860,-290,'pfad');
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
    kiesel(690); kiesel(1170,3,1.9);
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
    kiesel(960,2);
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
    // Flussabwärts bringt jede Runde eine neue Aufgabe: 1 über Treibholz hüpfen, 2 von den Buckeln
    // abspringen und in die Gumpe stürzen, 3 Steintreppe, 4 Hochsteg und Gabelung, 5 schwere Steintreppe,
    // 6 der große Sprung.
    const H=x=>b.H[Math.round(x/ST)];
    const reihe=(folge,j0)=>{
      const x=b.x; let y=b.y, tief=y;
      for(const h of folge) tief=Math.max(tief,y+=h);
      k.bach=tief+22;
      folge.forEach((ab,j)=>{
        const w=[240,215,295,210,220,320][(j0+j)%6];
        sprung(j?[90,120,70,130,80][(j0+j)%5]:60,-ab,w,'flussstein',true,false);
        b.star(-w/2,104);
      });
      k.wasser.push({x,w:b.x-x,y:k.bach,meer:true,bach:true});
    };
    // Eine Rinne mit Buckeln [Lage, Höhe, Breite] und Treibholz [Lage, ab Stufe]. Sterne zeigen die Bahn darüber.
    const rinne=(w,fall,art,buckel=[],holz=[])=>{
      const x=b.x, y=b.y, q={x,y,w,art};
      b.mat='sand'; k.teile.push(q);
      b._p(w,u=>y+fall*ease(u)-buckel.reduce((n,[l,h,g])=>n+(Math.abs(u-l)*w<g/2?h*Math.cos(Math.PI*(u-l)*w/g)**2:0),0));
      b.y+=fall;
      for(const [u,ab] of holz) if(s>=ab) {
        const X=Math.round((x+w*u)/ST)*ST;
        b.ent('treibholz',X-b.x,undefined,{v:Math.round(X/ST)%2});
        for(const [d,h] of [[-70,140],[60,150]]) b.star(X+d-b.x,b.y-H(X+d)+h);
      }
      return q;
    };
    const pool=(tiefe,breite)=>{
      b.step(-tiefe);
      k.wasser.push({x:b.x,y:b.y-55,w:breite,pool:true,fall:tiefe});
      weg(breite-170,0,'becken'); weg(170,75,'becken');
    };
    const TAB=[[35,55],[45,75],[55,95],[60,110]];
    // Von rundem Stein zu Stein den Bach hinab. Das Wasser folgt den Stufen, zwei Steine wackeln.
    const treppe=(n,los,wackel)=>{
      const x=b.x, L=[[70,120],[90,160],[120,210],[140,250]], W=[[210,260],[180,230],[145,190],[120,165]];
      const hinauf=[0,0,40,50][s], jede=[99,99,4,3][s], stufen=[];
      let see=b.y+26;
      for(let j=0;j<n;j++) {
        const auf=j%jede===jede-1 && j<n-1, h=auf?hinauf:-mass(TAB,j+los), l=auf?L[s][0]+20:mass(L,j+los+2), w=mass(W,j+los+1);
        see=k.bach=Math.max(see,b.y+26,b.y-h+26);
        stufen.push([b.x,b.x+l,see]);
        sprung(l,h,w,'flussstein',true,j%3===0);
        if(j%3) b.star(-w/2,104);
        if(wackel.includes(j)) k.teile.at(-1).wackel=1;
      }
      k.wasser.push({x,w:b.x-x,y:stufen[0][2],meer:true,bach:true,stufen});
    };
    const ufer=(...wer)=>{ for(const [x,ab,warte] of wer) kiesel(x,ab,warte); weg(wer.length?860:560,0,'fels'); };
    const treppenfall=(n,los)=>{ let h=0; for(let j=0;j<n;j++) h+=j%[99,99,4,3][s]===[99,99,4,3][s]-1 && j<n-1?-[0,0,40,50][s]:mass(TAB,j+los); return h; };
    // Was Steine, Treppen und Wasserfälle nicht schaffen, teilen sich die drei langen Rinnen.
    const RINNE=(600-b.y-2278-treppenfall(7,0)-treppenfall(8,3))/3;
    // Runde 1
    reihe([28,-18,42],0);
    let von=b.x;
    b.hug(130,64,3,90); rinne(1500,RINNE,'rutsche',[],[[.3,0],[.74,1]]); pool(0,460);
    rinne(1120,445,'strom',[],[[.5,2]]);
    k.rutschen.push({von,bis:b.x,stein:true});
    // Runde 2: vom zweiten Buckel durch den Ring, danach frei in die Gumpe stürzen
    reihe([58,27,-34,52],1);
    von=b.x;
    rinne(1500,RINNE,'rutsche',[[.27,58,320],[.66,68,340]],[[.45,3]]);
    for(const [u,h] of [[.27,150],[.35,182],[.43,150]]) b.star((u-1)*1500,b.y-H(b.x+(u-1)*1500)+h);
    b.ent('ring',-.33*1500+70,b.y-H(b.x-.33*1500)+205);
    pool(0,460);
    k.rutschen.push({von,bis:b.x,fall:true});
    b.arc(0,90,210,65,4); pool(405,790);
    von=b.x-300; rinne(1300,445,'strom',[],[[.25,1],[.66,2]]);
    k.rutschen.push({von,bis:b.x});
    // Runde 3
    ufer([590,0],[250,3,1.8]);
    treppe(7,0,[3,5]);
    rast();
    // Runde 4: vom ersten Stein mit einem Doppelsprung auf die Stege. Die vier
    // Pfosten stehen auf Stein 1, 3, 4 und 6. Unten bleibt die Furt frei.
    b.plat(165,216,760,'unsichtbar',{granit:true,steg:true,sl:-.055})
      .row(230,284,3,300,.055)
      .ent('ring',1090,543)
      .plat(1180,230,740,'unsichtbar',{granit:true,steg:true,sl:.08})
      .row(1240,289,3,300,-.08);
    reihe([38,21,-24,36,-16,28],4);
    // Gabelung: Wer am Buckel abspringt, läuft oben über die Felsrücken. Unten treibt Holz.
    von=b.x;
    rinne(1900,RINNE,'rutsche',[[.16,62,330]],[[.40,0],[.76,1]]);
    for(const [d,w,h] of [[500,240,150],[870,230,176],[1220,250,165]]) {
      const x=von+d, m=x+w/2, sl=(H(m+60)-H(m-60))/120, y=H(m)-h-sl*w/2;
      b.plats.push({x,y,w,kind:'unsichtbar',granit:true,sl});
      for(const u of [.18,.5,.82]) b.star(x+w*u-b.x,b.y-y-sl*w*u+64);
    }
    pool(0,460);
    rinne(1240,445,'strom',[[.62,56,300]],[[.28,2]]);
    k.rutschen.push({von,bis:b.x});
    // Runde 5
    ufer([600,1],[240,2,1.8]);
    treppe(8,3,[2,4,6]);
    // Runde 6: der große Sprung. Drei Absprunghöhen an einer Wand, darunter das tiefe Becken.
    weg(480,0,'fels').kahl=1;
    b.star(-300,64).star(-200,64);
    weg(200,0,'wand');
    const wand=k.wand={x:b.x-323, kante:b.x, y:b.y+203, see:b.y+175, bis:b.x+1100, best:0, ringe:[]};
    b.plats.push({x:wand.x+62,y:wand.y-340,w:196,kind:'unsichtbar',wand:1},{x:wand.x+64,y:wand.y-483,w:196,kind:'unsichtbar',wand:1});
    b.star(-190,64).star(-190,210).star(-150,210).star(-190,352).star(-150,352);
    b.ent('ring',345,270);
    for(const [d,h] of [[90,470],[200,520],[290,430]]) b.star(d,h);
    for(const [d,n] of [[540,0],[700,1],[860,2]]) b.ent('badegast',d,-175,{n});
    b.step(-255);
    k.wasser.push(wand.q={x:b.x,y:wand.see,w:1100,pool:true,fall:255,still:true});
    // Am Fuß der Wand liegen zwei Brocken: Wer noch einmal springen will, klettert hier zurück.
    b.plats.push({x:b.x+4,y:wand.see-50,w:88,kind:'unsichtbar',tritt:1});
    weg(920,0,'becken'); weg(180,100,'becken');
    von=b.x; b.hug(140,64,3,95); rinne(1600,445,'strom',[],[[.27,0],[.68,1]]);
    k.rutschen.push({von,bis:b.x});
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
    b.hug(125,65,5,125); weg(750,0,'watt');
    weg(240,65,'watt');
    kiesel(500,1);
    weg(690,0,'sand');
    insel(weit,18,310);
    rast('insel');

    k.bonif = b.x; ort('Bonifacio','kor6');
    // Die Kalkstufen erobern und von oben über die Bucht springen.
    insel(120,108,210);
    insel(170,212,190);
    insel(140,318,330);
    b.star(-130,108);
    insel(weit+20,146,340);
    insel(170,38,250);
    insel(weit,104,300);
    insel(130,74,300);
    k.granit = b.x;
    ort('Les rochers de Santa Giulia','kor1',true);
    rast();
    // Weite Abstände je Stufe. Aufwärts gelten die beiden kleineren, sonst die beiden großen Lücken.
    const luecke=[[110,150,130,180],[140,190,165,220],[170,240,205,280],[200,290,240,330]][s];
    const schmal=[1,.85,.7,.58][s];
    let rauf=0, runter=0;
    const meerfels=(h,w,art='kugel')=>{
      const l=h>30?luecke[rauf++%2*2]:luecke[1+runter++%2*2];
      sprung(l,h,Math.round(w*schmal/ST)*ST,art,true);
      return l;
    };
    // Zuerst flache runde Felsen, weit verstreut im klaren Wasser
    for(const [i,[h,w]] of [[-40,330],[26,280],[-32,360],[30,290],[-36,340]].entries()) {
      const l=meerfels(h,w,'flach');
      if(i===1) b.item(-Math.round(w*schmal)-l/2,168);
    }
    const x=b.x, y=b.y;
    // Über Sand ins Meer. Am Felsen mit ↓ abtauchen oder auf die trockene Stufe springen.
    weg(110,0,'sand');
    weg(300,y-660,'watt');
    b.ent('spalte',142,0,{spiegel:NN,raus:[x+865,540]});
    weg(240,0,'watt');
    b.step(120); b.H[b.H.length-1]=b.y;
    weg(360,0,'fels');
    // Dann die riesigen Blöcke. Zwei Grate mit eigenen Landeflächen liegen über den runden Rücken.
    k.riesen=b.x;
    [[96,300],[104,270],[46,240],[-110,300],[53,270],[-67,370],[-116,240],[94,300],[102,230],[-80,300],[80,270],[-105,370],[-90,300,1],[-40,340,1]].forEach(([h,w,flach],i)=>{
      meerfels(h,w,flach?'flach':'kugel');
      if (i===7) k.grat=b.x;
      if (i===2) platte(-216,160,230,-.14);
      if (i===8) platte(-216,160,197,-.14);
      if (i===3) platte(-278,315,250,.07,2);
      if (i===4) { platte(-245,220,205,.10,2); b.ent('ring',92,440); }
      if (i===5) platte(-290,227,235,.14,2);
      if (i===6) platte(-225,174,205,.12);
      // Hinter dem ersten Grat federt der Wisp den Sprung zum letzten Sims ab.
      if (i===9) platte(-295,308,256,-.10,2);
      if (i===10) {
        b.plat(-260,264,245,'unsichtbar',{granit:true,sl:0});
        b.ent('hover',-200,310,{amp:18});
      }
      if (i===11) platte(-310,174,290,.09);
    });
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
      if(l.art==='flussstein' && r.art==='fels') k.raender.push({x,y,block:true,d:1});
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
    k.wackler=k.teile.filter(q=>q.wackel);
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

  // Höhe der Wasserlinie. An den Steintreppen fällt sie von Stein zu Stein.
  function linie(q,x) {
    if(!q.stufen) return q.y;
    let y=q.y;
    for(let i=0;i<q.stufen.length;i++) {
      const [,ende,see]=q.stufen[i], naechste=q.stufen[i+1];
      if(!naechste || x<=ende) return see;
      if(x<naechste[0]) return lerp(see,naechste[2],ease((x-ende)/(naechste[0]-ende)));
      y=naechste[2];
    }
    return y;
  }
  function rutschen(p,dt) {
    const L=G.L, k=L.kor;
    const bahn=p.x>=k.fluss && p.x<k.meer && k.rutschen.find(q=>p.x>=q.von && p.x<q.bis);
    if(!bahn || p.on?.granit) { p.bach=false; return false; }
    // Hoch über der Rinne fliegt man frei. Erst kurz über dem Wasser greift die Strömung.
    if(!p.bach && !p.gr && p.y<L.raw(p.x)-34) return false;
    if(!dt) return true;
    p.bach=true; p.duck=p.gr; p.f=1; p.on=null; p.slide+=dt;
    p.dash=p.br=p.nach=p.flug=p.wir=p.st=p.schirm=p.hurt=0;
    p.pad.sp=9;
    special(p,dt);
    const hoehe=x=>L.raw(clamp(x,bahn.von,bahn.bis-.1));
    const hang=(hoehe(p.x+14)-hoehe(p.x-14))/28;
    // Im Becken ausrollen, danach wieder beschleunigen. ← bremst, → gibt Schwung.
    const tempo=345+395*sat(hang*3)+70*(p.pad.r-p.pad.l);
    p.vx=clamp(tempo,Math.max(330,p.vx-810*dt),Math.max(330,p.vx)+500*dt);
    if(p.pad.jp<.14) {
      if(p.gr) { // Ein Buckel wirft höher als die ebene Rinne.
        p.vy=(-780+Math.min(0,hang*p.vx)*.6)*hoch(p); p.gr=false; p.dj=p.cut=true; p.pad.jp=9; p.rot=p.rv=0; jumpFx(p);
      } else if(p.dj && !kurzVorLandung(p)) {
        p.vy=-640*hoch(p); p.dj=false; p.pad.jp=9; p.rot=0; p.rv=TAU/.42; Sound.play('salto');
      }
    }
    if(p.cut && !p.pad.j && p.vy<-260) { p.vy*=.55; p.cut=false; }
    const alt=p.y;
    p.x+=p.vx*dt;
    const y=hoehe(p.x);
    if(!p.gr) {
      p.vy=Math.min(1150,p.vy+2400*dt); p.y+=p.vy*dt;
      // Auf den Felsrücken über der Rinne wird wieder gelaufen.
      const q=p.vy>0 && G.near.find(q=>q.granit && p.x>q.x-7 && p.x<q.x+q.w+7 && alt<=oben(q,p.x)+16 && p.y>=oben(q,p.x));
      if(q) {
        Object.assign(p,{on:q,gr:true,bach:false,duck:false,slide:0,tilt:0,y:oben(q,p.x),vy:0,dj:true,rot:0,rv:0,vx:Math.min(p.vx,460)});
        Sound.play('land'); return true;
      }
    }
    if(p.gr || p.y>=y-3) {
      if(!p.gr && p.vy>260) { p.sq=.16; Sound.play('splash'); }
      p.gr=p.dj=true; p.y=y; p.vy=p.rot=p.rv=0;
      p.tilt=Math.atan(hang)*.86;
      if(Math.random()<dt*2 && Save.d.sfx) Sound.hiss({f:1200,f2:4200,t:.22,v:.05});
      const nass=imWasser(p.x,p.y-12);
      if(Math.random()<dt*(nass?12:30)) part({x:p.x,y:nass?linie(nass,p.x):p.y,vx:-210,vy:-180,g:720,k:'spray',c:'#caffff',l:.55,r:7});
      fels(p,dt);
    } else p.tilt=lerp(p.tilt,0,.1);
    if(p.x>=bahn.bis) {
      p.bach=p.duck=false; p.slide=p.tilt=0; p.vx=345;
      if(p.gr && (bahn.stein || bahn.fall)) {
        // Mit dem Schwung aus der Rinne auf den ersten Flussstein.
        p.gr=false; p.vy=bahn.stein ? -350 : -85; p.coy=.12;
      }
    }
    return true;
  }
  // Der große Sprung: Jeder Tipp in der Luft ist ein weiterer Salto. Es zählen nur ganze Drehungen.
  function sprungturm(p) {
    const w=G.L.kor.wand;
    if(!w || p.x<w.x || p.x>w.bis || p.bub || p.ko) { p.turm=null; return; }
    if(p.gr) { p.turm=p.y<w.see-90 ? {h:w.see-p.y,n:0} : null; return; }
    const q=p.turm;
    if(!q) return;
    if(p.rv) q.dreht=true;
    else if(q.dreht) {
      q.dreht=false; q.n++;
      pop(p.x,p.y-150,String(q.n),'#fff',44);
      Sound.tone({f:520+q.n*170,f2:620+q.n*170,t:.14,v:.09,type:'triangle'});
    }
    if(!p.rv && !p.dj && p.x>w.kante-90 && p.pad.jp<.14 && !(p.hurt>0) && !p.st && !p.flug && p.y<w.see-70) {
      p.pad.jp=9; p.rot=0; p.rv=TAU/.36*p.f; q.dreht=true;
      if(p.vy>0) p.vy*=.72;
      Sound.play('salto'); burst(p.x,p.y-20,5,['#fff','#ffe9a0'],{k:'star',v:140});
    }
  }
  function eintauchen(p) {
    const w=G.L.kor.wand, q=p.turm; p.turm=null;
    if(!q || p.x<w.kante) return;
    const hoch=q.h>380?3:q.h>240?2:1, platsch=q.dreht;
    // Bauchplatscher sind lustig, zählen aber den angefangenen Salto nicht.
    const punkte=hoch+q.n*2, neu=Math.max(0,punkte-w.best);
    w.best=Math.max(w.best,punkte); w.jubel=G.t+2+q.n*.4;
    for(let i=0;i<2+hoch;i++) w.ringe.push({x:p.x,t:G.t+i*.16,r:120+hoch*70+q.n*20});
    if(w.ringe.length>16) w.ringe.splice(0,w.ringe.length-16);
    burst(p.x,w.see,26+hoch*14,['#fff','#c9fffe','#6fe0ea'],{up:380+hoch*170,v:170+hoch*40,g:1060,k:'spray'});
    shake(3+hoch*2);
    if(neu) {
      addStars(p,neu); Sound.play('trick');
      burst(p.x,w.see-60,10+q.n*8,['#ffe14a','#fff','#8ff0ff'],{k:'star',v:300+hoch*60});
    }
    pop(p.x,w.see-190,platsch?'Platsch!':q.n?q.n+(q.n>1?' Salti!':' Salto!'):['Hopp!','Mutig!','Wow!'][hoch-1],platsch?'#8ff0ff':'#ffe14a',46);
    if(neu) pop(p.x,w.see-120,'+'+neu,'#fff',36,0,'star');
  }
  // Wackelsteine geben beim Landen nach. Ab Schwer sinken sie langsam ein, solange man stehen bleibt.
  function wackeln(q,dt) {
    const L=G.L, da=G.P.find(p=>p.gr && !p.on && !p.bub && p.x>=q.x && p.x<=q.x+q.w), s=stufe();
    q.vs??=0; q.ein??=0; q.schraeg??=0; q.steht=da?(q.steht||0)+dt:0;
    if(da && !q.last) { q.vs+=150; Sound.tone({f:150,f2:85,t:.16,v:.12,type:'triangle'}); }
    q.last=!!da;
    const ziel=da?10+(s>1?Math.min(s>2?74:58,Math.max(0,q.steht-.45)*(s>2?78:52)):0):0;
    q.vs+=((ziel-q.ein)*170-q.vs*9)*dt; q.ein+=q.vs*dt;
    q.schraeg=lerp(q.schraeg,da?clamp((da.x-q.x-q.w/2)/q.w,-.5,.5)*(s>1?.3:.17):0,1-Math.exp(-7*dt));
    const a=Math.round(q.x/ST)+1, e=Math.round((q.x+q.w)/ST);
    for(let i=a;i<=e;i++) L.H[i]=L.S[i]+q.ein+(i*ST-q.x-q.w/2)*q.schraeg;
  }
  function fels(p,dt=0) {
    const k=G.L.kor;
    if(p===G.P[0] && dt) for(const q of k.wackler) if(Math.abs(q.x-p.x)<1400) wackeln(q,dt);
    sprungturm(p);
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
      burst(p.x,linie(nass,p.x),nass.fall?44:22,['#fff','#94ffff','#49bce8'],{up:nass.fall?600:350,v:240,g:1060,k:'spray'});
      if(nass.still) { eintauchen(p); p.vy*=.4; }
    }
    p.imPool=!!nass;
  }
  function ton(p,dt) {
    const k=G.L.kor, fluss=p.x>=k.fluss && p.x<k.meer, berg=p.x>=k.berg && p.x<k.fluss;
    Sound.loop(Save.d.sfx ? .045+.018*Math.sin(G.t*1.6):0,fluss?1150:berg?420:720);
    if (berg && Save.d.sfx && Math.random()<dt*.22) Sound.tone({f:1720,f2:2360,t:.16,v:.022});
  }
  function imWasser(x,y) {
    return G.L.kor?.wasser.find(q=>x>=q.x && x<q.x+q.w && y>=linie(q,x)-3);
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
      if(q.kahl || ['rutsche','strom','becken','bogen','insel','kugel','kuppel','watt','flussstein','flach','wand','tor'].includes(q.art)) continue;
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
  const PROFIL={"kgran3":[0.192,0.811,[36.3,28.0,22.8,18.3,14.7,12.4,10.6,9.3,8.3,7.3,7.3,7.3,6.7,5.2,3.1,2.1,1.0,1.0,1.0,3.1,7.4,14.1,17.6,23.4,36.3]],"kgran1":[0.267,0.764,[36.1,31.1,27.1,24.2,22.7,20.6,19.6,18.5,14.8,10.8,7.2,5.0,3.1,1.0,1.0,1.0,1.0,3.1,4.1,7.0,10.3,14.9,19.9,27.0,35.0]],"kgran2":[0.219,0.743,[36.6,27.2,19.8,15.3,11.2,8.7,7.1,5.1,4.1,3.1,3.1,3.1,2.0,1.0,1.0,1.0,1.0,2.0,5.1,9.2,14.3,15.4,19.3,26.2,36.6]],"kgran0":[0.228,0.821,[35.1,26.9,21.4,17.2,13.4,10.3,8.3,6.3,5.2,4.1,3.1,2.1,1.0,1.0,0.0,0.0,1.0,2.1,3.1,5.6,9.8,17.2,20.4,25.7,34.1]],"kflach3":[0.205,0.819,[31.3,24.6,18.9,14.1,10.1,7.1,4.3,3.0,2.0,1.0,0.0,0.0,0.0,1.0,2.0,3.0,5.0,8.1,11.1,15.1,20.2,24.2,25.2,28.2,31.3]],"kflach1":[0.212,0.803,[32.5,24.1,17.8,12.4,9.1,6.1,3.6,2.0,1.0,1.0,1.0,2.0,2.0,3.0,4.1,5.1,6.1,7.1,9.1,11.2,13.2,17.3,21.3,26.4,32.5]],"kflach2":[0.2,0.8,[31.5,23.3,17.3,12.2,8.6,5.1,3.0,1.0,0.0,0.0,1.0,2.0,3.0,2.0,1.0,1.0,2.0,3.0,4.1,7.1,9.6,13.2,18.3,24.0,31.5]],"kflach0":[0.195,0.817,[31.7,24.9,19.4,14.4,11.2,8.2,5.4,4.1,3.1,2.0,1.8,1.0,1.0,2.0,2.0,3.1,5.1,6.1,8.4,11.2,13.8,17.4,21.2,25.9,31.7]],"kbach1":[0.175,0.728,[35.5,30.4,25.2,20.6,16.6,13.2,9.9,7.4,5.0,3.3,2.4,0.8,0.8,0.8,0.8,1.7,3.3,5.0,7.4,10.7,14.0,18.2,23.1,28.7,35.5]],"kbach2":[0.176,0.847,[34.8,29.0,24.0,19.6,15.8,12.4,9.3,6.7,5.0,3.3,1.7,1.7,0.8,0.8,0.8,1.7,2.5,4.2,6.6,9.4,12.9,17.1,22.2,28.1,34.8]],"kbach3":[0.149,0.834,[34.1,28.0,22.4,17.5,13.9,10.3,7.5,5.8,3.6,2.5,0.8,0.8,0.0,0.0,0.8,1.7,3.3,5.0,7.5,10.3,13.9,18.3,22.7,28.0,34.1]],"kbach5":[0.242,0.799,[34.4,31.1,27.7,24.0,19.7,16.3,12.8,10.1,7.6,5.0,3.4,1.7,0.8,0.8,0.0,0.8,1.7,3.4,5.0,7.6,11.3,15.6,20.8,26.8,34.4]],"kbach0":[0.189,0.852,[35.4,29.5,24.0,19.9,16.0,12.7,9.3,6.8,5.1,3.4,2.5,0.8,0.8,0.8,0.8,1.7,2.5,4.6,6.8,10.1,13.4,17.7,22.8,28.7,35.4]],"kbach4":[0.183,0.791,[34.9,29.1,24.1,20.0,16.2,12.8,10.2,7.7,5.4,3.8,2.6,1.7,0.9,0.9,0.9,1.7,2.6,4.3,6.0,8.5,12.5,16.2,21.3,27.4,34.9]],"kbruecke0":[0.0,1.0,[86.8,77.5,70.0,62.5,54.3,46.9,39.4,31.9,25.0,17.5,10.0,3.1,0.0,3.1,10.0,17.5,25.0,31.9,39.4,46.9,54.3,61.8,69.3,76.8,85.0]],"kmass2":[0.119,0.866,[27.9,9.9,5.0,4.3,1.2,0.6,0.6,1.9,2.5,1.9,1.9,3.1,4.3,3.1,2.5,1.2,0.6,0.6,0.6,2.5,5.0,5.0,6.8,15.5,26.7]],"kblk2":[0.221,0.945,[27.3,11.2,5.0,1.9,0.6,0.6,1.9,3.1,4.3,6.2,8.1,9.9,11.2,13.0,14.3,14.9,16.1,17.4,18.0,19.2,19.8,21.1,22.3,24.8,29.1]],"kkalk1":[0.004,0.998,[14.3,4.3,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,2.5,11.2]],"kkup1":[0.149,0.746,[21.3,17.7,14.6,10.9,8.3,6.8,5.2,4.2,3.1,1.6,0.5,0.5,0.5,0.5,1.6,2.1,3.1,4.2,4.7,5.2,6.8,8.3,11.4,15.1,21.3]],"kfet2":[0.2,0.808,[33.8,25.2,19.4,15.1,11.5,7.9,5.8,4.3,2.9,2.2,1.4,0.7,0.7,0.7,1.4,1.4,2.2,4.3,5.8,7.9,10.8,13.7,17.3,23.0,33.1]],"kfet1":[0.239,0.871,[33.8,23.0,15.8,11.5,8.6,5.8,4.3,2.9,2.2,1.4,0.7,0.7,0.7,0.7,1.4,1.4,2.9,4.3,6.5,8.6,11.5,14.4,18.7,23.8,33.8]],"kfet0":[0.213,0.844,[33.8,23.8,18.0,13.7,9.4,7.2,5.0,3.6,2.2,1.4,1.4,0.7,0.7,0.7,1.4,2.2,2.9,4.3,6.5,8.6,10.8,13.7,18.0,22.3,33.1]],"kmass1":[0.104,0.869,[24.8,9.3,5.0,3.7,1.9,0.6,0.6,1.2,1.9,2.5,1.2,0.6,0.6,0.6,1.9,3.1,4.3,3.1,2.5,1.9,1.9,3.7,4.3,5.0,10.5]],"kkup0":[0.145,0.871,[20.8,17.2,13.5,10.4,8.8,6.8,4.2,2.1,0.5,0.0,0.0,0.5,1.0,1.6,2.1,2.1,2.6,3.6,4.2,5.7,8.8,10.9,12.5,15.1,20.8]],"kkup3":[0.084,0.935,[21.8,16.6,12.0,8.8,7.3,5.7,2.6,1.0,1.0,1.6,2.1,3.1,2.1,1.0,1.0,1.6,1.0,0.5,0.5,1.0,3.6,6.8,10.4,15.6,21.8]],"kkup2":[0.099,0.903,[21.3,16.1,13.0,9.4,6.2,5.2,5.2,3.6,2.1,0.5,1.0,3.1,6.2,16.6,6.2,2.6,0.5,0.5,1.6,4.2,6.2,8.3,10.4,14.0,21.3]],"kschi2":[0.091,0.94,[9.3,2.5,0.6,0.6,0.6,0.6,1.2,0.6,0.6,0.0,0.0,0.0,0.0,0.6,0.6,0.0,0.0,0.0,0.0,0.6,0.0,0.0,0.0,1.2,5.6]],"krund2":[0.156,0.872,[29.1,22.3,16.7,12.4,8.7,6.2,4.3,2.5,1.9,1.2,0.6,0.6,0.6,0.6,0.6,0.6,1.2,1.9,2.5,4.3,6.8,9.9,14.9,21.1,29.1]],"kblk0":[0.091,0.819,[28.5,21.1,16.7,14.3,13.0,12.4,12.4,12.4,12.4,11.8,10.5,9.9,8.7,8.1,6.8,6.2,5.0,3.7,3.1,1.9,0.6,0.0,0.6,4.3,26.0]],"kblk1":[0.102,0.939,[26.7,12.4,6.2,3.1,1.9,1.2,1.2,0.6,0.6,0.6,2.5,22.3,8.1,4.3,3.1,3.1,3.7,3.7,3.1,2.5,1.2,1.2,2.5,8.1,26.7]],"kmass0":[0.138,0.884,[27.9,10.5,5.6,4.3,1.9,0.6,0.6,1.2,2.5,3.1,3.1,2.5,1.2,0.6,0.6,0.6,1.9,3.1,2.5,1.9,1.9,3.1,4.3,5.6,10.5]],"kkalk2":[0.018,0.963,[13.0,5.0,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,2.5,11.8]],"kkalk0":[0.051,0.998,[14.9,6.2,1.9,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.9,10.2]],"krund1":[0.277,0.815,[27.3,22.3,18.0,14.3,11.2,8.7,6.2,4.3,3.1,1.9,1.2,0.6,0.6,0.6,1.2,1.9,3.1,4.3,6.2,8.1,11.2,14.3,18.0,22.3,27.3]],"krund0":[0.215,0.811,[26.7,21.7,18.0,14.9,11.8,9.3,6.8,5.0,3.7,2.5,1.9,1.2,0.6,0.6,1.2,1.2,2.5,4.3,5.6,8.1,10.5,13.6,17.4,21.1,26.0]],"kschi0":[0.036,0.941,[12.4,5.6,1.9,1.9,1.9,1.9,1.9,1.9,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,1.2,0.6,0.6,0.6,0.6,0.6,1.9,6.2]],"kschi1":[0.002,0.998,[10.2,5.0,1.2,1.2,1.2,1.2,1.9,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.2,0.0,0.0,0.0,0.0,1.2,5.3]]}; // gemessene Oberkanten
  const GRUND = {watt:'sand', sand:'sand', pfad:'grass', wurzel:'grass'};
  // Ein gemalter Fels, spaltenweise so verschoben, dass seine Oberkante genau auf der Lauflinie liegt
  function felsbild(c,n,v,x,w,lauf,unten,streck=1.3) {
    const {im,s:[,sx,sy,sw,sh,,bh],p}=prop(n,v), [pa,pb,P]=PROFIL[n+v], W=w/(pb-pa), k=W/p.w, H=bh*k*clamp(unten/(bh*k),.82,streck), X0=x-pa*W, st=1/RS;
    for(let d=0; d<W; d+=st) {
      const u=d/W, z=clamp((u-pa)/(pb-pa),0,1)*(P.length-1), i=Math.min(P.length-2,Math.floor(z)), o=(P[i]+(P[i+1]-P[i])*(z-i))/bh*H;
      c.drawImage(im,sx+u*sw,sy,Math.min(st/W*sw,sw-u*sw),sh,X0+d,lauf(clamp(X0+d,x,x+w))-o,st,H);
    }
    return H;
  }
  const FELSIG=['flach','insel','kugel','kuppel','fels','platte','flussstein'];
  const bild=q=>q.art==='bogen' || FELSIG.includes(q.art) && q.w<600;
  const form=(k,q)=>q.art==='flussstein'?'kbach':q.art==='flach'?'kflach':q.x<k.berg||q.x>=k.meer?'kgran':q.x<k.fluss?'kfet':q.w>300?'kkup':'krund';
  // Fels bis zum Grund; reicht das Bild nicht so tief, liegt ein breiterer Block darunter
  function stapel(c,n,v,x,w,lauf,mx,h) {
    const N=PROPZAHL[n], [pa,pb]=PROFIL[n+v%N], {s,p}=prop(n,v%N), H=s[6]*w/(pb-pa)/p.w, streck=n==='kgran'?1.9:1.3;
    const zwei=h>H*(streck+.05);
    felsbild(c,n,v%N,x,w,lauf,zwei?H*1.1:h,streck);
    // Reicht ein Bild nicht bis zum Grund, steht davor ein breiterer Block und verdeckt den Fuß.
    if(zwei) { const y=mx+H*.7, a=x-w*.1, b=w*1.2; stapel(c,n,v+1,a,b,X=>y+w*.5*((X-a)/b-.5)**2,y,h-H*.7); }
  }
  const PROPZAHL={kkup:4,krund:3,kfet:3,kflach:4,kgran:4,kbach:6};
  // Die Blöcke von Santa Giulia sind heller und sandiger als der orangefarbene Granit der ersten Bucht.
  function bleichen(c) {
    const cv=c.canvas, form=mk(cv.width,cv.height);
    form.getContext('2d').drawImage(cv,0,0);
    c.save(); c.setTransform(1,0,0,1,0,0);
    for(const [art,farbe] of [['saturation','#8c837866'],['soft-light','#fff1d673'],['destination-in']]) {
      c.globalCompositeOperation=art;
      if(farbe) { c.fillStyle=farbe; c.fillRect(0,0,cv.width,cv.height); } else c.drawImage(form,0,0);
    }
    c.restore();
  }
  let bilder = new Map(), bilderL = null;
  function gemalt(L,q,pts,mn,mx) {
    const {x,w,art:a}=q, k=L.kor, lauf=X=>{const u=clamp((X-x)/10,0,pts.length/2-1), i=Math.min(pts.length/2-2,Math.floor(u)); return pts[2*i+1]+(pts[2*i+3]-pts[2*i+1])*(u-i)-3;};
    const meer=x<k.berg||x>=k.meer, tal=x>=k.fluss&&x<k.meer, art=meer||a==='flussstein';
    const h=a==='bogen'?w*.52:meer?Math.max(150,1040-mn):a==='flussstein'?w*1.02:tal?330:w*1.75, r=w*.6+40;
    const cv=mk((w+2*r)*RS,(mx-mn+h+80)*RS), c=cv.getContext('2d'), top=mn-40, bot=mx+h+40; c.scale(RS,RS); c.translate(r-x,-top);
    const v=Math.floor(hash(x)*12);
    if(a==='bogen') felsbild(c,'kbruecke',0,x,w,lauf,h);
    else if(!meer&&!tal) felsbild(c,'kfet',v%3,x,w,lauf,h);
    else stapel(c,form(k,q),v,x,w,lauf,mx,h);
    if(x>=k.granit) bleichen(c);
    // Freie Steine stehen ganz im Wasser. Nur an Land gehen die Füße in den Boden über.
    if(!art) {
      c.globalCompositeOperation='destination-in';
      c.fillStyle=lg(c,0,bot-82,0,bot,'#000','#0009','#0000');
      c.fillRect(x-r,top,w+2*r,bot-top);
    }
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
    bilder.set(q,b); if(bilder.size>14) bilder.delete(bilder.keys().next().value);
    if(q.wackel && q.ein!==undefined) {
      const x=q.x+q.w/2, y=L.S[Math.round(x/ST)]+60;
      c.save(); c.translate(x,y+q.ein); c.rotate(Math.atan(q.schraeg)); c.drawImage(b.cv,b.x-x,b.top-y,b.w,b.h); c.restore();
    } else c.drawImage(b.cv,b.x,b.top,b.w,b.h);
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

  // Von der Seite beleuchtete Oberkante, an beiden Enden weich auslaufend.
  function lichtkante(c,p,x,x1) {
    c.save(); c.lineJoin=c.lineCap='round'; c.translate(0,2);
    c.strokeStyle=lg(c,x,0,x1,0,'#fff5cf00','#fff5cf','#fff5cf','#fff5cf','#fff5cf','#fff5cf00');
    c.lineWidth=3; c.stroke(p); c.restore();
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
  // Der hintere Felsrücken steht unter der ganzen Trittfläche bis zum Grund.
  function grat(c,L,q) {
    let b=bilder.get(q); if(b) bilder.delete(q);
    else {
      const meer=q.x>=L.kor.meer, lauf=x=>oben(q,x)-3, unten=(meer?816:L.raw(q.x+q.w/2)+70)-q.y, r=q.w*.6+40, top=q.y-Math.abs(q.sl)*q.w-40, h=unten+q.w+120;
      const cv=mk((q.w+2*r)*RS,h*RS), z=cv.getContext('2d'); z.scale(RS,RS); z.translate(r-q.x,-top);
      stapel(z,meer?'kgran':'kbach',Math.floor(hash(q.x)*12),q.x,q.w,lauf,q.y,Math.max(120,unten));
      if(meer) bleichen(z);
      // Etwas dunkler als die vorderen Steine, damit die beiden Wege getrennt bleiben.
      z.globalCompositeOperation='source-atop'; z.fillStyle=lg(z,0,q.y+30,0,q.y+260,'#2b245000','#2b245040'); z.fillRect(q.x-r,top,q.w+2*r,h);
      b={cv,x:q.x-r,top,w:q.w+2*r,h};
    }
    bilder.set(q,b); if(bilder.size>14) bilder.delete(bilder.keys().next().value);
    c.drawImage(b.cv,b.x,b.top,b.w,b.h);
  }
  function sims(c,L,q) {
    const w=q.w/2, x=q.x+w, y=oben(q,x);
    c.save(); c.translate(x,y);
    c.transform(1,q.sl,0,1,0,0);
    if(q.steg || x>=L.kor.berg && x<L.kor.bavella) waldsteg(c,L,q,x,w);
    else {
      // Breite, natürlich geklüftete Granitflanke. Den Rücken auf die exakte
      // Schräge schneiden, den Fuß hinter der unteren Laufkante auslaufen lassen.
      if(x>=L.kor.fluss) { c.restore(); grat(c,L,q); return; }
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
    lichtkante(c,p,-w,w);
    c.restore();
  }
  // Eine warme Lichtkante und kleine Wegmarken folgen der echten Oberfläche der Tritte.
  function tritt(c,L,q) {
    const k=L.kor;
    if(q.art==='wand' || bild(q) && ['kgran','kflach','kbach'].includes(form(k,q))) return;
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
    lichtkante(c,q.tritt,q.x,q.x+w);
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

  // ---------- Steintreppe: Der Bach springt zwischen den Granitblöcken hinab ----------
  function kontur(q) {
    if(!q.kontur) {
      q.kontur=[]; for(let x=q.x;x<=q.x+q.w;x+=10) q.kontur.push([x,linie(q,x)+150*ease(sat((x-q.x-q.w+75)/75))]);
      q.band=(o,u)=>{ const p=new Path2D(); for(const [x,y] of q.kontur) p.lineTo(x,y+o); for(let i=q.kontur.length-1;i>=0;i--) p.lineTo(q.kontur[i][0],q.kontur[i][1]+u); return p; };
      q.hinten=[['#7cc3bd',4,60],['#4fa2a9',56,130],['#2f7f92',126,230],['#1f6079',226,900]].map(([f,o,u])=>[f,q.band(o,u)]);
      q.vorne=[['#a9e6dc62',0,40],['#58b7ba86',38,96],['#2f8496b8',94,170],['#1d5a76ee',168,900]].map(([f,o,u])=>[f,q.band(o,u)]);
      q.flaeche=new Path2D(); for(const [x,y] of q.kontur) q.flaeche.lineTo(x,y);
    }
    return q;
  }
  function bachbett(c,q) {
    for(const [f,p] of kontur(q).hinten) { c.fillStyle=f; c.fill(p); }
    // Halb versunkene Steine am anderen Ufer, zu niedrig und zu blass, um als Tritt zu gelten.
    for(const [a,b,y] of q.stufen) if(b>G.cam.x-300 && a<G.cam.x+VW+300) for(let i=0;i<2;i++) {
      const x=lerp(a,b,.2+.6*hash(a+i)), g=.17+.10*hash(a+i+4);
      put(c,'kbach',x,y+27+i*5,Math.floor(hash(a+i+9)*6),g,i?1:-1);
    }
  }
  function stromtreppe(c,q,t) {
    kontur(q);
    c.save(); c.lineJoin=c.lineCap='round';
    for(const [f,p] of q.vorne) { c.fillStyle=f; c.fill(p); }
    c.strokeStyle='#e9fffb'; c.lineWidth=4.5; c.stroke(q.flaeche);
    for(const [d,w,m,v,f] of [[11,4,[40,34,18,46],300,'#ffffffd0'],[25,3,[22,60,50,38],240,'#ffffff90'],[44,3,[16,80],190,'#d6fffa70']]) {
      c.translate(0,d); c.strokeStyle=f; c.lineWidth=w; c.setLineDash(m); c.lineDashOffset=-t*v; c.stroke(q.flaeche); c.translate(0,-d);
    }
    c.setLineDash([]);
    // Am Fuß jeder Stufe schäumt es.
    for(let i=0;i<q.stufen.length;i++) {
      const [a,,y]=q.stufen[i], vor=i?q.stufen[i-1][2]:y;
      if(!i || a<G.cam.x-200 || a>G.cam.x+VW+200) continue;
      const kraft=sat((y-vor)/50);
      for(let j=0;j<9;j++) {
        const u=(t*1.5+j/9)%1, x=a-22+u*74+hash(a+j)*16;
        c.globalAlpha=(1-u)*kraft; c.fillStyle=j%2?'#fff':'#c8f7f1';
        dot(c,x,y+3-Math.sin(u*Math.PI)*(6+hash(j)*12),5+7*u,4+3*u);
      }
      c.globalAlpha=1;
    }
    c.restore();
  }

  // ---------- Der große Sprung ----------
  function sprungwand(c,w) {
    put(c,'kwand',w.x+162,w.y+4);
    put(c,'kbach',w.kante+72,w.see+90,3,.6);
    put(c,'kbach',w.kante+50,w.see+16,0,.37);
  }
  function wasserringe(c,w,t) {
    for(const r of w.ringe) {
      const u=(t-r.t)/1.25; if(u<0 || u>1) continue;
      c.globalAlpha=1-u; c.strokeStyle='#fff'; c.lineWidth=7*(1-u)+1.5;
      c.stroke(el(r.x,w.see+9,18+r.r*ease(Math.sqrt(u)),4+13*Math.sqrt(u)));
    }
    c.globalAlpha=1;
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
      if(q.stufen) { bachbett(c,q); continue; }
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
    if(k.gruppe && da({x:k.gruppe.x,w:1310})) put(c,'kgruppe',k.gruppe.x+655,k.gruppe.y);
    for(const q of k.wald) if(q.x>x0-1100 && q.x<x1+1100) setz(c,q);
    for(const q of L.plats) if(q.granit && da(q,100)) sims(c,L,q);
    for(const q of k.flaechen) if(da(q,200) && !bild(q) && q.art!=='wand') stein(c,L,q);
    for(const q of k.raender) if(!q.block && q.x>x0-160 && q.x<x1+160) saum(c,L,q,t);
    for(const q of k.teile) if(da(q,Math.max(250,q.w*.6)) && bild(q)) stein(c,L,q);
    for(const q of k.raender) if(q.block && q.x>x0-230 && q.x<x1+230) saum(c,L,q,t);
    if(k.wand && da({x:k.wand.x,w:1500})) sprungwand(c,k.wand);
    for(const q of k.teile) if(da(q,20)) tritt(c,L,q);
    for(const q of k.teile) if(da(q,170) && (q.art==='rutsche'||q.art==='strom')) wasserfilm(c,L,q,t);
    if(G.fr%5===0) { const q=k.flaechen.find(q=>q.x>x1+80 && q.x<x1+760 && q.art!=='wand' && !bilder.has(q)); if(q) bilder.set(q,malen(L,q)); }      // nächstes Stück vorab malen, damit nichts ruckelt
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
      if(q.stufen) { stromtreppe(c,q,t); continue; }
      if(q.still) { wasserringe(c,L.kor.wand,t); continue; }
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
      if(!Number.isFinite(e.gy)) e.gy=G.L.gaps.find(g=>e.ziel>=g.x0 && e.ziel<=g.x1)?.see ?? e.y;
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

// Treibholz in den Rinnen: überspringen, oder oben drauf hüpfen und abfedern.
E.treibholz={
  u(e,dt) {
    e.sq=lerp(e.sq||0,0,1-Math.exp(-7*dt));
    for(const p of G.P) if(!p.ko && !p.bub && Math.abs(p.x-e.x)<72 && p.y>e.y-58 && p.y<e.y+30) {
      if(!p.gr && p.vy>60 && p.y<e.y-18) {
        p.vy=p.pad.j?-640:-430; p.dj=true; p.rot=p.rv=0; e.sq=1; Sound.play('land'); dust(p.x,e.y-40,4);
      } else if(p.gr && Math.abs(p.x-e.x)<58 && !(e.ruhe>G.t)) {
        e.ruhe=G.t+1.2; e.sq=1;
        // Auf Leicht bremst der Stamm nur.
        if(stufe()) hurt(p,-1,KLEIN); else { Sound.play('hurt'); p.inv=Math.max(p.inv,.5); }
        p.vx=330; burst(p.x,p.y-30,12,['#fff','#94ffff','#e29b4d'],{k:'spray',v:220,up:240,g:900});
      }
    }
  },
  d(c,e,t) {
    const h=Math.atan((G.L.raw(e.x+40)-G.L.raw(e.x-40))/80), y=e.y+13+3*Math.sin(t*4+e.x)+9*(e.sq||0);
    put(c,'ktreib',e.x,y,e.v,1,1,h+.035*Math.sin(t*3+e.x));
    c.save(); c.translate(e.x,y); c.rotate(h); c.fillStyle='#e9fffbd0';
    for(let i=0;i<7;i++) { const u=(t*1.8+i/7)%1; c.globalAlpha=1-u*.6; dot(c,-84+u*166,-1-Math.sin(i*2+t*6)*3,13-4*u,5); }
    c.restore();
  }
};

// Badegäste am anderen Ufer der Gumpe jubeln nach jedem Sprung.
E.badegast={
  u(e) { if(G.st==='play' && G.L.kor.wand.jubel>G.t && Math.random()<.004) Sound.tone({f:700+e.n*120,f2:1000+e.n*140,t:.12,v:.03}); },
  d(c,e,t) {
    const jubel=G.L.kor.wand.jubel>t, y=e.y;
    if(e.n===2) { // im Schwimmtier
      put(c,'kboot',e.x,y+13+4*Math.sin(t*2),2,1,-1,.05*Math.sin(t*1.7)); return;
    }
    put(c,'kbach',e.x,y+58,e.n+1,.44,-1);
    const h=jubel?Math.abs(Math.sin(t*9+e.n*1.3)):0;
    put(c,'kbad',e.x,y-16-20*h,e.n,1+(jubel?0:-.02+.02*Math.sin(t*2+e.n)),-1);
  }
};
HINTEN.badegast=1;
