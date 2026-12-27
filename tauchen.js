// Weltkoordinaten beziehen sich hier auf die Mitte des Kopfes.
BONUS.kor = { name:'Tauchen', bonus:1, dive:true, item:'kastanie', build(b) {
  b.zone({mode:'dive',bg:'atl1'}).goal(12600).flat(15200);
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
    return x>10460 && x<11240 ? 52+13*Math.cos(x/53) : -80;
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
    q.oben=p.y-29*SIZE[p.who] < welle(p.x,G.t);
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
    for(const o of L.tiere) if(o.a) o.dy=o.a*Math.sin(G.time*2+o.x);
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

  function schwimmer(c,p) {
    const m=p.who==='matti', q=p.tauch, farbe=m?'#ffd633':'#97edff', hose=m?'#14c8cb':'#46c957';
    const haut='#ffb77a', tritt=Math.sin(q.zug), ziel=G.st==='win' && G.L.erfolg;
    c.save(); c.translate(p.x,p.y); c.scale(SIZE[p.who],SIZE[p.who]);
    if(p.inv>0 && Math.floor(G.t*10)%2) c.globalAlpha=.54;
    c.save();
    c.rotate(p.hurt>0?-.75:q.oben||ziel?-.96:q.luft===0?.34:clamp(p.vy/620,-.55,.55));
    for(const f of [-1,1]) {
      c.save(); c.translate(-51,4+4*f); c.rotate(.28*tritt*f);
      ln(c,INK,16,0,0,-24,-4,-42,2); ln(c,f===1?haut:'#cd7a50',11,0,0,-24,-4,-42,2);
      c.translate(-42,2);c.rotate(.32*Math.sin(q.zug-.7)*f);
      toon(c,[[pa('M6 -5L-28 -11Q-39 -2 -32 10L7 5Z'),farbe]],3);
      ln(c,INK,3,-4,-1,-27,-3); c.restore();
    }
    toon(c,[[el(-32,2,27,15,-.06),haut],[pa('M-42 -15L-67 -14L-69 17L-41 19Z'),INK],[pl(-50,-6,-66,-13,-67,15,-53,16),hose,1]],3);
    const u=ziel?-52:18+7*Math.cos(q.zug*.5);
    const hand=-54+6*Math.sin(q.zug*.5);
    ln(c,INK,15,-19,8,-33,u,hand,u+4); ln(c,haut,10,-19,8,-33,u,hand,u+4);
    toon(c,[[el(hand,u+4,7,5),haut]],2);
    c.restore();
    c.rotate(p.hurt>0?-.26:q.oben?-.18+.07*tritt:.08);
    c.scale(m?.36:.31,m?.36:.31);
    // Aus dem Porträt nur Frisur und Gesicht verwenden.
    c.save(); c.beginPath(); c.rect(-100,-115,205,m?170:174); c.clip();
    spr(c,p.who+'_none','face0',0,m?88:98); c.restore();
    ln(c,INK,16,-59,15,-68,-72,-58,-101); ln(c,farbe,9,-59,15,-68,-72,-58,-101);
    ln(c,INK,12,-59,14,-41,50,24,47);
    for(const x of [8,54]) {
      const o=rr(x-23,m?-19:-23,48,40,17);
      c.lineWidth=15;c.strokeStyle=INK;c.stroke(o);c.lineWidth=8;c.strokeStyle=farbe;c.stroke(o);
      c.fillStyle='#38d8ff44';c.fill(o);ln(c,'#ffffffcd',5,x-12,-6,x,-12);
    }
    toon(c,[[el(24,47,11,q.oben?9+tritt*3:7),farbe]],3);
    c.restore();
  }

  function fisch(c,x,y,f,gefahr,i=0) {
    c.save(); c.translate(x,y); c.scale(f,1);
    const col=gefahr?'#f55a3b':['#b2e3e5','#57b7d6','#fcd66e'][i%3];
    if(!gefahr)c.scale(.52,.52);
    const schwanz=-57+4*Math.sin(G.t*11+i);
    if(gefahr) toon(c,[[pl(-29,-6,-32,-30,-16,-19,-10,-34,3,-18,14,-30,23,-9),'#ffbd50']],3);
    toon(c,[[pl(-24,0,schwanz,-21,schwanz,20),col],[el(0,0,36,19),col]],3);
    c.fillStyle='#ffffffae';dot(c,1,8,26,6);
    for(let j=-2;j<1;j++) ln(c,'#22255385',5,j*9,-13,j*9-3,3);
    toon(c,[[el(20,-3,8),'white'],[el(23,-3,4),INK]],1.5);
    if(gefahr) {ln(c,INK,4,9,-15,29,-8);toon(c,[[pl(14,9,33,6,24,17),'white']],2);}
    c.restore();
  }

  function riff(c,cx,t) {
    const end=cx+VW;
    c.fillStyle=lg(c,0,0,0,715,'#6dcaff','#ffeecc','#32dccf','#067ead','#104e80'); c.fillRect(cx,0,VW,VH);
    const p=new Path2D();
    for(let x=cx;x<end+10;x+=8) p.lineTo(x,welle(x,t));
    c.strokeStyle='#fff';c.lineWidth=7;c.stroke(p);
    p.lineTo(end+10,VH);p.lineTo(cx,VH);c.fillStyle=lg(c,0,155,0,720,'#74f9ee','#169fc1','#075080');c.fill(p);
    for(let i=Math.floor(cx*.5/160)-2;i<end/160-cx*.5/160+2;i++) {
      const x=cx*.5+i*160,y=595-hash(i)*125;
      c.fillStyle='#195e8666';dot(c,x,y+160,160,225,.3);
      c.fillStyle=lg(c,0,155,0,634,'#ffffe939','#fff0');
      const u=x+54*Math.sin(t+i);
      c.fill(pl(u,158,u+45,158,x-37,680,x-260,680));
    }
    for(const [fn,rand] of [[grund,VH+20],[dach,-100]]) {
      const oben=fn===dach, r=new Path2D();
      for(let x=Math.floor(cx/5)*5-10;x<end+15;x+=5) r.lineTo(x,fn(x));
      const randlinie=new Path2D(r);
      r.lineTo(end+16,rand); r.lineTo(cx-16,rand);r.closePath();
      c.fillStyle=oben?lg(c,0,0,0,415,'#304060','#636281','#90827d'):lg(c,0,300,0,745,'#c8af97','#676679','#e7c892','#b99069');
      c.fill(r);c.save();c.clip(r);
      for(let i=Math.floor(cx/42);i<(end+50)/42;i++) {
        const x=i*42, y=fn(x)+(oben?-1:1)*(39+hash(i)*97);
        c.fillStyle=i%3?'#1e2c482e':'#ffeecb42';dot(c,x,y,9+hash(i+1)*32,13,(hash(i)-.5)*1.8);
        if(!oben) {
          c.fillStyle='#fffbce68';dot(c,x,y+Math.sin(i+t)*10,20+Math.cos(i+t)*11,3);
        }
      }
      c.lineWidth=22;c.strokeStyle=oben?'#29234580':'#fff6b4a1';c.stroke(randlinie);c.restore();
      c.lineWidth=4;c.strokeStyle=INK;c.stroke(randlinie);
    }
    for(let i=Math.floor(cx/85);i<(end+60)/85;i++) {
      const x=i*85, y=grund(x);
      if(hash(i)<.6) for(let j=-4;j<=4;j++) {
        const u=x+j*6, h=32+62*hash(j+i);
        const a=new Path2D();a.moveTo(u,y+14);a.quadraticCurveTo(u+j*5,y-h*.35,u+18*Math.sin(t+i)+j*5,y-h);a.lineTo(u+7,y+6);
        c.fillStyle=j%2?'#218a62':'#6dc153';c.fill(a);
      }
    }
    if(end>12200) {
      glow(c,12670,106,210,'#fff8b6',.92);
      c.fillStyle='#fffee1';dot(c,12670,81,39);
      c.fillStyle='#52966f'; c.fill(pa('M12670 155Q12820 -14 12980 123L13260 153Z'));
    }
    if(cx<11250 && end>10460) {
      glow(c,10850,148,315,'#fffba2',.83);
      schrift(c,'↑ Luft holen',10850,125,32,'#fff');
    }
    for(let i=Math.floor(cx/23);i<end/23;i++) {
      const x=i*23+9*Math.sin(i+t), y=660-(hash(i)*500+t*56)%510;
      if(y<grund(x) && y>dach(x)) { c.strokeStyle='#dcffff94';c.lineWidth=2;c.stroke(el(x,y,3+hash(i+2)*5)); }
    }
  }
  function bild(dt) {
    const c=ctx,L=G.L,cx=G.cam.x, sichtbar=o=>o.x>cx-78 && o.x<cx+VW+78;
    c.setTransform(S,0,0,S,0,0);c.save();c.translate(-cx,0);
    riff(c,cx,G.t);
    L.schwarm.forEach((s,i)=>{if(sichtbar(s) && s.y>dach(s.x)+15 && s.y<grund(s.x)-14) fisch(c,s.x,s.y+9*Math.sin(G.t*3+i),s.f,false,i);});
    for(const o of L.tiere) if(sichtbar(o)) {
      if(o.a) fisch(c,o.x,o.y+o.dy,-1,true);
      else if(o.art==='igel') {
        for(let i=0;i<17;i++) ln(c,INK,4,o.x,o.y,o.x+33*Math.cos(i*TAU/17),o.y+33*Math.sin(i*TAU/17));
        toon(c,[[el(o.x,o.y,19),'#853173'],[el(o.x-4,o.y-6,5),'#efa1fe']],3);
      } else {
        for(let i=-2;i<=2;i++) toon(c,[[pl(o.x-10,o.y+44,o.x+i*16,o.y-37+Math.abs(i)*10,o.x+11,o.y+44),'#e55f53']],2);
      }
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
