// Vom Sand zur Bocca di Bavella. Alle begehbaren Silhouetten stammen aus Bau.H.
const Korsika = (() => {
  function bauen(b) {
    const k = b.kor = { teile: [], fahnen: [], wasser: [], bruecken: [], wald: [] };
    b.mat = 'sand';
    const ort = (name, bg, hot = false) => b.zone({ mode: 'foot', bg, name, hot });
    function platte(dx, h, w, sl) {
      b.plat(dx,h,w,'unsichtbar',{sl,granit:true});
      b.row(dx+40,h+64,4,(w-80)/3,-sl);
    }
    function weg(w, up = 0, art = 'fels', buckel = 0) {
      const x = b.x, y = b.y, q = { x, y, w, art }; b.mat = ['pfad','wurzel'].includes(art) ? 'grass' : 'sand';
      k.teile.push(q);
      b._p(w, u => y - up * ease(u) - buckel * Math.sin(Math.PI * u) ** 2);
      b.y -= up;
      return q;
    }
    function sprung(l, h, w, art = 'fels', nass = false) {
      const x = b.x, y = b.y;
      if (l > 100) b.arc(-22, 72 + Math.max(0,h), l + 44, l > 200 ? 160 : 90, 4);
      b.gap(l, nass ? 'water' : 'void').step(h);
      b.H[b.H.length-1] = b.y;
      if (nass && art !== 'insel') k.wasser.push({ x, w:l, y:Math.max(y,b.y)+16 });
      weg(w, 0, art, art === 'kugel' ? 45 : Math.min(w * .09, 19));
    }
    function rast(art = 'fels', optional = false) {
      if (!optional || stufe() < 2) k.fahnen.push(b.x + 180);
      weg(440, 0, art);
    }
    ort('Palombaggia','kor1');
    b.hug(360,64,6).crate(780);
    weg(1050,0,'sand');
    for (const [i,h] of [56,85,-50,95,64,-40,110,80,100].entries()) {
      sprung(50+i*10,h, [220,310,180][i%3], i===4 || i===5 ? 'kalk':'fels',true);
      if (i===2) { b.ent('wisp',410); weg(720,40,'sand'); }
      if (i===6) b.item(-80,145);
      if (i===5) platte(-174,142,176,-.12);
    }
    k.berg = b.x;
    ort('Forêt de l’Ospédale','kor2');
    rast('pfad');
    // Unterschiedliche Kehren, Wurzelstufen und ausgesetzte Grate.
    const kehren = [
      [840,180, 62,86,52], [620,155, 95,104,75,60], [940,235, 65,-36,116],
      [510,110, 82,98,112,65,84], [820,230, 46,95,-42,90],
      [760,212, 85,103,112], [450,135, 80,92,55,106],
      [690,170, 105,-45,72,114,80], [480,150, 100,98,94,105]
    ];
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
    }
    rast();
    ort('Trou de la Bombe','kor2',true);
    for (const h of [104,90,112]) sprung(120,h,190);
    weg(230);
    // Die Öffnung liegt quer zum Weg. Der Durchtritt erfolgt in der Mitte des Sprungs.
    k.loch = { x:b.x+85, y:b.y-174 };
    b.gap(170,'void').item(-85,185);
    weg(480);
    k.fluss = b.x;
    ort('La Solenzara','kor3');
    weg(870,-280);
    rast();
    const sturz = (600-b.y-6*370-3*330-9*55)/6;
    for (let i=0;i<6;i++) {
      if (i===3) rast();
      if (i%2===0) {
        k.bruecken.push({x:b.x, y:b.y, w:760});
        b.row(120,72,7,82); weg(760,0,'bogen');
      } else {
        k.bruecken.push({x:b.x,y:b.y-315,w:980,hinten:true});
        for (const d of [60,100,80]) sprung(d,-55,190,'fels',true);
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
    ort('Porto-Vecchio','kor1');
    rast('sand');
    for (let i=0;i<19;i++) {
      const h = [12,35,0,45,20,60,10,26,0,42,18,28,66,34,8,50,100,170,245][i];
      sprung(70+10*i,h+b.y-600,[190,240,160,300,210][i%5],'insel',true);
      if (i===8) rast('insel',true);
    }
    k.wasser.push({x:k.meer+440,w:b.x-k.meer-440,y:616});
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
  function fels(p,alt) {
    const k=G.L.kor, h=k.loch;
    // Perspektivischer Durchgang: nur die Mitte der Öffnung liegt in der Spielebene.
    const dx=p.x-h.x;
    if(Math.abs(dx)<55 && p.y-96<h.y-149+dx*.13) {
      p.y=h.y-149+dx*.13+96; p.vy=Math.max(0,p.vy); p.flug=p.dash=0;
    }
    if ((alt<h.x)!==(p.x<h.x) && p.y>h.y+147) {
      p.x=alt; p.vx=p.dash=p.flug=0;
    }
    const nass=k.wasser.find(q=>q.pool && p.x>=q.x && p.x<q.x+q.w && p.y>q.y);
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
  function zoom() { return 1+.28*sat(2-Math.abs(G.P[0].x-G.L.kor.loch.x)/600); }

  // ---------- Bepflanzung: gemalte Bäume, Felsen und Kleinteile, abhängig von der Landschaft ----------
  const GRUEN = {
    strand: [['kpin0','kpin1','kpin2','kpin3','kbaum0','kolive0'], ['kmacc0','kkakt0','krosm0','kolea0','kholz0','kmoewe0','kolea1','kholz1']],
    wald: [['kschw0','kschw1','kschw0','kpin2','kschw1','kfels0','kschw0','kfels1'], ['kmacc0','karnika0','kzapf0','kmark0','kfinger0','kblum0','kfels4','kmacc1']],
    hoch: [['kschw1','kblock1','kbonsai0','kturm0','kschw0','kfels0'], ['kmann0','kechse0','karnika0','kmark0','kfels2','kbonsai0','kfinger0']],
    tal: [['kschw0','kpin3','kblock2','kschw1','kolive1','kfels1'], ['kolea0','kblum0','kfels5','kmacc0','kechse0','kolea1']],
    kueste: [['kpin1','kblock3','kpin2','kbaum0','kstein0','kpin0'], ['kkakt0','krosm0','kmoewe0','kolea0','kmann0','kmacc1','kkakt0']]
  };
  const GROSS = { kturm: .8, kblock: .95, kbonsai: 1.25, kfels: 1.25, kstein: .8 };
  const setz = (c,q) => { const m=q.n.length-1; put(c,q.n.slice(0,m),q.x,q.y,+q.n[m],q.s,q.f); };
  function pflanzen(b) {
    const k=b.kor, H=x=>b.H[Math.round(x/10)];
    for(const q of k.teile) {
      if(['rutsche','strom','becken','bogen','insel','kugel'].includes(q.art)) continue;
      const ort=q.x<k.berg?'strand':q.x<k.bavella?'wald':q.x<k.fluss?'hoch':q.x<k.meer?'tal':'kueste', [gross,klein]=GRUEN[ort];
      let n=0; const frei=x=>Math.abs(x-k.loch.x)>640 && Math.abs(x-b.goalX)>760;
      for(let x=q.x+70+hash(q.x)*60; x<q.x+q.w-60; x+=ort==='wald'?170+hash(x)*150:260+hash(x)*250) {
        const v=gross[Math.floor(hash(x+3)*gross.length)], g=GROSS[v.slice(0,-1)]||1;
        if(frei(x) && (q.w>300 || hash(x+5)<.4)) k.wald.push({n:v,x,y:H(x)+7,s:g*(.78+hash(x+1)*.42),f:hash(x+2)<.5?-1:1,g:1,o:n++});
      }
      for(let x=q.x+58+hash(q.x+4)*80; x<q.x+q.w-50; x+=150+hash(x+9)*210) {
        const v=klein[Math.floor(hash(x+3)*klein.length)];
        if(frei(x) && !v.startsWith('kholz') || q.art==='sand' && frei(x)) k.wald.push({n:v,x,y:H(x)+5,s:.86+hash(x+1)*.3,f:hash(x+2)<.5 && v!=='kmark0'?-1:1});
      }
    }
    k.wald.sort((p,q)=>(q.g||0)-(p.g||0));
  }

  // ---------- Boden: jedes Stück einmal malen, dann als Bild behalten ----------
  const GRUND = {sand:'sand', pfad:'grass', wurzel:'grass'};
  let bilder = new Map(), bilderL = null;
  function malen(L,q) {
    const {x,y,w,art:a}=q, S=L.S; let alt=y;
    const boden=i=>{const h=S[Math.round((x+i)/10)]; return alt=h===h && h!==undefined && Math.abs(h-alt)<60 ? h : alt;};
    const pts=[]; for(let i=0;i<=w;i+=10) pts.push(x+i,boden(i));
    const ys=pts.filter((_,i)=>i&1), mn=Math.min(...ys), mx=Math.max(...ys), mat=GRUND[a], rund=['insel','kugel','fels','kalk','platte'].includes(a) && w<600;
    const tief=a==='insel'?190:rund?Math.min(390,w*1.17):0, top=mn-70, bot=rund?mx+tief+70:mx+560;
    const cv=mk((w+140)*RS,(bot-top)*RS), c=cv.getContext('2d'); c.scale(RS,RS); c.translate(70-x,-top);
    const rand=new Path2D(); for(let i=0;i<pts.length;i+=2) rand.lineTo(pts[i],pts[i+1]);
    const p=new Path2D(rand), gy=X=>{const g=L.sicht(X); return g===Infinity||X<0?null:g;};
    if(mat) {
      p.lineTo(x+w,bot+40); p.lineTo(x,bot+40); p.closePath();
      const sm=[]; for(let X=x-80;X<=x+w+80;X+=40) { let s=0,n=0; for(let d=-260;d<=260;d+=40) {const h=S[clamp(Math.round((X+d)/10),0,S.length-1)]; if(h===h && Math.abs(h-y)<400) {s+=h;n++;}} sm.push(X,n?s/n:y); }
      ground(c,mat,p,rand,pts,bot,x,w,gy,sm);
    } else {
      const ye=pts[pts.length-1], links=!rund && gy(x-14)!==null, rechts=!rund && gy(x+w+14)!==null;
      if(rund) {
        p.bezierCurveTo(x+w+42,ye+59,x+w+12,ye+tief-18,x+w*.58,mx+tief);
        p.bezierCurveTo(x-22,mx+tief+16,x-34,y+54,x,y);
      } else { p.lineTo(x+w,bot+40); p.lineTo(x,bot+40); p.closePath(); }
      const nass=['rutsche','strom','becken'].includes(a), tex=a==='kalk'?'kalk':nass?'grau':a==='insel'||a==='kugel'||hash(x)>.3?'granit':'grau';
      c.lineJoin='round';
      if(rund) { c.strokeStyle=INK; c.lineWidth=6.5; c.stroke(p); }
      c.fillStyle=pattern(c,tex); c.fill(p); c.save(); c.clip(p);
      // Schattensichel rechts unten wie bei den gemalten Blöcken, nach unten dunkler
      if(rund) for(const [d,al] of [[1,.20],[.5,.24]]) { const s=new Path2D(); s.rect(x-400,top-200,w+800,bot-top+500); s.addPath(p,new DOMMatrix([1,0,0,1,-w*.13*d-8,-tief*.13*d-8])); c.fillStyle=`rgba(62,36,84,${al})`; c.fill(s,'evenodd'); }
      c.fillStyle=lg(c,0,mn+(rund?tief*.35:60),0,bot,'rgba(44,28,74,0)',nass?'rgba(16,58,96,.75)':'rgba(44,28,74,.62)'); c.fillRect(x-60,mn,w+120,bot-mn);
      c.strokeStyle=a==='kalk'?'rgba(255,250,226,.8)':'rgba(255,226,186,.62)'; c.lineWidth=30; c.stroke(rand); c.strokeStyle='#fff0d4'; c.lineWidth=11; c.stroke(rand);
      c.restore();
      c.strokeStyle=INK; c.lineWidth=5; c.lineCap='round'; const k=new Path2D(rand);
      if(!rund) { if(!links) {k.moveTo(x,y);k.lineTo(x,bot);} if(!rechts) {k.moveTo(x+w,ye);k.lineTo(x+w,bot);} } c.stroke(k);
      if(!nass && a!=='insel') { // einzelne Grasbüschel auf dem Fels
        const I=new Path2D(), U=GRAS.map(()=>new Path2D());
        for(let i=0;i*70<w-40;i++) { const X=x+30+i*70+hash(i+x)*34; if(X>x+w-24 || hash(i*3+x)<.45) continue; const Y=pts[2*Math.round((X-x)/10)+1]+5;
          for(let j=0;j<7;j++) { const h=9+hash(i*7+j)*15, b=(j-3)*3.4; halm(I,X+j*3.2,Y,h+3.4,3.7,b); halm(U[2+j%4],X+j*3.2,Y,h,2.4,b); } }
        c.fillStyle='#143a14'; c.fill(I); U.forEach((u,i)=>{c.fillStyle=GRAS[i];c.fill(u);});
      }
    }
    return {cv,top,x:x-70,w:w+140,h:bot-top,bot,rand,tief:mat?MAT[mat].deep:rund?null:'#33305a'};
  }
  function stein(c,L,q,t) {
    if(bilderL!==L) { bilder.clear(); bilderL=L; }
    let b=bilder.get(q); if(b) bilder.delete(q); else b=malen(L,q);
    bilder.set(q,b); if(bilder.size>9) bilder.delete(bilder.keys().next().value);
    c.drawImage(b.cv,b.x,b.top,b.w,b.h);
    if(b.tief && b.bot<G.cam.y+VH) { c.fillStyle=b.tief; c.fillRect(q.x,b.bot-2,q.w+.5,G.cam.y+VH-b.bot+20); }
    if(q.art==='rutsche'||q.art==='strom') { // Wasserfilm, der über den Fels schießt
      c.lineCap='butt'; for(const [col,w] of [['#1290b4',34],['#35cfc8',25],['#a4f3df',11]]) {c.strokeStyle=col;c.lineWidth=w;c.stroke(b.rand);}
      c.lineCap='round'; c.strokeStyle='#fff'; c.lineWidth=5; c.setLineDash([35,62,12,27]); c.lineDashOffset=-t*420; c.stroke(b.rand);
      c.save(); c.translate(0,12); c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=3.4; c.setLineDash([18,74,40,51]); c.lineDashOffset=-t*330; c.stroke(b.rand); c.restore(); c.setLineDash([]);
    }
  }

  const SEE4 = ['#a4f3df','#35cfc8','#1290b4','#0b4f7a'];
  function boden(c,L,x0,x1,t) {
    const k=L.kor,h=k.loch, da=(q,r=0)=>q.x+q.w>x0-r && q.x<x1+r;
    // Meer und Becken hinter den Felsen, damit zwischen ihnen keine Kanten zu sehen sind
    for(const q of k.wasser) if(!q.pool && da(q,80)) { c.fillStyle=lg(c,0,q.y,0,q.y+430,...SEE4); c.fillRect(q.x-260,q.y+5,q.w+520,700); }
    if(h.x>x0-1000 && h.x<x1+1000) {
      put(c,'kturm',h.x-560,h.y+300,0,1.28); put(c,'kturm',h.x+575,h.y+300,0,1.1,-1);
      for(const f of [pattern(c,'granit'),'rgba(44,28,74,.62)']) { c.fillStyle=f; c.fillRect(h.x-470,h.y+270,960,700); } put(c,'ktrou',h.x,h.y);
    }
    for(const q of k.teile) if(q.art==='kugel' && q.x>x0-500 && q.x<x1+400) {
      const f=hash(q.x)<.5?-1:1; put(c,'kblock',q.x+q.w*(f>0?.86:.14),q.y+196,hash(q.x+1)<.5?0:2,1.12,f);
    }
    for(const q of k.wald) if(q.x>x0-300 && q.x<x1+300) setz(c,q);
    for(const q of k.bruecken) if(da(q,20)) { const s=q.w/760; put(c,'kbruecke',q.x+q.w/2,q.y+486*s,0,s); }
    for(const q of G.near) if(q.granit) {
      const s=(q.w+14)/266; c.save(); c.translate(q.x+q.w/2,q.y+q.sl*q.w/2); c.rotate(Math.atan(q.sl)); put(c,'kblock',0,241*s,3,s); c.restore();
    }
    for(const q of k.teile) if(q.art!=='bogen' && da(q,80)) stein(c,L,q,t);
    if(G.fr%5===0) { const q=k.teile.find(q=>q.x>x1+80 && q.x<x1+760 && q.art!=='bogen' && !bilder.has(q)); if(q) bilder.set(q,malen(L,q)); }      // nächstes Stück vorab malen, damit nichts ruckelt
  }
  function wasser(c,L,t) {
    for(const q of L.kor.wasser) {
      const {x,y,w,fall}=q, a=Math.max(x,G.cam.x-30), e=Math.min(x+w,G.cam.x+VW+30);
      if(a>=e) continue;
      if(fall) { // Wasserfall ins tiefe Becken
        const o=y-fall+58, br=92; c.fillStyle=lg(c,x,0,x+br,0,'#1290b4','#35cfc8','#a4f3df','#35cfc8');
        const p=new Path2D(); p.moveTo(x-6,o); p.quadraticCurveTo(x+br*.8,o-4,x+br,o+60); p.lineTo(x+br+8,y+16); p.lineTo(x-6,y+16); p.closePath(); c.fill(p); c.strokeStyle=INK; c.lineWidth=3.5; c.stroke(p);
        c.save(); c.clip(p); for(let i=0;i<13;i++) {const u=x+4+i*8,v=o-90+((t*560+i*137)%(fall+130)); ln(c,i%3?'rgba(255,255,255,.85)':'#1290b4',i%3?5:4,u,v,u+3,v+46+hash(i)*50);} c.restore();
        for(let i=0;i<7;i++) { c.fillStyle='#fff'; dot(c,x+i*18-4,y+8+Math.sin(t*7+i*2)*4,17+4*Math.sin(t*5+i),11); }
      }
      c.globalAlpha=q.hell?.4:1; const p=new Path2D(), l=i=>y+4*Math.sin(t*2.6+i/24)+2*Math.cos(t*3.4-i/11);
      for(let i=a;i<=e+7;i+=8) p.lineTo(Math.min(i,e),l(Math.min(i,e)));
      const f=new Path2D(p); f.lineTo(e,y+700); f.lineTo(a,y+700); f.closePath();
      c.fillStyle=lg(c,0,y,0,y+430,'rgba(120,236,222,.62)','rgba(40,198,204,.78)','rgba(18,144,180,.9)','rgba(11,79,122,.97)'); c.fill(f);
      c.strokeStyle='rgba(255,255,255,.95)'; c.lineWidth=4.5; c.stroke(p);
      for(let i=Math.floor(a/64);i*64<e;i++) { const X=i*64+hash(i)*40, W=9+9*Math.sin(t*1.8+i); if(X-W<a || X+W>e) continue; c.fillStyle='rgba(255,255,255,.6)'; dot(c,X,y+20+hash(i+2)*80,W,2); }
      c.globalAlpha=1;
    }
  }
  function himmel(c,cam,W,H,t) { // ziehende Wolken vor dem Bergpanorama
    const k=G.L.kor, a=sat((cam.x-k.berg)/1400)*sat((k.meer-cam.x)/1400); if(a<=0) return;
    c.save(); c.globalAlpha=a*.95; for(let i=0;i<4;i++) { const L=W+560, x=((i*427+t*(7+i*2)-cam.x*.05)%L+L)%L-280; put(c,'kwolke',x,H*(.08+hash(i+3)*.16),[1,3,2,0][i],.62+hash(i)*.3); } c.restore();
  }
  function karte(c,Q) {
    Q({who:'piet',x:402,y:596,an:'top'},1.45); Q({who:'matti',x:628,y:600,an:'run'},1.5);
  }
  return {bauen,rutschen,fels,ton,zoom,himmel,boden,wasser,karte};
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
    put(c,'keinst',e.x,e.y-50,0,.98); if(e.zu) return;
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
