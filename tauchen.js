// Weltkoordinaten beziehen sich hier auf die Mitte des Kopfes.
BONUS.kor = { name:'Tauchen', bonus:1, dive:true, item:'kastanie', build(b) {
  b.zone({mode:'dive',bg:'kor1'}).goal(12600).flat(15200);
} };
const Tauchen = (() => {
  const tempo=150, spiegel=155, maxLuft=8, fuellzeit=2.5;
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
  function grund(x) {
    let y=680-24*Math.sin(x/172)-17*Math.cos(x/78);
    for(const [a,h,r] of [[2300,210,310],[3330,293,360],[4240,135,125],[5130,301,290],[5830,125,155],[6540,360,240],[7080,173,162],[7460,170,170],[7860,335,220],[8350,175,160],[9060,155,250],[9830,155,160],[10260,163,160],[10800,252,360],[11450,181,173],[11940,190,160],[12800,310,470]]) {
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
    for(const x of [2720,3720,5620,6680,8060,10170,11480]) L.tiere.push({x,y:grund(x)-32,art:'rot'});
    // An der Decke sitzende Igel zwingen zum aktiven Abtauchen.
    for(const x of [4400,5590,7040,8220,9890,10255,11430,11950])
      L.tiere.push({x,y:dach(x)+17,art:'igel'});
    for(const [x,y,a] of [[2730,365,119],[3590,312,91],[4860,424,133],[6400,254,45],[7280,561,26],[8660,352,118],[10040,571,33],[11700,575,35]]) L.tiere.push({x,y,a,art:'fisch'});
    // Muränen lauern hinter Felsen, schauen heraus und schnappen im festen Takt zu
    for(const x of [2060,4760,8900,10620]) L.tiere.push({art:'mur',wx:x,wy:grund(x)-62,x,y:grund(x)-62,v:0});
    for(let i=0;i<36;i++) for(let j=0;j<5;j++) {
      const x=460+i*343+hash(j)*150;
      L.schwarm.push({x,y:lerp(Math.max(208,dach(x)+30),grund(x)-45,.23+.5*hash(i))+j*6,f:i%2?1:-1,v:18});
    }
    for(let x=420;x<L.goalX;x+=114) {
      const y=clamp(347+143*Math.sin(x/290),Math.max(201,dach(x)+63),grund(x)-95);
      if(!L.tiere.some(o=>Math.abs(x-o.x)<86)) L.stars.push({x,y});
    }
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
    const vor=q.oben; q.oben=p.y-29*SIZE[p.who] < welle(p.x,G.t); if(q.oben!==vor) q.seit=G.t;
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
    for(const o of L.tiere) { if(o.a) o.dy=o.a*Math.sin(G.time*2+o.x); if(o.art==='mur') { const u=(G.time+o.wx*.01)%3.4; o.v=u<1.7?0:u<2.3?3:u<2.9?2:1; o.x=o.wx-[70,170,195,140][o.v]; } }
    for(const s of L.schwarm) {
      if(s.x<cx-70 || s.x>cx+VW+160) continue;
      if(G.P.some(p=>Math.hypot(s.x-p.x,s.y-p.y)<148)) s.v=266;
      s.x+=dt*s.f*s.v; s.v=lerp(s.v,18,dt*1.6);
    }
    for(const p of G.P) {
      const q=p.tauch, a=p.pad, dx=a.r-a.l, dy=a.d-a.j, v=360/Math.max(1,Math.hypot(dx,dy));
      p.inv-=dt; p.hurt=Math.max(0,p.hurt-dt);
      q.zug+=dt*(q.luft===0?3:dx||dy?13:6);
      const k=1-Math.exp(-10*dt);
      p.vx=lerp(p.vx,v*dx,k); p.vy=lerp(p.vy,v*dy,k);
      p.x=clamp(p.x+(tempo+p.vx)*dt,cx+130,cx+VW-55);
      // Strömung führt am gewölbten Fels entlang, ohne am linken Bildrand festzustecken.
      const oben=Math.max(spiegel-7,dach(p.x)+36,dach(p.x-68)+24,dach(p.x+21)+26);
      const unten=Math.min(grund(p.x)-38,grund(p.x-73)-35,grund(p.x+18)-30);
      const y=p.y+p.vy*dt;
      p.y=clamp(y,oben,unten);
      if(y!==p.y) p.vy=0;
      atmen(p,dt);
      for(const o of L.tiere) if(Math.hypot((o.x-p.x+24)*.77,o.y+(o.dy||0)-p.y)<(o.a?48:44)) {
        if(hurt(p,-1,KLEIN)) {p.vy=0; p.vx=-88; G.parts.length=0;}
      }
      for(const s of L.stars) if(!s.got && Math.hypot(s.x-p.x,s.y-p.y)<51) {
        s.got=true; addStars(p,1); Sound.play('star');
      }
    }
    if(!L.hinweis && G.P.some(p=>p.x>8730)) { L.hinweis=true; UI.hint('Jetzt tief Luft holen!'); }
    const aus=G.P.some(p=>p.hp<=0);
    if(aus || G.P.every(p=>p.x>=L.goalX)) {
      G.st='win'; G.winT=0; Sound.loop(0,500);
      L.erfolg=!aus;
      if(!aus) {
        const d=Save.d; d.bank+=G.stars; d.bonus.kor.s=Math.max(d.bonus.kor.s,G.stars); Save.put(); Sound.play('win');
      }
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
  function schwimmer(c,p) {
    const q=p.tauch, n=haltung(p);
    c.save(); if(p.inv>0 && Math.floor(G.t*10)%2) c.globalAlpha=.54;
    put(c,p.who==='matti'?'tm':'tp',p.x,p.y+(q.oben?4*Math.sin(G.t*3.2+p.x*.01):0),n,SIZE[p.who]*.98,1,n<8?clamp(p.vy/900,-.12,.12):0);
    c.restore();
  }

  const DEKO=['krot0','kgras0','kalge0','kschwamm0','kgras1','kanker0','krot1','kgras0','kamph0','kalge0','kfass0','kgras1','ksaeul0','krot0'];
  function panorama(c,im,cx,v,y0,h) { // jedes zweite Bild gespiegelt: ohne Naht wiederholt, langsamer als der Vordergrund
    const w=h*im.width/im.height; for(let i=Math.floor(cx*v/w), x=cx*(1-v)+i*w; x<cx+VW; i++, x+=w) { c.save(); if(i&1) { c.translate(2*x+w,0); c.scale(-1,1); } c.drawImage(im,x-.5,y0,w+1,h); c.restore(); }
  }
  function riff(c,cx,t) {
    const end=cx+VW;
    c.save(); c.beginPath(); c.rect(cx,0,VW,spiegel+20); c.clip(); { const im=IMG.b_kor1, h=330; if(im) panorama(c,im,cx,.12,spiegel-h*.525,h); } c.restore();
    const grotte=cx<11330 && end>10370;
    if(grotte) { // Luftkammer: Rückwand, Kristalle und Simse; die Decke davor gehört zum Fels der Überhänge
      put(c,'kgrotte',10850,spiegel+14); glow(c,10850,80,260,'#fff2a0',.45);
      put(c,'kkris',10552,spiegel+16,3,.95); put(c,'kkris',11150,spiegel+16,4,.95); put(c,'kkris',10672,spiegel+14,0,.62); put(c,'kkris',11035,spiegel+14,0,.7,-1); put(c,'kkris',10745,spiegel+12,5,.42);
    }
    c.save(); { const p=new Path2D(); for(let x=cx;x<end+10;x+=8) p.lineTo(x,welle(x,t)); const u=new Path2D(p); p.lineTo(end+10,VH);p.lineTo(cx,VH); p.closePath(); c.clip(p);
      if(IMG.b_kor4) panorama(c,IMG.b_kor4,cx,.35,spiegel-6,VH-spiegel+10); else { c.fillStyle='#1290b4'; c.fillRect(cx,0,VW,VH); }
      for(let i=Math.floor(cx*.5/190)-2;i<end/190-cx*.5/190+2;i++) { // Lichtstrahlen
        const u=cx*.5+i*190+54*Math.sin(t*.7+i); c.fillStyle=lg(c,0,155,0,600,'rgba(255,255,225,.24)','rgba(255,255,225,0)'); c.fill(pl(u,150,u+46,150,u-60,640,u-270,640));
      }
      if(grotte) { for(let i=0;i<5;i++) { const w=70+i*32; c.fillStyle=lg(c,0,spiegel,0,540-i*20,'rgba(255,220,110,.17)','rgba(255,220,110,0)'); c.fill(pl(10850-w,spiegel,10850+w,spiegel,10850+w*1.7,560,10850-w*1.7,560)); } }
      c.restore(); c.strokeStyle='#fff';c.lineWidth=6;c.stroke(u); c.save(); c.translate(0,9); c.strokeStyle='rgba(255,255,255,.4)'; c.lineWidth=3; c.stroke(u); }
    c.restore();
    if(end>12200) { put(c,'kpin',12930,80,1,.95); put(c,'kblock',12860,430,2,1.6); put(c,'kblock',13290,700,1,1.6); }
    // Fels und Sand folgen genau den Rändern, an denen die Taucher anstoßen
    for(const oben of [true,false]) {
      const fn=oben?decke:grund, r=new Path2D(); let etwas=!oben;
      for(let x=Math.floor(cx/8)*8-16;x<end+24;x+=8) { const y=fn(x); r.lineTo(x,y); if(y>0) etwas=true; }
      if(!etwas) continue; const linie=new Path2D(r), rand=oben?-60:VH+30; r.lineTo(end+30,rand); r.lineTo(cx-30,rand); r.closePath();
      c.save(); c.clip(r); c.fillStyle=pattern(c,'kfels'); c.fillRect(cx-10,-60,VW+20,VH+90);
      c.fillStyle=oben?lg(c,0,0,0,420,'rgba(14,24,70,.72)','rgba(14,40,90,.12)'):lg(c,0,330,0,VH,'rgba(14,40,90,0)','rgba(14,40,90,.45)'); c.fillRect(cx-10,-60,VW+20,VH+90);
      if(!oben) { const s=new Path2D(), k=new Path2D(); for(let x=Math.floor(cx/12)*12-24;x<end+30;x+=12) { const y=652+9*Math.sin(x/90)+5*Math.sin(x/37); s.lineTo(x,y); k.lineTo(x,y); } s.lineTo(end+40,VH+40); s.lineTo(cx-40,VH+40); s.closePath(); c.fillStyle=pattern(c,'ksand'); c.fill(s); c.fillStyle='rgba(30,130,170,.30)'; c.fill(s); c.strokeStyle=INK; c.lineWidth=4; c.stroke(k); c.save(); c.translate(0,7); c.strokeStyle='rgba(255,246,200,.75)'; c.lineWidth=9; c.stroke(k); c.restore(); }
      c.strokeStyle=oben?'rgba(20,24,72,.5)':'rgba(150,232,240,.5)'; c.lineWidth=oben?34:18; c.stroke(linie); c.restore();
      c.lineJoin='round'; c.lineWidth=5.5; c.strokeStyle=INK; c.stroke(linie);
      if(oben) for(let i=Math.floor(cx/130)-1;i<(end+60)/130;i++) { const x=i*130+hash(i)*70, y=dach(x); if(y<60) continue; const n=['kgras0','krot1','kgras1'][Math.floor(hash(i+4)*3)]; c.save(); c.translate(x,y-7); c.scale(1,-1); put(c,n.slice(0,-1),0,0,+n.at(-1),.5+hash(i+2)*.25,1,.1*Math.sin(t*1.4+i)); c.restore(); }
    }
    if(grotte) { put(c,'kkris',10612,28,1,.62); put(c,'kkris',11085,30,2,.6); put(c,'kkris',10530,64,1,.42); put(c,'kkris',11172,62,1,.45,-1); }
    for(let i=Math.floor(cx/118)-1;i<(end+90)/118;i++) { // Riff
      const x=i*118+hash(i)*60, y=grund(x), n=DEKO[Math.floor(hash(i+7)*DEKO.length)], schief=Math.abs(grund(x+40)-grund(x-40)); if(hash(i+3)<.2) continue;
      const weich=n.startsWith('kgras'), k=schief>34&&!weich?'kgras0':n; put(c,k.slice(0,-1),x,y+(schief>34?12:7),+k.at(-1),.78+hash(i+1)*.35,hash(i+5)<.5?-1:1,weich?.07*Math.sin(t*1.5+i):0);
    }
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
      else if(o.art==='mur') { put(c,'kmur',o.wx-22+(o.v===2?0:3*Math.sin(G.t*4)),o.wy,o.v,1,-1); put(c,'kigelfels',o.wx+46,grund(o.wx+46)+20,0,1.5); }
      else put(c,'krot',o.x,o.y+42,1,.86);
    }
    for(const s of L.stars) if(!s.got && sichtbar(s)) put(c,'star',s.x,s.y,Math.floor(G.t*11+s.x*.023)%12,.82);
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
    if(G.st==='win') schrift(c,L.erfolg?'Geschafft!  +'+G.stars+' ★':'Zurück ans Ufer',cx+VW/2,340,65,'#ffe14a');
    c.restore();
  }
  return {start,aufraeumen,schritt,bild};
})();
