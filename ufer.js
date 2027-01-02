// Übergänge in Weltkoordinaten. Alle Oberkanten verwenden dieselben Höhen wie der Laufweg.
const Ufer = (() => {
  const farben = {
    sand: ['#ffedbe','#e9b879','#ae6b43','#663f36'], mud: ['#e5d6b8','#ad957a','#7f6a54','#483946'],
    grass: ['#ebbf89','#ba8157','#834c38','#432639'], steg: ['#f5cb91','#bf8754','#764933','#412b30'],
    asche: ['#b2aba9','#69636b','#423e4c','#221d31'], lava: ['#ffae5d','#77605b','#48343b','#261c2b'],
    pflaster: ['#e6d6bc','#a99583','#766359','#433843'], grau: ['#fff0ce','#d3ac94','#887181','#463956'],
    bogen: ['#fff','#e4d8ff','#b5a4ea','#8f7dd0']
  };
  farben.famara = ['#ffd98a','#e0913a','#a85a38','#6b3a35']; farben.spiegel = ['#f3d9b4','#c79a78','#8a6a78','#5d4a6b'];
  farben.tplatz = ['#fff0c8','#e0b87c','#a8713f','#6e452a']; farben.tmarmor = ['#fff6ef','#dcc3bd','#96767c','#5c4450'];
  farben.promenade = farben.pflaster;

  // Zwei Beläge greifen wie abgelagerte Schichten ineinander: gewellte, klare Kante statt einer weichen Überblendung.
  function mischen(c, x, y, d, r, gleich) {      // gleich: beide Beläge haben denselben Unterbau, keine dunkle Naht
    const p=new Path2D(), h=i=>hash(x+i*7)-.5; p.moveTo(x+d*5000,y-3000); p.lineTo(x,y-3000); p.lineTo(x,y-40);
    p.lineTo(x-d*r*.35,y+4);
    for(let i=0,Y=y+4,X=x-d*r*.35; Y<y+2000; i++) {
      const s=44+60*(h(i)+.5), n=x+d*(r*(.62*((i%2)?1:-1)*(.55+h(i+30)*.9)+.12)+Math.min(90,i*13));
      p.bezierCurveTo(X,Y+s*.45,n,Y+s*.55,n,Y+s); X=n; Y+=s;
    }
    p.lineTo(x+d*5000,y+2000); p.closePath();
    const cv=mk(c.canvas.width,c.canvas.height), m=cv.getContext('2d'); m.setTransform(c.getTransform());
    m.fillStyle='#000'; m.fill(p); m.globalCompositeOperation='destination-out'; m.lineWidth=3; m.strokeStyle='#0006'; m.stroke(p);
    c.save(); if(!gleich) { c.globalCompositeOperation='source-atop'; c.strokeStyle='rgba(43,21,53,.30)'; c.lineWidth=15; c.stroke(p); c.strokeStyle='rgba(43,21,53,.55)'; c.lineWidth=5; c.stroke(p); }
    c.globalCompositeOperation='destination-in'; c.resetTransform(); c.drawImage(cv,0,0); c.restore();
  }

  function kies(c,x,y,r,F) {
    c.fillStyle = 'rgba(40,22,44,.26)'; dot(c,x+1,y+r*.24,r*1.12,r*.45);
    c.fillStyle = F[2]; dot(c,x,y,r,r*.61,-.18);
    c.fillStyle = F[1]; dot(c,x-r*.08,y-r*.12,r*.84,r*.42,-.22);
    c.fillStyle = F[0]; dot(c,x-r*.29,y-r*.31,r*.36,r*.12,-.32);
  }

  function streuen(c, x, gy, a, b) {
    if (!farben[a] || !farben[b] || a === 'promenade' || b === 'promenade') return;
    for (let i=0; i<29; i++) {
      const n=x+i*19, u=hash(n), X=x+(u-.5)*158, y=gy(X);
      if (!Number.isFinite(y) || (a==='steg' && X<x) || (b==='steg' && X>x)) continue;
      const r=1.6+hash(n+3)*6;
      kies(c,X,y+r+5+hash(n+1)**2*85,r,farben[hash(n+2)<u ? a : b]);
    }
  }

  // Die Talseite der Kante ist lokal immer rechts. Die Sohle wächst erst unterhalb der Absprungstelle.
  // Die Wand besteht aus demselben Erdreich wie der Boden: gleiche Textur, gleiche Lage, gleiche Schichten.
  // Deshalb gibt es an der Landseite keine Naht. Nach außen wird sie nur dunkler und bröckelt ab.
  const randBilder = new Map(), WR = 1.5;
  function erdreich(c, m, x, y, d, x0, x1, H) {
    const M=MAT[m];
    // Die Erdschichten hängen wie im Boden an der geglätteten Geländehöhe, nicht an der Spitze einer Rampe.
    const S=G.L.S, h0=S[clamp(Math.round((x-d*20)/ST),0,S.length-1)]; let s=0, n=0;
    for(let k=-260;k<=260;k+=40) { const h=S[clamp(Math.round((x-d*20+k)/ST),0,S.length-1)]; if(h===h && !(Math.abs(h-h0)>600)) { s+=h; n++; } }
    const ys=n ? s/n : y;
    c.save(); c.scale(d,1); c.translate(-x,-y);      // ab hier Weltkoordinaten, damit das Muster anschließt
    const a=Math.min(x+d*x0,x+d*x1), w=x1-x0, e=a+w;
    c.fillStyle=M.deep; c.fillRect(a,y,w,H); c.fillStyle=pattern(c,m); c.fillRect(a,y,w,H);
    if(!M.wand) {
      const lage=(t,f1,h1,h2,farbe) => {
        c.beginPath(); c.moveTo(a,y+H);
        for(let X=a; X<=e+20; X+=20) c.lineTo(X,ys+t+Math.sin(X*f1+t)*h1+(h2 ? Math.sin(X*.031+t*2)*h2 : 0));
        c.lineTo(e+20,y+H); c.closePath(); c.fillStyle=farbe; c.fill();
      };
      for(const [t,al] of [[64,.20],[128,.22],[196,.26],[264,.36]]) lage(t,.013,11,6,`rgba(${M.sh},${al})`);
      for(const [t,al] of [[300,.3],[340,.45],[380,.6],[420,1]]) lage(t,.011,9,0,al<1 ? `rgba(${hex(M.deep)},${al})` : M.deep);
    }
    c.restore();
  }
  function wand(m, breite, nass, seed, tief, x, y, d) {
    const F=farben[m] || farben.grau, r=i=>hash(seed+i*13), B=breite, H=1280, mauer=m==='pflaster'||m==='promenade';
    const cv=mk((112+B+8)*WR,(H+6)*WR), c=cv.getContext('2d');
    c.scale(WR,WR); c.translate(112,6);
    c.lineJoin=c.lineCap='round';
    const strand=nass==='see', oben=new Path2D();
    oben.moveTo(-42,2);
    oben.bezierCurveTo(-14,-1,0,-1,5,6);
    const rand=new Path2D(oben);
    let z=6, randX=5;
    const lagen=[];
    for (let i=0; z<H; i++) {
      const h=i===0 ? 24 : Math.round(32+r(i)*64), f=sat((z+h)/(strand?240:162));
      const X=6+(B-6)*f*(.36+.6*r(i+12)), Y=z+h;
      if (strand) {
        rand.bezierCurveTo(randX+(X-randX)*.12,z+h*.38,X-3,Y-h*.26,X,Y);
      } else {
        const a=randX+(X-randX)*.6, b=Math.max(6,X-6-r(i+3)*7);
        rand.quadraticCurveTo(randX+6,z+h*.12,a,z+h*.42);
        rand.bezierCurveTo(X+6,z+h*.8,X+4,Y-5,b,Y);
        lagen.push({x:b,y:Y,h,i}); randX=b;
      }
      if (strand) randX=X;
      z=Y;
    }
    const p=new Path2D(rand);
    p.lineTo(-112,z); p.lineTo(-112,7); p.closePath();
    c.save(); c.clip(p);
    erdreich(c,m,x,y,d,-112,B+8,H);
    // Abgebrochene Schichten an der Außenseite: kurze Schattenfugen mit Lichtkante, nach innen auslaufend.
    for(const {x,y,h,i} of lagen) {
      const a=6+22*r(21+i), dy=(r(i+34)-.5)*h*.3, fuge=(q,w,v)=>{
        c.strokeStyle=lg(c,-a,0,x,0,q+'0)',q+v+')'); c.lineWidth=w; };
      const l=new Path2D(); l.moveTo(-a,y+dy); l.bezierCurveTo(-a*.3,y+dy-8,x*.5,y-4,x+3,y-3);
      fuge('rgba(38,18,40,',9,'.22'); c.stroke(l); fuge('rgba(38,18,40,',2.4,'.7'); c.stroke(l);
      c.save(); c.translate(0,4); fuge('rgba(255,245,215,',2.6,mauer?'.18':'.34'); c.stroke(l); c.restore();
    }
    c.fillStyle=lg(c,-34,0,Math.max(26,B*.8),0,'#2b153500','#2b153516','#2b15354a'); c.fill(p);
    c.strokeStyle='rgba(43,21,53,.20)'; c.lineWidth=22; c.stroke(rand);
    c.strokeStyle='rgba(255,235,191,.26)'; c.lineWidth=8; c.stroke(rand);
    if(!mauer) for(let i=0; i<26; i++) {
      const y=14+Math.pow(r(i+190),1.5)*330;
      kies(c,-20+r(i+103)*(26+B*.4),y,1+r(i+402)*3.4,F);
    }
    if(nass) {      // unter Wasser schimmert nur der äußerste Saum
      c.save(); c.beginPath(); c.rect(-112,nass==='see' ? 5 : nass,B+130,H); c.clip();
      c.strokeStyle='#3fb7c226'; c.lineWidth=34; c.stroke(rand); c.strokeStyle='#8feaf033'; c.lineWidth=13; c.stroke(rand);
      c.restore();
    }
    c.restore();
    c.strokeStyle=INK; c.lineWidth=4; c.stroke(rand);
    c.lineWidth=3.5; c.stroke(oben);
    // Landseite: die Schichten des Bodens folgen dem Gelände, darum ein kurzer weicher Übergang in gleichfarbiges Erdreich.
    c.globalCompositeOperation='destination-in';
    c.fillStyle=lg(c,-44,0,-6,0,'#0000','#0008','#000');
    c.fillRect(-112,-6,cv.width,cv.height);
    // Der gemalte Belag (Gras, Gehweg, heller Sand) läuft bis an die Kante durch; die Wand beginnt erst darunter.
    const belag={grass:34,pflaster:25,promenade:25,sand:15,asche:22,lava:20,mud:18}[m] || 0;
    if(belag) { c.globalCompositeOperation='destination-out'; c.fillStyle=lg(c,0,belag-5,0,belag+7,'#000','#0000'); c.fillRect(-112,-6,111,belag+13); }
    return cv;
  }
  // Der Steg endet nicht in Erde, sondern an seinem letzten Pfosten.
  function pfosten(c, x, y, d) {
    c.save(); c.translate(x,y); c.scale(d,1);
    if(G.id!=='tha') { c.fillStyle=lg(c,0,14,0,494,'#123f5c','#0b3f62'); c.fillRect(-26,14,20,480); }
    c.fillStyle=INK; c.fillRect(-9.4,12,22.8,486); c.fillStyle='#b07c49'; c.fillRect(-7,12,18,484);
    c.fillStyle=d>0 ? '#d3a068' : '#8a5a34'; c.fillRect(-7,12,6,484); c.fillStyle=d>0 ? '#8a5a34' : '#d3a068'; c.fillRect(6,12,5,484);
    toon(c,[[rr(-22,-1,40,19,4),'#c79a66']],3); c.fillStyle='rgba(255,240,205,.5)'; c.fillRect(-20,1,36,4);
    c.restore();
  }

  function kante(c, x,y,d,w,m,nass,t, tief=MAT[m]?.deep || '#33305a') {
    if (!Number.isFinite(y) || !farben[m]) return;
    if (m==='steg') { pfosten(c,x,y,d); if(nass) spritzer(c,x,y,d,12,nass==='see'?4:nass,t,Math.floor(x/10)); return; }
    const b=Math.max(12,Math.min(nass==='see'?146:76,Math.floor(w*.28)));
    const seed=Math.floor(x/10), key=[seed,m,b,nass,d,Math.round(y)].join('/');
    let cv=randBilder.get(key);
    if(!cv) {
      cv=wand(m,b,nass,seed,tief,x,y,d); randBilder.set(key,cv);
      if(randBilder.size>14) randBilder.delete(randBilder.keys().next().value);
    }
    c.save(); c.translate(x,y); c.scale(d,1);
    c.drawImage(cv,-112,-6,cv.width/WR,cv.height/WR);
    c.restore();
    if(nass) spritzer(c,x,y,d,0,nass==='see'?4:nass,t,seed);
  }
  function spritzer(c,x,y,d,dx,h,t,seed) {
    c.save(); c.translate(x,y); c.scale(d,1);
    const a=Math.sin(t*2.9+seed)*4;
    for(let i=0;i<5;i++){
      c.fillStyle=i%2?'#ffffffbd':'#affffbe6';
      dot(c,dx+5+i*4+a,h+1.5*Math.sin(t*4+i),6+.8*a,2+i%3);
    }
    c.restore();
  }

  // Kurze Lichtkante, auch auf schrägen Absprungrampen. Sie läuft zur Landseite aus und greift nicht um die Ecke.
  function lippe(c,L,x,y,d,m) {
    const p=new Path2D(), ton=m==='bogen'?'#ddd5ff':m==='lava'||m==='asche'?'#ff9b35':'#ffdc99';
    for(let i=4; i>0; i--) {
      const X=x-d*i*ST, Y=L.sicht(X);
      if(Number.isFinite(Y) && Math.abs(Y-y)<i*ST) p.lineTo(X,Y);
    }
    p.lineTo(x+2*d,y);
    c.save(); c.lineJoin=c.lineCap='round';
    for(const [col,w] of [[INK,6],[ton,3]]) {
      const q=`rgba(${hex(col)},`; c.strokeStyle=lg(c,x-42*d,0,x-14*d,0,q+'0)',q+'1)'); c.lineWidth=w; c.stroke(p);
    }
    c.restore();
  }
  // Becken sind gemauert: oben eine glatte Randplatte mit Nase, darunter Fliesen oder (stein) die Quader einer Kaimauer.
  const mauern = {};
  function mauer(stein) {
    if (mauern[stein]) return mauern[stein];
    const W=72, H=560, cv=mk((W+20)*WR,(H+10)*WR), c=cv.getContext('2d'), F=stein ? ['#f6e3b6','#dcbd88','#b98f5c','#8a6540'] : ['#c9f6fa','#6fd6e8','#33abd0','#1f80b4'];
    c.scale(WR,WR); c.translate(W,6); c.save(); c.beginPath(); c.rect(-W+12,0,W-12,H+4); c.clip(); c.fillStyle=F[2]; c.fillRect(-W,14,W,H);
    const a=stein ? 36 : 18, b=stein ? 30 : 18;
    for(let r=0; r*b<H; r++) for(let i=-1; i*a<W+a; i++) {
      const x=-W+i*a+(stein && r%2 ? a/2 : 0), y=18+r*b, h=hash(r*31+i*7+(stein?5:0)), dunkel=!stein && r<2;
      c.fillStyle=dunkel ? ['#1f6fb8','#2f8fd4'][(r+i)&1] : F[1]; const q=rr(x+1.2,y+1.2,a-2.4,b-2.4,stein?5:3); c.fill(q); if(!dunkel) { c.fillStyle=`rgba(${hex(h>.5?F[0]:F[2])},${Math.abs(h-.5)*(stein ? 1 : 1.3)})`; c.fill(q); }
      c.fillStyle='rgba(255,255,255,.28)'; c.fill(rr(x+4,y+3.4,a-11,2.6,1.3));
    }
    c.fillStyle=lg(c,0,90,0,H,'rgba(14,60,110,0)',stein ? 'rgba(20,70,110,.75)' : 'rgba(12,66,128,.8)'); c.fillRect(-W,14,W,H);      // nach unten nimmt das Wasser Licht weg
    c.fillStyle=lg(c,-22,0,0,0,'rgba(20,40,80,0)','rgba(20,40,80,.26)'); c.fillRect(-22,14,22,H); c.fillStyle='rgba(20,30,60,.3)'; c.fillRect(-W,17,W,9);
    c.restore(); ln(c,INK,4,0,14,0,H); ln(c,INK,3,-W+12,16,-W+12,H);
    toon(c,[[rr(-W+14,-3,W-4,21,8),stein ? '#f0d9a8' : '#fbfdff']],3.6); c.fillStyle=stein ? 'rgba(138,94,50,.34)' : 'rgba(70,130,180,.3)'; c.fill(rr(-W+18,9,W-12,6.5,3)); c.fillStyle='rgba(255,255,255,.85)'; c.fill(rr(-W+22,.4,W-22,3.4,1.7));
    return mauern[stein]=cv;
  }
  function beckenrand(c,x,y,d,stein,wasser,t) {
    const cv=mauer(stein); c.save(); c.translate(x,y); c.scale(d,1); c.drawImage(cv,-72,-6,cv.width/WR,cv.height/WR); c.restore(); spritzer(c,x,y,d,2,wasser,t,Math.floor(x/10));
  }
  function spalte(c,L,g,t) {
    const w=g.x1-g.x0;
    for (const [rand,d] of [[g.x0,1],[g.x1,-1]]) {
      const i=Math.round(rand/ST), x=i*ST, m=L.M[i-d], y=L.S[i];
      if (m==='cloud') continue; // eigener gewölbter Abschluss in wolken()
      if (m==='tmarmor') { c.save(); c.translate(x-d*26,y-3); c.scale(d,1); put(c,g.schoko?'tkschoko':'tkbad',0,0); c.restore(); continue; } // gemauerter Beckenrand
      if (g.pool && m!=='steg') { beckenrand(c,x,y,d,g.pool-1,Math.max(3,g.yb+g.sp-y),t); continue; }
      kante(c,x,y,d,w,m,g.kind==='water'?Math.max(3,g.yb+g.sp-y):0,t);
      lippe(c,L,x,y,d,m);
    }
  }
  // Senkrechte Absätze sind Teil des durchgehenden Profils und haben keinen Lückeneintrag.
  // Wie in hoehe() und chunk() liegt ihre Wand genau zwischen zwei Höhenwerten.
  function stufen(c,L,x0,x1,t) {
    if(!L.stufen) {
      L.stufen=[];
      for(let i=1;i<L.S.length;i++) {
        const a=L.S[i-1], b=L.S[i], h=Math.abs(a-b);
        if(!(h>24) || L.M[i]==='sea' || L.M[i-1]==='sea') continue;
        const x=(i-.5)*ST;
        if(L.raum.some(r=>x>r.ox && x<r.ox+r.bw)) continue; // Innenwände gehören zum Bunkerbild.
        L.stufen.push({x,y:Math.min(a,b),d:a<b?1:-1,m:L.M[a<b?i-1:i],h});
      }
    }
    for(const {x,y,d,m,h} of L.stufen) if(x>x0-112 && x<x1+112) {
      c.save(); c.beginPath(); c.rect(x-112,y-6,224,h+6); c.clip();
      kante(c,x,y,d,Math.min(96,h*.55),m,0,t);
      c.restore();
      lippe(c,L,x,y,d,m);
    }
  }
  function kueste(c,L,x0,x1,t) {
    if(!L.ufer) {
      L.ufer=[];
      for(let i=2;i<L.M.length;i++) {
        const a=L.M[i-1], b=L.M[i];
        if ((a==='sea')===(b==='sea')) continue;
        const d=a==='sea'?-1:1, j=d===1?i-1:i;
        L.ufer.push({x:j*ST,y:L.S[j],m:L.M[j],d});
      }
    }
    for (const q of L.ufer) if(q.x>x0-160 && q.x<x1+160) {
      kante(c,q.x,q.y,q.d,550,q.m,L.lavasee?0:'see',t);
      lippe(c,L,q.x,q.y,q.d,q.m);
    }
  }
  return { mischen, streuen, kante, lippe, spalte, stufen, kueste };
})();
