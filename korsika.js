// Vom Sand zur Bocca di Bavella. Alle begehbaren Silhouetten stammen aus Bau.H.
const Korsika = (() => {
  function bauen(b) {
    const k = b.kor = { teile: [], fahnen: [], wasser: [], bruecken: [], wald: [] };
    b.mat = 'sand';
    const ort = (name, hot = false) => b.zone({ mode: 'foot', bg: 'atl1', name, hot });
    function platte(dx, h, w, sl) {
      b.plat(dx,h,w,'unsichtbar',{sl,granit:true});
      b.row(dx+40,h+64,4,(w-80)/3,-sl);
    }
    function weg(w, up = 0, art = 'fels', buckel = 0) {
      const x = b.x, y = b.y, q = { x, y, w, art };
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
      if (nass) k.wasser.push({ x, w:l, y:Math.max(y,b.y)+16 });
      weg(w, 0, art, art === 'kugel' ? 45 : Math.min(w * .09, 19));
    }
    function rast(art = 'fels', optional = false) {
      if (!optional || stufe() < 2) k.fahnen.push(b.x + 180);
      weg(440, 0, art);
    }
    ort('Palombaggia');
    b.hug(360,64,6).crate(780);
    weg(1050,0,'sand');
    for (const [i,h] of [56,85,-50,95,64,-40,110,80,100].entries()) {
      sprung(50+i*10,h, [220,310,180][i%3], i===4 || i===5 ? 'kalk':'fels',true);
      if (i===2) { b.ent('wisp',410); weg(720,40,'sand'); }
      if (i===6) b.item(-80,145);
      if (i===5) platte(-174,142,176,-.12);
    }
    k.berg = b.x;
    ort('Forêt de l’Ospédale');
    rast('pfad');
    // Unterschiedliche Kehren, Wurzelstufen und ausgesetzte Grate.
    const kehren = [
      [840,180, 62,86,52], [620,155, 95,104,75,60], [940,235, 65,-36,116],
      [510,110, 82,98,112,65,84], [820,230, 46,95,-42,90],
      [760,212, 85,103,112], [450,135, 80,92,55,106],
      [690,170, 105,-45,72,114,80], [480,150, 100,98,94,105]
    ];
    for (const [i,[w,h,...stufen]] of kehren.entries()) {
      if (i===5) ort('Aiguilles de Bavella',true);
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
    ort('Trou de la Bombe',true);
    for (const h of [104,90,112]) sprung(120,h,190);
    weg(230);
    // Die Öffnung liegt quer zum Weg. Der Durchtritt erfolgt in der Mitte des Sprungs.
    k.loch = { x:b.x+85, y:b.y-174 };
    b.gap(170,'void').item(-85,185);
    weg(480);
    k.fluss = b.x;
    ort('La Solenzara');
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
    ort('Porto-Vecchio');
    rast('sand');
    for (let i=0;i<19;i++) {
      const h = [12,35,0,45,20,60,10,26,0,42,18,28,66,34,8,50,100,170,245][i];
      sprung(70+10*i,h+b.y-600,[190,240,160,300,210][i%5],'insel',true);
      if (i===8) rast('insel',true);
    }
    k.granit = b.x;
    ort('Les rochers de Santa Giulia',true);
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
        k.wasser.push({x,y:y+39,w:230,pool:true});
        b.ent('spalte',115,0,{raus:[x+345,y]});
        weg(230,0,'becken'); b.step(94); weg(280);
      }
    }
    weg(1400,b.y-600,'platte');
    b.hug(140,72,7,64).goal(710);
    weg(2800,0,'sand');
    for (const q of k.teile) {
      if (['rutsche','strom','becken','bogen','insel','kugel'].includes(q.art)) continue;
      const berg = q.x > k.berg && q.x < k.fluss;
      for(let x=q.x+80;x<q.x+q.w;x+=berg?140:320) {
        if(Math.abs(x-k.loch.x)<630 || hash(x) > (berg ? 1-.86*(x-k.berg)/(k.fluss-k.berg) : .46)) continue;
        k.wald.push({x, y:b.H[x/10], s:.65+hash(x+1)*.86, berg});
      }
    }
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

  function pinie(c,x,y,s,berg) {
    c.save(); c.translate(x,y); c.scale(s,s);
    const a=hash(x)*90-45;
    for(const [col,d] of [[INK,23],['#865445',15],['#c28354',4]]) {
      ln(c,col,d,0,12,a,-136,a*.6,-215,a*1.6,-298);
      ln(c,col,d*.55,a,-138,a-60,-186,a-78,-220);
      ln(c,col,d*.6,a*.6,-210,a+63,-248,a+75,-270);
    }
    const kronen=[[a-78,-225,61],[a+80,-266,68],[a*1.6,-312,berg?68:112]];
    if (berg) kronen.push([a*1.6,-358,44],[a+34,-173,52]);
    kronen.push([-34,0,66],[45,-4,54]);
    for(const [u,v,r] of kronen) {
      const col=berg?'#1e6357':'#448449';
      toon(c,[[el(u,v,r,32),col],[el(u-17,v-17,r*.65,32),col],[el(u+26,v-12,r*.54,28),col]],3);
      c.fillStyle=berg?'#4b9656':'#87bd49'; dot(c,u-18,v-25,r*.65,21,-.14); dot(c,u+26,v-18,r*.44,18);
      c.fillStyle='#cee775'; dot(c,u-31,v-37,r*.25,6,-.25);
    }
    c.restore();
  }

  function himmel(c,cam,w,h,t) {
    const k=G.L.kor, gipfel=sat((600-cam.gy)/6200), land=sat(Math.min(cam.x-k.berg+2600,k.meer-cam.x)/2400);
    c.fillStyle=lg(c,0,0,0,h,'#349ce2','#a5eaff','#ffefc0'); c.fillRect(0,0,w,h);
    const sonne=w*.78;
    glow(c,sonne,h*.22,180,'#fff2b5',.84);
    c.fillStyle='#fff9ce'; dot(c,sonne,h*.22,47);
    for(let i=0;i<6;i++) {
      const x=(i*529+4000-(cam.x*.06+t*8)%(w+500))%(w+500)-250, y=h*(.12+hash(i)*.27+gipfel*.2);
      c.fillStyle='#ffffffb0'; dot(c,x,y,126,17); dot(c,x-30,y-17,54,30); dot(c,x+25,y-13,41,23);
    }
    for (let j=0;j<3;j++) {
      const dx=cam.x*[.09,.18,.38][j], step=[220,132,90][j];
      const base=h*(.54+j*.043+land*(.02+j*.072)+gipfel*.14);
      for(let i=Math.floor(dx/step)-3;i<(dx+w)/step+3;i++) {
        const x=i*step-dx, y=base-(.17+.83*hash(i+34*j))*(land?[310,356,146][j]*land+78:78);
        const a=step*(.5+hash(i)*.45),b=base+24;
        c.fillStyle=['#94b7da','#73859f','#347670'][j];
        c.fill(pl(x-step*2,b,x-a,y+58,x-16,y,x+8,y-6,x+a*.5,y+48,x+step*1.7,b));
        if(j===1 && land>.2) {
          c.fillStyle='#d9b8a0'; c.fill(pl(x-a,y+58,x-16,y,x+8,y-6,x-24,y+72,x-19,y+48,x-66,y+138));
          c.fillStyle='#536482'; c.fill(pl(x+8,y-6,x+a*.5,y+48,x+a,b,x-8,b,x+30,y+103,x+11,y+113));
        }
        if(j===2) {
          c.fillStyle='#54976c'; for(let u=-4;u<=4;u++) dot(c,x+u*12,y+Math.abs(u)*10,20,17+12*hash(i+u));
        }
      }
      c.fillStyle=lg(c,0,base,0,h,['#94b7da','#73859f','#347670'][j],'#244965'); c.fillRect(0,base,w,h);
    }
    const y=h*(.56+.58*land);
    c.fillStyle=lg(c,0,y,0,h,'#118fbf','#40dfd9','#a8f3da','#ffe1a3'); c.fillRect(0,y,w,h-y);
    for(let i=0;i<95;i++) {
      const x=(hash(i)*w+w-(cam.x*.28+t*14)%w)%w,v=y+hash(i+12)*h*.38;
      ln(c,'#eeffff91',2,x,v,x+18+14*Math.cos(i+t),v);
    }
    if (land<.6) {
      const x=w*.55-cam.x*.08%1100;
      for(let u=x;u<w;u+=1100) {
        toon(c,[[pl(u-32,y+30,u+30,y+30,u+18,y+41,u-19,y+41),'#d06a51'],[pl(u,y-54,u+2,y+24,u-33,y+24),'#fff9dd']],1.7);
      }
    }
  }

  function tor(c,x,y,s=1) {
    c.save(); c.translate(x,y); c.scale(s,s);
    const turm=pa('M220 310L356 -63L418 -105L465 -338L510 -390Q514 -550 612 -575L694 -580L746 -536L768 -412L830 -461L902 -382L1110 366Z');
    toon(c,[[turm,lg(c,505,-440,760,50,'#c59479','#826269','#414359')]],6);
    c.fillStyle='#efc49a'; c.fill(pa('M355 -60L419 -106L465 -339L510 -390Q514 -545 612 -575L556 -424L569 -337L530 -237L539 -353L495 -305L461 -94Z'));
    c.fillStyle='#503e50'; c.fill(pa('M677 -553L712 -450L665 -420L712 -296L656 -177L679 -300L636 -400Z'));
    const p=pa('M-570 470L-520 -120L-432 -190L-394 -324Q-352 -379 -298 -334L-239 -221L-206 -323Q-166 -425 -92 -370L-32 -304L31 -244L112 -221L218 -100L265 3L318 53L404 412Z');
    const o=pa('M-152 -49Q-147 -177 -58 -166L54 -152L139 -92Q184 -50 145 48L89 140Q24 179 -67 145L-150 83Z');
    p.addPath(o);
    c.fillStyle=lg(c,-200,-348,60,264,'#ffdfa5','#d09270','#785460','#514056'); c.fill(p,'evenodd');
    c.strokeStyle=INK;c.lineWidth=8;c.stroke(p);
    c.save(); c.clip(p,'evenodd');
    c.fillStyle='#6b454e'; c.fill(pa('M-232 -322L-239 -60L-330 165L-289 -34L-339 -8L-312 -129L-340 -230L-275 -126Z M31 -244L133 -116L183 -32L170 105L235 39L335 279L368 12Z'));
    c.strokeStyle='#553748';c.lineWidth=53;c.stroke(o);
    c.translate(-9,-16);c.strokeStyle='#f6bc83';c.lineWidth=22;c.stroke(o);
    for(let i=0;i<140;i++) { c.fillStyle=i%2?'#ffffff32':'#22153238'; dot(c,hash(i)*760-440,hash(i+3)*660-350,3+hash(i+7)*9,5,.88); }
    c.restore();
    ln(c,'#573d47',7,-150,-349,-114,-282,-130,-222,-95,-181);
    ln(c,'#593e50',8,246,79,197,135,205,224,132,292);
    c.restore();
  }

  function bruecke(c,q) {
    c.save(); c.translate(q.x+q.w/2,q.y); c.scale(q.w/760,q.hinten?1.32:1);
    const p=pa('M-380 0H380V520H276V334Q266 114 0 56Q-266 114 -276 334V520H-380Z');
    toon(c,[[p,lg(c,0,0,0,390,'#d7c19a','#817168','#535060')]],5);
    c.clip(p);
    for(let i=0;i<19;i++) {
      ln(c,'#5946556b',3,-380,i*28,380,i*28);
      for(let x=-380+35*(i%2);x<380;x+=70) ln(c,'#5946556b',3,x,i*28,x,i*28+28);
    }
    for(const d of [-1,1]) {
      c.scale(d,1);
      const a=pa('M0 56Q266 114 276 334V530'); c.strokeStyle='#efd7ab'; c.lineWidth=74;c.stroke(a);
      for(let i=0;i<13;i++) { const u=i/13,x=532*u-256*u*u,y=56+116*u+162*u*u; ln(c,'#84695e',3,x,y,x+36*u,y-36*(1-u)); }
    }
    ln(c,'#ffe7b5',18,-380,8,380,8); c.restore();
  }

  function stein(c,L,q,t) {
    const {x,y,w,art:a}=q, sand=a==='sand', kalk=a==='kalk', rund=['insel','kugel','fels'].includes(a);
    const boden=i=>L.H[(x+i)/10], ende=boden(w);
    const p=new Path2D(); p.moveTo(x,y);
    for(let i=10;i<=w;i+=10) p.lineTo(x+i,boden(i));
    const rand=new Path2D(p);
    const tief=a==='insel'?158:rund?Math.min(390,w*1.17):Math.max(0,ende-y)+920;
    if(rund) {
      if(a!=='insel') toon(c,[[el(x+w*.5,y+tief*1.4,w*.49,tief*.65,-.08),'#896764']],5);
      p.bezierCurveTo(x+w+45,y+59,x+w+14,y+tief-18,x+w*.58,y+tief);
      p.bezierCurveTo(x-25,y+tief+20,x-36,y+54,x,y);
    } else {p.lineTo(x+w,y+tief);p.lineTo(x,y+tief);p.closePath();}
    const farben=sand?['#fff2ae','#f3be6c','#bf7360']:kalk?['#fff7dd','#e5cbaa','#876f67']:a==='wurzel'?['#ce8c54','#935039','#532d38']:hash(x)>.54?['#ffe4b2','#c78e70','#704854']:['#f5dabd','#b0a097','#655669'];
    toon(c,[[p,lg(c,x,y-20,x+w*.20,y+Math.min(tief,410),...farben)]],4);
    c.save(); c.clip(p);
    if(kalk || a==='wurzel') for(let i=1;i<23;i++) ln(c,i%2?'#95705b99':'#fff3cf',5+hash(i)*10,x,y+18*i,x+w*.6,y+19*i-18,x+w,y+19*i-16);
    if(!sand && !kalk && a!=='insel' && hash(x+9)>.45) {
      c.fillStyle='#38264044'; c.fill(pl(x-45,y+60,x+w*.26,y+tief*.68,x+w*.67,y+tief*.7,x+w*.84,y+tief*.38,x+w*.82,y+tief*.46,x+w+40,y+21,x+w+60,y+tief+40,x-60,y+tief+40));
      const u=x+w*(.23+hash(x)*.52);
      c.fillStyle='#533c4b'; c.fill(pl(u,y-16,u+8,y+52,u-21,y+94,u+12,y+73,u+34,y+156,u-5,y+106,u-58,y+134,u-9,y+52));
    }
    for(let i=0;i<w/5;i++) {
      const dx=Math.floor(hash(i+x)*w/10)*10;
      c.fillStyle=i%2?'#45324635':'#fff6d862'; dot(c,x+dx,boden(dx)+12+hash(i+x+13)*200,2+hash(i+3)*6,2+hash(i)*3,.3);
    }
    c.strokeStyle=a==='pfad'?'#86ac48':'#fff0c1'; c.lineWidth=a==='pfad'?34:13;c.stroke(rand);
    c.restore();
    c.strokeStyle=INK;c.lineWidth=4;c.stroke(rand);
    if(a==='rutsche'||a==='strom') {
      c.strokeStyle='#34dfe5b0';c.lineWidth=24;c.stroke(rand);
      c.setLineDash([35,62,12,27]); c.lineDashOffset=-t*260;c.strokeStyle='#edffff';c.lineWidth=5;c.stroke(rand);c.setLineDash([]);
    }
  }

  function boden(c,L,x0,x1,t) {
    const k=L.kor,h=k.loch;
    if(x1>k.meer && x0<k.granit) {
      // Flachwasser und Sand zwischen den Granitkuppen.
      c.fillStyle=lg(c,0,610,0,780,'#11bfc899','#94e8dc','#ffe6ab');
      c.fillRect(Math.max(k.meer,x0),610,Math.min(x1,k.granit)-Math.max(k.meer,x0),900);
      for(let x=Math.floor(x0/65)*65;x<x1;x+=65) {
        c.fillStyle='#fff9';dot(c,x,718+hash(x)*116,14+6*Math.cos(t+x),3);
      }
    }
    if(h.x>x0-1120 && h.x<x1+620) {
      c.fillStyle=lg(c,h.x,h.y-170,h.x,h.y+170,'#55bcff','#e1ffff');
      dot(c,h.x,h.y,182,185);
      c.fillStyle='#ffffffbe'; dot(c,h.x+70,h.y+80,95,16); dot(c,h.x+76,h.y+64,46,26);
      tor(c,h.x,h.y);
    }
    // Die massiven, aufeinanderliegenden Granitblöcke hinter den begehbaren Kuppen.
    if(x1>k.granit) for(const q of k.teile) {
      if(q.x<x0-500 || q.x>x1+400 || q.art!=='kugel') continue;
      c.save(); c.translate(q.x+q.w*.5,q.y+225); c.rotate((hash(q.x)-.5)*.62);
      const farbe=lg(c,-132,-100,184,120,'#ffe0ab','#bc866e','#6b505b');
      toon(c,[[el(0,200,215,164),'#7a5661'],[el(-91,-2,149,164,-.3),farbe],[el(120,12,126,185,.32),farbe]],5);
      ln(c,'#fff0c47a',13,-209,-60,-179,-99,-150,-117);
      c.fillStyle='#563d4d'; c.fill(pl(112,-153,94,-37,148,5,109,-41));
      c.restore();
    }
    for(const q of k.wald) if(q.x>x0-260 && q.x<x1+260) pinie(c,q.x,q.y,q.s,q.berg);
    for(const q of k.bruecken) if(q.x+q.w>x0 && q.x<x1) bruecke(c,q);
    for(const q of G.near) if(q.granit) {
      toon(c,[[el(q.x+q.w*.64,q.y+125,66,108,.25),lg(c,q.x+22,q.y,q.x+182,q.y+54,"#e8c297","#8e6358","#624754")]],4);
      c.save();c.translate(q.x,q.y);c.transform(1,q.sl,0,1,0,0);
      const w=q.w, p=new Path2D();
      p.moveTo(0,0);p.lineTo(w,0);p.quadraticCurveTo(w+16,36,w-32,49);
      p.lineTo(28,66);p.quadraticCurveTo(-16,37,0,0);
      toon(c,[[p,lg(c,0,0,0,64,'#ffe3ab','#c38869','#735160')]],5);
      ln(c,'#fff4ce',6,6,6,w-9,6); ln(c,'#724854',4,w*.35,0,w*.41,29,w*.38,59);
      c.restore();
    }
    for(const q of k.teile) if(q.art!=='bogen' && q.x+q.w>x0-80 && q.x<x1+80) stein(c,L,q,t);
  }
  function wasser(c,L,t) {
    for(const q of L.kor.wasser) {
      const {x,y,w,fall}=q;
      if(x+w<G.cam.x-40 || x>G.cam.x+VW+40) continue;
      if(fall) {
        c.fillStyle='#84f6ffaf'; c.fillRect(x,y-fall+55,52,fall);
        for(let i=0;i<12;i++) {const u=x+i*4,v=y-((t*470+i*69)%(fall-60));ln(c,'#edffff',3,u,v,u,v+40);}
      }
      const p=new Path2D();
      for(let i=-16;i<=w+16;i+=4) p.lineTo(x+i,y+4*Math.sin(t*3+i/24)+2*Math.cos(t*4-i/11));
      c.strokeStyle='#efffff';c.lineWidth=5;c.stroke(p);
      p.lineTo(x+w+16,y+640);p.lineTo(x-16,y+640);
      c.fillStyle=lg(c,x,y,x,y+190,'#35e4e6a8','#1189b3ba','#05678e99');c.fill(p);
      for(let i=0;i<w/16;i++) {
        c.fillStyle='#fff9';dot(c,x+hash(i)*w,y+9+hash(i+2)*64,8+6*Math.cos(t*4+i),1.6);
      }
      for(let i=0;i<14;i++){c.fillStyle='#e6ffffbd';dot(c,x+(i%2?w:0)+Math.sin(i)*17,y+Math.sin(i+t*4)*6,7,4);}
    }
  }
  function karte(c,Q) {
    tor(c,426,262,.6); pinie(c,118,555,1.05,true);
    toon(c,[[el(470,650,610,182),'#d9a079']],6);
    Q({who:'piet',x:414,y:329,an:'top'},1.28); Q({who:'matti',x:700,y:494,an:'run'},1.36);
    c.save();c.translate(48,44);
    toon(c,[[rr(0,0,195,126,5),'white']],4);
    c.fillStyle='#12121b';
    c.fill(pa('M76 105L84 86L70 85Q64 84 68 76L64 72L67 67L58 65L70 48Q72 14 104 13Q152 15 134 63L125 73L135 96L111 114Z M132 49L155 38L148 52L161 71L139 62L134 80Z'));
    ln(c,'white',9,66,39,100,48,140,45);ln(c,'white',3,74,54,83,56);
    c.strokeStyle='#fff';c.lineWidth=3;c.stroke(el(111,73,6,9)); c.restore();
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
    if(e.zu) return;
    for(let i=0;i<12;i++) {const y=e.y-(i*37+t*70)%182;c.strokeStyle='#fff';c.lineWidth=3;c.stroke(el(e.x+Math.sin(i+t)*26,y,4+i%6));}
    if(G.P.some(p=>Math.abs(p.x-e.x)<185)) schrift(c,'↓ Tauchen',e.x,e.y-174,32,'#fff');
  }
};

// Wie ein normales Requisit verfügbar, auch für Ergebnis, Rekorde und HUD.
function kastanie() {
  const im=mk(192,192), c=im.getContext('2d');
  c.scale(3,3);
  const n=pa('M31 5C33 14 57 16 58 39C60 65 6 65 6 40Q5 25 23 16Z');
  toon(c,[[n,lg(c,21,17,40,56,'#ffb255','#be5324','#64212a')]],4);
  c.save();c.clip(n);
  c.fillStyle='#ffce80';dot(c,34,59,31,13,-.1);
  ln(c,'#fff6bb',5,15,34,18,29,25,24);c.restore();
  toon(c,[[pa('M32 13Q39 -1 55 6Q49 21 32 13Z'),'#8fc537']],2);
  return {im,s:[null,0,0,192,192],p:{w:60,h:60,ox:30,oy:30}};
}

// Eine Bache mit zwei Frischlingen flieht in die Macchia.
E.rotte={
  u(e,dt) {
    if(!e.flucht && G.P.some(p=>!p.bub && Math.abs(e.x-p.x)<350)) e.flucht=true;
    if(!e.flucht) return;
    e.x+=dt*421; e.y=G.L.raw(e.x);
    if(e.x>e.busch) e.dead=1;
  },
  d(c,e,t) {
    for(let i=0;i<3;i++) {
      const x=e.x-i*97, y=G.L.raw(x);
      const ph=e.flucht?t*20+i*2:t*2, schritt=e.flucht?Math.sin(ph):0;
      c.save(); c.globalAlpha=sat((e.busch-e.x)/70);c.translate(x,y); c.scale(i ? .51 : .85,i ? .51 : .85);
      const fell=i?'#bb6b30':'#674151';
      for(let j=0;j<4;j++) {
        const u=(j<2?-37:30)+j%2*9, v=(j%2?1:-1)*schritt;
        ln(c,INK,13,u,-30,u+v*15,-4-Math.max(0,v)*10);
      }
      c.translate(0,e.flucht ? -6*Math.abs(schritt) : Math.sin(ph)*2);
      ln(c,INK,5,-48,-44,-66,-56,-69,-49);
      toon(c,[[el(-5,-44,55,33,-.11),fell],[pl(23,-69,20,-90,45,-71,62,-57,79,-31,51,-19,20,-23),fell],[el(75,-30,10,12,-.4),'#f29582']],4);
      if(i) for(let j=0;j<3;j++) ln(c,'#ffdc8a',5,-44,-55+j*9,-19,-60+j*9,12,-58+j*9);
      toon(c,[[el(48,-52,7),'white'],[el(50,-52,4),INK],[el(78,-31,2,4),INK]],1);
      c.restore();
    }
  }
};
