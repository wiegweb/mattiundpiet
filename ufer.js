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
  farben.promenade = farben.pflaster;

  // Die rechte Textur liegt im Überlappungsbereich auf einer eigenen Ebene.
  function mischen(c, x, y, d, r) {
    c.save();
    c.globalCompositeOperation = 'destination-in';
    const k = (hash(x) > .5 ? 1 : -1) * r / 18;
    c.fillStyle = lg(c, x - d*r, y-k, x + d*r, y+k, '#0000','#0002','#0008','#000e','#000');
    c.fillRect(x-5000, y-3000, 10000, 6000);
    c.restore();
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
  const randBilder = new Map();
  function wand(m, breite, nass, seed, tief) {
    const F=farben[m] || farben.grau, r=i=>hash(seed+i*13), B=breite, H=1280;
    const cv=mk(112+B+8,H+6), c=cv.getContext('2d');
    c.translate(112,6);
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
    c.fillStyle=m==='sand' ? lg(c,0,0,0,485,F[0],F[1],F[2],F[3],tief) : lg(c,0,0,0,485,F[1],F[2],F[2],F[3],tief);
    c.fillRect(-112,0,B+128,H);
    // Felskanten mit überhängenden Schichten, schmalen Lichtkanten und einzelnen Bruchlinien.
    for(const {x,y,h,i} of lagen) {
      const a=15+65*r(21+i), dy=(r(i+34)-.5)*h*.55;
      const l=new Path2D(); l.moveTo(-a,y+dy);
      l.bezierCurveTo(-a*.4,y+dy-12,x-24,y-6,x+2,y-14);
      l.lineTo(x+14,y+16); l.lineTo(x-14,y+8); l.lineTo(-a*.55,y+dy+4);
      c.fillStyle='rgba(36,21,45,.28)'; c.fill(l);
      ln(c,'#301e3f99',2.4,-a,y+dy,-a*.5,y+dy-3,x-11,y-6,x+1,y-2);
      ln(c,'#fff5d755',3,-a*.37,y+dy+4,x-8,y+3);
      if (i%2) ln(c,'#42264177',2.5,-a*.41,y+dy-3,-a*.27,y-h*.28,-a*.3,y-h*.57,-a*.1,y-h*.73);
    }
    c.fillStyle=lg(c,-20,0,B,0,'#2b153500','#2b153524','#2b15356e'); c.fill(p);
    c.strokeStyle='rgba(255,235,191,.30)'; c.lineWidth=8; c.stroke(rand);
    for(let i=0; i<55; i++) {
      const y=6+Math.pow(r(i+190),1.7)*360;
      kies(c,-72+r(i+103)*94,y,1+r(i+402)*4,F);
    }
    c.fillStyle=lg(c,0,85,0,550,tief+'00',tief+'33',tief+'cc'); c.fill(p);
    if(nass) {
      const y=nass==='see' ? 5 : nass;
      c.fillStyle=lg(c,0,y,0,y+415,'#98fff441','#228c9f96','#145e7ac9','#132e52ee'); for(let k=0;k<9;k++){ c.globalAlpha=(k+1)/9*.8; const x=-26+k*4; c.fillRect(x,y,k===8?B+40:4,H); } c.globalAlpha=1;      // unter Wasser nur die freie Wand, nicht das Erdreich
      for(let j=0;j<7;j++) { c.fillStyle='#cefefa59'; dot(c,r(314+j)*B*.56,y+8+r(j+150)*120,6+r(j+235)*19,1.8); }
    }
    c.restore();
    c.strokeStyle=nass ? '#1e3a5ce0' : INK; c.lineWidth=4; c.stroke(rand);
    c.strokeStyle=INK; c.lineWidth=3.5; c.stroke(oben);
    // An der Landseite bleibt die vorhandene Textur sichtbar.
    c.globalCompositeOperation='destination-in';
    c.fillStyle=lg(c,-30,0,-4,0,'#0000','#0006','#000');
    c.fillRect(-112,-6,cv.width,cv.height);
    return cv;
  }

  function kante(c, x,y,d,w,m,nass,t, tief=MAT[m]?.deep || '#33305a') {
    if (!Number.isFinite(y) || !farben[m]) return;
    const b=Math.max(12,Math.min(nass==='see'?146:76,Math.floor(w*.28)));
    const seed=Math.floor(x/10), key=[seed,m,b,nass,tief].join('/');
    let cv=randBilder.get(key);
    if(!cv) {
      cv=wand(m,b,nass,seed,tief); randBilder.set(key,cv);
      if(randBilder.size>14) randBilder.delete(randBilder.keys().next().value);
    }
    c.save(); c.translate(x,y); c.scale(d,1);
    c.drawImage(cv,-112,-6);
    if(nass) {
      const h=nass==='see'?4:nass, a=Math.sin(t*2.9+seed)*4;
      for(let i=0;i<5;i++){
        c.fillStyle=i%2?'#ffffffbd':'#affffbe6';
        dot(c,5+i*4+a,h+1.5*Math.sin(t*4+i),6+.8*a,2+i%3);
      }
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
  function spalte(c,L,g,t) {
    const w=g.x1-g.x0;
    for (const [rand,d] of [[g.x0,1],[g.x1,-1]]) {
      const i=Math.round(rand/ST), x=i*ST, m=L.M[i-d], y=L.S[i];
      if (m==='cloud') continue; // eigener gewölbter Abschluss in wolken()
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
