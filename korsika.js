// Vom Sand zur Bocca di Bavella. Alle begehbaren Silhouetten stammen aus Bau.H.
// Einstieg zum Tauchgang. 1: blaues Loch hinten im Meer, ↓ springt hinein. 2: Felsloch mitten im Weg, drüberspringen oder hineinhüpfen. Zum Vergleichen: ?loch=1 an die Adresse hängen.
const LOCH = new URLSearchParams(location.search).get('loch') === '1' ? 1 : 2;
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
    // Wald, Fuß der Steilwand, Flusstal, Strand
    const speicher = [[0,1,2,3],[0,1,2,3],[1,2,3],[1,3]][s];
    let rastplatz = 0;
    function rast(art = 'fels') {
      if (speicher.includes(rastplatz++)) k.fahnen.push(b.x + 180);
      weg(440, 0, art);
    }
    // Maße je Schwierigkeitsgrad, von … bis. Der Wechsel macht benachbarte Sprünge verschieden.
    const mass = (tab,j) => Math.round(lerp(...tab[s],[.2,.85,.45,1,.05,.65][j%6])/ST)*ST;
    const kiesel = (x,ab=0,warte=.5) => { if (s >= ab) b.ent('kiesel',x,0,{zeit:warte,phase:'wacht',hp:2}); };
    // Pinie zum Hochfedern (weit: so weit trägt der Schwung) und eine Treppe aus segelnden Adlern
    const pinienfeder=(dx,weit,up=1010,n=6)=>{
      const x=b.x+dx, y=b.H[Math.round(x/ST)]-236; b.ents.push({type:'federast',x,y,x0:x,y0:y,up,v:0,bw:400,wohin:x+weit,fest:1});
      for(let i=0;i<n;i++) { const u=(i+1)/(n+1); if(n>4 || i) b.star(dx+weit*u,b.y-y+up*up/4600*(.35+.6*Math.sin(Math.PI*u))); }
    };
    // fest: Der Flug führt sicher bis zum nächsten Adler und zuletzt auf Boden. Wer nach links drückt, steigt aus.
    const adlertreppe=(dx,h,n,dh=135,abst=250)=>{ const e0=b.ents.length; for(let i=0;i<n;i++) { const x=b.x+dx+i*abst, y=b.y-h-i*dh; b.ents.push({type:'adler',x,y,x0:x,y0:y,ph:i*1.7,r:70,bw:300,leicht:1,erst:!i}); } b.ent('ring',dx+(n-1.5)*abst,h+(n-2)*dh+340).ent('ring',dx+n*abst-30,h+n*dh-10); for(let i=0;i<n;i++) Object.assign(b.ents[e0+i],i<n-1?{naechst:b.ents[e0+i+1],up:Math.sqrt(4600*(Math.max(0,dh)+95))}:{ziel:b.ents[e0+i].x0+330,up:720}); };
    // Einhorn-Schwimmtiere: von Tier zu Tier hüpfen, das letzte schleudert durch den Ring
    const einhorn=(dx,n,abst=290,ende=0)=>{ const e0=b.ents.length; for(let i=0;i<n;i++) b.ents.push({type:'schwimmtier',x:b.x+dx+i*abst,y:NN,x0:b.x+dx+i*abst,y0:NN,ph:i,erst:!i}); for(let i=0;i<n;i++) Object.assign(b.ents[e0+i],i<n-1?{naechst:b.ents[e0+i+1],up:790}:{ziel:b.x+dx+i*abst+(ende||330),up:1130}); };
    ort('Palombaggia','kor1');
    b.hug(360,64,6).crate(780);      // flache Trittsteine, danach hinauf auf das rotbraune Felsmassiv
    b.arc(900,100,120,60,3); weg(1050,0,'sand');
    // Brocken im klaren Wasser. Hinter der Mitte ragt die zerklüftete Felsgruppe auf:
    // oben über Schulter und Gipfel, unten von Brocken zu Brocken.
    const lx=[[100,130],[130,170],[150,210],[170,260]], bx=[[150,200],[125,175],[100,150],[90,130]], hf=[1,1.2,1.5,1.8][s];
    [18,24,-22,-18,8,-6,26,-12].forEach((h,i)=>{
      if (i===3) k.gruppe={x:b.x-200,y:806};
      sprung(i===3 && s<2 ? 60 : mass(lx,i),h*hf,mass(bx,i+2),'kuppel',true); if(i===5 || i===7) k.teile.at(-1).wackel=1;
    });
    const {x:gx,y:gy}=k.gruppe, stand=(q,x,y,w,o={})=>b.plats.push({x,y,w,kind:'unsichtbar',...o});
    for(const [x,h,w] of [[284,293,196],[498,392,58],[594,475,268],[936,255,206]]) stand(0,gx+x,gy-h,w);
    for(const [x,h] of [[330,365],[432,365],[528,470],[930,480],[1010,395],[1085,330]]) b.star(gx+x-b.x,h+b.y-gy);
    // Windringe 1–3: im Bogen über die Schulter auf den Gipfel und drüben wieder hinab.
    for(const [x,h] of [[400,515],[650,615],[935,545]]) b.ent('ring',gx+x-b.x,h+b.y-gy);
    // Die Kiste über einem Brocken, damit man sie auch von unten im Sprung erreicht.
    const kx=[735,775,695,815,655].find(d=>[-30,0,30].every(e=>Number.isFinite(b.H[Math.round((gx+d+e)/ST)])))||735;
    b.fundkiste(gx+kx-b.x,475+b.y-gy);
    b.ent('wisp',640); weg(720,26,'sand'); k.steil = b.x;
    for (const [i,h] of [95,105,100,112,108].entries()) {
      sprung([60,90,50,100,80][i],h,[165,140,185,130,260][i],'fels',true); b.star(-100,100);
      if (i===2) platte(-190,150,176,-.12);
      if (i===4) b.item(-80,145);
    }
    sprung(70,b.y-654,950,'watt',true); b.hug(-860,60,3,250);      // hinab ins knietiefe Wasser
    sprung(40,54,420,'sand',true);
    k.berg = b.x; k.wasser.push({ x: 1050, w: b.x - 1050, y: NN, meer: true });
    ort('Forêt de l’Ospédale','kor2');
    rast('pfad');
    // Die erste Rotte führt zur Brücke. Dann zwei Wurzeln und Platz zum
    // Ausweichen: Wer hier Kiesel kennenlernt, kann nicht in eine Lücke fallen.
    const rotte = (w,h) => {
      b.ent('rotte',335,undefined,{busch:b.x+w-10});
      b.hug(80,65,5,120);
      weg(w,h,'pfad');
    };
    rotte(970,330); b.arc(-420,120,300,80,5);
    k.bruecken.push({x:b.x,y:b.y,w:760});
    k.wasser.push({x:b.x,w:760,y:b.y+248,meer:true,bach:true,unter:b.x});
    b.arc(90,95,580,72,6); weg(760,0,'bogen'); weg(260,0,'pfad');
    sprung(90,84,310,'wurzel'); b.star(-130,90);
    sprung(130,100,210,'wurzel');
    b.crate(120);
    kiesel(330);
    weg(970,0,'pfad');

    const weit = [200,220,240,260][stufe()];
    pinienfeder(-120,weit+330,1120,5);      // die erste Pinie federt über den breiten Graben
    sprung(weit,-34,390,'wurzel');
    platte(100,136,180,-.10);
    platte(395,274,160,-.12);
    b.plat(735,360,240,'unsichtbar',{sl:0,granit:true})
      .row(775,425,2).fundkiste(916,360);
    kiesel(1170,2,1.9);
    weg(1320,0,'pfad');
    b.hug(125,64,8,80); weg(810,348,'pfad');

    // Die Nadeln: ein einziger steiler Turm. Den hohen Ring über der
    // Scharte erreicht man nur mit dem zweiten Sprung.
    k.bavella=b.x; ort('Aiguilles de Bavella','kor2',true);
    for(const [l,h,w] of [[90,118,210],[120,90,170],[80,116,190],[140,108,340]]) {
      sprung(l,h,w); b.star(-w/2,104);
    }
    b.ent('ring',110,315);      // Windringe 4–6: Von hier fällt man auf den ersten Adler, die anderen beiden hängen an seiner Treppe
    sprung(weit+20,-142,430);
    adlertreppe(-330,200,3);      // hier oben segeln die Adler: der schnelle Weg hinauf
    // Nach dem dritten Ring landet man oben am Hang mitten im Windrausch: eine Wolke zum Zerplatzen, Sterne bis zur Steilwand
    b.hug(120,66,8,76).ent('wisp',540); weg(740,300);
    b.hug(30,64,7,60); rast();
    b.hug(20,64,5,70);

    // Die Steilwand: Von Vorsprung zu Vorsprung klettern, das Mufflon stößt einen hinauf, morsche Tritte
    // bröckeln, eine Pinie federt zum letzten Stück. Wer fällt, landet unten und fängt nochmal an.
    ort('Trou de la Bombe','kor2',true);
    const sw=k.steilwand={x:b.x,y:b.y,w:1250}, hoch1=[118,130,140,150][s], breit=[215,185,155,130][s];
    weg(sw.w,0,'fels').kahl=1;
    const tritt=(m,h,w=breit,o={})=>{ const q={x:sw.x+m-w/2,y:sw.y-h,w,kind:'vorsprung',v:Math.round(m+h)%4,...o}; b.plats.push(q); return q; };
    const sternAn=(m,h)=>b.star(sw.x+m-b.x,h);
    let h=hoch1; tritt(470,h); sternAn(470,h+64);
    h+=hoch1; tritt(715,h); sternAn(715,h+64);
    h+=hoch1; tritt(480,h); tritt(215,330,170); b.fundkiste(sw.x+215-b.x,330);
    h+=hoch1; { const w=tritt(760,h,330); b.ents.push({type:'mufflon',x:w.x+262,y:w.y,x0:w.x+262,y0:w.y,vx:-60}); }
    for(let i=0;i<4;i++) sternAn(690-i*6,h+110+i*85);
    h+=400; tritt(650,h,330);
    const los=s>0?{morsch:.75}:{};
    h+=hoch1; tritt(890,h,breit,los); sternAn(890,h+64);
    h+=hoch1; tritt(640,h,breit,los); sternAn(640,h+64);
    if(s<3) { h+=hoch1; tritt(870,h); }
    h+=hoch1-10; b.ents.push({type:'federast',x:sw.x+600,y:sw.y-h,x0:sw.x+600,y0:sw.y-h,up:1500,v:0,bw:400,wohin:sw.x+760});
    for(let i=0;i<4;i++) sternAn(612+i*14,h+130+i*95);
    h+=430; tritt(760,h,s<2?330:250); sternAn(760,h+64);
    h+=hoch1; tritt(1010,h,breit);
    b.ents.push({type:'lotse',nah:1,x:sw.x+1100,y:sw.y,x0:sw.x+1100,y0:sw.y,von:sw.x+800,bis:sw.x+sw.w+10,tief:sw.y-60,weg:[[1130,80],[800,90],[470,hoch1+70],[715,hoch1*2+70],[480,hoch1*3+70]].map(([m,y])=>[sw.x+m,sw.y-y])});      // wer unter den Tritten durchläuft, wird zurückgeführt
    sw.h=h+=hoch1;
    if(s>0) b.ents.push({type:'steinschlag',x:sw.x+600,y:sw.y,x0:sw.x+600,y0:sw.y,a:sw.x+330,e:sw.x+1090,oben:sw.y-h,pause:[9,3.6,2.8,2.1][s],bw:1400});
    b.step(h); b.H[b.H.length-1]=b.y;
    // Oben am Kanonenloch endet der Weg auf einem Felsvorsprung, der wie ein Sprungbrett ins Loch ragt.
    // Laufen hält an der Kante an. Erst ein Sprung führt hindurch.
    k.loch = { x:b.x+870, y:b.y-120, boden:b.y, faktor:1.36, kante:b.x+812 };
    k.fahnen.push(b.x+150);
    b.row(280,70,8,56).item(690,150);
    weg(1660,0,'tor').kahl=1;
    k.fluss = b.x;
    ort('La Solenzara','kor3');
    // Der Sturz: 0 Felswand mit Loch, dann Wolken, Pinien und Adler, zuletzt der Wasserfall in der Schlucht
    const st=k.sturz={x:b.x,w:1180,tief:[3700,3900,4100,4300][s]}, tal=-470;
    b.y=st.oben=tal-st.tief;
    st.loch={x:b.x+330,y:b.y-10}; st.fallX=b.x+800; st.ziel=b.x+470; st.quelle=b.y+1750; st.wolken=b.y+1150;
    const sx=d=>Math.sin(d/330+.9)*300+560;
    for(let d=330;d<st.tief-330;d+=112) if(Math.abs((d%700)-420)>60) b.star(sx(d),-d);
    // Windringe 7–9: im Zickzack zwischen den Kronen hindurch. Danach ist noch genug Fall übrig, um die Sterne im Windrausch einzusammeln.
    for(const [i,[d,m]] of [[760,540],[1680,390],[2330,830]].entries()) b.ent('ring',m,-d+60,{wert:15,nr:i});
    for(const [m,d,v] of [[250,1000,0],[930,1650,1],[270,2350,2],[930,3000,0]]) b.ents.push({type:'federast',x:b.x+m,y:b.y+d,x0:b.x+m,y0:b.y+d,up:760,v,f:m>600?-1:1,bw:400,fall:1});
    for(let i=0;i<[2,3,4,4][s];i++) { const y=b.y+[1350,2050,700,2650][i]; b.ents.push({type:'adler',x:b.x+500,y,x0:b.x+560,y0:y,ph:i*2.1,r:400,bw:900}); }
    b.step(-st.tief); st.see=b.y-95;
    k.wasser.push(st.q={x:b.x,y:st.see,w:1180,pool:true,fall:0,still:true,tiefe:true});
    weg(1000,0,'becken'); weg(180,100,'becken');
    rast();
    const H=x=>b.H[Math.round(x/ST)];
    // Kleine Flusssteine, mal dicht, mal weit, mal hoch, mal tief. Das Wasser folgt den Stufen, drei Steine wackeln.
    { const x=b.x, auf=[.8,1,1.2,1.4][s], L=[[50,125],[65,165],[85,210],[105,250]], W=[[100,140],[90,120],[75,105],[70,90]], stufen=[];
      let see=b.y+26;
      for(const [j,h0] of [-42,18,-55,-30,26,-60,-35,24,-50,-28,-46].entries()) {
        const h=Math.round(h0*auf), l=mass(L,[0,3,4,1,2,5,4,3,0,1,5][j]), w=mass(W,[1,4,3,0,5,2,1,4,0,3,2][j]);
        see=k.bach=Math.max(see,b.y+26,b.y-h+26);
        stufen.push([b.x,b.x+l,see]); sprung(l,h,w,'flussstein',true,l>130);
        b.star(-w/2,j%2?104:150);
        if([4,7,9].includes(j)) k.teile.at(-1).wackel=1;
      }
      k.wasser.push({x,w:b.x-x,y:stufen[0][2],meer:true,bach:true,stufen}); }
    b.hug(50,64,4); weg(300,0,'fels');
    // Die eine große Wasserrutsche: zwei Buckel, Treibholz, am Ende frei hinaus in die Gumpe am Strand.
    { const x=b.x, y=b.y, w=2100, fall=345-y, buckel=[[.27,58,330],[.62,70,350]]; b.mat='sand';
      k.teile.push({x,y,w,art:'rutsche'});
      b._p(w,u=>y+fall*ease(u)-buckel.reduce((n,[l,h,g])=>n+(Math.abs(u-l)*w<g/2?h*Math.cos(Math.PI*(u-l)*w/g)**2:0),0));
      b.y+=fall;
      const frei=(d,h)=>b.star(d-w,b.y-H(x+d)+h);
      for(const [u,ab] of [[.44,0],[.8,1]]) if(s>=ab) { const X=Math.round((x+w*u)/ST)*ST; b.ent('treibholz',X-b.x,undefined,{v:ab}); for(const [d,h] of [[-60,150],[70,160]]) frei(X-x+d,h); }
      for(const d of [140,210,280,350,820,890,960,1130,1200,1550,1620,1870,1940]) frei(d,64);
      for(const [u,h] of [[.27,150],[.33,182],[.62,160]]) frei(u*w,h);
      for(const [u,h] of [[.655,185],[.68,215],[.705,215],[.73,185]]) frei(u*w,h);
      k.rutschen.push({von:x,bis:b.x,fall:true});
      b.arc(10,90,260,75,6); b.step(-330);
      k.wasser.push({x:b.x,y:b.y-55,w:760,pool:true,fall:330});
      weg(590,0,'becken'); weg(170,75,'becken'); }
    k.meer = k.granit = b.x;
    // Der Tauchgang ist eine Zugabe in der Bucht, durch die der Weg ohnehin führt. Hinter dem flachen Wasser liegt das blaue Loch, davor am Strand das Tauchzeug.
    ort('Santa Giulia','kor1',true);
    rast('sand');
    b.hug(40,64,3,90); weg(300,-60,'watt'); k.zeug={x:b.x-375};
    if(LOCH===1) { k.blau={x:b.x+160,y:NN}; b.ent('spalte',160,0,{spiegel:NN,raus:[b.x+160+72,b.y]}); weg(320,0,'watt'); }
    else { // Felsrand, 160 Einheiten Wasserfläche, Felsrand: drüberspringen oder hineinhüpfen
      const m=k.blau={x:b.x+230,y:NN,weg:1}, i0=Math.round(b.x/ST), y=b.y; b.ent('spalte',230,0,{spiegel:NN,raus:[m.x+130,NN-34]}).arc(110,130,240,60,5); weg(460,0,'watt');
      for(let i=0;i<=460/ST;i++) { const d=Math.abs(i*ST-230); b.H[i0+i]=d<=80?NN+1:d<135?NN-34+26*(1-Math.sqrt(1-((135-d)/62)**2)):lerp(NN-34,y,1-Math.cos(Math.PI/2*sat((d-135)/95))); }
    }
    weg(280,60,'watt');
    b.crate(230,0,2).arc(330,90,300,90,6); weg(700,0,'sand');
    // Drei Einhorn-Schwimmtiere vor dem Strand, dann die runden Granitfelsen im Meer
    weg(220,-60,'watt'); einhorn(20,3,265,370); for(let i=0;i<3;i++) b.arc(60+i*265,150,150,70,3); weg(620,0,'watt');
    const luecke=[[110,150,130,180],[140,190,165,220],[170,240,205,280],[200,290,240,330]][s];
    const schmal=[.78,.66,.55,.47][s];
    let rauf=0, runter=0;
    const meerfels=(h,w,art='kugel')=>{
      const l=h>30?luecke[rauf++%2*2]:luecke[1+runter++%2*2];
      sprung(l,h,Math.round(w*schmal/ST)*ST,art,true);
      return l;
    };
    for(const [i,[h,w]] of [[100,330],[-34,300],[28,340]].entries()) {
      const l=meerfels(h,w,'flach');
      if(i===1) b.item(-Math.round(w*schmal)-l/2,168);
    }
    // Die riesigen Blöcke: Ein Grat mit eigenen Landeflächen liegt über den runden Rücken.
    k.riesen=b.x;
    [[96,300],[104,270],[46,240],[-110,300],[53,270],[-67,370],[-116,240]].forEach(([h,w],i)=>{
      meerfels(h,w,'kugel');
      if (i===2) platte(-216,160,230,-.14);
      if (i===3) platte(-278,315,250,.07,2);
      if (i===4) platte(-245,220,205,.10,2);
      if (i===5) { platte(-290,227,235,.14,2); b.ent('ring',45,400,{wert:5}); }      // Windringe 10–12: vom Grat, dann zweimal vom Delfin
      if (i===6) platte(-225,174,205,.12);
    });
    // Der Delfin wartet am letzten Block und trägt die Kinder in drei Sprüngen zum Ufer. Wer am höchsten Punkt abspringt, erreicht die Ringe.
    { const w=2450, x=b.x, y=NN-42, q={kind:'unsichtbar',w:186,x:x+60,y,x0:x+60,y0:y,dx:0,dy:0,rot:{x:x+153,y,r:0,a:0}}; b.plats.push(q);
      const e={type:'delfin',x:x+w/2,y,x0:x+w/2,y0:y,q,a:x+153,b:x+w-130,huepf:[620,1180,1740].map(d=>x+d),gross:1,bw:w+500}; b.ents.push(e);
      for(const [i,X] of e.huepf.entries()) if(i<2) b.ent('ring',X-b.x,b.y-y+372,{wert:5}); else b.arc(X-b.x-90,b.y-y+330,180,40,4);
      sprung(w,b.y-(NN-100),[330,300,280,260][s],'flach',true,false); }
    k.wasser.push({x:k.meer+440,w:b.x-k.meer-440,y:NN,meer:true});
    // Letzter Riesenhüpfer: Die Pinie am Ufer federt in hohem Bogen bis vor die Empore.
    { const x=b.x+290, y=600-236; b.ents.push({type:'federast',x,y,x0:x,y0:y,up:1010,v:0,bw:400,wohin:x+560}); for(let i=0;i<8;i++) b.star(330+i*62,b.y-600+290+230*Math.sin(Math.PI*(i+1.6)/9)); }
    weg(560,b.y-600,'platte');
    b.goal(760);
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
    // Zielpunkte der sicheren Flüge auf festen Boden rücken
    const fest=x=>{ for(let d=0;d<900;d+=10) for(const q of [x+d,x-d]) if([-70,-35,0,35,70].every(o=>b.H[Math.round((q+o)/ST)]<1e8) && Math.abs(b.H[Math.round((q-70)/ST)]-b.H[Math.round((q+70)/ST)])<150) return q; return x; };
    for(const e of b.ents) { if(e.ziel) e.ziel=fest(e.ziel); if(e.fest) e.wohin=fest(e.wohin); }
    k.wackler=k.teile.filter(q=>q.wackel);
    pflanzen(b);
    // Sand und Watt teilen sich eine Textur. Die ganze Rampe in einem Bild
    // zeichnen, damit an den Stückgrenzen keine senkrechten Nähte entstehen.
    k.flaechen=[];
    for(const q of k.teile) {
      const links=k.flaechen.at(-1);
      if(['watt','sand'].includes(q.art) && ['watt','sand'].includes(links?.art) && Math.abs(links.x+links.w-q.x)<ST && Math.abs(b.H[Math.round(q.x/ST)]-b.H[Math.round(q.x/ST)-1])<30)
        k.flaechen[k.flaechen.length-1]={...links,art:'sand',w:q.x+q.w-links.x};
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
    const nass=imWasser(p.x,p.y-12);
    if (nass && !p.imPool) {
      Sound.play('splash');
      burst(p.x,linie(nass,p.x),nass.fall?44:22,['#fff','#94ffff','#49bce8'],{up:nass.fall?600:350,v:240,g:1060,k:'spray'});
      if(nass.still) p.vy*=.4;
    }
    p.imPool=!!nass;
    if(dt) stuerzen(p,dt);
  }
  // ---------- Durchs Kanonenloch und am Wasserfall in die Tiefe ----------
  function tauchBlende(a,z,ab,auf) { // sind alle im Wasser, zieht die Blende zu
    if(a.t>=ab && !G.blende && G.st==='play' && G.P.every(q=>!q.ab || q.bub || q.ko || q.ab.t>=1)) blende(z.x,z.y-auf,()=>{ for(const q of G.P) Object.assign(q,{ab:null,fort:0,kl:0,rot:0,rv:0}); bonusRein(a.tor); });
    return true;
  }
  function hinab(p,a,z,vor,e) { // ins Felsloch: wer schon drin steht, sinkt gleich, das andere Kind springt im Bogen hinterher
    const hin=a.nah?0:.45, u=sat(e/(hin||1)), s=sat((e-hin)/(1-hin)), nass=hin||.001;
    p.x=lerp(a.x,z.x+a.i*26-10,a.nah?ease(sat(e*2.5)):ease(u)); p.y=(a.nah?a.y:lerp(a.y,z.y,u)-120*Math.sin(Math.PI*u))+250*s**1.35;
    p.kl=1-.3*s; p.rot=p.f*2.7*ease(sat(s*2.2)); p.rv=1; p.vx=p.vy=0; p.gr=false; p.on=null; p.dash=p.flug=p.wir=p.schirm=0; p.inv=Math.max(p.inv,.5);
    if(vor<nass && a.t>=nass) { Sound.play('splash'); burst(p.x,z.y,26,['#fff','#c9fffe','#6fe0ea'],{up:430,v:150,g:1150,k:'spray'}); }
    if(vor<1 && a.t>=1) p.fort=1;
    return tauchBlende(a,z,1.05,0);
  }
  function durchflug(p,dt) { // mit Schwung ins Loch, dann öffnet sich die andere Seite
    const k=G.L.kor, h=k.loch, u=p.durch;
    if(p.ab) { // Kopfsprung nach hinten ins blaue Loch: im Bogen in die Tiefe des Bildes, dabei kleiner werden
      const a=p.ab, z=k.blau, vor=a.t; a.t+=dt/.85; const e=sat(a.t), v=ease(e);
      if(z.weg) return hinab(p,a,z,vor,e);
      p.x=lerp(a.x,z.x+8+a.i*36,v); p.y=lerp(a.y,z.y-84,v)-105*Math.sin(Math.PI*e); p.kl=1-.68*v; p.rot=p.f*2.5*ease(sat((e-.25)/.7)); p.rv=1; p.vx=p.vy=0; p.gr=false; p.on=null; p.dash=p.flug=p.wir=p.schirm=0; p.inv=Math.max(p.inv,.5);
      if(vor<1 && a.t>=1) { p.fort=1; Sound.play('splash'); burst(p.x,z.y-94,22,['#fff','#c9fffe','#6fe0ea'],{up:330,v:110,g:1150,k:'spray'}); }
      return tauchBlende(a,z,1.35,98);
    }
    if(p.gross) { p.gross=Math.max(0,p.gross-dt*2.2); p.kl=1-.75*p.gross; if(!p.gross) p.kl=0; }
    // Nach Stoß und Feder trägt der Schwung zum Ziel, auch wenn die Taste noch gedrückt ist.
    if(p.lenk>0) { p.lenk=p.gr?0:Math.max(0,p.lenk-dt); p.vx=clamp(((p.wohin.x??p.wohin)-p.x)*3.4,-520,520); if(p.fest && p.pad.l && !p.pad.r || p.bub || p.ko) p.lenk=0; if(!p.lenk) p.fest=0; }
    if(!u) return false;
    u.t+=dt/.95; const e=sat(u.t), v=ease(e);      // Absprung im Bogen, ein Salto, dabei in die Tiefe hinein kleiner werden
    p.x=lerp(u.x,h.x+48,v); p.y=lerp(u.y,h.y+50,v)-80*Math.sin(Math.PI*e); p.kl=1-.74*ease(sat((e-.3)/.7)); p.rot=TAU*v*p.f; p.rv=1; p.vx=p.vy=0; p.gr=false; p.on=null; p.dash=p.flug=p.wir=0; p.inv=Math.max(p.inv,.5);
    if(Math.random()<dt*50) part({x:p.x+rand(-30,30),y:p.y-40+rand(-30,30),vx:(h.x-p.x)*2,vy:-60,k:'star',c:pick(['#ffe14a','#fff','#8ff0ff']),r:7,l:.5});
    if(u.t>=1 && !G.blende && G.st==='play') { blende(h.x,h.y,drueben); G.blende.wind=1; }
    return true;
  }
  function drueben() {
    const k=G.L.kor, st=k.sturz;
    G.P.forEach((p,i)=>{
      const x=st.loch.x+i*54; hinstellen(p,x,st.loch.y);
      Object.assign(p,{durch:null,ko:p.hp>0?0:p.ko,vy:-420,vx:240,gr:false,on:null,sturz:1,unten:0,gross:1,kl:.25,rot:0,rv:TAU/.5,dj:true,inv:2,f:1});
    });
    if(G.buddy) G.buddy.i=0; G.pops=[];
    G.zone=null; camSnap(); Sound.play('trick'); Sound.hiss({f:500,f2:1500,t:.9,v:.14}); $('tipp').classList.remove('an');      // sanft hinaus, ohne Knall
  }
  function stuerzen(p,dt) {
    const k=G.L.kor, st=k.sturz, h=k.loch, drin=p.x>st.x-10 && p.x<st.x+st.w+30 && p.y>st.oben+30 && p.y<st.see;
    const wach=!p.durch && !p.bub && !p.ko && !G.blende && G.st==='play' && p.x>h.kante-620 && p.x<st.x-20 && p.y<h.boden+60 && p.y>h.boden-1300;
    if(wach && !h.hin) { h.hin=1; UI.hint('Spring durchs Kanonenloch!'); Sound.hiss({f:300,f2:1500,t:1.6,v:.14}); }
    // Am Boden ist an der Kante Schluss, erst in der Luft geht es hinaus und dann für alle gemeinsam.
    if(wach && p.gr && p.x>h.kante) { p.x=h.kante; p.vx=Math.min(p.vx,0); p.dash=0; if(!(h.brock>G.t-.5)) { h.brock=G.t; for(let i=0;i<4;i++) part({x:h.kante+rand(4,22),y:h.boden+8,vx:rand(10,70),vy:rand(-40,60),g:900,k:'dust',c:'#c9a184',r:rand(4,8),l:.7}); } }
    if(wach && !p.gr && p.x>h.kante+14) {
      h.durch=G.t; p.gipfel=true; Sound.hiss({f:500,f2:1800,t:1,v:.14});
      for(const q of G.P) if(q===p || !q.ko && !q.bub) { q.durch={x:q.x,y:q.y,t:q===p?0:-.2}; q.rot=0; q.gr=false; q.on=null; }
      pop(h.x,h.y-250,'Huiii!','#fff',54);
      return;
    }
    if(!p.gr && !p.unten && (drin || p.sturz && p.y<=st.oben+30)) {
      p.sturz=1; p.st=0;
      let v=p.pad.d?760:p.schirm>.3?p.vy:400; for(const q of G.P) if(q!==p && q.sturz) { if(q.y-p.y>150) v=820; else if(p.y-q.y>150) v=250; const d=q.x-p.x, m=VW-190; if(Math.abs(d)>m) { p.x+=(Math.abs(d)-m)*Math.sign(d)*.5; p.vx*=.6; } }      // wer oben hängt, holt auf
      if(p.vy>v) p.vy=lerp(p.vy,v,1-Math.exp(-9*dt));
      if(p.x<st.x+52) { p.x=st.x+52; p.vx=Math.abs(p.vx)*.5; } if(p.x>st.x+st.w-60) { p.x=st.x+st.w-60; p.vx=-Math.abs(p.vx)*.5; }
      // Ein Luftstrom weist zum nächsten Ring, gegensteuern geht jederzeit
      const R=G.L.ents.find(e=>e.type==='ring' && e.wert===15 && !e.done && e.y>p.y && e.y-p.y<620); if(R) p.x+=clamp(R.x-p.x,-260,260)*[1.5,1.1,.7,.5][stufe()]*dt;
      p.dj=true;
      if(Math.random()<dt*26) part({x:p.x+rand(-26,26),y:p.y-90,vy:-160,vx:rand(-20,20),k:'star',c:pick(['#ffe14a','#fff','#8ff0ff']),r:rand(3,7),l:.5});
      if(Math.random()<dt*30) part({x:p.x+rand(-420,420),y:p.y+rand(100,480),vy:-900,vx:0,k:'spray',c:'#fff',r:rand(2,4),l:.45});
    } else if(p.sturz && (p.gr || p.y>=st.see)) {
      p.sturz=0; p.unten=1;      // gelandet: Hüpfer im Becken sind kein neuer Sturz
      if(!st.platsch || G.t-st.platsch.t>.8) st.platsch={x:p.x,t:G.t};
      const drinRing=Math.abs(p.x-st.ziel)<95;
      burst(p.x,st.see,70,['#fff','#c9fffe','#6fe0ea'],{up:980,v:360,g:1150,k:'spray'}); shake(13); Sound.play('splash'); Sound.play('boom');
      addStars(p,drinRing?10:4); if(drinRing) { Sound.play('jubel'); burst(p.x,st.see-60,30,['#ffe14a','#fff'],{k:'star',v:520}); }
      const flug=G.L.ents.filter(e=>e.type==='ring' && e.wert===15); if(!st.adler && flug.length===3 && flug.every(e=>e.done)) { st.adler=1; addStars(p,20); pop(p.x,st.see-360,'Adlerflug! +20','#8ff0ff',60); Sound.play('win'); }
      pop(p.x,st.see-230,drinRing?'Volltreffer!':'PLATSCH!',drinRing?'#ffe14a':'#c9fffe',58);
    }
  }
  const federn=(p,v)=>{ if(p.sturz && G.P.length>1) v=Math.min(v,430); p.coy=0; p.vy=-v; p.gr=false; p.on=null; p.cut=false; p.dj=true; p.st=0; p.dash=p.flug=p.wir=0; };
  // Bemalte Granitwand hinter Kletterstück und Wasserfall: unregelmäßiger Umriss, Risse, Licht von links.
  function kletterwand(c,x,w,oben,unten,links) {
    if(x+w<G.cam.x-60 || x-200>G.cam.x+VW || unten<G.cam.y) return;
    const zack=(y,n)=>(hash(Math.round(y/90)+n)-.5)*76+Math.sin(y/310+n)*34, p=new Path2D(), a=Math.max(oben,Math.floor((G.cam.y-200)/90)*90), e=Math.min(unten,G.cam.y+VH+180);
    if(a>=e) return;
    const L=[],R=[]; for(let y=a;y<=e+89;y+=90) { const Y=Math.min(y,e); L.push([x+(links?zack(y,3)+(Y-oben)/(unten-oben)*-110:-128+zack(y,5)*.6),Y]); R.push([x+w+(links?40:zack(y,8)*.55+60+190*sat((Y-oben)/(unten-oben))**4),Y]); }
    if(links && a===oben) L[0][0]+=60;
    const T=[]; if(a===oben) for(let X=L[0][0]+80;X<x+w;X+=80) T.push([X,oben-6-34*hash(Math.round(X/80))*sat((x+w-X)/160)]);
    for(const [X,Y] of [...L].reverse()) p.lineTo(X,Y); for(const [X,Y] of T) p.lineTo(X,Y); for(const [X,Y] of R) p.lineTo(X,Y); p.closePath();
    if(!links) { const g=new Path2D(); g.moveTo(x+w-60,a); for(const [X,Y] of R) g.lineTo(X+58+44*hash(Y/90+5),Y+34); g.lineTo(x+w-60,e+34); g.closePath(); c.fillStyle=pattern(c,'kwand'); c.fill(g); c.fillStyle='#3a2a5a88'; c.fill(g); c.strokeStyle=INK; c.lineWidth=5; c.lineJoin='round'; c.stroke(g); }
    c.save(); c.clip(p); c.fillStyle=pattern(c,'kwand'); c.fill(p);
    c.fillStyle=lg(c,x-140,0,x+w+40,0,'#fff2c93c','#0000','#0000','#241a4450'); c.fill(p);
    c.fillStyle='#4b3a5a33'; c.fill(p); c.restore();
    c.strokeStyle=INK; c.lineWidth=5; c.lineJoin='round'; const k=new Path2D(); if(!links) { L.forEach(([X,Y],i)=>i?k.lineTo(X,Y):k.moveTo(X,Y)); k.moveTo(...R[0]); } for(const [X,Y] of links?[...L].reverse():R) k.lineTo(X,Y); if(links) { for(const [X,Y] of T) k.lineTo(X,Y); if(T.length) k.lineTo(...R[0]); } c.stroke(k);
  }
  function verkleiden(c,x,e,y,unten) { // dieselbe Granitwand als Vorderseite des Gipfelblocks
    const a=Math.max(x,G.cam.x-20), z=Math.min(e,G.cam.x+VW+20), o=Math.max(y,G.cam.y-20), u=Math.min(unten,G.cam.y+VH+20); if(a>=z || o>=u) return;
    const zack=(Y,n)=>Math.min(1,(Y-y)/150)*(18+46*hash(Math.round(Y/70)*3+n)), P=new Path2D(), kl=new Path2D(), kr=new Path2D(), st=G.L.kor.sturz.x, li=x<G.L.kor.loch.x, re=Math.abs(e-st)<3, y0=Math.max(y,Math.floor(o/70)*70), Ys=[];
    for(let Y=y0;Y<u+70;Y+=70) Ys.push(Y);
    if(li) for(const Y of Ys) kl.lineTo(x-zack(Y,1),Y); if(re) for(const Y of Ys) kr.lineTo(e+zack(Y,2)*.8,Y);
    if(li) P.addPath(kl); else { P.moveTo(x,y0); P.lineTo(x,Ys.at(-1)); }
    if(re) for(const Y of [...Ys].reverse()) P.lineTo(e+zack(Y,2)*.8,Y); else { P.lineTo(e,Ys.at(-1)); P.lineTo(e,y0); } P.closePath();
    c.save(); c.translate(li?-16:16,12); c.fillStyle='#1b143a55'; c.fill(P); c.restore();
    c.save(); c.clip(P); c.fillStyle=pattern(c,'kwand'); c.fillRect(a-80,o,z-a+160,u-o); c.fillStyle=lg(c,0,y,0,y+240,'#ffe9bfb0','#fff2d030','#ffffff00'); c.fillRect(a-80,o,z-a+160,u-o); if(li) { c.fillStyle=lg(c,x-70,0,x+120,0,'#2b1c4a66','#2b1c4a00'); c.fillRect(x-80,o,220,u-o); } c.restore();
    c.strokeStyle='#33285499'; c.lineWidth=4; c.lineJoin='round'; if(li) c.stroke(kl); if(re) c.stroke(kr);      // hier geht Fels in Fels über: nur eine Fuge, kein Umriss
    c.strokeStyle=INK; c.lineWidth=5; for(const X of [li?-1e9:x,re || e<st?-1e9:e]) if(X>a-9 && X<z+9) ln(c,INK,5,X,o,X,u); if(y>G.cam.y-9) { ln(c,INK,5,a,y,z,y); ln(c,'#fff1c8',5,a,y+6,z,y+6); }
  }
  function vorsprung(c,q,sx) {
    const x=q.x-18+sx, w=q.w+36, y=q.y+(q.fall||0), n=Math.max(3,Math.round(w/48)), h=j=>hash(Math.round(q.x)+j*3), p=new Path2D();
    q.form ??= [...Array(n+1)].map((_,j)=>34+30*Math.sin(Math.PI*j/n)+22*h(j));
    p.moveTo(x+6,y+13); p.quadraticCurveTo(x+8,y,x+24,y); p.lineTo(x+w-24,y); p.quadraticCurveTo(x+w-8,y,x+w-6,y+13);
    for(let j=n;j>=0;j--) p.lineTo(x+12+(w-24)*j/n,y+q.form[j]*(j===0||j===n?.6:1)); p.closePath();
    c.save(); c.shadowColor='#1b143a88'; c.shadowBlur=0; c.fillStyle='#1b143a44'; c.translate(10,14); c.fill(p); c.translate(-10,-14);
    c.clip(p); c.fillStyle=pattern(c,'kwand'); c.fillRect(x-4,y-4,w+8,110); c.fillStyle=lg(c,0,y,0,y+86,'#fff0c890','#ffe0b010','#2b1c4a00','#2b1c4a9c'); c.fillRect(x-4,y-4,w+8,110);
    c.fillStyle=q.morsch?'#e9b46c':'#f8dfae'; c.fillRect(x,y,w,9); c.restore();
    c.strokeStyle=INK; c.lineWidth=5; c.lineJoin='round'; c.stroke(p);
    if(q.morsch) for(const u of [.28,.52,.74]) { const X=x+w*u; c.lineWidth=3; c.stroke(pl(X,y+2,X+9,y+16,X-3,y+27,X+7,y+44)); }
    else if(h(9)<.6) put(c,'kmacc',x+w*(.2+.6*h(4)),y+3,0,.3);
  }
  const amSturz=q=>q.block && G.L.kor.sturz && Math.abs(q.x-G.L.kor.sturz.x)<30;      // am Abbruch keine Schuttblöcke vor der Wand
  // Der Fels um das Loch auf der Rückseite: im Ton der Wand, nach außen weich in sie auslaufend, ohne Umriss
  function laibung(st) {
    if(st.ring) return st.ring;
    const C=st.ring=document.createElement('canvas'), g=C.getContext('2d'), z=1.6; C.width=C.height=580*z; g.scale(z,z); g.translate(290,290); put(g,'ktrou',0,0);
    g.globalCompositeOperation='source-atop'; g.fillStyle='#4b3a5a33'; g.fillRect(-290,-290,580,580); g.fillStyle='#8a3f3a26'; g.fillRect(-290,-290,580,580);
    g.globalCompositeOperation='destination-in'; const m=g.createRadialGradient(0,0,196,0,0,272); m.addColorStop(0,'#000'); m.addColorStop(.35,'#000c'); m.addColorStop(1,'#0000'); g.fillStyle=m; g.fillRect(-290,-290,580,580);
    return C;
  }
  function sturzbild(c,L,t) { // Loch von hinten, Wasserfall, Gischt und Zielring im Becken
    const st=L.kor.sturz; if(st.x+st.w<G.cam.x-300 || st.x-300>G.cam.x+VW) return;
    if(G.cam.y<st.oben-560) for(const [d,v,g] of [[180,2,.9],[760,0,.7],[1130,1,1]]) put(c,'kwolke',st.x+d+Math.sin(t*.1+d)*30,st.oben-760-d*.12,v,g);
    kletterwand(c,st.x-20,st.w+40,st.oben-700,st.see+100,false);
    const o=st.loch, y0=Math.max(st.quelle,G.cam.y-20), y1=Math.min(st.see+8,G.cam.y+VH+20);
    if(o.y+260>G.cam.y) {
      // Dasselbe gemalte Tor, als Fenster in die Wand gesetzt
      c.save(); c.translate(o.x,o.y-20); c.save(); c.clip(el(0,0,176,170)); c.fillStyle=lg(c,0,-170,0,170,'#389beb','#92defc','#fff2c6'); c.fillRect(-190,-180,380,360); glow(c,-50,-60,120,'#fff6b8',.9); put(c,'kwolke',50+Math.sin(t*.2)*26,10,2,.5); c.restore();
      const R=laibung(st); c.drawImage(R,-290,-290,580,580); c.restore();
    }
    const fx=st.fallX, W=v=>92+24*Math.sin(v/410), mitte=v=>fx+22*Math.sin(v/520);
    if(y1>y0) {
      const p=new Path2D(); for(let y=y0;y<=y1+17;y+=18) p.lineTo(mitte(y)-W(y)+4*Math.sin(y/23-t*9),y); for(let y=y1;y>=y0-17;y-=18) p.lineTo(mitte(y)+W(y)+4*Math.sin(y/26-t*8),y); p.closePath();
      c.save(); c.clip(p); c.fillStyle=lg(c,fx-110,0,fx+110,0,'#7fd9e6','#c8f6fb','#8fe2ee','#dffcff','#66c8dc'); c.fillRect(fx-170,y0,340,y1-y0+4);
      c.lineCap='round'; for(let i=0;i<26;i++) { const v=700+hash(i)*520, l=120+hash(i+4)*190, H=y1-y0+l, Y=y0-l+((t*v+hash(i+9)*3000-y0*1%H+H*9)%H), X=mitte(Y)+(hash(i+2)-.5)*2*W(Y)*.9; ln(c,i%3?'#ffffffc8':'#3fa9c888',3+hash(i+7)*6,X,Y,X+3,Y+l); }
      c.restore(); c.strokeStyle='#ffffffd0'; c.lineWidth=5; c.stroke(p);
      if(st.quelle+330>G.cam.y) { // Quelle: das Wasser bricht aus einer Höhle unter einem Überhang hervor
        const q=st.quelle, M=mitte(q), B=W(q)+4, h=new Path2D(); h.moveTo(M-B-44,q+6); h.bezierCurveTo(M-B-52,q-92,M-70,q-150,M-8,q-142); h.bezierCurveTo(M+80,q-150,M+B+50,q-84,M+B+42,q+6); h.closePath();
        c.fillStyle='#2a1d40'; c.fill(h); c.save(); c.clip(h); const f=new Path2D(); f.moveTo(M-B,q+20); f.bezierCurveTo(M-B+4,q-34,M-40,q-62,M,q-62); f.bezierCurveTo(M+40,q-62,M+B-4,q-34,M+B,q+20); f.closePath(); c.fillStyle=lg(c,0,q-62,0,q+10,'#3f9fc4','#c4f4fb'); c.fill(f); c.strokeStyle='#ffffffb0'; c.lineWidth=4; c.stroke(f); c.restore();
        c.strokeStyle=INK; c.lineWidth=6; c.stroke(h); c.fillStyle='#c4f4fb'; c.fillRect(M-B+4,q-2,B*2-8,26); c.lineCap='round'; for(let i=0;i<5;i++) ln(c,'#fff',5,M-B+22+i*(B*2-44)/4,q-8,M-B+18+i*(B*2-36)/4,q+30+10*Math.sin(t*9+i));
        put(c,'kmacc',mitte(q)-140,q+16,0,.5); put(c,'kmacc',mitte(q)+146,q+14,2,.34,-1); put(c,'kmacc',mitte(q)+30,q-140,0,.4); }
    }
    if(st.see<G.cam.y+VH+200) {
      for(let i=0;i<26;i++) { const u=(t*.9+hash(i))%1; c.globalAlpha=(1-u)*.8; c.fillStyle='#fff'; dot(c,fx+(hash(i+3)-.5)*330*(.5+u),st.see-6-u*110*hash(i+6),14+20*u); } c.globalAlpha=1;
    }
  }
  // Büsche brechen die Kanten der Wand auf.
  function bewuchs(c,k) { const w=k.steilwand, st=k.sturz; for(const [X,a,e] of [[w.x+w.w,w.y-w.h+170,w.y-40],[st.x+st.w+64,st.oben-120,st.see-60]]) if(X>G.cam.x-320 && X<G.cam.x+VW+320) for(let y=a,i=0;y<e;y+=235+hash(i+X)*130,i++) if(y>G.cam.y-160 && y<G.cam.y+VH+260) { const f1=i%2?1:-1; put(c,'kmacc',X+(hash(i+5)-.5)*36,y,(i%2)*2,.34+hash(i+2)*.3,f1); if(i%3) put(c,'kmacc',X+f1*44,y+26,0,.36,-f1); } }
  function sturzvorn(c,L,t) {
    const st=L.kor.sturz;
    // Mitten im Fall geht es durch eine dichte Wolkenschicht
    if(G.cam.x+VW>st.x-200 && G.cam.x<st.x+st.w+200 && Math.abs(st.wolken-G.cam.y-VH/2)<VH/2+420) for(let i=0;i<16;i++) {
      const y=st.wolken+(hash(i+2)-.5)*520, x=st.x-260+(i*233+t*(16+hash(i)*26))%1740; c.globalAlpha=.94; put(c,'kwolke',x,y,i%3,1.25+hash(i+5)*.8,i%2?1:-1); c.globalAlpha=1;
    }
    if(st.x+st.w<G.cam.x || st.x>G.cam.x+VW || st.see>G.cam.y+VH+80) return;
    c.save(); c.lineWidth=6; for(const [r,a] of [[95,.95],[58,.8]]) { c.globalAlpha=a; c.strokeStyle=r>60?'#ffe14a':'#fff'; c.stroke(el(st.ziel,st.see+4+3*Math.sin(t*3),r+5*Math.sin(t*4),r*.17)); }
    if(G.P.some(p=>p.sturz)) { c.globalAlpha=1; gpfeil(c,'unten',st.ziel,st.see-90,t); }
    const q=st.platsch, u=q?(G.t-q.t)/1.1:2; if(u<1) { c.globalAlpha=1-u; c.strokeStyle='#fff'; c.lineWidth=12*(1-u); for(const k of [1,.62]) c.stroke(el(q.x,st.see+6,60+420*ease(u)*k,(14+60*ease(u))*k*.6)); c.fillStyle='#eaffff'; for(let i=0;i<9;i++) { const a=(i-4)*.2, H=(420-Math.abs(i-4)*62)*Math.sin(Math.PI*Math.min(1,u*1.15)); const X=q.x+a*150, X2=q.x+a*(300+200*u), Y=st.see-Math.max(0,H), f=new Path2D(); f.moveTo(X-26,st.see+8); f.quadraticCurveTo(X-6,Y*.4+st.see*.6,X2-7,Y); f.lineTo(X2+7,Y); f.quadraticCurveTo(X+10,Y*.4+st.see*.6,X+26,st.see+8); c.fill(f); c.fill(el(X2,Y,12,13)); } }
    c.restore();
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

  let blick={};
  function hintergrund(c,zeig,cam) {
    // Das Panorama wechselt, sobald die Bildmitte die Grenze deutlich überschreitet: ein kurzer Schwenk, nie ein stehendes Doppelbild.
    const z=G.L.zones, mitte=cam.x+VW/2, orte=z.filter((o,i)=>!i || o.bg!==z[i-1].bg);
    let n=0; orte.forEach((o,i)=>{ if(i && mitte>o.x) n=i; });
    const sprung=blick.L!==G.L || Math.abs(cam.x-blick.x)>VW;
    if(sprung) blick={L:G.L,n,alt:n,t0:-9};
    else if(n!==blick.n && Math.abs(mitte-orte[Math.max(n,blick.n)].x)>40) blick={L:G.L,n,alt:blick.n,t0:G.t};
    blick.x=cam.x;
    const T=(G.t-blick.t0)/1.3, vor=blick.n>=blick.alt;
    if(T>=1 || T<0) return zeig(orte[blick.n].bg,1);
    if(vor) { zeig(orte[blick.alt].bg,1); hereinschieben(c,ease(T),q=>zeig(orte[blick.n].bg,1,q)); }
    else { zeig(orte[blick.n].bg,1); hereinschieben(c,1-ease(T),q=>zeig(orte[blick.alt].bg,1,q)); }
  }
  // Das Panorama des Tors reicht an beiden Seiten bis zum Rand des Bildbogens.
  // Den Hang entlang der Felsspalten freistellen und unten in den Weg führen.
  const linksAmTor='M226 67 Q220 83 215 103 L205 118 L190 127 L171 152 L166 182 Q136 198 127 216 L110 257 L103 287 L98 311 Q73 338 65 374 L70 396 L54 424 L40 465 L32 494 L39 515 L37 550 L20 614';
  const rechtsAmTor='1121 615 L1125 538 L1119 490 L1105 462 L1100 435 L1081 412 Q1080 390 1069 374 L1037 343 L1006 310 L988 304 Q968 293 955 275 L949 256 L937 240 L931 236';
  const umTor=pa(linksAmTor+' L20 751 L1121 751 L'+rechtsAmTor+' L931 -4 L226 -4Z');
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
    // Schnelle Windfäden stürzen durch das Fenster hinaus
    c.lineCap='round'; for(let i=0;i<12;i++) { const v=(t*(.9+hash(i)*.6)+hash(i+4))%1, w=hash(i+9)*TAU, r=165*(1-v); c.globalAlpha=.8*Math.sin(Math.PI*v); ln(c,'#fff',5*(1-v)+1.5,Math.cos(w)*r,Math.sin(w)*r,Math.cos(w)*r*.72,Math.sin(w)*r*.72); } c.globalAlpha=1;
    c.restore();
    c.fillStyle=pattern(c,'kwand'); c.fillRect(-521,320,1101,900);
    c.translate(-541,-413);
    c.clip(umTor); put(c,'ktrou',541,413);
    c.lineJoin='round'; c.strokeStyle=INK;c.lineWidth=7; c.stroke(torRand);
    c.restore();
  }
  function vorn(c,L) {
    sturzvorn(c,L,G.t);
    // Wind, Laub und Blüten wehen von links ins Loch: Hier geht es hinein.
    const h=L.kor.loch, t=G.t; if(h.x<G.cam.x-200 || h.x-900>G.cam.x+VW || G.cam.y>h.y+900) return;
    c.save(); c.lineCap='round';
    const bahn=(i,u)=>{ const a=hash(i+3), e=u*u; return [lerp(h.x-820+a*120,h.x,Math.pow(u,1.5)), lerp(h.y+(hash(i+7)-.5)*430+60,h.y+10,e)+Math.sin(u*9+i)*20*(1-u)]; };
    for(let i=0;i<11;i++) { const u=(t*(.42+.25*hash(i))+hash(i+1))%1, p=new Path2D(); for(let j=0;j<=8;j++) p.lineTo(...bahn(i,Math.max(0,u-.13*(1-j/8)))); c.globalAlpha=.85*Math.sin(Math.PI*u); c.strokeStyle='#fff'; c.lineWidth=5.5-3.5*u; c.stroke(p); }
    for(let i=0;i<14;i++) { const u=(t*(.3+.22*hash(i+30))+hash(i+21))%1, [x,y]=bahn(i+40,u), g=1.15-.8*u; c.globalAlpha=Math.min(1,6*(1-u),8*u); c.save(); c.translate(x,y); c.rotate(t*6+i); c.scale(g,g); toon(c,[[el(0,0,10,4.5),['#7ed957','#e29b3d','#ff9ec4'][i%3]]],2.4); c.restore(); }
    c.restore();
  }

  // Der Felsvorsprung: vom Ende des Wegs ragt er wie ein Sprungbrett ins Loch, darunter ist nur Luft
  function vorbau(c,h,t) {
    const y=h.boden, a=h.x-318, e=h.kante+20, L=e-a, kante=new Path2D(), N=new Path2D();
    for(let i=0;i<=8;i++) kante.lineTo(a+(i?-6-34*hash(i+61)+12*(i&1):-1),y+150+i*80);
    N.moveTo(a-1,y); N.lineTo(e-16,y); N.quadraticCurveTo(e+4,y+1,e,y+13);
    for(const [u,d] of [[.93,25],[.84,31],[.75,46],[.64,50],[.55,69],[.42,76],[.33,101],[.2,112],[.1,142],[0,150]]) N.lineTo(a+L*u,y+d);
    const O=new Path2D(N); N.lineTo(a-1,y+150); N.lineTo(a-1,y); N.closePath();      // O: Umriss ohne die Fuge zum Weg
    c.save(); c.lineJoin=c.lineCap='round'; c.strokeStyle=INK; c.lineWidth=6; c.stroke(kante);
    c.save(); c.translate(12,20); c.fillStyle='#1b143a44'; c.fill(N); c.restore();
    c.save(); c.clip(N); c.fillStyle=pattern(c,'kwand'); c.fillRect(a-50,y-4,L+80,190);
    c.fillStyle=lg(c,0,y,0,y+240,'#ffe9bfb0','#fff2d030','#ffffff00'); c.fillRect(a-50,y-4,L+80,190); c.fillStyle=lg(c,a,0,e,0,'#2b1c4a00','#2b1c4a2c'); c.fillRect(a-50,y+10,L+80,190);
    c.fillStyle='#f8dfae'; c.fillRect(a-50,y+3,L+80,6); c.restore();
    c.lineWidth=5; c.stroke(O);
    c.restore();
    put(c,'kmacc',a-16,y+176,0,.5); put(c,'kmacc',a+34,y+150,2,.36,-1);
    if(!G.P.some(p=>p.durch) && G.P.some(p=>p.x>h.kante-420 && p.x<h.kante+200)) gpfeil(c,'oben',h.kante+4,y-210,t);
  }

  // ---------- Bepflanzung: gemalte Bäume, Felsen und Kleinteile, abhängig von der Landschaft ----------
  const GRUEN = {
    strand: [['kpin0','kpin1','kmacc2','kpin2','kpin2','kpin3','kmacc2'], ['kmacc0','krosm0','kschief0','kholz0','kmacc1','kholz1','kreis0']],
    wald: [['kschw0','kschw1','kpin0','kschw1','kmacc2','kschw0','kfels0','kpin3'], ['kmacc0','karnika0','kzapf0','kmark0','kfinger0','kreis0','kfels4','kmacc1']],
    hoch: [['kschw1','kschw0','kpin3','kschw0','kfels0','kpin2'], ['kmann0','kzapf0','karnika0','kmark0','kfels4','kmacc0','kreis0']],
    tal: [['kschw0','kblock2','kschw1','kpin3','kblock5','kmacc2'], ['kschilf0','kstamm0','kfels5','kreis0','karnika0','kschilf0']],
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
      if(q.kahl || ['rutsche','becken','bogen','insel','kugel','kuppel','watt','flussstein','flach','wand','tor'].includes(q.art)) continue;
      const ort=q.x<k.berg?'strand':q.x<k.bavella?'wald':q.x<k.fluss?'hoch':q.x<k.meer?'tal':'kueste', [gross,klein]=GRUEN[ort];
      let n=0; const frei=x=>Math.abs(x-k.loch.x)>640 && Math.abs(x-b.goalX)>760;
      for(let x=q.x+70+hash(q.x)*60; x<q.x+q.w-60; x+=ort==='wald'?170+hash(x)*150:260+hash(x)*250) {
        const v=gross[Math.floor(hash(x+3)*gross.length)], g=GROSS[v.slice(0,-1)]||1;
        if(!frei(x) || q.w<300 && hash(x+5)>.4) continue;
        const baum=v.startsWith('kpin') || v.startsWith('kschw');
        if(baum) pinie(q,v,x);
        else if(!simse.some(p=>x>=p.x-90 && x<=p.x+p.w+90))
          setzAuf(k,q,H,v,x,g*(.9+hash(x+1)*.2),hash(x+2)<.5?-1:1,{g:1,o:n++});
      }
      for(let x=q.x+58+hash(q.x+4)*80; x<q.x+q.w-50; x+=150+hash(x+9)*210) {
        const v=klein[Math.floor(hash(x+3)*klein.length)];
        if(!frei(x) || v.startsWith('kholz') && q.art!=='sand') continue;
        if(v==='kmark0' && x-letzteMarke<4100) continue;
        if(setzAuf(k,q,H,v,x,.92+hash(x+1)*.16,hash(x+2)<.5 && v!=='kmark0'?-1:1) && v==='kmark0') letzteMarke=x;
      }
    }
    // Die Silhouette der Bavella-Nadeln gehört ins Panorama. Vor den
    // Trittflächen stehen keine freigestellten Felskulissen mehr.
    // Uferpflanzen nur unter der begehbaren Brücke.
    for(const q of k.bruecken) { const y=q.y+262; for(const [d,n,g] of [[185,'kmacc2',1.05],[225,'kschilf0',.8],[327,'kmacc2',.7],[388,'kschilf0',.6],[455,'kmacc2',.6],[530,'kmacc2',1.1],[570,'kschilf0',.95]]) k.wald.push({n,x:q.x+d,y,s:g,f:d%4?1:-1,g:1,o:d}); }
    // Felsblöcke und Macchia fassen die Rutsche ein: hinten niedrig, vorn unterhalb des Wassers.
    k.ufer=[];
    for(const q of k.teile) if(q.art==='rutsche') for(let i=0,x=q.x+70;x<q.x+q.w-150;i++,x+=105+hash(x)*70) {
      const hang=Math.atan((H(x+40)-H(x-40))/80);
      const n=['kkup0','kmacc2','kblock5','kkup2','kblock0','kmacc0','kkup1'][i%7], M=Object.values(PROPSETS).find(z=>z[n])?.[n], kraut=n.startsWith('kmacc'); if(!M) continue;
      const g=(kraut?95:135+hash(x+2)*60)/M[4]; k.wald.push({n,x,y:H(x)+(kraut?8:M[5]*g*.55),s:g,f:i%2?1:-1,g:1,o:i});
      const m=['kblock0','kkup1','kblock5','kkup0'][i%4], N=Object.values(PROPSETS).find(z=>z[m])[m], s=(150+hash(x+7)*90)/N[4];
      k.ufer.push({n:m,x:x+50,y:H(x+50)+66+N[5]*s+30*Math.abs(hang),s,f:i%2?-1:1});
    }
    k.wald.sort((p,q)=>(q.g||0)-(p.g||0));
  }

  // ---------- Boden: jedes Stück einmal malen, dann als Bild behalten ----------
  const PROFIL={"kbruecke0":[0.0,1.0,[86.8,77.5,70.0,62.5,54.3,46.9,39.4,31.9,25.0,17.5,10.0,3.1,0.0,3.1,10.0,17.5,25.0,31.9,39.4,46.9,54.3,61.8,69.3,76.8,85.0]],"kmass2":[0.119,0.866,[27.9,9.9,5.0,4.3,1.2,0.6,0.6,1.9,2.5,1.9,1.9,3.1,4.3,3.1,2.5,1.2,0.6,0.6,0.6,2.5,5.0,5.0,6.8,15.5,26.7]],"kblk2":[0.221,0.945,[27.3,11.2,5.0,1.9,0.6,0.6,1.9,3.1,4.3,6.2,8.1,9.9,11.2,13.0,14.3,14.9,16.1,17.4,18.0,19.2,19.8,21.1,22.3,24.8,29.1]],"kkalk1":[0.004,0.998,[14.3,4.3,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,2.5,11.2]],"kkup1":[0.149,0.746,[21.3,17.7,14.6,10.9,8.3,6.8,5.2,4.2,3.1,1.6,0.5,0.5,0.5,0.5,1.6,2.1,3.1,4.2,4.7,5.2,6.8,8.3,11.4,15.1,21.3]],"kfet2":[0.2,0.808,[33.8,25.2,19.4,15.1,11.5,7.9,5.8,4.3,2.9,2.2,1.4,0.7,0.7,0.7,1.4,1.4,2.2,4.3,5.8,7.9,10.8,13.7,17.3,23.0,33.1]],"kfet1":[0.239,0.871,[33.8,23.0,15.8,11.5,8.6,5.8,4.3,2.9,2.2,1.4,0.7,0.7,0.7,0.7,1.4,1.4,2.9,4.3,6.5,8.6,11.5,14.4,18.7,23.8,33.8]],"kfet0":[0.213,0.844,[33.8,23.8,18.0,13.7,9.4,7.2,5.0,3.6,2.2,1.4,1.4,0.7,0.7,0.7,1.4,2.2,2.9,4.3,6.5,8.6,10.8,13.7,18.0,22.3,33.1]],"kmass1":[0.104,0.869,[24.8,9.3,5.0,3.7,1.9,0.6,0.6,1.2,1.9,2.5,1.2,0.6,0.6,0.6,1.9,3.1,4.3,3.1,2.5,1.9,1.9,3.7,4.3,5.0,10.5]],"kkup0":[0.145,0.871,[20.8,17.2,13.5,10.4,8.8,6.8,4.2,2.1,0.5,0.0,0.0,0.5,1.0,1.6,2.1,2.1,2.6,3.6,4.2,5.7,8.8,10.9,12.5,15.1,20.8]],"kkup3":[0.084,0.935,[21.8,16.6,12.0,8.8,7.3,5.7,2.6,1.0,1.0,1.6,2.1,3.1,2.1,1.0,1.0,1.6,1.0,0.5,0.5,1.0,3.6,6.8,10.4,15.6,21.8]],"kkup2":[0.099,0.903,[21.3,16.1,13.0,9.4,6.2,5.2,5.2,3.6,2.1,0.5,1.0,3.1,6.2,16.6,6.2,2.6,0.5,0.5,1.6,4.2,6.2,8.3,10.4,14.0,21.3]],"kschi2":[0.091,0.94,[9.3,2.5,0.6,0.6,0.6,0.6,1.2,0.6,0.6,0.0,0.0,0.0,0.0,0.6,0.6,0.0,0.0,0.0,0.0,0.6,0.0,0.0,0.0,1.2,5.6]],"krund2":[0.156,0.872,[29.1,22.3,16.7,12.4,8.7,6.2,4.3,2.5,1.9,1.2,0.6,0.6,0.6,0.6,0.6,0.6,1.2,1.9,2.5,4.3,6.8,9.9,14.9,21.1,29.1]],"kblk0":[0.091,0.819,[28.5,21.1,16.7,14.3,13.0,12.4,12.4,12.4,12.4,11.8,10.5,9.9,8.7,8.1,6.8,6.2,5.0,3.7,3.1,1.9,0.6,0.0,0.6,4.3,26.0]],"kblk1":[0.102,0.939,[26.7,12.4,6.2,3.1,1.9,1.2,1.2,0.6,0.6,0.6,2.5,22.3,8.1,4.3,3.1,3.1,3.7,3.7,3.1,2.5,1.2,1.2,2.5,8.1,26.7]],"kmass0":[0.138,0.884,[27.9,10.5,5.6,4.3,1.9,0.6,0.6,1.2,2.5,3.1,3.1,2.5,1.2,0.6,0.6,0.6,1.9,3.1,2.5,1.9,1.9,3.1,4.3,5.6,10.5]],"kkalk2":[0.018,0.963,[13.0,5.0,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,2.5,11.8]],"kkalk0":[0.051,0.998,[14.9,6.2,1.9,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.9,10.2]],"krund1":[0.277,0.815,[27.3,22.3,18.0,14.3,11.2,8.7,6.2,4.3,3.1,1.9,1.2,0.6,0.6,0.6,1.2,1.9,3.1,4.3,6.2,8.1,11.2,14.3,18.0,22.3,27.3]],"krund0":[0.215,0.811,[26.7,21.7,18.0,14.9,11.8,9.3,6.8,5.0,3.7,2.5,1.9,1.2,0.6,0.6,1.2,1.2,2.5,4.3,5.6,8.1,10.5,13.6,17.4,21.1,26.0]],"kschi0":[0.036,0.941,[12.4,5.6,1.9,1.9,1.9,1.9,1.9,1.9,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,1.2,0.6,0.6,0.6,0.6,0.6,1.9,6.2]],"kschi1":[0.002,0.998,[10.2,5.0,1.2,1.2,1.2,1.2,1.9,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.2,0.0,0.0,0.0,0.0,1.2,5.3]],"kgran0":[0.256,0.876,[13.6,11.2,9.6,8.6,9.3,9.6,10.0,10.0,8.6,7.1,5.8,5.7,5.7,5.7,5.7,5.7,3.6,2.1,0.7,0.0,2.1,7.1,9.3,10.7,13.6]],"kgran1":[0.223,0.845,[13.7,11.5,9.4,8.7,5.8,2.2,0.7,0.0,0.0,0.7,0.7,1.4,1.4,2.2,2.9,3.6,2.9,2.2,2.9,6.6,7.5,8.0,9.9,12.2,13.7]],"kgran2":[0.178,0.87,[12.6,7.0,4.9,3.5,3.5,4.2,4.9,4.9,3.0,1.4,0.7,0.7,0.7,1.4,1.4,2.1,1.4,0.7,2.1,4.2,4.9,5.6,7.7,10.5,13.3]],"kflach0":[0.185,0.854,[11.9,7.4,3.7,2.2,1.5,1.5,1.5,2.2,3.0,3.0,3.7,3.0,1.5,0.7,0.0,0.7,1.2,1.5,0.7,1.5,4.3,6.4,7.4,9.6,11.9]],"kflach1":[0.179,0.836,[11.9,9.7,8.2,8.2,6.7,3.7,1.5,0.7,0.0,0.0,0.0,0.7,1.5,2.2,2.2,3.0,3.0,3.7,6.0,8.2,7.4,7.4,8.2,9.7,11.9]],"kflach2":[0.189,0.838,[11.6,8.7,6.2,4.3,2.9,1.4,1.4,2.2,3.6,3.6,3.6,3.6,4.3,3.6,2.2,0.7,0.0,0.7,2.2,2.9,3.6,4.3,6.2,8.2,11.6]],"kbach0":[0.254,0.827,[14.6,11.5,9.2,7.3,5.5,4.0,2.4,1.6,0.8,0.0,0.0,0.0,0.0,0.8,0.8,1.6,1.6,2.4,3.2,4.9,5.7,7.3,9.2,11.3,14.6]],"kbach1":[0.38,0.753,[14.9,13.0,11.2,9.4,7.9,6.6,5.2,4.4,3.5,2.6,1.7,0.9,0.0,0.0,0.0,0.0,0.0,0.9,1.3,2.3,3.5,5.9,8.6,11.3,14.9]],"kbach2":[0.2,0.847,[14.8,10.9,7.8,5.5,3.2,1.7,0.8,0.8,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.8,0.8,2.3,3.2,5.5,9.4,14.8]],"kbach3":[0.204,0.828,[14.3,10.1,7.6,5.6,4.2,3.4,1.9,0.9,0.8,0.0,0.0,0.8,0.8,1.7,1.7,1.7,1.7,1.7,1.5,0.8,1.7,2.5,5.0,9.1,14.3]],"kbach4":[0.386,0.8,[14.8,11.6,9.3,7.0,4.9,4.0,2.5,1.6,0.8,0.8,0.0,0.8,0.8,1.5,1.6,2.1,2.5,2.5,3.3,4.0,4.9,6.2,8.5,10.8,14.8]]}; // gemessene Oberkanten
  const GRUND = {watt:'sand', sand:'sand', pfad:'grass', wurzel:'grass'};
  // Ein gemalter Fels, spaltenweise so verschoben, dass seine Oberkante genau auf der Lauflinie liegt
  function felsbild(ziel,n,v,x,w,lauf,unten,streck=1.3) {
    const {im,s:[,sx,sy,sw,sh,,bh],p}=prop(n,v), [pa,pb,P]=PROFIL[n+v], W=w/(pb-pa), k=W/p.w, H=bh*k*clamp(unten/(bh*k),.82,streck), st=1/RS, T=ziel.getTransform(), X0=(Math.round((x-pa*W)*T.a+T.e)-T.e)/T.a;      // auf ganze Bildpunkte, sonst bleiben Haarlinien
    const S=[]; let y0=1e9, y1=-1e9;
    for(let d=0; d<W; d+=st) {
      const u=d/W, z=clamp((u-pa)/(pb-pa),0,1)*(P.length-1), i=Math.min(P.length-2,Math.floor(z)), o=(P[i]+(P[i+1]-P[i])*(z-i))/bh*H, y=lauf(clamp(X0+d,x,x+w))-o;
      S.push(d,y); y0=Math.min(y0,y); y1=Math.max(y1,y+H);
    }
    // erst der Fels auf einem eigenen, knappen Blatt, dann rundum dieselbe Linie wie bei den Figuren
    const nackt=NACKT.has(n), R=Math.ceil(KONTUR*T.a)+2, L=Math.max(0,Math.floor(X0*T.a+T.e)-R), O=Math.max(0,Math.floor(y0*T.d+T.f)-R), B=Math.min(ziel.canvas.width-L,Math.ceil(W*T.a)+2*R+1), Z=Math.min(ziel.canvas.height-O,Math.ceil((y1-y0)*T.d)+2*R+1); if(nackt&&(B<1||Z<1)) return H;
    const cv=nackt?mk(B,Z):0, c=nackt?cv.getContext('2d'):ziel; if(nackt) c.setTransform(T.a,0,0,T.d,T.e-L,T.f-O);
    for(let i=0;i<S.length;i+=2) { const d=S[i], u=d/W; c.drawImage(im,sx+u*sw,sy,Math.min(st/W*sw,sw-u*sw),sh,X0+d,S[i+1],st,H); }
    if(nackt) { ziel.save(); ziel.setTransform(1,0,0,1,0,0); ziel.drawImage(umranden(cv,KONTUR*T.a),L,O); ziel.restore(); }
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
  const PROPZAHL={kkup:4,krund:3,kfet:3,kflach:3,kgran:3,kbach:5};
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
      const nass=['rutsche','becken'].includes(a), tex=nass?'kwand':'grau';
      c.lineJoin='round';
      c.fillStyle=pattern(c,tex); c.fill(p); c.save(); c.clip(p);
// Schatten folgt der Oberfläche in weichen Stufen, damit benachbarte Stücke nahtlos ineinander übergehen
      c.fillStyle='rgba(44,28,74,.085)'; for(let d=70;d<520;d+=50) { const b=new Path2D(); for(let i=0;i<pts.length;i+=2) b.lineTo(pts[i],pts[i+1]+d+9*Math.sin(pts[i]/83+d)); const g=9*Math.sin(x/83+d), h=9*Math.sin((x+w)/83+d); b.lineTo(x+w+2,ye+d+h); b.lineTo(x+w+2,bot+40); b.lineTo(x-2,bot+40); b.lineTo(x-2,pts[1]+d+g); c.fill(b); }
      if(a!=='becken') { c.strokeStyle='rgba(255,236,212,.55)'; c.lineWidth=30; c.stroke(rand); c.strokeStyle='#fff0d4'; c.lineWidth=11; c.stroke(rand); }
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
    // Eine Reihe versunkener Granitblöcke verzahnt beide Seiten: deckend gemalt, jeder mit eigener Kontur.
    if(!saeume.has(q)) {
      const cv=mk(480,900), ctx=cv.getContext('2d');
      ctx.translate(240,0);
      const legen=(n,v,X,Y,w,f)=>{ const p=prop(n,v).p, s=w/p.w; put(ctx,n,X,Y+p.oy*s,v,s,f); return p.h*s; };
      const st=[]; for(let i=0,Y=26;Y<820 && i<14;i++) {
        const w=150+hash(x+i)*70+Math.min(60,i*14), v=Math.floor(hash(x+12+i)*6);
        st.push(['kblock',v,d*((i%2?-1:1)*(22+26*hash(x+i+7))),Y,w,i%2?d:-d]); Y+=prop('kblock',v).p.h*w/prop('kblock',v).p.w*.62;
      }
      for(const q of st.reverse()) legen(...q);      // von unten nach oben: jeder Block ruht auf dem nächsten
      legen('kkup',Math.floor(hash(x)*4),d*5,1,120+50*hash(x),d);
      ctx.globalCompositeOperation='source-atop';
      ctx.fillStyle=lg(ctx,0,40,0,560,'#25193500','#281f4466','#231636c0'); ctx.fillRect(-240,0,480,900);
      ctx.globalCompositeOperation='destination-in';
      ctx.fillStyle=lg(ctx,0,600,0,800,'#000','#0000'); ctx.fillRect(-240,0,480,900);
      saeume.set(q,cv);
      if(saeume.size>5) saeume.delete(saeume.keys().next().value);
    }
    c.drawImage(saeume.get(q),x-240,y);
  }
  const saeume=new Map();

  // Von der Seite beleuchtete Oberkante, an beiden Enden weich auslaufend.
  function lichtkante(c,p,x,x1) {
    c.save(); c.lineJoin=c.lineCap='round'; c.translate(0,2);
    c.strokeStyle=lg(c,x,0,x1,0,'#fff5cf00','#fff5cf','#fff5cf','#fff5cf','#fff5cf','#fff5cf00');
    c.lineWidth=3; c.stroke(p); c.restore();
  }
  // Der hintere Felsrücken steht unter der ganzen Trittfläche bis zum Grund.
  function grat(c,L,q) {
    let b=bilder.get(q); if(b) bilder.delete(q);
    else {
      const meer=q.x>=L.kor.meer, lauf=x=>oben(q,x)-3, unten=(meer?816:L.raw(q.x+q.w/2)+70)-q.y, r=q.w*.6+40, top=q.y-Math.abs(q.sl)*q.w-40, h=unten+q.w+120;
      const cv=mk((q.w+2*r)*RS,h*RS), z=cv.getContext('2d'); z.scale(RS,RS); z.translate(r-q.x,-top);
      stapel(z,meer?'kgran':'kbach',Math.floor(hash(q.x)*12),q.x,q.w,lauf,q.y,Math.max(120,unten));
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
    {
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
    const a=q.x, b=q.x+q.w;
    const lauf=X=>L.S[Math.round(X/ST)];
    if(!q.film) {
      const r=new Path2D(), f=new Path2D(), punkte=[], bahnen=[];
      for(let X=a;X<=b+9;X+=10) {
        const x=Math.min(X,b), y=lauf(x), dicke=ease(sat((x-a)/66))*ease(sat((b-x)/36));
        punkte.push({x,y,dicke});
      }
      for(const [oben,unten,col] of [[-5,66,'#4b8f8d55'],[-6,46,'#6fbdb466'],[-6,27,'#a9e4d6a0'],[-5,10,'#f4fffbd8']]) {
        const p=new Path2D();
        for(const {x,y,dicke} of punkte) p.lineTo(x,y+(oben+2*Math.sin(x/37))*dicke);
        for(let i=punkte.length-1;i>=0;i--) {
          const {x,y,dicke}=punkte[i]; p.lineTo(x,y+unten*dicke*(.72+.2*Math.sin(x/61+unten)+.16*Math.sin(x/23)));
        }
        bahnen.push({col,p});
      }
      for(const {x,y,dicke} of punkte) { r.lineTo(x,y); f.lineTo(x,y+14*dicke); }
      q.film={r,f,bahnen};
    }
    c.save(); c.lineJoin=c.lineCap='round';
    const {r,f,bahnen}=q.film;
    for(const {col,p} of bahnen){c.fillStyle=col;c.fill(p);}
    for(const [d,w,m,v,f] of [[0,3.6,[120,18,60,30,34,22],470,'#fff'],[7,2.4,[60,40,28,66],430,'#ffffffd8'],[15,2.4,[36,70,80,50],390,'#ffffffb0'],[25,2,[50,96,22,70],340,'#f0fffaa0'],[37,2,[30,120,64,90],290,'#e2fff680'],[50,1.8,[22,140],250,'#d6fff260']]) { c.translate(0,d); c.strokeStyle=f; c.lineWidth=w; c.setLineDash(m); c.lineDashOffset=-t*v; c.stroke(r); c.translate(0,-d); }
    c.setLineDash([]);
    for(let j=0;j<2;j++) {
      const ort=j?b-18:a+17;
      for(let i=0;i<12;i++) {
        const u=(t*1.6+i/12)%1, X=ort+u*52-20;
        c.fillStyle=i%3?'#d4fffc':'#ffffff'; c.globalAlpha=1-u;
        dot(c,X,lauf(clamp(X,a,b))-Math.sin(u*Math.PI)*(5+hash(i)*9),4+hash(i+2)*8,3+hash(i)*4);
      }
    }
    c.restore();
  }

  // ---------- Bach: klares Wasser über Kies, dahinter das steinige Ufer ----------
  function kontur(q) {
    if(!q.kontur) {
      q.kontur=[]; for(let x=q.x-40;x<=q.x+q.w+40;x+=10) q.kontur.push([x,linie(q,clamp(x,q.x,q.x+q.w))]);
      const n=q.kontur.length, a=q.stufen[0][2], b=q.stufen.at(-1)[2]; q.neig=(b-a)/q.w; q.grund=x=>a+q.neig*(x-q.x);
      q.band=(o,u)=>{ const p=new Path2D(); for(const [x,y] of q.kontur) p.lineTo(x,y+o); for(let i=n-1;i>=0;i--) p.lineTo(q.kontur[i][0],q.kontur[i][1]+u); return p; };
      q.vorne=[['#d8f4e8',.30,0,30],['#86c9bb',.38,26,86],['#3f948f',.5,82,150],['#1f6068',.62,146,240],['#173f4c',.86,236,900]].map(([f,al,o,u])=>[f,al,q.band(o,u)]);
      q.flaeche=new Path2D(); for(const [x,y] of q.kontur) q.flaeche.lineTo(x,y);
    }
    return q;
  }
  // Farbe, die an beiden Enden unter den Felsen verschwindet
  const auslauf=(c,q,f,a)=>{ const [r,g,b]=hex(f), z=u=>`rgba(${r},${g},${b},${u})`, G=c.createLinearGradient(q.x-40,0,q.x+q.w+40,0), k=90/(q.w+80); G.addColorStop(0,z(0)); G.addColorStop(k,z(a)); G.addColorStop(1-k,z(a)); G.addColorStop(1,z(0)); return G; };
  function bachbett(c,q) {
    kontur(q); const l=G.cam.x-60, r=G.cam.x+VW+60, {p}=prop('kufer',0), w=p.w-1;
    c.save(); c.beginPath(); c.rect(q.x-150,-1e5,q.w+300,2e5); c.clip();
    // Das andere Ufer folgt dem Gefälle
    for(let i=Math.floor((l-q.x)/w);q.x+i*w<r;i++) { const x=q.x+(i+.5)*w; if(x+w/2<q.x-150||x-w/2>q.x+q.w+150) continue; c.save(); c.transform(1,q.neig,0,1,x,q.grund(x)-6); if(i%2) c.scale(-1,1); c.fillStyle='#4d6b5c'; c.fillRect(-w/2,100,w+1,900); put(c,'kufer',0,0); c.restore(); }
    // Grund: Kies und Geröll in drei Reihen, nach unten dunkler
    for(const [d,n,v] of [[150,'kiesf',170],[205,'kiesel',205],[262,'kiesel',215]]) for(let i=Math.floor((l-160-q.x)/v);q.x+i*v<r+160;i++) { const x=q.x+(i+.5+.3*hash(i+d))*v; if(x<q.x-120||x>q.x+q.w+120) continue; put(c,n,x,q.grund(x)+d+16*hash(i*3+d),Math.floor(hash(i+d*2)*3),1,hash(i+d)<.5?-1:1); }
    c.restore();
  }
  // Hinter der Badegumpe: dasselbe steinige Ufer, an beiden Enden weich
  function poolufer(c,q) {
    if(!q.ufer) {
      const {p}=prop('kufer',0), W=q.w+260, z=1.4, cv=q.ufer=mk(W*z,p.h*z), g=cv.getContext('2d'); g.scale(z,z);
      for(let i=0;i*(p.w-1)<W;i++) { g.save(); g.translate((i+.5)*(p.w-1),p.oy); if(i%2) g.scale(-1,1); put(g,'kufer',0,0); g.restore(); }
      g.globalCompositeOperation='destination-in'; g.fillStyle=lg(g,0,0,W,0,'#0000','#000','#000','#000','#000','#000','#0000'); g.fillRect(0,0,W,p.h);
    }
    c.drawImage(q.ufer,q.x-130,q.y-prop('kufer',0).p.oy+4,q.w+260,q.ufer.height/1.4);
  }
  function stromtreppe(c,q,t) {
    kontur(q);
    c.save(); c.lineJoin=c.lineCap='round';
    for(const [f,a,p] of q.vorne) { c.fillStyle=auslauf(c,q,f,a); c.fill(p); }
    // Die Strömung: feine Linien, die über die Schwellen schießen
    for(const [d,w,m,v,f,a] of [[1,3.4,[90,26,40,60,22,34],250,'#ffffff',.9],[9,2.2,[46,70,24,52],220,'#f2fffb',.7],[20,2,[30,96,60,80],185,'#e6fff8',.5],[36,2,[18,120,44,90],150,'#d6fff6',.38],[58,1.8,[26,150],120,'#c8f7ee',.3]]) {
      c.translate(0,d); c.strokeStyle=auslauf(c,q,f,a); c.lineWidth=w; c.setLineDash(m); c.lineDashOffset=-t*v; c.stroke(q.flaeche); c.translate(0,-d);
    }
    c.setLineDash([]);
    // Lichtflecken auf dem Grund
    for(let i=Math.floor((G.cam.x-q.x)/74);i*74<G.cam.x+VW-q.x;i++) { const x=q.x+i*74+40*hash(i); if(x<q.x+60||x>q.x+q.w-60) continue; c.fillStyle=`rgba(236,255,226,${.10+.09*Math.sin(t*1.7+i*2)})`; dot(c,x,linie(q,x)+74+60*hash(i+4),24+9*Math.sin(t*1.3+i),4); }
    // Weißwasser unter jeder Schwelle und kleine Wirbel an den Steinen
    for(let i=0;i<q.stufen.length;i++) {
      const [a,b,y]=q.stufen[i], vor=i?q.stufen[i-1][2]:y; if(b<G.cam.x-200 || a>G.cam.x+VW+200) continue;
      const kraft=sat((y-vor)/45);
      if(kraft>.1) for(let j=0;j<16;j++) {
        const u=(t*(.9+.4*hash(j))+j/16)%1, x=a-26+u*92+hash(a+j)*14, h=Math.sin(u*Math.PI);
        c.globalAlpha=(1-u*u)*kraft*.95; c.fillStyle=j%3?'#ffffff':'#cdf3ea';
        dot(c,x,linie(q,x)+4-h*(5+hash(j)*13),4+6*u*hash(j+2)+2,3+3*u);
      }
      c.globalAlpha=.75; c.strokeStyle='#fff'; c.lineWidth=2.2;
      for(const s of [a-4,b+4]) if(s>q.x+30&&s<q.x+q.w-30) { const Y=linie(q,s)+3; c.beginPath(); c.ellipse(s,Y,15+3*Math.sin(t*4+s),3.6,0,.2,Math.PI*1.5); c.stroke(); }
      c.globalAlpha=1;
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

  // Das blaue Loch hinter der Bucht, gemalt samt Riffkante, die weich ins Meer ausläuft. Sanfte Kreise laufen über die Öffnung.
  function blauesLoch(c,k,t) {
    if(k.blau.weg) return;
    const q=k.blau; put(c,'kblau',q.x,q.y);
    c.save(); c.lineWidth=2; c.strokeStyle='#bff2ff'; for(let i=0;i<2;i++) { const u=(t*.22+i/2)%1; c.globalAlpha=.32*Math.sin(Math.PI*u); c.stroke(el(q.x+8,q.y-98,20+92*u,4+17*u)); } c.restore();
  }
  function boden(c,L,x0,x1,t) {
    const k=L.kor,h=k.loch, da=(q,r=0)=>q.x+q.w>x0-r && q.x<x1+r;
    if(k.blau.x>x0-400 && k.blau.x<x1+400) blauesLoch(c,k,t);
    // Meer und Becken hinter den Felsen, damit zwischen ihnen keine Kanten zu sehen sind
    for(const q of k.wasser) if(q.pool && q.fall && da(q,200)) poolufer(c,q);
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
    { const w=k.steilwand; kletterwand(c,w.x+140,w.w-140,w.y-w.h-10,w.y+30,true); }
    sturzbild(c,L,t);
    const drueb=G.cam.x+VW/2>k.sturz.x-120;      // auf der anderen Seite des Lochs
    if(k.gruppe && da({x:k.gruppe.x,w:1310})) put(c,'kgruppe',k.gruppe.x+655,k.gruppe.y);
    for(const q of k.wald) if(q.x>x0-1100 && q.x<x1+1100) setz(c,q);
    for(const q of L.plats) if(q.granit && da(q,100)) sims(c,L,q);
    if(k.zeug.x>x0-200 && k.zeug.x<x1+200) put(c,'kzeug',k.zeug.x,L.raw(k.zeug.x)+13,0,1,1,-.02);      // der Sand davor deckt den Fuß zu
    for(const q of k.flaechen) if(da(q,200) && !bild(q) && q.art!=='wand') stein(c,L,q);
    for(const q of k.raender) if(!q.block && q.x>x0-160 && q.x<x1+160) saum(c,L,q,t);
    for(const q of k.teile) if(da(q,Math.max(250,q.w*.6)) && bild(q)) stein(c,L,q);
    for(const q of k.raender) if(q.block && !amSturz(q) && q.x>x0-230 && q.x<x1+230) saum(c,L,q,t);
    { const w=k.steilwand, o=w.y-w.h; if(!drueb && h.x>x0-1000 && h.x<x1+1000) gipfel(c,h,t); verkleiden(c,w.x+w.w,drueb?k.sturz.x:h.x-318,drueb?k.sturz.oben-900:o,k.sturz.see+700); bewuchs(c,k); }
    for(const q of k.teile) if(da(q,20)) tritt(c,L,q);
    if(!drueb && h.x>x0-600 && h.x<x1+600) vorbau(c,h,t);
    for(const q of k.teile) if(da(q,170) && q.art==='rutsche') wasserfilm(c,L,q,t);
    for(const q of k.ufer) if(q.x>x0-300 && q.x<x1+300) setz(c,q);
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
      if(q.still) continue;
      if(q.meer) { flut(c,q,Math.max(x,G.cam.x-30),Math.min(x+w,G.cam.x+VW+30),t); continue; }
      if(fall) { // Wasserfall ins tiefe Becken
        const o=y-fall+55, H=y+10-o;
        // Über die Kuppe kippt ein freier Strahl. Beide Kanten schwingen, die Gischt läuft in der Gumpe aus.
        const S=L.S, vorn=X=>S[Math.round(X/ST)], faden=(u,v)=>v<0?[x+v, Math.min(o+60,(vorn(x+v)||o))+u*20-2]:[x+lerp(-6,8,u)+lerp(3,6.4,u)*Math.sqrt(v)+2.5*Math.sin(v/31-t*6+u*7),o+v+(1-u)*10];
        c.save(); c.lineCap=c.lineJoin='round';
        const huelle=new Path2D(); for(let v=-90;v<=H;v+=10) huelle.lineTo(...faden(1,v)); for(let v=H;v>=-90;v-=10) huelle.lineTo(...faden(0,v)); huelle.closePath();
        c.fillStyle=lg(c,0,o,0,y,'#a9e4d6b0','#c9f2ea9c','#eafffac8'); c.fill(huelle);
        for(let i=0;i<22;i++) {
          const u=(i+.5*hash(i))/22, p=new Path2D(); for(let v=-90;v<=H;v+=12) p.lineTo(...faden(u,v));
          c.strokeStyle=i%5===2?'#5fb3ab70':i%2?'#ffffffd0':'#e6fffa90'; c.lineWidth=1.4+3.2*hash(i+3); c.setLineDash([40+90*hash(i),14+50*hash(i+5)]); c.lineDashOffset=-t*(420+hash(i+9)*160)-i*37; c.stroke(p);
        }
        c.setLineDash([]); c.restore();
        c.fillStyle='#e9fffa80'; dot(c,x+81,y+5,126,12);
        for(let i=0;i<18;i++) {
          const u=(t*1.4+i/18)%1, X=x+65+(hash(i+4)-.45)*180;
          c.globalAlpha=1-u*u; c.fillStyle=i%2?'#ffffff':'#d6f6ee';
          dot(c,X,y-2-Math.sin(u*Math.PI)*9,5+9*u*hash(i),3+4*u); c.globalAlpha=1;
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
    const f=new Path2D(p); 
    // Über Sandboden endet das Wasser am Grund, sonst liefe der Sand als senkrechter Streifen aus.
    const watt=q.bach?[]:G.L.kor.teile.filter(w=>w.art==='watt' && w.x<e && w.x+w.w>a), S=G.L.S;
    f.lineTo(e,watt.some(w=>e>w.x && e<w.x+w.w)?q.y:q.y+900);
    for(const w of [...watt].reverse()) { const u=Math.max(a,w.x), v=Math.min(e,w.x+w.w); if(v<w.x+w.w || v===e); else f.lineTo(v,q.y+900); for(let i=Math.floor(v/ST);i>=u/ST;i--) if(S[i]<1e8) f.lineTo(i*ST,S[i]+3); if(u===w.x) f.lineTo(u,q.y+900); }
    if(!watt.some(w=>a>w.x && a<w.x+w.w)) f.lineTo(a,q.y+900); f.closePath();
    // Die Wasserfarbe verläuft am Ufer auf den Steinen. Im offenen Wasser reicht eine durchgehende Fläche.
    const breite=Math.min(q.bach?108:168,q.w*.3);
    const m=c.getTransform(), px=X=>(Math.round(X*m.a+m.e)-m.e)/m.a;
    const sand=X=>!q.bach && G.L.kor.teile.some(o=>o.art==='sand' && (Math.abs(o.x-X)<ST*2 || Math.abs(o.x+o.w-X)<ST*2)), sl=sand(q.x), sr=sand(q.x+q.w), links=px(q.x+(sl?0:breite)), rechts=px(q.x+q.w-(sr?0:breite));
    c.save(); c.clip(f);
    c.fillStyle=wassertiefe(c,q.y,q.bach);
    c.fillRect(links,q.y-10,Math.max(0,rechts-links),910);
    if(a<links || e>rechts) {
      const cv=saumWasser(!!q.bach);
      if(a<links) c.drawImage(cv,q.x,q.y-10,links-q.x,910);
      if(e>rechts) { c.save(); c.translate(q.x+q.w,0); c.scale(-1,1); c.drawImage(cv,0,q.y-10,q.x+q.w-rechts,910); c.restore(); }
    }
    c.restore();
    // Wo Sandboden an Fels oder offenes Wasser grenzt, verliert sich die Wasserfarbe weich im Sand.
    for(const [w,X,d,s] of [...watt.flatMap(w=>[[w,w.x,1],[w,w.x+w.w,-1]]),...(sl?[[0,q.x,-1,1]]:[]),...(sr?[[0,q.x+q.w,1,1]]:[])]) {
      if(s ? G.L.kor.teile.some(o=>o.art==='watt' && (Math.abs(o.x-X)<ST*2 || Math.abs(o.x+o.w-X)<ST*2)) : watt.some(o=>o!==w && Math.abs((d>0?o.x+o.w:o.x)-X)<ST*2) || !s && G.L.kor.teile.some(o=>o.art==='sand' && Math.abs((d>0?o.x+o.w:o.x)-X)<ST*2)) continue;
      const g=new Path2D(); for(let i=0;i<=11;i++) { const x=X+d*i*ST, h=S[Math.round(x/ST)]; g.lineTo(x,Math.max(q.y,h<1e8?h:q.y+44)+3); } g.lineTo(X+d*11*ST,q.y+900); g.lineTo(X,q.y+900); g.closePath();
      c.save(); c.clip(g); c.translate(X+d*110,0); c.scale(-d,1); c.drawImage(saumWasser(false),0,q.y-10,110.5,910); c.restore();
    }
    if(q.unter!==undefined) { c.save(); c.clip(f); c.globalAlpha=.2; c.translate(q.unter+380,2*q.y); c.scale(1,-1); put(c,'kbruecke',0,q.y-22,0,1); c.restore(); }
    c.strokeStyle='rgba(255,255,255,.95)'; c.lineWidth=4.5; c.stroke(p); glitzern(c,a,e,q.y,80,t);
  }
  function becken(c,L,q,t) { // Gumpe: das Wasser liegt genau in der Felswanne
    const S=L.S, y=q.y, tief=i=>{const h=S[i]; return h===h && h!==undefined && h>y;}; let i0=Math.round(q.x/10)+4, i1=i0; while(tief(i0-1) && i0>q.x/10-45) i0--; while(tief(i1+1) && i1<(q.x+q.w)/10+45) i1++;
    const a=i0*10-8, e=i1*10+8, l=welle(y,t), p=new Path2D(); for(let i=a;i<=e+7;i+=8) p.lineTo(Math.min(i,e),l(Math.min(i,e))); const f=new Path2D(p); for(let i=i1;i>=i0;i--) f.lineTo(i*10,S[i]+3); f.closePath();
    if(q.fall) { c.save(); c.clip(f); for(let i=0;a+i*190<e+100;i++) { const X=a+60+i*190, h=S[Math.round(X/10)]; if(h>y) put(c,'kiesf',X,h+8,i%3,1,i%2?-1:1); } c.restore(); }
    c.fillStyle=q.fall?lg(c,0,y,0,y+90,'rgba(190,238,220,.35)','rgba(92,176,166,.42)','rgba(40,112,116,.6)'):lg(c,0,y,0,y+80,'rgba(150,240,220,.55)','rgba(48,190,190,.72)','rgba(20,128,150,.88)'); c.fill(f); c.strokeStyle='rgba(255,255,255,.95)'; c.lineWidth=4.5; c.stroke(p);
    c.save(); c.clip(f); glitzern(c,a,e,y,26,t); c.restore();
    if(q.tiefe) for(let X=a+30,i=0;X<e-20;X+=62+hash(X)*34,i++) { // Blöcke am Grund statt einer geraden Wasserkante
      const h=S[Math.round(X/10)]; if(!(h>y+40)) continue;
      const n=['kkup','kblock','krund'][i%3], v=Math.floor(hash(X+3)*3), p=prop(n,v).p, w=Math.min((150+hash(X+5)*70)/p.w,(h-y+18)/p.h); if(X>G.cam.x-240 && X<G.cam.x+VW+240) put(c,n,X,h+34+hash(X+7)*22-(p.h-p.oy)*w,v,w,i%2?1:-1);
    }
    if(q.tiefe) { const p=prop('krund',1).p, h=S[i0+3], w=(h-y+62)/p.h; put(c,'krund',a+4,h+44-(p.h-p.oy)*w,1,w); } // Randfels verdeckt das Wasserende
    if(!q.fall) for(let i=0;i<9;i++) { c.fillStyle='#fff'; const u=(t*.9+i/9)%1; c.globalAlpha=1-u; dot(c,a+20+u*150,y+3+Math.sin(t*7+i*2)*3,20-u*12,9-u*5); } c.globalAlpha=1;
  }
  function karte(c,Q) {
    Q({who:'piet',x:402,y:596,an:'top'},1.45); Q({who:'matti',x:628,y:600,an:'run'},1.5);
  }
  return {bauen,durchflug,vorsprung,federn,imWasser,rutschen,fels,ton,zoom,hintergrund,vorn,boden,wasser,karte};
})();
LEVELS.kor={name:'Korsika',sub:'Vom Meer ins Gebirge und zurück',gem:4,song:'atl',item:'kastanie',itemName:'Kastanien',build:Korsika.bauen};
E.spalte={
  u(e) {
    if(LOCH===2) return this.weg(e);
    if(e.zu || G.blende || G.st!=='play') return;
    if(!e.tipp && G.P.some(p=>Math.abs(p.x-e.x)<330)) { e.tipp=1; UI.hint('Mit ↓ ins blaue Loch tauchen!'); }
    if(G.P.some(p=>!p.bub && !p.ko && Math.abs(e.x-p.x)<150 && p.gr && p.y>e.spiegel+24 && p.pad.d)) {
      e.zu=true; Sound.play('jump'); let i=0;
      for(const p of G.P) if(!p.bub && !p.ko) p.ab={x:p.x,y:p.y,t:-.18*i,i:i++,tor:e};      // alle gemeinsam, kurz nacheinander
    }
  },
  weg(e) { // Felsloch im Weg: Wer die Wasserfläche berührt, taucht ab. Nach dem Tauchgang trägt ein Sprudel hinaus.
    if(G.blende || G.st!=='play') return; const k=G.L.kor.blau, drin=p=>!p.bub && !p.ko && !p.ab && p.gr && Math.abs(p.x-k.x)<82;
    if(!e.zu && !e.tipp && G.P.some(p=>p.x>k.x-460 && p.x<k.x)) { e.tipp=1; UI.hint('Drüberspringen oder ins Loch hüpfen!'); }
    if(!e.zu && G.P.some(drin)) { e.zu=true; let i=0; for(const p of G.P) if(!p.bub && !p.ko) { const nah=drin(p); p.ab={x:p.x,y:p.y,t:nah?0:-.12*i,i:i++,nah,tor:e}; } }
    else if(e.zu) for(const p of G.P) if(drin(p)) { p.gr=false; p.vy=-780; p.lenk=1.2; p.wohin=k.x+p.f*140; Sound.play('splash'); burst(p.x,k.y,22,['#fff','#c9fffe','#6fe0ea'],{up:430,v:130,g:1150,k:'spray'}); }
  },
  d(c,e,t) {
    if(LOCH===2) { // Blasen steigen im Schacht auf
      const k=G.L.kor.blau; put(c,'kschacht',k.x,k.y); c.save(); c.lineWidth=2.2;
      for(let i=0;i<9;i++) { const u=(t*.3+i/9)%1, x=k.x+Math.sin(4*i)*44+Math.sin(t*3+i)*5, y=k.y+165-u*150; c.globalAlpha=.85*Math.sin(Math.PI*u); c.strokeStyle='#edffff'; c.stroke(el(x,y,2+2.5*u+i%3)); c.fillStyle='#fff'; dot(c,x-1,y-1,1.2); }
      return c.restore();
    }
    if(e.zu) return;
    c.save(); // Blasen aus der Tiefe, darüber der Pfeil hinein
    for(let i=0;i<9;i++){
      const u=(t*.45+i/9)%1, x=e.x+8+Math.sin(4*i)*46+Math.sin(t*3+i)*5, y=e.spiegel-84-u*34;
      c.globalAlpha=Math.sin(Math.PI*u); c.strokeStyle='#edffff'; c.lineWidth=2.2; c.stroke(el(x,y,1.5+2*u+i%3*.7)); c.fillStyle='#fff'; dot(c,x-1,y-1,1);
    }
    c.restore(); gpfeil(c,'unten',e.x+8,e.spiegel-195,t);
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
    // Landehilfe: Wer im Fallen über einen Stamm kommt, trifft ihn auch.
    for(const p of G.P) if(!p.ko && !p.bub && !p.gr && p.vy>0 && p.y<e.y-18 && p.y>e.y-330) {
      const d=e.x-p.x; if(d>-80 && d<210) p.vx=lerp(p.vx,d>64?Math.max(400,d*5):clamp(d*5,-160,320),1-Math.exp(-16*dt));
    }
    for(const p of G.P) if(!p.ko && !p.bub && Math.abs(p.x-e.x)<72 && p.y>e.y-58 && p.y<e.y+30) {
      if(!p.gr && p.vy>60 && p.y<e.y-18) {
        p.vy=p.pad.j?-760:-560; const n=G.L.ents.filter(o=>o.type==='treibholz' && o.x>e.x+200 && o.x<e.x+520)[0];
        if(n) { const T=(n.x-p.x)/Math.max(380,p.vx); p.vy=-clamp(1150*T-(n.y-e.y)/T,380,820); } p.dj=true; p.rot=p.rv=0; e.sq=1; Sound.play('land'); dust(p.x,e.y-40,4);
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

// ---------- Tiere und Federn am Kanonenloch ----------
E.federast={ // Pinienkrone am Fels: draufspringen und hochfedern
  u(e,dt) {
    e.t=Math.max(0,(e.t||0)-dt*2.4);
    for(const p of G.P) if(!p.ko && !p.bub && !p.durch && p.vy>0 && !p.gr && Math.abs(p.x-e.x)<98 && p.y>e.y-14 && p.y-p.vy*dt<e.y+26 && e.t<.8 && !(e.fall && e.wer?.[p.i]>G.t-4)) {
      (e.wer||={})[p.i]=G.t;      // im Sturz federt jede Krone nur einmal
      p.y=e.y-14; Korsika.federn(p,e.up); e.t=1; p.rv=TAU/.6*p.f;
      if(e.fall) { p.vx=e.f*430; p.schwung=1; } else if(e.wohin) { p.wohin=e.wohin; p.lenk=e.fest?4:1.05; p.fest=e.fest||0; }
      Sound.play('boing'); burst(e.x,e.y,16,['#7ed957','#3f9b3a','#ffe14a'],{v:300,k:'star'}); if(!e.los) { e.los=1; addStars(p,2); }
    }
  },
  d(c,e,t) { const u=e.t||0, w=Math.sin(u*16)*u; c.save(); c.translate(e.x,e.y+w*20); c.rotate(Math.sin(t*1.3+e.x)*.012); c.scale(1+w*.08,1-w*.13); put(c,'kast',0,-6,e.v,.98,e.f||1); c.restore(); { // Der Fuß steckt zwischen Blöcken und Macchia, am Hang wie in der Wand
    const f=e.f||1, X=e.x-162*f, g=G.L.raw(X), y=e.y+232, Y=Math.abs(g-y)<90 ? Math.max(g,y-30)+16 : y+30, b=(n,v,d,w,dy=0)=>{ const p=prop(n,v).p, s=w/p.w; put(c,n,X+d*f,Y+dy-(p.h-p.oy)*s,v,s,f); };
    b('kkup',1,-26,112,2); b('kkup',2,34,98,6); b('kmacc',0,58,66,8); b('kmacc',2,-62,52,6); } if(!e.fall && e.t<=0) gpfeil(c,'hoch',e.x,e.y-70,t); }
};
E.schwimmtier={ // Einhorn im flachen Wasser: weich und federnd
  u(e,dt) {
    e.t=Math.max(0,(e.t||0)-dt*2.2); const oben=e.y-52;
    for(const p of G.P) if(!p.ko && !p.bub && !p.gr && p.vy>0 && Math.abs(p.x-e.x)<88 && p.y>oben-10 && p.y-p.vy*dt<oben+34) {
      p.y=oben-10; Korsika.federn(p,e.up); p.wohin=e.naechst||e.ziel; p.lenk=4; p.fest=1; p.schwung=1; p.rv=TAU/.55; e.t=1;
      Sound.play('boing'); Sound.play('splash'); burst(e.x,e.y-6,18,['#fff','#8fe6f5','#ffb8e6'],{k:'spray',v:230,up:320,g:1000});
      if(!e.los) { e.los=1; addStars(p,2); if(!e.naechst) pop(e.x,e.y-190,'Juhuuu!','#ffe14a',44); }
    }
  },
  d(c,e,t) { const w=Math.sin((e.t||0)*15)*(e.t||0); c.save(); c.translate(e.x,e.y+16+4*Math.sin(t*2+e.ph)+w*12); c.scale(1.12*(1+w*.1),1.12*(1-w*.16)); put(c,'ktier',0,0,0,1,1,.05*Math.sin(t*1.7+e.ph)); c.restore(); if(e.erst && !e.los) gpfeil(c,'hoch',e.x,e.y-150,t); }
};
E.delfin={
  hoch(e,x) { let h=0; for(const X of e.huepf) { const u=(x-X)/300; if(Math.abs(u)<1) h=Math.max(h,175*(1-u*u)); } return h; },
  u(e,dt) {
    const q=e.q, W=G.P.filter(p=>!p.ko && !p.bub), drauf=W.filter(p=>p.on===q); e.st??='da'; e.z=(e.z||0)+dt; e.px??=e.a; e.v??=0;
    // Wer vom fahrenden Delfin abspringt, behält dessen Schwung und landet wieder auf dem Rücken
    for(const p of G.P) { if(p.on===q) p.ritt=1; else if(p.gr || p.bub || p.ko || e.st!=='los') p.ritt=0; else if(p.ritt) p.x+=e.v*dt; }
    if(e.st==='da') {
      if(!drauf.length) e.z=0; else if(!e.ruf) { e.ruf=1; Sound.tone({f:1500,f2:2600,t:.16,v:.07,type:'sine'}); Sound.tone({f:1900,f2:3000,t:.2,v:.07,type:'sine',d:.2}); UI.hint('Festhalten!'); }
      for(const p of drauf) p.x=Math.min(p.x,q.x+q.w-18);
      if(drauf.length && (drauf.length===W.length && e.z>.55 || e.z>3)) { e.st='los'; e.z=0; Sound.play('splash'); }
    } else if(e.st==='los') {
      e.v=lerp(e.v,clamp((e.b-e.px)*3.4,0,[390,420,450,480][stufe()]),1-Math.exp(-3*dt)); const vor=E.delfin.hoch(e,e.px); e.px+=e.v*dt; const h=E.delfin.hoch(e,e.px);
      for(const p of drauf) p.x=clamp(p.x,q.x+16,q.x+q.w-18);      // beim Reiten fällt niemand vorn herunter, nur ein Sprung löst
      if(!vor!==!h) { Sound.play('splash'); burst(e.px,e.y0+60,26,['#fff','#c9fffe','#6fe0ea'],{k:'spray',v:240,up:420,g:1100}); }
      if(!h && e.v>120 && Math.random()<dt*26) part({x:e.px-110,y:e.y0+62,vx:-120,vy:rand(-190,-70),g:800,l:.45,r:rand(3,7),c:'#e6fbff',k:'spray'});
      if(e.b-e.px<8) { e.st='ufer'; e.z=0; if(!e.fertig) { e.fertig=1; for(const p of drauf) addStars(p,3); pop(e.px,e.y0-230,'Danke, Delfin!','#ffe14a',44); Sound.tone({f:1800,f2:2900,t:.25,v:.07,type:'sine'}); } }
      if(!drauf.length && e.z>2.6 && W.every(p=>p.gr && p.x<e.a+80)) e.st='heim';
    } else if(e.st==='ufer') {
      // Mit einem Schwung der Flosse geht es an Land
      for(const p of drauf) { p.x=Math.min(p.x,q.x+q.w-18); if(e.z<=.12) continue; Korsika.federn(p,900); p.wohin=e.b+330; p.lenk=1.6; p.schwung=1; p.rv=TAU/.6; Sound.play('boing'); Sound.play('splash'); pop(p.x,p.y-140,'Hopp!','#ffe14a',40); }
      if(!drauf.length && W.length && W.every(p=>p.gr && p.x<e.a+80)) e.st='heim'; }
    else { e.t=(e.t||0)+dt; if(e.t>.7) { e.px=e.a; e.v=0; e.st='da'; e.z=0; e.t=0; e.ruf=0; } }      // taucht ab und holt die Nächsten
    const wipp=e.st==='heim'?-240*sat(e.t/.6):E.delfin.hoch(e,e.px)||4*Math.sin(G.t*2.4); q.rot.x=e.px; q.rot.y=e.y0-wipp;
  },
  d(c,e,t) {
    const q=e.q, x=q.x+q.w/2, h=e.st==='los'?E.delfin.hoch(e,x):0, n=h>1?(E.delfin.hoch(e,x+8)>=h?2:3):Math.floor(t*(e.st==='los'?7:2))%2;
    if(n>1) { const r=clamp((h-E.delfin.hoch(e,x+20))/34,-.5,.5); put(c,'delf',x,q.y+44,n,1,1,r*.35); } else put(c,'delf',x,q.y+4,n,1);
    if(e.st==='da' && !G.P.some(p=>p.on===q)) gpfeil(c,'unten',x,q.y-120,t);
  }
};
E.mufflon={ // steht im Weg herum und stößt jeden, der ihm nahe kommt, ein Stockwerk höher
  u(e,dt) {
    e.t=(e.t||0)+dt; const z=e.z||'ruh', nah=G.P.find(p=>!p.ko && !p.bub && p.gr && Math.abs(p.y-e.y)<40 && p.x<e.x+60 && e.x-p.x<300);
    if(z==='ruh') { if(nah && e.t>.35) { e.z='scharr'; e.t=0; Sound.tone({f:240,f2:170,t:.3,v:.12,type:'sawtooth'}); } }
    else if(z==='scharr') { if(Math.random()<dt*20) part({x:e.x-60,y:e.y-4,vx:-90,vy:-60,k:'puff',c:'#e6d3b0',r:10,l:.4}); if(e.t>.55) { e.z='renn'; e.t=0; e.von=e.x; } }
    else if(z==='renn') {
      e.x=Math.max(e.x0-250,e.x-620*dt);
      const p=G.P.find(p=>!p.ko && !p.bub && !p.durch && Math.abs(p.x-(e.x-50))<62 && p.y>e.y-110 && p.y<e.y+20);
      if(p) { Korsika.federn(p,1530); p.wohin=e.x0-372; p.lenk=1.02; p.schwung=1; p.rv=-TAU/.5; p.inv=Math.max(p.inv,.6); e.z='stoss'; e.t=0; Sound.play('boing'); Sound.play('stomp'); shake(6); burst(p.x,p.y-20,20,['#ffe14a','#fff'],{k:'star',v:380}); pop(p.x,p.y-150,'Hopp!','#ffe14a',46); }
      else if(e.x<=e.x0-250 || e.t>.7) { e.z='stoss'; e.t=0; }
    } else if(z==='stoss') { if(e.t>.75) { e.z='zurueck'; e.t=0; } }
    else { e.x=Math.min(e.x0,e.x+190*dt); if(e.x>=e.x0) { e.z='ruh'; e.t=0; } }
  },
  d(c,e,t) {
    const z=e.z||'ruh', v=z==='scharr'?(e.t<.3?2:3):z==='renn'?3:z==='stoss'?(e.t<.14?4:e.t<.3?5:e.t<.45?6:7):z==='zurueck'?0:Math.floor(t*1.1)%4===3?1:0;
    const y=z==='renn'||z==='zurueck'?-Math.abs(Math.sin(e.t*(z==='renn'?24:13)))*9:0;
    c.fillStyle='#1b143a33'; c.fill(el(e.x,e.y+2,66,8)); put(c,'kmuf',e.x,e.y+3+y,v,1,z==='zurueck'?-1:1);
  }
};
E.steinschlag={ // erst rieselt es, dann fällt ein Brocken in genau dieser Spalte
  u(e,dt) {
    e.t=(e.t??e.pause)-dt; const p=G.P.find(p=>p.x>e.a-160 && p.x<e.e+160 && p.y<e.y0-260 && p.y>e.oben+120 && !p.ko);
    if(!e.s) { if(e.t<=0 && p) { e.s={x:clamp(p.x+(p.vx*.4),e.a,e.e),y:Math.max(e.oben-30,p.y-620),w:1.05,r:0}; Sound.hiss({f:300,f2:900,t:.8,v:.12}); } return; }
    const q=e.s;
    if(q.w>0) { q.w-=dt; if(Math.random()<dt*34) part({x:q.x+rand(-34,34),y:q.y+rand(0,40),vy:rand(200,420),vx:rand(-20,20),k:'puff',c:'#d9c29a',r:rand(4,9),l:.7}); return; }
    q.y+=(q.v=Math.min(780,(q.v||120)+1500*dt))*dt; q.r+=dt*7;
    for(const p of G.P) if(Math.abs(p.x-q.x)<46+p.w && p.y>q.y-34 && p.y-p.h<q.y+36) if(hurt(p,Math.sign(p.x-q.x)||1,KLEIN)) q.v=-260;
    if(q.y>e.y0-20 || G.st!=='play') { burst(q.x,e.y0-10,20,['#d9b48a','#b98660','#fff'],{k:'puff',v:260}); Sound.play('stomp'); if(q.y<G.cam.y+VH) shake(4); e.s=null; e.t=e.pause*rand(.8,1.25); }
  },
  d(c,e,t) { const q=e.s; if(!q) return; if(q.w>0) { const y=Math.max(q.y,G.cam.y+96); c.globalAlpha=.35+.3*Math.sin(t*22); c.fillStyle='#ff4a4a'; c.fillRect(q.x-40,y,80,520); c.globalAlpha=1; gpfeil(c,'unten',q.x,y+30,t); return; } c.save(); c.translate(q.x,q.y); c.rotate(q.r); put(c,'krund',0,42,1,.34); c.restore(); }
};
E.adler={ // segelt quer durch die Schlucht; auf seinem Rücken geht es kurz wieder hinauf
  u(e,dt) {
    e.t=(e.t||0)+dt; const a=e.ph+e.t*1.15; e.x=e.x0+Math.sin(a)*e.r; e.y=e.y0+Math.sin(a*2)*36; e.f=Math.cos(a)<0?-1:1; e.zu=Math.max(0,(e.zu||0)-dt);
    for(const p of G.P) if(!p.ko && !p.bub && !p.durch && p.vy>0 && Math.abs(p.x-e.x)<105 && Math.abs(p.y-e.y)<46 && !(e.wer?.[p.i]>G.t-(p.sturz?4:1.2))) {
      (e.wer||={})[p.i]=G.t;
      e.zu=1.2; Korsika.federn(p,e.up||720); p.vx=(e.leicht?1:e.f)*380; if(e.leicht) { p.wohin=e.naechst||e.ziel; p.lenk=4; p.fest=1; } p.schwung=1; p.rv=TAU/.5*p.f; Sound.tone({f:1500,f2:2300,t:.35,v:.08}); Sound.play('boing');
      if(!e.los) { e.los=1; addStars(p,5); pop(e.x,e.y-130,'Hui, ein Adler!','#ffe14a',44); }
      burst(e.x,e.y-20,18,['#ffe14a','#fff','#d98a3a'],{k:'star',v:320});
    }
  },
  d(c,e,t) { if(e.erst && !e.los && G.P.some(p=>Math.abs(p.x-e.x)<900 && p.y-e.y<360)) gpfeil(c,'hoch',e.x,e.y-112,t); put(c,'kadler',e.x,e.y+(e.zu>.9?18:0),e.zu>.4?Math.floor(t*14)%3:[0,1,2,1][Math.floor(t*3.4+e.ph)&3],1,e.f); }
};
