// Vom Sand zur Bocca di Bavella. Alle begehbaren Silhouetten stammen aus Bau.H.
const Korsika = (() => {
  function bauen(b) {
    const k = b.kor = { teile: [], fahnen: [], wasser: [], bruecken: [], wald: [] }, NN = 616;      // NN: Meeresspiegel
    b.mat = 'sand';
    const ort = (name, bg, hot = false) => b.zone({ mode: 'foot', bg, name, hot });
    function platte(dx, h, w, sl) {
      b.plat(dx,h,w,'unsichtbar',{sl,granit:true});
      b.row(dx+40,h+64,4,(w-80)/3,-sl);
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
      b.gap(l, nass && y > see - 260 ? 'water' : 'void').step(h); b.gaps[b.gaps.length - 1].see = see;
      b.H[b.H.length-1] = b.y;
      weg(w, 0, art, art === 'watt' ? 0 : art === 'kugel' ? 45 : art === 'kuppel' || art === 'fels' && k.fluss && !k.meer ? w * (art === 'fels' ? .19 : .14) : Math.min(w * .09, 19));
    }
    function rast(art = 'fels', optional = false) {
      if (!optional || stufe() < 2) k.fahnen.push(b.x + 180);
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
    // Unterschiedliche Kehren, Wurzelstufen und ausgesetzte Grate.
    const kehren = [
      [840,180, 62,86,52], [620,155, 95,104,75,60], [940,235, 65,-36,116],
      [510,110, 82,98,112,65,84], [820,230, 46,95,-42,90],
      [760,212, 85,103,112], [450,135, 80,92,55,106],
      [690,170, 105,-45,72,114,80], [480,150, 100,98,94,105]
    ];
    const turm = () => {
      for (const [j,h] of [112,108,115,104].entries()) { sprung([50,80,60,90][j],h,[210,170,190,240][j],'fels'); b.star(-90,104); }
      for (const h of [-150,-140]) sprung(90,h,200,'fels');
    };
    for (const [i,[w,h,...stufen]] of kehren.entries()) {
      if (i===5) { k.bavella=b.x; ort('Aiguilles de Bavella','kor2',true); };
      if (i===3 || i===6) rast('pfad',i===3);
      if (i%2===0) b.hug(80,65,6,74);
      if (i===0 || i===2 || i===5) b.ent('rotte',335,undefined,{busch:b.x+w-10});
      weg(w,h,i<6?'pfad':'fels');
      if (i===1 || i===4 || i===7) {
        b.crate(120).ent('wisp',520); weg(790,0,'pfad');
      }
      stufen.forEach((v,j) => {
        const n = i*5+j;
        sprung(60+10*(n*7%10),v, [260,170,220,340,150,280,190][n%7],i<4 && j===0?'wurzel':'fels');
        if (n%3===0) b.star(-90,98);
      });
      if (i%2) turm();
    }
    rast();
    ort('Trou de la Bombe','kor2',true);
    for (const h of [104,90,112]) sprung(120,h,190);
    weg(230);
    // Der Weg führt durch das Felsentor: die rechte Laibung liegt vor den Figuren
    k.loch = { x:b.x+340, y:b.y-138 };
    weg(720); b.item(-380,100);
    k.fluss = b.x;
    ort('La Solenzara','kor3');
    weg(870,-280);
    rast();
    const sturz = (600-b.y-6*370-3*330-9*55)/6;
    for (let i=0;i<6;i++) {
      if (i===3) rast();
      if (i%2===0) {
        k.bruecken.push({x:b.x, y:b.y, w:760}); k.wasser.push({x:b.x-(i?0:440), w:760+(i?0:440), y:b.y+248, meer:true, bach:true, unter:b.x});
        b.arc(90,95,580,72,8); weg(760,0,'bogen');
      } else {
        k.bruecken.push({x:b.x,y:b.y-315,w:980,hinten:true});
        const x = b.x; k.bach = b.y + 200; for (const d of [60,100,80]) sprung(d,-55,190,'fels',true);
        k.wasser.push({x, w:b.x-x, y:k.bach, meer:true, bach:true});
      }
      const w = [860,680,1060,730,940,810][i];
      b.hug(110,64,7,(w-180)/7); weg(w,-sturz,'rutsche');
      const pool = (tiefe, breite) => {
        b.step(-tiefe);
        k.wasser.push({x:b.x, y:b.y-55,w:breite,pool:true,fall:tiefe});
        weg(breite-170,0,'becken'); weg(170,75,'becken');
      };
      pool(0,540);
      if (i%2) {
        b.arc(0,90,210,65,4); pool(405,790);
      }
      weg(650,-445,'strom');
    }
    k.meer = b.x;
    ort('Porto-Vecchio','kor5');
    rast('sand');
    for (let i=0;i<19;i++) {
      if (i===9) { k.bonif = b.x; ort('Bonifacio','kor6'); }
      const h = [12,35,0,45,20,60,10,26,0,42,18,28,66,34,8,50,100,170,245][i];
      sprung(70+10*i,h+b.y-600,[190,240,160,300,210][i%5],'insel',true);
      if (i===8) rast('insel',true);
    }
    k.granit = b.x;
    ort('Les rochers de Santa Giulia','kor1',true);
    rast();
    for (const [i,h] of [92,108,76,-88,110,78,-130,-96,110,94,102,-80,80,-105,-120].entries()) {
      sprung([80,140,110,160][i%4],h,[270,370,230,300][i%4],i%3?'kugel':'platte',true);
      if (i===3) b.item(-135,162);
      // Ein zweiter Weg über schräge Platten. Der Spieler kann auch darunter hindurch.
      if (i===2 || i===10) platte(-216,160,197,-.14);
      if (i===6 || i===13) platte(-225,174,205,.12);
      if (i===7) {
        const x=b.x, y=b.y;
        b.step(-94);
        k.wasser.push({x,y:y+39,w:230,pool:true,hell:true});
        b.ent('spalte',115,0,{raus:[x+345,y]});
        weg(230,0,'becken'); b.step(94); weg(280);
      }
    }
    k.wasser.push({x:k.meer+440,w:b.x-k.meer-440,y:NN,meer:true});
    weg(1400,b.y-600,'platte');
    b.hug(140,72,7,64).goal(710);
    weg(2800,0,'sand');
    pflanzen(b);
  }

  function rutschen(p,dt) {
    if (!p.gr || p.on || p.hurt || !G.L.kor.teile.some(q=>q.art==='rutsche' && p.x>=q.x && p.x<q.x+q.w)) return false;
    p.f=1; p.dash=p.br=p.flug=p.wir=0; p.duck=true; p.slide+=dt;
    p.vx=Math.min(740,Math.max(330,p.vx)+470*dt);
    p.x+=p.vx*dt; p.y=G.L.raw(p.x); p.vy=0; p.tilt=.28;
    if(Math.random()<dt*2 && Save.d.sfx) Sound.hiss({f:1200,f2:4200,t:.22,v:.05});
    if(Math.random()<dt*36) part({x:p.x,y:p.y,vx:-210,vy:-180,g:720,k:'spray',c:'#caffff',l:.55,r:7});
    return true;
  }
  function fels(p) {
    const k=G.L.kor;
    const nass=k.wasser.find(q=>(q.pool || q.meer && !q.bach && q.x<k.berg) && p.x>=q.x && p.x<q.x+q.w && p.y>q.y+12);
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
  function zoom() { return 1+.12*sat(2-Math.abs(G.P[0].x-G.L.kor.loch.x)/600); }

  const nahtstellen = () => G.L.zones.filter((z,i)=>i && z.bg!==G.L.zones[i-1].bg);
  function hintergrund(c,zeig,cam) { // links der Säule noch der alte Ort, rechts schon der neue
    let von=-1e9, bg=G.L.zones[0].bg;
    for(const z of [...nahtstellen(),{x:1e9}]) {
      const X=z.x+240, a=Math.max(0,von-cam.x), e=Math.min(VW,X-cam.x);
      if(a<e) { c.save(); c.beginPath(); c.rect(a,-50,e-a,VH+100); c.clip(); zeig(bg,1); c.restore(); }
      von=X; bg=z.bg;
    }
  }
  function vorn(c,L) {
    const k=L.kor, cam=G.cam, h=k.loch;
    for(const z of nahtstellen()) {
      const X=z.x+240; if(X<cam.x-300 || X>cam.x+VW+300) continue;
      // Felsturm: von oben nach unten, jeder Block verdeckt die flache Unterkante des oberen; in der Welt verankert, ohne Kachelkanten
      for(let n=Math.floor((cam.y-100)/160); n*160<cam.y+VH+640; n++) { const i=((n%4)+4)%4; put(c,'kfet',X+[-30,34,-8,22][i],n*160,[1,0,2,0][i],1.12,i%2?-1:1); if(i===1) put(c,'kmacc',X-70,n*160-340,2,.55); }
    }
    if(Math.abs(h.x-cam.x-VW/2)<VW+600) { // rechte Laibung des Tors: dasselbe Bild an derselben Stelle, nur vor den Figuren
      const p=new Path2D(); p.ellipse(h.x,h.y,230,215,0,-Math.PI/2,Math.PI/2); p.ellipse(h.x,h.y,142,150,0,Math.PI/2,-Math.PI/2,true); p.closePath();
      c.save(); c.beginPath(); c.rect(h.x,h.y-260,260,260+L.raw(h.x+150)-h.y); c.clip(); c.clip(p); put(c,'ktrou',h.x,h.y); c.restore();
    }
  }

  // ---------- Bepflanzung: gemalte Bäume, Felsen und Kleinteile, abhängig von der Landschaft ----------
  const GRUEN = {
    strand: [['kpin0','kpin1','kmacc2','kpin2','kbaum0','kpin3','kmacc2'], ['kmacc0','krosm0','kschief0','kholz0','kmacc1','kholz1','kreis0']],
    wald: [['klari0','kschw0','klari1','ktann0','kschw1','kmacc2','klari0','kfels0','ktann0','ktot0'], ['kmacc0','karnika0','kzapf0','kmark0','kfinger0','kreis0','kfels4','kmacc1']],
    hoch: [['kschw1','ktot0','kbonsai0','klari0','kschw0','kfels0','kbonsai0'], ['kmann0','kechse0','karnika0','kmark0','kfels4','kmacc0','kreis0']],
    tal: [['klari0','kblock2','kschw1','ktann0','kblock5','kmacc2'], ['kschilf0','kstamm0','kfels5','kreis0','kechse0','kschilf0']],
    bucht: [['kmacc2','kbaum0','kmacc2','kpin1','kmacc2'], ['kschief0','krosm0','kholz1','kmacc0']],
    kueste: [['kpin1','kblock2','kpin2','kmacc2','kbaum0','kstein0'], ['krosm0','kmann0','kmacc1','kmacc0','kreis0','kechse0']]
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
    for(const q of k.teile) {
      if(['rutsche','strom','becken','bogen','insel','kugel','kuppel','watt'].includes(q.art)) continue;
      const ort=q.x<k.berg?'strand':q.x<k.bavella?'wald':q.x<k.fluss?'hoch':q.x<k.meer?'tal':q.x<k.bonif?'bucht':'kueste', [gross,klein]=GRUEN[ort];
      let n=0; const frei=x=>Math.abs(x-k.loch.x)>640 && Math.abs(x-b.goalX)>760;
      for(let x=q.x+70+hash(q.x)*60; x<q.x+q.w-60; x+=ort==='wald'?170+hash(x)*150:260+hash(x)*250) {
        const v=gross[Math.floor(hash(x+3)*gross.length)], g=GROSS[v.slice(0,-1)]||1;
        if(frei(x) && (q.w>300 || hash(x+5)<.4)) setzAuf(k,q,H,v==='klari1'?'klari0':v,x,g*(.78+hash(x+1)*.42),hash(x+2)<.5?-1:1,{g:1,o:n++});
      }
      for(let x=q.x+58+hash(q.x+4)*80; x<q.x+q.w-50; x+=150+hash(x+9)*210) {
        const v=klein[Math.floor(hash(x+3)*klein.length)];
        if(frei(x) && !v.startsWith('kholz') || q.art==='sand' && frei(x)) setzAuf(k,q,H,v,x,.86+hash(x+1)*.3,hash(x+2)<.5 && v!=='kmark0'?-1:1);
      }
    }
    // Wahrzeichen, an denen man jeden Ort wiedererkennt
    const nah=(x,n,s,f=1,y=806)=>k.wald.push({n,x,y,s,f,g:2});
    nah(k.steil+560,'kberg0',1.25,1,760);                                                            // Felsmassiv am Meer
    { const x=k.bavella+900, y=H(x); if(y===y) nah(x,'kdom1',1.9,1,y+640); }                        // Nadeln und Felsdom von Bavella
    for(const [d,n,g,f] of [[500,'kbonif0',1.3,1],[1250,'kbonif1',1.25,1],[2300,'kbonif0',1.05,-1],[3050,'kbonif1',1.1,-1]]) if(k.bonif+d<k.granit-200) nah(k.bonif+d,n,g,f);
    for(let i=0,x=k.granit+650;x<b.goalX-1100;x+=1150,i++) nah(x,i%2?'kgiul1':'kgiul0',i%2?1.5:1.55,i%4>1?-1:1);
    // Ufer unter den Brücken und das Bett aus runden Flusssteinen
    for(const q of k.bruecken) if(!q.hinten) { const y=q.y+262; for(const [d,n,g] of [[185,'kmacc2',1.05],[225,'kschilf0',.8],[320,'klari0',.52],[400,'kmacc2',.8],[455,'ktann0',.72],[530,'kmacc2',1.1],[570,'kschilf0',.95]]) k.wald.push({n,x:q.x+d,y,s:g,f:d%4?1:-1,g:1,o:d}); }
    for(const q of k.wasser) if(q.bach && !q.unter) nah(q.x+q.w/2,'kbett0',q.w/845,1,q.y+105);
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
  const FELSIG=['insel','kugel','kuppel','fels','platte'];
  const form=(k,q)=>q.art==='kuppel'?'kkup':q.x<k.berg?'kmass':q.x<k.fluss?'kfet':q.x<k.meer?(q.w>300?'kkup':'krund'):q.x<k.bonif?'kschi':q.x<k.granit?'kkalk':'kblk';      // jeder Ort hat sein Gestein
  // Fels bis zum Grund; reicht das Bild nicht so tief, liegt ein breiterer Block darunter
  function stapel(c,n,v,x,w,lauf,mx,h) {
    const N=PROPZAHL[n], [pa,pb]=PROFIL[n+v%N], {s,p}=prop(n,v%N), H=s[6]*w/(pb-pa)/p.w;
    if(h>H*1.35) stapel(c,n,v+1,x-w*.09,w*1.18,()=>mx+H*.74,mx+H*.74,h-H*.74);
    felsbild(c,n,v%N,x,w,lauf,h>H*1.35?H:h);
  }
  const PROPZAHL={kkup:4,kmass:3,krund:3,kschi:3,kkalk:3,kblk:3,kfet:3};
  let bilder = new Map(), bilderL = null;
  function gemalt(L,q,pts,mn,mx) {
    const {x,w,art:a}=q, k=L.kor, lauf=X=>{const u=clamp((X-x)/10,0,pts.length/2-1), i=Math.min(pts.length/2-2,Math.floor(u)); return pts[2*i+1]+(pts[2*i+3]-pts[2*i+1])*(u-i)-3;};
    const meer=x<k.berg||x>=k.meer, tal=x>=k.fluss&&x<k.meer, h=a==='bogen'?w*.52:meer?Math.max(150,(a==='kuppel'?752:812)-mn):tal?330:w*1.75, r=w*.6+40;
    const cv=mk((w+2*r)*RS,(mx-mn+h+80)*RS), c=cv.getContext('2d'), top=mn-40, bot=mx+h+40; c.scale(RS,RS); c.translate(r-x,-top);
    const v=Math.floor(hash(x)*3);
    if(a==='bogen') felsbild(c,'kbruecke',0,x,w,lauf,h);
    else if(!meer&&!tal) felsbild(c,'kfet',v,x,w,lauf,h);
    else stapel(c,form(k,q),v,x,w,lauf,mx,h);
    return {cv,top,x:x-r,w:w+2*r,h:bot-top,bot,rand:null,tief:null};
  }
  function malen(L,q) {
    const {x,y,w,art:a}=q, S=L.S; let alt=y;
    const boden=i=>{const h=S[Math.round((x+i)/10)]; return alt=h===h && h!==undefined && Math.abs(h-alt)<60 ? h : alt;};
    const pts=[]; for(let i=0;i<=w;i+=10) pts.push(x+i,boden(i));
    const ys=pts.filter((_,i)=>i&1), mn=Math.min(...ys), mx=Math.max(...ys), mat=GRUND[a], rund=FELSIG.includes(a) && w<600;
    if(rund||a==='bogen') return gemalt(L,q,pts,mn,mx);
    const top=mn-70, bot=mx+560, R=200;
    const cv=mk((w+2*R)*RS,(bot-top)*RS), c=cv.getContext('2d'); c.scale(RS,RS); c.translate(R-x,-top);
    const rand=new Path2D(); for(let i=0;i<pts.length;i+=2) rand.lineTo(pts[i],pts[i+1]);
    const p=new Path2D(rand), gy=X=>{const g=L.sicht(X); return g===Infinity||X<0?null:g;};
    if(mat) {
      const ye=pts[pts.length-1], nachbar=X=>L.kor.teile.find(t=>X>=t.x && X<t.x+t.w), ufer=(X,Y)=>mat==='sand' && GRUND[nachbar(X)?.art]!=='sand' && Math.abs(Y-616)<190, li=ufer(x-14,y), re=ufer(x+w+14,ye);
      const P=new Path2D(), bank=new Path2D(); P.moveTo(li?x-180:x,bot+40);
      if(li) { P.lineTo(x-180,y+250); P.bezierCurveTo(x-110,y+170,x-80,y+4,x,y); bank.moveTo(x-180,y+250); bank.bezierCurveTo(x-110,y+170,x-80,y+4,x,y); }
      for(let i=0;i<pts.length;i+=2) P.lineTo(pts[i],pts[i+1]);
      if(re) { P.bezierCurveTo(x+w+80,ye+4,x+w+110,ye+170,x+w+180,ye+250); bank.moveTo(x+w,ye); bank.bezierCurveTo(x+w+80,ye+4,x+w+110,ye+170,x+w+180,ye+250); }
      P.lineTo(re?x+w+180:x+w,bot+40); P.closePath();
      const sm=[]; for(let X=x-80;X<=x+w+80;X+=40) { let s=0,n=0; for(let d=-260;d<=260;d+=40) {const h=S[clamp(Math.round((X+d)/10),0,S.length-1)]; if(h===h && Math.abs(h-y)<400) {s+=h;n++;}} sm.push(X,n?s/n:y); }
      ground(c,mat,P,rand,pts,bot,x,w,X=>li&&X<x?y:re&&X>x+w?ye:gy(X),sm);
      c.strokeStyle=INK; c.lineWidth=5; c.lineCap='round'; c.stroke(bank); c.save(); c.translate(0,8); c.strokeStyle='rgba(255,240,200,.75)'; c.lineWidth=9; c.stroke(bank); c.restore();
    } else {
      const ye=pts[pts.length-1], links=gy(x-14)!==null, rechts=gy(x+w+14)!==null;
      p.lineTo(x+w+1.5,ye); p.lineTo(x+w+1.5,bot+40); p.lineTo(x-1.5,bot+40); p.lineTo(x-1.5,pts[1]); p.closePath();      // etwas Überstand, sonst blitzt zwischen zwei Stücken der Hintergrund durch
      const nass=['rutsche','strom','becken'].includes(a), tex='grau';
      c.lineJoin='round';
      c.fillStyle=pattern(c,tex); c.fill(p); c.save(); c.clip(p);
// Schatten folgt der Oberfläche in weichen Stufen, damit benachbarte Stücke nahtlos ineinander übergehen
      c.fillStyle='rgba(44,28,74,.085)'; for(let d=70;d<520;d+=50) { const b=new Path2D(); for(let i=0;i<pts.length;i+=2) b.lineTo(pts[i],pts[i+1]+d+9*Math.sin(pts[i]/83+d)); const g=9*Math.sin(x/83+d), h=9*Math.sin((x+w)/83+d); b.lineTo(x+w+2,ye+d+h); b.lineTo(x+w+2,bot+40); b.lineTo(x-2,bot+40); b.lineTo(x-2,pts[1]+d+g); c.fill(b); }
      c.strokeStyle='rgba(255,236,212,.55)'; c.lineWidth=30; c.stroke(rand); c.strokeStyle='#fff0d4'; c.lineWidth=11; c.stroke(rand);
      c.restore();
      c.strokeStyle=INK; c.lineWidth=5; c.lineCap='round'; const k=new Path2D(rand);
      if(!links) {k.moveTo(x,y);k.lineTo(x,bot);} if(!rechts) {k.moveTo(x+w,ye);k.lineTo(x+w,bot);} c.stroke(k);
      if(!nass && a!=='insel') { // einzelne Grasbüschel auf dem Fels
        const I=new Path2D(), U=GRAS.map(()=>new Path2D());
        for(let i=0;i*70<w-40;i++) { const X=x+30+i*70+hash(i+x)*34; if(X>x+w-24 || hash(i*3+x)<.45) continue; const Y=pts[2*Math.round((X-x)/10)+1]+5;
          for(let j=0;j<7;j++) { const h=9+hash(i*7+j)*15, b=(j-3)*3.4; halm(I,X+j*3.2,Y,h+3.4,3.7,b); halm(U[2+j%4],X+j*3.2,Y,h,2.4,b); } }
        c.fillStyle='#143a14'; c.fill(I); U.forEach((u,i)=>{c.fillStyle=GRAS[i];c.fill(u);});
      }
    }
    return {cv,top,x:x-R,w:w+2*R,h:bot-top,bot,rand,tief:mat?MAT[mat].deep:'#33305a'};
  }
  function stein(c,L,q,t) {
    if(bilderL!==L) { bilder.clear(); bilderL=L; }
    let b=bilder.get(q); if(b) bilder.delete(q); else b=malen(L,q);
    bilder.set(q,b); if(bilder.size>9) bilder.delete(bilder.keys().next().value);
    c.drawImage(b.cv,b.x,b.top,b.w,b.h);
    if(b.tief && b.bot<G.cam.y+VH) { c.fillStyle=b.tief; c.fillRect(q.x,b.bot-2,q.w+.5,G.cam.y+VH-b.bot+20); }
    if(q.art==='rutsche'||q.art==='strom') { // Wasserfilm, der über den Fels schießt
      c.save(); c.lineCap='butt'; c.lineJoin='round'; c.translate(0,9);
      for(const [col,w] of [['rgba(24,120,150,.35)',66],['rgba(46,170,186,.75)',38],['#6fdcd8',25],['#c9f7ec',11]]) {c.strokeStyle=col;c.lineWidth=w;c.stroke(b.rand);}
      c.translate(0,-9); c.lineCap='round'; c.strokeStyle='#fff'; c.lineWidth=6; c.setLineDash([46,38,14,30,70,24]); c.lineDashOffset=-t*430; c.stroke(b.rand);
      c.translate(0,13); c.strokeStyle='rgba(255,255,255,.75)'; c.lineWidth=3.4; c.setLineDash([18,74,40,51]); c.lineDashOffset=-t*330; c.stroke(b.rand);
      c.translate(0,13); c.strokeStyle='rgba(255,255,255,.4)'; c.lineWidth=3; c.setLineDash([30,96,12,60]); c.lineDashOffset=-t*250; c.stroke(b.rand); c.setLineDash([]); c.restore();
    }
  }

  function boden(c,L,x0,x1,t) {
    const k=L.kor,h=k.loch, da=(q,r=0)=>q.x+q.w>x0-r && q.x<x1+r;
    // Meer und Becken hinter den Felsen, damit zwischen ihnen keine Kanten zu sehen sind
    for(const q of k.wasser) if(q.meer && da(q)) {
      c.fillStyle=lg(c,0,q.y,0,q.y+240,...(q.bach?['#6fb7b4','#2f7f92','#1b5470']:['#9df0e0','#4bd6cf','#2bb7c4'])); c.fillRect(q.x,q.y+5,q.w,700);
      if(!q.bach) { const g=new Path2D(); for(let x=Math.max(q.x,x0-20);x<=Math.min(q.x+q.w,x1+20);x+=20) g.lineTo(x,q.y+176-62*sat((k.steil-200-x)/500)+14*Math.sin(x/170)+7*Math.sin(x/61)); g.lineTo(Math.min(q.x+q.w,x1+20),q.y+900); g.lineTo(Math.max(q.x,x0-20),q.y+900); c.fillStyle=pattern(c,'sand'); c.fill(g); }
    }
    for(const q of k.teile) if(FELSIG.includes(q.art) && q.x>=k.berg && q.x<k.meer && da(q,200)) {
      const n=Math.ceil(q.w/250), b=q.w/n, s=b*1.5/245, hoch=420*s;      // breite Stücke bekommen mehrere Säulen statt einer riesigen
      for(let j=0;j<n;j++) { const m=q.x+b*(j+.5);
        for(let y=L.raw(m)+hoch*.95, i=0; y-hoch<G.cam.y+VH && i<8; y+=hoch*.55, i++) put(c,'kfet',m+(i%2?-1:1)*b*.06,y,(Math.floor(hash(q.x+j)*3)+i)%3,s*(1+i*.05),i%2?-1:1);
      }
    }
    if(h.x>x0-1000 && h.x<x1+1000) { put(c,'ktrou',h.x,h.y); put(c,'kfet',h.x-548,h.y+215,1,.9); }      // vor den Stützfelsen, damit die Öffnung frei bleibt
    for(const q of k.wald) if(q.x>x0-560 && q.x<x1+560) setz(c,q);
    for(const q of k.bruecken) if(q.hinten && da(q,20)) { const s=q.w/760; put(c,'kbruecke',q.x+q.w/2,q.y+520*s,0,s); }
    for(const q of G.near) if(q.granit) {
      const s=(q.w+14)/284; c.save(); c.translate(q.x+q.w/2,q.y+q.sl*q.w/2); c.rotate(Math.atan(q.sl)); put(c,'kblock',0,156*s,5,s); c.restore();
    }
    for(const q of k.teile) if(da(q,80)) stein(c,L,q,t);
    if(G.fr%5===0) { const q=k.teile.find(q=>q.x>x1+80 && q.x<x1+760 && !bilder.has(q)); if(q) bilder.set(q,malen(L,q)); }      // nächstes Stück vorab malen, damit nichts ruckelt
  }
  function wasser(c,L,t) {
    for(const q of L.kor.wasser) {
      const {x,y,w,fall}=q; if(x-400>G.cam.x+VW || x+w+400<G.cam.x) continue;
      if(q.hell) continue;      // gemalt im Bild des Einstiegs
      if(q.pool) { becken(c,L,q,t); if(!fall) continue; }
      if(q.meer) { flut(c,q,Math.max(x,G.cam.x-30),Math.min(x+w,G.cam.x+VW+30),t); continue; }
      if(fall) { // Wasserfall ins tiefe Becken
        const o=y-fall+58, H=y+10-o, rand=v=>x+30+46*Math.sqrt(sat(v/70))+26*v/H+5*Math.sin(v/19-t*13)+3*Math.sin(v/7-t*21);
        const r=new Path2D(); r.moveTo(x-30,o-1); for(let v=0;v<=H;v+=8) r.lineTo(rand(v),o+v); const p=new Path2D(r); p.lineTo(x-8,y+10); p.lineTo(x-8,o+6); p.closePath();
        c.fillStyle=lg(c,0,o,0,y,'#58cfd0','#a9ece6','#e9fffb'); c.fill(p); c.save(); c.clip(p);
        for(let i=0;i<30;i++) { const l=60+hash(i)*120, v=(t*(480+hash(i+5)*260)+i*173)%(H+l)-l, u=.04+hash(i+9)*.92, X=a=>x-6+(rand(Math.max(0,a))-x+6)*u; c.strokeStyle=i%4?'rgba(255,255,255,.85)':'rgba(24,140,170,.55)'; c.lineWidth=2.5+hash(i+2)*5; c.lineCap='round'; c.beginPath(); c.moveTo(X(v),o+v); c.quadraticCurveTo(X(v+l*.4),o+v+l*.5,X(v+l),o+v+l); c.stroke(); }
        c.restore(); c.strokeStyle=INK; c.lineWidth=3.5; c.lineJoin='round'; c.stroke(r);
        for(const [col,z] of [[INK,3.5],['#fff',0]]) { c.fillStyle=col; for(let i=0;i<9;i++) dot(c,x-4+i*17,y+6-10*Math.sin((i+.5)/9*Math.PI)+Math.sin(t*7+i*2)*4,17+4*Math.sin(t*5+i)+z,14+z); }
        for(let i=0;i<8;i++) { const u=(t*1.3+i/8)%1; c.globalAlpha=(1-u)*.8; c.fillStyle='#fff'; dot(c,x+50+(hash(i)-.3)*190*u,y-20-90*u*(1-u)*(1+hash(i+3)),6-3*u,6-3*u); } c.globalAlpha=1;
      }
    }
  }
  const welle=(y,t)=>i=>y+4*Math.sin(t*2.6+i/24)+2*Math.cos(t*3.4-i/11);
  function glitzern(c,a,e,y,h,t) { for(let i=Math.floor(a/64);i*64<e;i++) { const X=i*64+hash(i)*40, W=9+9*Math.sin(t*1.8+i); if(X-W<a || X+W>e) continue; c.fillStyle='rgba(255,255,255,.6)'; dot(c,X,y+16+hash(i+2)*h,W,2); } }
  function flut(c,q,a,e,t) { // klares, flaches Meer oder dunkler Bach vor den Felsen
    if(a>=e) return; const l=welle(q.y,t), p=new Path2D(); for(let i=a;i<=e+7;i+=8) p.lineTo(Math.min(i,e),l(Math.min(i,e)));
    const f=new Path2D(p); f.lineTo(e,q.y+900); f.lineTo(a,q.y+900); f.closePath();
    c.fillStyle=lg(c,0,q.y,0,q.y+(q.bach?330:620),...(q.bach?['rgba(150,220,214,.45)','rgba(38,112,134,.72)','rgba(16,60,86,.94)']:['rgba(170,246,232,.42)','rgba(60,210,206,.52)','rgba(24,160,184,.7)','rgba(14,112,150,.9)'])); c.fill(f);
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
  function himmel(c,cam,W,H,t) { // ziehende Wolken vor dem Bergpanorama
    const k=G.L.kor, a=sat((cam.x-k.berg)/1400)*sat((k.meer-cam.x)/1400); if(a<=0) return;
    c.save(); c.globalAlpha=a*.95; for(let i=0;i<4;i++) { const L=W+560, x=((i*427+t*(7+i*2)-cam.x*.05)%L+L)%L-280; put(c,'kwolke',x,H*(.08+hash(i+3)*.16),[1,3,2,0][i],.62+hash(i)*.3); } c.restore();
  }
  function karte(c,Q) {
    Q({who:'piet',x:402,y:596,an:'top'},1.45); Q({who:'matti',x:628,y:600,an:'run'},1.5);
  }
  return {bauen,rutschen,fels,ton,zoom,hintergrund,vorn,himmel,boden,wasser,karte};
})();
LEVELS.kor={name:'Korsika',sub:'Vom Meer ins Gebirge und zurück',gem:2,song:'atl',item:'kastanie',itemName:'Kastanien',build:Korsika.bauen};
E.spalte={
  u(e) {
    if(e.zu || G.blende || G.st!=='play') return;
    for(const p of G.P) if(!p.bub && !p.ko && Math.abs(e.x-p.x)<95 && p.gr && p.pad.d) {
      e.zu=true; blende(e.x,e.y-70,()=>bonusRein(e)); break;
    }
  },
  d(c,e,t) {
    c.save(); c.beginPath(); c.rect(e.x-600,e.y-400,1200,617-e.y+400); c.clip(); put(c,'keinst',e.x,e.y-94); c.restore(); if(e.zu) return;
    for(let i=0;i<7;i++) {const u=(t*.5+i/7)%1; c.globalAlpha=(1-u)*.9; c.strokeStyle='#fff'; c.lineWidth=2.6; c.stroke(el(e.x+Math.sin(i*2+t)*34,e.y+150-u*150,3+i%4));} c.globalAlpha=1;
    if(G.P.some(p=>Math.abs(p.x-e.x)<185)) schrift(c,'↓ Tauchen',e.x,e.y-174,32,'#fff');
  }
};

// Eine Bache mit zwei Frischlingen flieht in die Macchia.
E.rotte={
  u(e,dt) {
    if(!e.flucht && G.P.some(p=>!p.bub && Math.abs(e.x-p.x)<350)) e.flucht=true;
    if(!e.flucht) return;
    e.ft=(e.ft||0)+dt; if(e.ft<.32) return;      // erst aufschrecken, dann rennen
    e.x+=dt*421; e.y=G.L.raw(e.x);
    if(e.x>e.busch) e.dead=1;
  },
  d(c,e,t) {
    const f=e.flucht, schreck=f && e.ft<.32;
    c.save(); c.globalAlpha=sat((e.busch-e.x)/70);
    for(let i=2;i>=0;i--) {
      const x=e.x-i*104, y=G.L.raw(x); if(y===Infinity) continue;
      const g=(G.L.raw(x+20)-G.L.raw(x-20))/40, rot=Math.abs(g)<1.2?Math.atan(g):0;
      const n=i?'kf':'kb', v=!f?Math.floor(t*2.2+i*.7)%2:schreck?2+Math.floor(e.ft*9)%2:Math.floor(t*13+i*1.4)%4;
      put(c,n+(f && !schreck?'r':'s'),x,y+3,v,1,1,rot);
    }
    c.restore();
  }
};
