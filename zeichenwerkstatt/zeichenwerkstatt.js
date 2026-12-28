
"use strict";
/* ---------- Hilfen ---------- */
const $=s=>document.querySelector(s);
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const rstep=(r,a,b,s)=>a+s*Math.floor(r()*(Math.floor((b-a)/s)+1));
const pick=(r,arr)=>arr[Math.floor(r()*arr.length)];
const rad=d=>d*Math.PI/180, dg=r=>r*180/Math.PI;
const add=(p,q)=>[p[0]+q[0],p[1]+q[1]], sub=(p,q)=>[p[0]-q[0],p[1]-q[1]], mul=(p,s)=>[p[0]*s,p[1]*s];
const len=p=>Math.hypot(p[0],p[1]), dist=(p,q)=>len(sub(p,q)), nrm=p=>{const l=len(p)||1;return[p[0]/l,p[1]/l]};
const polar=(r,d)=>[r*Math.cos(rad(d)),r*Math.sin(rad(d))];
const angOf=p=>dg(Math.atan2(p[1],p[0]));
const angAt=(V,P,Q)=>{let a=Math.abs(angOf(sub(P,V))-angOf(sub(Q,V)));if(a>180)a=360-a;return a};
const rot=(p,d)=>{const c=Math.cos(rad(d)),s=Math.sin(rad(d));return[p[0]*c-p[1]*s,p[0]*s+p[1]*c]};
let OHNE_KOMMA=false; // Klasse 5: 6 cm 4 mm statt 6,4 cm
function fcm(mm){if(OHNE_KOMMA){mm=Math.round(mm);const c=Math.floor(mm/10),m=mm%10;return c?(m?c+' cm '+m+' mm':c+' cm'):m+' mm'}const v=Math.round(mm)/10;return(Number.isInteger(v)?String(v):v.toFixed(1).replace('.',','))+' cm'}
const G=s=>`<mark class="geg">${s}</mark>`, S=s=>`<mark class="ges">${s}</mark>`;
function und(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' und '+a[a.length-1]}

/* ---------- Figuren-Baukasten (Maße in mm, y nach oben) ---------- */
function Fig(){
  const items=[],keys=new Map(),rank={help:0,hidden:1,axis:2,main:3},kf=v=>Math.round(v*10);
  return{items,
    line(p,q,st='main'){if(dist(p,q)<0.05)return;const k1=kf(p[0])+','+kf(p[1]),k2=kf(q[0])+','+kf(q[1]);const k=k1<k2?k1+'|'+k2:k2+'|'+k1;const ex=keys.get(k);if(ex){if(rank[st]>rank[ex.st])ex.st=st;return}const it={t:'line',p,q,st};keys.set(k,it);items.push(it)},
    poly(pts,st='main'){pts.forEach((p,i)=>this.line(p,pts[(i+1)%pts.length],st))},
    rect(x,y,w,h){this.poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]])},
    circle(c,r,st='main'){items.push({t:'circle',c,r,st})},
    arc(c,r,a0,a1){items.push({t:'arc',c,r,a0,a1})},
    wedge(c,r,a0,a1){items.push({t:'wedge',c,r,a0,a1})},
    pt(p){items.push({t:'pt',p})},
    dot(p){items.push({t:'dot',p})},
    text(p,s,st='label'){items.push({t:'text',p,s,st})}
  }
}
function centroid(pts){return mul(pts.reduce((s,p)=>add(s,p),[0,0]),1/pts.length)}
function labelPts(f,pts,names,d=4.5){const c=centroid(pts);pts.forEach((p,i)=>f.text(add(p,mul(nrm(sub(p,c)),d)),names[i]))}
function sideLabel(f,p,q,name){const m=mul(add(p,q),.5),d=nrm(sub(q,p));f.text(add(m,mul([d[1],-d[0]],4.2)),name,'side')}
function angleArc(f,V,Vn,Vp,label,r=9){let a0=angOf(sub(Vn,V)),a1=angOf(sub(Vp,V));while(a1<a0)a1+=360;f.arc(V,r,a0,a1);f.text(add(V,polar(r+5.5,(a0+a1)/2)),label,'small')}
function rightMark(f,V,Vn){const a0=angOf(sub(Vn,V));f.arc(V,7,a0,a0+90);f.dot(add(V,polar(3.3,a0+45)))}
function bbox(items){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const u=p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])};
  for(const it of items){if(it.t==='line'){u(it.p);u(it.q)}else if(it.t==='circle'){u([it.c[0]-it.r,it.c[1]-it.r]);u([it.c[0]+it.r,it.c[1]+it.r])}else if(it.p)u(it.p)}return{x0,y0,x1,y1,w:x1-x0,h:y1-y0}}

/* ---------- Rubrik 1: Winkel (fünf Winkel auf dem Winkelblatt) ---------- */
const ANG_NAMES=['α','β','γ','δ','ε'];
const ANG_S=[[58.5,89.3],[151.5,89.3],[58.5,164],[151.5,164],[58.5,238.7]]; // Scheitelpunkte auf dem Blatt (mm, von links oben)
const ANG_ADJ={spitz:'spitzer',stumpf:'stumpfer','überstumpf':'überstumpfer',recht:'rechter',gestreckt:'gestreckter'};
function buildAngles(angles,drs){
  const f=Fig(),L=32;
  angles.forEach((w,i)=>{const dr=drs?drs[i]:0,Sp=[ANG_S[i][0]-22,-(ANG_S[i][1]-43)],a=w.a;
    f.line(Sp,add(Sp,polar(L,dr)));f.line(Sp,add(Sp,polar(L,dr+a)));f.wedge(Sp,L,dr+a-1,dr+a+1);f.pt(Sp);
    if(a===90)rightMark(f,Sp,add(Sp,polar(10,dr)));else f.arc(Sp,9,dr,dr+a);
    f.text(add(Sp,polar(15,dr+a/2)),w.n+' = '+a+'°','small')});
  return f.items;
}
function genWinkel(r){
  const base=['spitz','stumpf','überstumpf',pick(r,['spitz','stumpf','überstumpf','spitz']),pick(r,['spitz','stumpf','überstumpf','recht','gestreckt'])];
  for(let i=base.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[base[i],base[j]]=[base[j],base[i]]}
  const angles=base.map((cls,i)=>({cls,n:ANG_NAMES[i],a:{spitz:ri(r,12,85),stumpf:ri(r,95,175),'überstumpf':ri(r,185,350),recht:90,gestreckt:180}[cls]}));
  const tip=w=>w.a>180?'Ein überstumpfer Winkel ist größer als 180°. Rechne 360° − '+w.a+'° = '+(360-w.a)+'° und trage diesen Winkel im Uhrzeigersinn ab.':'Lege die Mitte des Geodreiecks genau auf den Scheitelpunkt und lies auf der Skala ab, die am ersten Schenkel mit 0° beginnt.';
  return{head:'Winkel',sheet:'das Winkelblatt',paperFixed:true,angles,rebuild:drs=>buildAngles(angles,drs),
    html:`<p>Zeichne auf dem Winkelblatt diese fünf Winkel: ${angles.map(w=>G(w.n+' = '+w.a+'°')).join(', ')}.</p><p>Jeder Winkel kommt in sein eigenes Feld, der Scheitelpunkt ist schon vorgegeben. Zeichne zuerst den ersten Schenkel vom Scheitelpunkt aus waagerecht nach rechts. Trage dann den Winkel gegen den Uhrzeigersinn ab. Wie lang die Schenkel sind, ist egal. Etwa 3 cm passen gut ins Feld.</p><p>Zeichne bei jedem Winkel den Winkelbogen ein. Schreibe im letzten Feld auf, ${S('welche Winkelart')} jeder Winkel ist.</p>`,
    fig:buildAngles(angles),
    checks:[...angles.map(w=>({t:`${w.n} = ${w.a}°: Der zweite Schenkel liegt im hellblauen Keil.`,tip:tip(w)})),
      {t:'Jeder Winkel hat einen Winkelbogen.',tip:'Der Bogen zeigt, welcher Winkel gemeint ist. Bei einem überstumpfen Winkel geht er außen herum.'}],
    answer:angles.map(w=>`${w.n} = ${w.a}° ist ein <b>${ANG_ADJ[w.cls]} Winkel</b>`).join('<br>')};
}

/* ---------- Rubrik 2: Dreiecke ---------- */
const TRI_TYPES={1:'drei Seiten',2:'zwei Seiten und der Winkel dazwischen',3:'eine Seite und die zwei Winkel daran',4:'zwei Seiten und der Winkel gegenüber der längeren Seite'};
function genDreieck(r,t){
  const order=['a','b','c','α','β','γ'];
  for(let i=0;i<2000;i++){
    let c=ri(r,50,95),C,giv;
    if(t===1){const a=ri(r,40,90),b=ri(r,40,90);if(a+b<c+15||a+c<b+15||b+c<a+15)continue;const x=(b*b-a*a+c*c)/(2*c);C=[x,Math.sqrt(b*b-x*x)];giv={a,b,c}}
    else if(t===2){const b=ri(r,40,85),al=ri(r,30,125);C=polar(b,al);giv={b,c,'α':al}}
    else if(t===3){const al=ri(r,30,85),be=ri(r,30,85);if(al+be>140||al+be<65)continue;const b=c*Math.sin(rad(be))/Math.sin(rad(180-al-be));C=polar(b,al);giv={c,'α':al,'β':be}}
    else{c=ri(r,40,75);const a=ri(r,c+8,95),al=ri(r,30,110);const s=c*Math.cos(rad(al))+Math.sqrt(a*a-(c*Math.sin(rad(al)))**2);C=polar(s,al);giv={a,c,'α':al}}
    const A=[0,0],B=[c,0];
    const v={a:dist(B,C),b:dist(A,C),c,'α':angAt(A,B,C),'β':angAt(B,C,A),'γ':angAt(C,A,B)};
    if(C[1]<25||C[1]>105||C[0]<-25||C[0]>c+25||v.a>110||v.b>110||Math.min(v['α'],v['β'],v['γ'])<20)continue;
    const f=Fig();f.poly([A,B,C]);[A,B,C].forEach(p=>f.pt(p));labelPts(f,[A,B,C],['A','B','C']);
    sideLabel(f,B,C,'a');sideLabel(f,C,A,'b');sideLabel(f,A,B,'c');
    if('α' in giv)angleArc(f,A,B,C,'α');if('β' in giv)angleArc(f,B,C,A,'β');
    const fmt=k=>k+' = '+(k.length===1&&k<'α'?fcm(giv[k]):giv[k]+'°');
    const gl=order.filter(k=>k in giv);
    const miss=order.filter(k=>!(k in giv)),ms=miss.filter(k=>k<'α'),ma=miss.filter(k=>k>='α');
    const parts=[];if(ms.length)parts.push((ms.length>1?'die Seiten ':'die Seite ')+und(ms));if(ma.length)parts.push((ma.length>1?'die Winkel ':'den Winkel ')+und(ma));
    const checks=gl.map(k=>k<'α'?{t:`Seite ${k} = ${fcm(giv[k])} liegt im hellblauen Streifen.`,tip:'Lege das Lineal genau mit der 0 an der Ecke an.'}:{t:`Winkel ${k} = ${giv[k]}° stimmt.`,tip:'Lege die Mitte des Geodreiecks genau auf die Ecke und die Grundlinie auf die Seite c.'});
    checks.push({t:'Die Ecke C liegt im hellblauen Kreis.',tip:(t===1||t===4)?'Stelle den Zirkel am Lineal genau ein. Der Schnittpunkt der Kreisbögen ist C.':'Verlängere die Schenkel lang genug. Ihr Schnittpunkt ist C.'});
    checks.push({t:'Die Ecken sind gegen den Uhrzeigersinn mit A, B, C beschriftet.',tip:'A links unten, B rechts unten, C oben. Wenn du anders herum beschriftet hast, tippe auf „Spiegeln“ und vergleiche noch einmal.'});
    const ans=miss.map(k=>k+' ≈ '+(k<'α'?fcm(v[k]):Math.round(v[k])+'°'));
    return{head:'Dreieck',
      html:`<p>Zeichne das Dreieck ABC mit ${und(gl.map(k=>G(fmt(k))))}.</p><p>Beginne mit der Seite c = AB waagerecht unten (A links, B rechts). Beschrifte die Ecken gegen den Uhrzeigersinn.</p><p>Miss danach ${S(und(parts))} und schreibe die Werte dazu.</p>`,
      align:{pts:[A,B],names:['deine Ecke A','deine Ecke B']},fig:f.items,checks,
      answer:'Zum Nachmessen: '+ans.join(', ')+'. Abweichungen von 1 bis 2 mm bzw. 1 bis 2° sind in Ordnung.'};
  }
}

/* ---------- Rubrik 2: Vierecke ---------- */
const VK={Q:'Quadrat',R:'Rechteck',P:'Parallelogramm',A:'Raute',T:'Trapez',D:'Drachenviereck'};
function genViereck(r,k){
  for(let i=0;i<2000;i++){
    let A=[0,0],B,C,D,giv=[],name,extra='',side={};
    if(k==='Q'){const a=ri(r,35,75);B=[a,0];C=[a,a];D=[0,a];giv=[['a',a]];name='ein Quadrat';side={AB:'a'}}
    else if(k==='R'){const a=ri(r,50,100),b=ri(r,25,70);if(Math.abs(a-b)<10)continue;B=[a,0];C=[a,b];D=[0,b];giv=[['a',a],['b',b]];name='ein Rechteck';side={AB:'a',BC:'b'}}
    else if(k==='P'){const a=ri(r,50,90),b=ri(r,30,60),al=ri(r,40,80);B=[a,0];D=polar(b,al);C=add(B,D);giv=[['a',a],['b',b],['α',al]];name='ein Parallelogramm';side={AB:'a',BC:'b'}}
    else if(k==='A'){const a=ri(r,35,60),al=ri(r,40,80);B=[a,0];D=polar(a,al);C=add(B,D);giv=[['a',a],['α',al]];name='eine Raute';side={AB:'a'}}
    else if(k==='T'){const a=ri(r,70,100),d=ri(r,30,55),al=ri(r,50,85),c=ri(r,30,a-20);B=[a,0];D=polar(d,al);C=[D[0]+c,D[1]];if(C[0]>a+25)continue;giv=[['a',a],['c',c],['d',d],['α',al]];name='ein Trapez';extra=' (AB ∥ CD)';side={AB:'a',CD:'c',DA:'d'}}
    else{const a=ri(r,30,55),al=ri(r,60,110),h=a*Math.sin(rad(al/2)),b=ri(r,Math.ceil(h)+8,80);const t=a*Math.cos(rad(al/2))+Math.sqrt(b*b-h*h);B=[a,0];C=polar(t,al/2);D=polar(a,al);if(t>125)continue;giv=[['a',a],['b',b],['α',al]];name='ein Drachenviereck';extra=' (AB = AD = a und BC = CD = b)';side={AB:'a',BC:'b'}}
    const P4=[A,B,C,D],bb=bbox(P4.map(p=>({p})));if(bb.h>110||bb.w>140)continue;
    const f=Fig();f.poly(P4);P4.forEach(p=>f.pt(p));labelPts(f,P4,['A','B','C','D']);
    const E={AB:[A,B],BC:[B,C],CD:[C,D],DA:[D,A]};for(const s in side)sideLabel(f,E[s][0],E[s][1],side[s]);
    f.line(A,C,'help');
    if(k==='Q'||k==='R')rightMark(f,A,B);else angleArc(f,A,B,D,'α');
    const checks=giv.map(([n,v])=>n==='α'?{t:`Winkel α = ${v}° stimmt.`,tip:'Lege die Mitte des Geodreiecks genau auf A und die Grundlinie auf AB.'}:{t:`Seite ${n} = ${fcm(v)} liegt im hellblauen Streifen.`,tip:'Lege das Lineal genau mit der 0 an der Ecke an.'});
    if(k==='Q'||k==='R')checks.push({t:'Alle Winkel sind rechte Winkel.',tip:'Nutze die Mittellinie des Geodreiecks für die rechten Winkel.'});
    if(k==='T')checks.push({t:'AB und CD sind parallel.',tip:'Zeichne die Parallele mit den Hilfslinien des Geodreiecks.'});
    if(k==='P'||k==='A')checks.push({t:'Gegenüberliegende Seiten sind parallel.',tip:'Zeichne die Parallelen mit den Hilfslinien des Geodreiecks.'});
    if(k==='D')checks.push({t:'C liegt dort, wo sich die Kreisbögen um B und D schneiden.',tip:'Stelle den Zirkel auf b ein und zeichne Bögen um B und um D.'});
    checks.push({t:'Die Ecken C und D liegen in den hellblauen Kreisen.',tip:'Kleine Fehler bei A und B wandern bis C und D weiter. Arbeite besonders genau beim Abtragen von Winkeln.'});
    checks.push({t:'Die Ecken sind gegen den Uhrzeigersinn mit A, B, C, D beschriftet.',tip:'A links unten, B rechts unten, dann C und D gegen den Uhrzeigersinn.'});
    const fmt=([n,v])=>n==='α'?`α = ${v}°`:`${n} = ${fcm(v)}`;
    return{head:VK[k],
      html:`<p>Zeichne ${name} ABCD${extra} mit ${und(giv.map(g=>G(fmt(g))))}.</p><p>Beginne mit der Seite a = AB waagerecht unten (A links, B rechts). Beschrifte die Ecken gegen den Uhrzeigersinn.</p><p>Miss danach die Länge der ${S('Diagonale e = AC')}.</p>`,
      align:{pts:[A,B],names:['deine Ecke A','deine Ecke B']},fig:f.items,checks,
      answer:`Zum Nachmessen: e = AC ≈ ${fcm(dist(A,C))}. Eine Abweichung von 1 bis 2 mm ist in Ordnung.`};
  }
}

/* ---------- Rubrik 2: Kreis ---------- */
function genKreis(r){
  const v=r(),f=Fig(),M=[0,0];f.pt(M);f.text([-3.5,-4],'M');
  const base={head:'Kreis',align:{pts:[M],names:['deinen Mittelpunkt M']},fig:f.items};
  const ck=[{t:'Der Kreis liegt überall im hellblauen Streifen.',tip:'Stelle den Zirkel am Lineal genau ein, halte ihn oben am Griff und drehe ohne zu drücken.'},{t:'Der Mittelpunkt M ist eingezeichnet und beschriftet.',tip:'Markiere M mit einem kleinen Kreuz, bevor du den Zirkel einstichst.'}];
  if(v<0.5){const rr=ri(r,20,60);f.circle(M,rr);f.line(M,polar(rr,30),'help');
    return{...base,html:`<p>Zeichne einen Kreis um den Mittelpunkt M mit dem Radius ${G('r = '+fcm(rr))}. Zeichne einen Radius ein und beschrifte ihn mit r.</p><p>Gib ${S('den Durchmesser d')} an.</p>`,checks:ck,answer:`d = 2 · r = ${fcm(2*rr)}`}}
  if(v<0.8){const rr=ri(r,20,60),d=2*rr;f.circle(M,rr);f.line(polar(rr,180),polar(rr,0),'help');
    return{...base,html:`<p>Zeichne einen Kreis um den Mittelpunkt M mit dem Durchmesser ${G('d = '+fcm(d))}. Zeichne einen Durchmesser ein und beschrifte ihn mit d.</p><p>Gib ${S('den Radius r')} an. Den Radius brauchst du für den Zirkel.</p>`,checks:ck,answer:`r = d : 2 = ${fcm(rr)}`}}
  const r1=ri(r,15,35),r2=r1+ri(r,10,28);f.circle(M,r1);f.circle(M,r2);
  return{...base,html:`<p>Zeichne zwei Kreise um denselben Mittelpunkt M: einen mit ${G('r₁ = '+fcm(r1))} und einen mit ${G('r₂ = '+fcm(r2))}.</p><p>Wie breit ist ${S('der Ring')} zwischen den beiden Kreisen?</p>`,
    checks:[{t:'Der kleine Kreis liegt im hellblauen Streifen.',tip:ck[0].tip},{t:'Der große Kreis liegt im hellblauen Streifen.',tip:ck[0].tip},ck[1]],answer:`Der Ring ist r₂ − r₁ = ${fcm(r2-r1)} breit.`};
}

/* ---------- Rubrik 3: Körper ---------- */
function solid(V,F){
  const ns=Object.keys(V),cen=[0,1,2].map(i=>ns.reduce((s,n)=>s+V[n][i],0)/ns.length);
  const faces=F.map(s=>{let f=s.split('');const P=f.map(n=>V[n]);let nx=0,ny=0,nz=0;
    for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];nx+=(p[1]-q[1])*(p[2]+q[2]);ny+=(p[2]-q[2])*(p[0]+q[0]);nz+=(p[0]-q[0])*(p[1]+q[1])}
    const fc=[0,1,2].map(i=>P.reduce((s,p)=>s+p[i],0)/P.length);
    if(nx*(fc[0]-cen[0])+ny*(fc[1]-cen[1])+nz*(fc[2]-cen[2])<0)f=f.reverse();return f});
  const E=new Map();faces.forEach((f,fi)=>f.forEach((n,i)=>{const m=f[(i+1)%f.length],k=[n,m].sort().join('');if(!E.has(k))E.set(k,{a:n,b:m,f:[]});E.get(k).f.push(fi)}));
  return{V,faces,edges:[...E.values()]};
}
const sArea=P=>P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2;
function projSolid(sol,pr){const P={};for(const n in sol.V)P[n]=pr(sol.V[n]);const fv=sol.faces.map(f=>sArea(f.map(n=>P[n]))>1e-3);
  return{P,edges:sol.edges.map(e=>({p:P[e.a],q:P[e.b],vis:e.f.some(i=>fv[i])}))}}
const quader=(a,b,c)=>solid({A:[0,0,0],B:[a,0,0],C:[a,b,0],D:[0,b,0],E:[0,0,c],F:[a,0,c],G:[a,b,c],H:[0,b,c]},['ABCD','EFGH','ABFE','BCGF','CDHG','DAEH']);
const pyramide=(a,h)=>solid({A:[0,0,0],B:[a,0,0],C:[a,a,0],D:[0,a,0],S:[a/2,a/2,h]},['ABCD','ABS','BCS','CDS','DAS']);
const prisma=(t,l)=>solid({A:[0,0,0],B:[t.c,0,0],C:[t.C[0],0,t.C[1]],D:[0,l,0],E:[t.c,l,0],F:[t.C[0],l,t.C[1]]},['ABC','DEF','ABED','BCFE','CADF']);
function triSpec(r,gr){ // gr: [min,max,step] für Grundseite
  if(r()<0.55){const g=rstep(r,gr[0],gr[1],gr[2]),h=rstep(r,gr[3],gr[4],gr[2]);return{c:g,C:[g/2,h],txt:`ein gleichschenkliges Dreieck mit der Grundseite ${G('g = AB = '+fcK(g))} und der Höhe ${G('h<sub>g</sub> = '+fcK(h))} (C liegt genau über der Mitte von AB)`}}
  const p=rstep(r,gr[0],gr[1],gr[2]),q=rstep(r,gr[3],gr[4],gr[2]);return{c:p,C:[0,q],txt:`ein rechtwinkliges Dreieck mit ${G('AB = '+fcK(p))} und ${G('AC = '+fcK(q))}, der rechte Winkel liegt bei A`};
}
const OBL=v=>[v[0]+0.5*v[1]*Math.SQRT1_2,v[2]+0.5*v[1]*Math.SQRT1_2];
const BODY={W:'Würfel',Q:'Quader',D:'Prisma',H:'Pyramide',P:'Pyramide',R:'Pyramide mit Rechteck',C:'Zylinder'};
let MASS=1;const fcK=x=>fcm(x*MASS);
const pyrRect=(a,b,h)=>solid({A:[0,0,0],B:[a,0,0],C:[a,b,0],D:[0,b,0],S:[a/2,b/2,h]},['ABCD','ABS','BCS','CDS','DAS']);
const MODE={S:'Schrägbild',Z:'Zweitafelprojektion',N:'Netz'};
function genKoerper(r,mode,body,m2){
  MASS=m2?2:1;if(mode!=='N'&&body==='H')body='P';if(body==='C')mode='N';
  for(let i=0;i<2000;i++){
    let sol,desc,labels,dims={},tri=null;
    const step=mode==='N'?5:10;
    if(body==='W'){const a=mode==='N'?rstep(r,25,40,5):rstep(r,30,60,10);dims={a,b:a,c:a};sol=quader(a,a,a);
      desc=`eines Würfels mit der Kantenlänge ${G('a = '+fcK(a))}. Der Würfel ist ein besonderer Quader: Alle Kanten sind gleich lang.`}
    else if(body==='Q'){let a,b,c;if(mode==='N'){a=rstep(r,25,45,5);b=rstep(r,15,35,5);c=rstep(r,20,45,5)}else if(mode==='Z'){a=rstep(r,40,80,10);b=rstep(r,20,50,10);c=rstep(r,30,60,10)}else{a=rstep(r,40,80,10);b=rstep(r,20,60,10);c=rstep(r,30,70,10)}
      if(a===b&&b===c)continue;dims={a,b,c};sol=quader(a,b,c);
      desc=`eines Quaders mit ${G('a = '+fcK(a))} (Breite), ${G('b = '+fcK(b))} (Tiefe) und ${G('c = '+fcK(c))} (Höhe).`}
    else if(body==='P'){const a=mode==='N'?rstep(r,30,50,5):rstep(r,40,70,10);
      if(mode==='N'){const s=rstep(r,Math.ceil(a*0.8/5)*5,75,5);const hs=Math.sqrt(s*s-a*a/4);dims={a,s,hs};sol=pyramide(a,Math.sqrt(hs*hs-a*a/4));
        desc=`einer Pyramide mit quadratischer Grundfläche ABCD. Die Grundkante ist ${G('a = '+fcK(a))}, jede Seitenkante ist ${G('s = '+fcK(s))} lang.`}
      else{const h=rstep(r,40,80,10);dims={a,h};sol=pyramide(a,h);
        desc=`einer Pyramide mit quadratischer Grundfläche ABCD. Die Grundkante ist ${G('a = '+fcK(a))}, die Höhe ist ${G('h = '+fcK(h))}. Die Spitze S liegt genau über dem Schnittpunkt der Diagonalen der Grundfläche.`}}
    else if(body==='H'){const a=rstep(r,25,45,5),hs=rstep(r,Math.ceil(a*0.7/5)*5+5,55,5);dims={a,hs};sol=pyramide(a,Math.sqrt(hs*hs-a*a/4));
      desc=`einer Pyramide mit quadratischer Grundfläche ABCD. Die Grundkante ist ${G('a = '+fcK(a))}, die Höhe jeder Seitenfläche ist ${G('h<sub>s</sub> = '+fcK(hs))}.`}
    else if(body==='R'){
      if(mode==='N'){const a=rstep(r,30,50,5),b=rstep(r,20,40,5);if(a===b)continue;const h=rstep(r,25,45,5);const ha=Math.round(Math.sqrt(h*h+b*b/4)),hb=Math.round(Math.sqrt(h*h+a*a/4));dims={a,b,ha,hb};sol=pyrRect(a,b,h);
        desc=`einer Pyramide mit rechteckiger Grundfläche ABCD. Die Grundkanten sind ${G('a = AB = '+fcK(a))} und ${G('b = BC = '+fcK(b))}. Die Seitenflächen an a haben die Höhe ${G('h<sub>a</sub> = '+fcK(ha))}, die an b die Höhe ${G('h<sub>b</sub> = '+fcK(hb))}.`}
      else{const a=rstep(r,40,70,10),b=rstep(r,20,60,20),h=rstep(r,40,70,10);if(a===b)continue;dims={a,b,h};sol=pyrRect(a,b,h);
        desc=`einer Pyramide mit rechteckiger Grundfläche ABCD. Die Grundkanten sind ${G('a = AB = '+fcK(a))} (vorne) und ${G('b = BC = '+fcK(b))} (nach hinten), die Höhe ist ${G('h = '+fcK(h))}. Die Spitze S liegt genau über dem Schnittpunkt der Diagonalen der Grundfläche.`}}
    else if(body==='C'){const d=rstep(r,20,50,5),h=rstep(r,25,60,5),U=Math.round(Math.PI*d);if(U>170)continue;dims={d,h,U};sol={V:{A:[0,0,0],B:[U,0,0]},edges:[],faces:[]};
      desc=`eines Zylinders mit dem Durchmesser ${G('d = '+fcK(d))} und der Höhe ${G('h = '+fcK(h))}.`}
    else{tri=mode==='N'?triSpec(r,[30,50,5,20,35]):triSpec(r,[40,70,10,30,50]);const l=mode==='N'?rstep(r,25,50,5):mode==='Z'?rstep(r,20,50,10):rstep(r,40,80,10);dims={l};sol=prisma(tri,l);
      desc=`eines Prismas mit dreieckiger Grundfläche ABC. Die Grundfläche ist ${tri.txt}. Das Prisma ist ${G('l = '+fcK(l))} lang.`}
    const f=Fig();let html,align,checks,answer=null;
    const art=(body==='P'||body==='H'||body==='R')?'die':'der'===''?'':(body==='C'?'der':'das');const pyr=body==='P'||body==='H'||body==='R';
    if(mode==='S'){
      const pr=projSolid(sol,OBL);pr.edges.filter(e=>!e.vis).forEach(e=>f.line(e.p,e.q,'hidden'));pr.edges.filter(e=>e.vis).forEach(e=>f.line(e.p,e.q,'main'));
      const names=Object.keys(pr.P),pts=names.map(n=>pr.P[n]);labelPts(f,pts,names);
      if(body==='P'||body==='R'){const P=pr.P;f.line(P.A,P.C,'help');f.line(P.B,P.D,'help');const M=OBL([dims.a/2,(dims.b||dims.a)/2,0]);f.line(M,P.S,'help');f.pt(P.S)}
      const hid=pr.edges.filter(e=>!e.vis).length;
      const lab=pyr?'Beschrifte die Grundfläche mit A, B, C, D und die Spitze mit S.':body==='D'?'Beschrifte vorne A, B, C und hinten D, E, F.':'Beschrifte unten A, B, C, D und oben E, F, G, H.';
      html=`<p>Zeichne ein Schrägbild ${desc}</p>${body==='D'?'<p>Das Prisma liegt so, dass die Grundfläche ABC vorne steht und du sie in wahrer Größe siehst.</p>':''}<p>Zeichne die nach hinten laufenden Kanten im Winkel von ${G('45°')} und ${G('halb so lang')} wie in Wirklichkeit. Verdeckte Kanten zeichnest du gestrichelt.</p><p>Beginne mit der vorderen unteren Kante AB waagerecht (A links, B rechts). ${lab}</p><p>Wie viele ${S('Kanten sind verdeckt')}?</p>`;
      align={pts:[[0,0],[sol.V.B[0],0]],names:['deine Ecke A','deine Ecke B']};
      checks=[{t:'Die Vorderkante AB hat die richtige Länge.',tip:'Lege das Lineal mit der 0 genau auf A.'},
        {t:'Die nach hinten laufenden Kanten liegen im 45°-Winkel und sind halb so lang.',tip:'Rechne die echte Tiefe durch 2. Zeichne mit dem Geodreieck den 45°-Winkel.'},
        pyr?{t:'Die Spitze S liegt im hellblauen Kreis.',tip:'Zeichne die Diagonalen der Grundfläche dünn ein. Vom Schnittpunkt aus geht die Höhe senkrecht nach oben.'}:{t:'Die senkrechten Kanten sind gleich hoch und senkrecht.',tip:'Nutze die Mittellinie des Geodreiecks für die Senkrechten.'},
        {t:'Verdeckte Kanten sind gestrichelt.',tip:'Überlege: Welche Kanten liegen hinten und werden von Flächen verdeckt?'},
        {t:'Alle Ecken sind beschriftet.',tip:'Gehe unten gegen den Uhrzeigersinn: A, B, C, D.'}];
      answer=`Es sind <b>${hid} Kanten</b> verdeckt.`;
    }else if(mode==='Z'){
      const depth=Math.max(...Object.values(sol.V).map(v=>v[1])),gap=10;
      const fr=projSolid(sol,v=>[v[0],v[2]]),tp=projSolid(sol,v=>[v[0],v[1]-depth-gap]);
      [fr,tp].forEach(pr=>{pr.edges.filter(e=>!e.vis).forEach(e=>f.line(e.p,e.q,'hidden'));pr.edges.filter(e=>e.vis).forEach(e=>f.line(e.p,e.q,'main'))});
      const xs=[...new Set(Object.values(sol.V).map(v=>Math.round(v[0]*10)/10))];
      const xmax=Math.max(...xs),zmax=Math.max(...Object.values(sol.V).map(v=>v[2]));
      xs.forEach(x=>{const ys=Object.values(tp.P).filter(p=>Math.abs(p[0]-x)<0.05).map(p=>p[1]);f.line([x,0],[x,Math.max(...ys)],'help')});
      f.line([-18,0],[xmax+18,0],'axis');f.text([xmax+22,2.5],'x₁₂','small');
      f.text([xmax+16,zmax/2],'Aufriss','face');f.text([xmax+18,-gap-depth/2],'Grundriss','face');
      html=`<p>Zeichne die Zweitafelprojektion (Aufriss und Grundriss) ${desc}</p>${body==='D'?'<p>Das Prisma liegt so, dass die Grundfläche ABC nach vorn zeigt.</p>':''}<p>Zeichne zuerst die Rissachse als waagerechte Linie. Der Körper steht auf der Grundrissebene, sein Aufriss beginnt also direkt auf der Rissachse. Er ist ${G('1 cm')} von der Aufrissebene entfernt, sein Grundriss beginnt also 1 cm unter der Rissachse.</p><p>Verbinde zusammengehörende Punkte mit dünnen Ordnungslinien. Verdeckte Kanten zeichnest du gestrichelt.</p>`;
      align={pts:[[0,0],[sol.V.B[0],0]],names:['die linke untere Ecke des Aufrisses (auf der Rissachse)','die rechte untere Ecke des Aufrisses']};
      checks=[{t:'Der Aufriss hat die richtige Breite und Höhe.',tip:'Im Aufriss siehst du den Körper genau von vorn.'},
        {t:'Der Grundriss hat die richtige Breite und Tiefe.',tip:'Im Grundriss siehst du den Körper genau von oben.'},
        {t:'Der Grundriss beginnt 1 cm unter der Rissachse.',tip:'Der Abstand zur Aufrissebene erscheint im Grundriss als Abstand zur Rissachse.'},
        {t:'Die Ordnungslinien sind senkrecht und passen zu den Ecken.',tip:'Zusammengehörende Punkte liegen genau senkrecht untereinander.'}];
      if(pyr)checks.push({t:'Im Grundriss sind die Kanten zur Spitze als Diagonalen eingezeichnet.',tip:'Von oben siehst du die Spitze genau in der Mitte des Quadrats.'});
      if(body==='D')checks.push({t:'Im Grundriss ist die obere Kante (der First) eingezeichnet.',tip:'Von oben siehst du die Kante CF als Linie über die ganze Länge.'});
    }else{
      if(body==='W'||body==='Q'){const{a,b,c}=dims;f.rect(0,-b,a,b);f.rect(0,0,a,c);f.rect(a,0,b,c);f.rect(a+b,0,a,c);f.rect(2*a+b,0,b,c);f.rect(0,c,a,b);
        f.text([a/2,-b/2],'Grundfläche','face');f.text([a/2,c/2],'Vorderfläche','face');f.text([a/2,c+b/2],'Deckfläche','face');
        html=`<p>Zeichne ein Netz ${desc}</p><p>So soll dein Netz aussehen: Die vier Seitenflächen liegen nebeneinander in einer Reihe. Ganz links ist die Vorderfläche (a breit, c hoch). Die Grundfläche hängt unten an der Vorderfläche, die Deckfläche oben.</p><p>Beschrifte die Kante zwischen Grundfläche und Vorderfläche mit A (links) und B (rechts).</p>`;
        checks=[{t:'Alle Flächen haben die richtige Größe.',tip:'Jede Fläche kommt im Quader zweimal vor. Gegenüberliegende Flächen sind gleich groß.'},{t:'Die Flächen hängen an den richtigen Kanten.',tip:'Kanten, die beim Falten aufeinandertreffen, müssen gleich lang sein.'},{t:'Alle Ecken liegen auf der Folie.',tip:'Zeichne rechte Winkel mit der Mittellinie des Geodreiecks.'}];}
      else if(body==='C'){const{d,h,U}=dims,rr=d/2,x0=U/2;f.rect(0,0,U,h);f.circle([x0,-rr],rr);f.circle([x0,h+rr],rr);f.pt([x0,-rr]);f.pt([x0,h+rr]);
        f.text([U/2,h/2],'Mantel','face');
        html=`<p>Zeichne ein Netz ${desc}</p><p>So soll dein Netz aussehen: In der Mitte liegt der Mantel als Rechteck. Seine Länge ist der Umfang ${G('u = π · d')}, gerundet auf mm. Unten und oben berührt je ein Kreis das Rechteck in der Mitte der langen Seite.</p><p>Beschrifte die untere lange Seite mit A (links) und B (rechts).</p><p>Wie lang ist ${S('der Mantel u')}?</p>`;
        checks=[{t:'Das Rechteck ist u lang und h breit.',tip:'Rechne u = π · d mit dem Taschenrechner und runde auf mm.'},{t:'Die Kreise haben den richtigen Radius.',tip:'Der Radius ist d : 2. Stelle den Zirkel genau ein.'},{t:'Die Kreise berühren das Rechteck an gegenüberliegenden Seiten.',tip:'Liegen beide Kreise auf derselben Seite, fehlt beim Falten der Boden.'}];
        answer=`u = π · ${fcK(d)} ≈ <b>${fcK(U)}</b>${MASS>1?' in Wirklichkeit, im Bild '+fcm(U):''}. Zylinder: <b>keine Ecken, 2 Kanten, 3 Flächen</b>.`;}
      else if(body==='H'||body==='R'){const a=dims.a,b=dims.b||a,ha=dims.ha||dims.hs,hb=dims.hb||dims.hs;f.rect(0,0,a,b);const T=[[a/2,-ha],[a+hb,b/2],[a/2,b+ha],[-hb,b/2]];const E=[[[0,0],[a,0]],[[a,0],[a,b]],[[a,b],[0,b]],[[0,b],[0,0]]];E.forEach((e,i)=>{f.line(e[0],T[i]);f.line(e[1],T[i]);f.pt(T[i]);f.line([(e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2],T[i],'help')});
        f.text([a/2,b/2],'Grundfläche','face');
        html=`<p>Zeichne ein Netz ${desc}</p><p>So soll dein Netz aussehen: In der Mitte liegt die Grundfläche ABCD (A links unten). An jeder Seite hängt ein Dreieck nach außen.</p><p>Tipp: Markiere die Mitte jeder Seite und trage dort die Höhe der Seitenfläche senkrecht nach außen ab. Verbinde den Endpunkt mit den beiden Ecken.</p>`;
        checks=[{t:body==='R'?'Die Grundfläche ist ein Rechteck mit den richtigen Seitenlängen.':'Die Grundfläche ist ein Quadrat mit der richtigen Kantenlänge.',tip:'Rechte Winkel mit der Mittellinie des Geodreiecks zeichnen.'},{t:'Die Spitzen der Dreiecke liegen in den hellblauen Kreisen.',tip:'Die Höhe steht genau in der Seitenmitte senkrecht. Miss sie mit dem Lineal ab.'},{t:body==='R'?'Gegenüberliegende Dreiecke sind gleich groß.':'Alle vier Dreiecke sind gleich groß.',tip:'Die Dreiecke an gleich langen Seiten haben dieselbe Höhe.'}];}
      else if(body==='P'){const{a,hs}=dims;f.rect(0,0,a,a);const T=[[a/2,-hs],[a+hs,a/2],[a/2,a+hs],[-hs,a/2]];const E=[[[0,0],[a,0]],[[a,0],[a,a]],[[a,a],[0,a]],[[0,a],[0,0]]];E.forEach((e,i)=>{f.line(e[0],T[i]);f.line(e[1],T[i]);f.pt(T[i])});
        f.text([a/2,a/2],'Grundfläche','face');
        html=`<p>Zeichne ein Netz ${desc}</p><p>So soll dein Netz aussehen: In der Mitte liegt die Grundfläche ABCD (A links unten). An jeder Seite hängt ein Dreieck nach außen.</p><p>Tipp: Die Spitzen der Dreiecke findest du mit dem Zirkel. Zeichne Kreisbögen mit dem Radius s um die beiden Ecken der Grundseite.</p>`;
        checks=[{t:'Die Grundfläche ist ein Quadrat mit der richtigen Kantenlänge.',tip:'Rechte Winkel mit der Mittellinie des Geodreiecks zeichnen.'},{t:'Die Spitzen der Dreiecke liegen in den hellblauen Kreisen.',tip:'Stelle den Zirkel genau auf s ein. Wo sich die Bögen schneiden, liegt die Spitze.'},{t:'Alle vier Dreiecke sind gleich groß.',tip:'Bei dieser Pyramide sind alle Seitenkanten gleich lang.'}];}
      else{const c=tri.c,C=tri.C,a2=dist([c,0],C),b2=len(C),l=dims.l;f.rect(0,0,c,l);f.rect(c,0,a2,l);f.rect(c+a2,0,b2,l);
        const C1=[C[0],-C[1]],F1=[C[0],l+C[1]];f.poly([[0,0],[c,0],C1]);f.poly([[0,l],[c,l],F1]);f.pt(C1);f.pt(F1);
        html=`<p>Zeichne ein Netz ${desc}</p><p>So soll dein Netz aussehen: Die drei rechteckigen Seitenflächen liegen nebeneinander in einer Reihe, ganz links das Rechteck an der Seite AB. Die beiden Dreiecke hängen unten und oben an diesem Rechteck.</p><p>Beschrifte unten am ersten Rechteck A (links) und B (rechts). Seiten, die nicht gegeben sind, misst du an deinem Dreieck ab.</p>`;
        checks=[{t:'Das Dreieck unten hat die richtige Form.',tip:'Zeichne zuerst das Dreieck ABC genau.'},{t:'Die Rechtecke sind so breit wie die Dreiecksseiten und l lang.',tip:'Miss die Dreiecksseiten und übertrage sie mit dem Zirkel.'},{t:'Die Spitze des oberen Dreiecks liegt im hellblauen Kreis.',tip:'Das obere Dreieck ist genau so groß wie das untere, nur gespiegelt.'}];}
      f.text([-3.5,-3.5],'A');f.text([sol.V.B[0]+3.5,-3.5],'B');
      align={pts:[[0,0],[sol.V.B[0],0]],names:['deine Ecke A','deine Ecke B']};
      if(body!=='C'){html+=`<p>Wie viele ${S('Ecken, Kanten und Flächen')} hat ${art} ${BODY[body]}?</p>`;
      answer=`${BODY[body]}: <b>${Object.keys(sol.V).length} Ecken, ${sol.edges.length} Kanten, ${sol.faces.length} Flächen</b>.`;}
    }
    if(MASS>1){html=`<p class="mass"><b>Maßstab 1 : 2</b> – alle Längen in der Aufgabe sind echte Maße. Halbiere sie für deine Zeichnung.</p>`+html;checks.unshift({t:'Alle Längen sind halbiert (Maßstab 1 : 2).',tip:'Rechne jede gegebene Länge durch 2, bevor du zeichnest.'})}
    const bb=bbox(f.items);if(bb.w>175||bb.h>205)continue;
    return{head:MODE[mode]+' · '+BODY[body]+(MASS>1?' · 1 : 2':''),html,align,fig:f.items,checks,answer,sketch:mode==='N'};
  }
}

/* ---------- Rubrik 4: Linien und Vierecke (Klasse 5, ohne Winkelgrößen, ohne Komma) ---------- */
/* Vordrucke in Blatt-mm von links oben. Aus diesen Daten entstehen auch die PDF-Blätter. */
const ov=n=>`<span style="text-decoration:overline">${n}</span>`;
const LT={S:'Strecken',P:'senkrecht und parallel',R:'Rechteck',Q:'Quadrat',K:'Karopapier',X:'Koordinatensystem'};
const LBLATT={S:'Strecken',P:'Senkrecht und parallel',K:'Karopapier',X:'Koordinatensystem'};
const LS_S=[[[21,98],8],[[114,112],20],[[21,150],-10],[[114,165],0],[[21,266],33],[[114,222],-18]], LS_N=['AB','CD','EF','GH','IJ','KL'];
const LP_G=[[[17,130],12],[[110,82],-10],[[17,245],14],[[110,250],0]]; // Startpunkt und Richtung von g in den vier Feldern
const bl=(p,a,l)=>[p[0]+l*Math.cos(rad(a)),p[1]-l*Math.sin(rad(a))];
const LP_P=[bl(LP_G[0][0],12,38),bl(bl(LP_G[1][0],-10,40),80,-34),bl(bl(LP_G[2][0],14,34),104,24)];
const LK_A=[[34,124],[34,234]], LX_O=[24,268];
function vordruck(k){
  const L=[],T=[],l=(p,q,c='#111',w=.35,d)=>L.push({p,q,c,w,d}),t=(p,s,o={})=>T.push({p,txt:s,...o}),kr=p=>{l([p[0]-1.2,p[1]-1.2],[p[0]+1.2,p[1]+1.2],'#111',.4);l([p[0]-1.2,p[1]+1.2],[p[0]+1.2,p[1]-1.2],'#111',.4)};
  const qs=(p,a)=>l(bl(p,a+90,1.4),bl(p,a-90,1.4),'#111',.4); // Punkt auf einer Linie: kleiner Strich senkrecht dazu
  if(k==='S'){l([105,52],[105,276],'#999',.2);[1,2].forEach(i=>l([12,52+i*224/3],[198,52+i*224/3],'#999',.2));
    LS_S.forEach(([p,a],i)=>{l(p,bl(p,a,80));qs(p,a);t(bl(p,a+90,-5.5),LS_N[i][0],{b:1});t([16+93*(i%2),58+Math.floor(i/2)*224/3],'Strecke '+LS_N[i],{b:1,al:'left'})})}
  if(k==='P'){l([105,52],[105,276],'#999',.2);l([12,164],[198,164],'#999',.2);
    LP_G.forEach(([p,a],i)=>{l(p,bl(p,a,83));t(bl(bl(p,a,79),a+90,-4),'g',{i:1,b:1});if(LP_P[i]){if(i===0)qs(LP_P[i],a);else kr(LP_P[i]);t([LP_P[i][0]+(i===0?3.5:4),LP_P[i][1]+(i===0?4:0)],'P',{b:1})}t([16+93*(i%2),58+Math.floor(i/2)*112],'Aufgabe '+(i+1),{b:1,al:'left'})})}
  if(k==='K'){for(let i=0;i<=36;i++)l([14+5*i,54],[14+5*i,274],'#b4c6d8',.2);for(let i=0;i<=44;i++)l([14,54+5*i],[194,54+5*i],'#b4c6d8',.2);
    l([14,164],[194,164],'#999',.35);LK_A.forEach((p,i)=>{kr(p);t([p[0]-3.6,p[1]+3.6],'A',{b:1});t([16.5,(i?164:54)+4],'Viereck '+(i+1),{b:1,al:'left',bg:1})})}
  if(k==='X'){const[x,y]=LX_O;for(let i=0;i<=33;i++)l([x+5*i,y],[x+5*i,y-205],'#b4c6d8',.2);for(let i=0;i<=41;i++)l([x,y-5*i],[x+165,y-5*i],'#b4c6d8',.2);
    l([x,y],[x+169,y],'#111',.5);l([x,y],[x,y-209],'#111',.5);[[x+169,y,-2.5,1.1],[x+169,y,-2.5,-1.1]].forEach(a=>l([a[0],a[1]],[a[0]+a[2],a[1]+a[3]],'#111',.5));[-1.1,1.1].forEach(d=>l([x,y-209],[x+d,y-206.5],'#111',.5));
    for(let i=1;i<=16;i++){l([x+10*i,y-1],[x+10*i,y+1]);t([x+10*i,y+4],String(i),{s:3.2})}for(let i=1;i<=20;i++){l([x-1,y-10*i],[x+1,y-10*i]);t([x-4,y-10*i],String(i),{s:3.2})}
    t([x-3,y+4],'0',{s:3.2});t([x+168,y+4.5],'x',{i:1,b:1});t([x+4,y-207],'y',{i:1,b:1})}
  return{L,T};
}
const zuFig=p=>[p[0]-22,43-p[1]];                 // Blatt-mm in Folienkoordinaten (Marke bei 0)
const lin=(f,p,q,st)=>f.line(zuFig(p),zuFig(q),st);
function rechts(f,p,a){const z=zuFig(p);f.arc(z,5,a,a+90);f.dot(add(z,polar(2.5,a+45)))}
function genLinien(r,k){
  if(k==='R'||k==='Q'){const t=genViereck(r,k);t.sheet='ein leeres Blatt „Zeichenwerkstatt“';return t}
  const f=Fig();let html='',checks=[],answer='';
  if(k==='S'){
    const ls=LS_S.map(()=>ri(r,28,76));
    LS_S.forEach(([p,a],i)=>{const q=bl(p,a,ls[i]);lin(f,p,q);lin(f,bl(q,a+90,1.8),bl(q,a+90,-1.8));f.pt(zuFig(q));f.text(zuFig(bl(q,a+90,-6)),LS_N[i][1]);
      checks.push({t:`${ov(LS_N[i])} = ${fcm(ls[i])}: Dein Punkt ${LS_N[i][1]} liegt im hellblauen Kreis.`,tip:'Lege die 0 genau auf den Anfangspunkt und nicht den Rand vom Lineal.'})});
    html=`<p>Auf dem Blatt sind sechs Strahlen vorgedruckt. Trage auf jedem Strahl vom Anfangspunkt aus die Strecke ab und markiere den Endpunkt mit einem kleinen senkrechten Strich:</p><p>${ls.map((l,i)=>G(ov(LS_N[i])+' = '+fcm(l))).join(', ')}</p><p>${S('Welche Strecke ist die längste')}? Schreibe sie unter den Titel „Strecke ${LS_N[0]}“.</p>`;
    const mx=Math.max(...ls);answer='Die längste Strecke: '+LS_N.filter((_,i)=>ls[i]===mx).map(ov).join(' und ')+' mit '+mx+' mm.';
  }
  if(k==='P'){
    const c=ri(r,25,45),d=ri(r,18,45);LP_G.forEach(([p,a])=>lin(f,p,bl(p,a,83),'help'));
    let[p,a]=LP_G[0];const C=bl(LP_P[0],a+90,c);lin(f,LP_P[0],C);lin(f,bl(C,a,1.8),bl(C,a,-1.8));f.pt(zuFig(C));f.text(zuFig([C[0]+4,C[1]]),'C');rechts(f,LP_P[0],a);
    [p,a]=LP_G[1];const F=bl(p,a,40);lin(f,LP_P[1],F);f.pt(zuFig(F));f.text(zuFig([F[0]+4,F[1]-4]),'F');rechts(f,F,a-90);
    [p,a]=LP_G[2];lin(f,bl(p,a+90,24),bl(bl(p,a+90,24),a,80));f.text(zuFig(bl(bl(p,a+90,29),a,72)),'h','side');
    [p,a]=LP_G[3];lin(f,bl(p,a+90,d),bl(bl(p,a+90,d),a,83));lin(f,bl(p,a,15),bl(bl(p,a,15),a+90,d),'help');f.text(zuFig(bl(bl(p,a+90,d+5),a,72)),'k','side');
    html=`<p><b>1.</b> Zeichne in P die Senkrechte zu g nach oben. Trage darauf ${G(ov('PC')+' = '+fcm(c))} ab.</p><p><b>2.</b> Zeichne von P aus die senkrechte Strecke zu g. Ihr Endpunkt auf g heißt F. ${S('Miss den Abstand von P zu g')}.</p><p><b>3.</b> Zeichne durch P die Gerade h ∥ g.</p><p><b>4.</b> Zeichne oberhalb von g die Gerade k ∥ g im ${G('Abstand '+fcm(d))}.</p>`;
    const T1='Lege die Mittellinie des Geodreiecks genau auf g. Dann zeichnest du an der langen Kante.',T2='Lege eine Hilfslinie des Geodreiecks auf g und verschiebe es, ohne es zu drehen.';
    checks=[{t:'Aufgabe 1: Die Senkrechte liegt im hellblauen Streifen und C im Kreis.',tip:T1},{t:'Aufgabe 2: Die senkrechte Strecke von P nach F stimmt.',tip:T1},{t:'Aufgabe 3: h liegt überall im hellblauen Streifen.',tip:T2},{t:'Aufgabe 4: k liegt überall im hellblauen Streifen.',tip:'Zeichne zuerst eine Senkrechte zu g und miss darauf den Abstand ab.'}];
    answer='Der Abstand von P zu g in Aufgabe 2 beträgt 3 cm 4 mm.';
  }
  if(k==='K'){
    const ks=[...'PADT'];for(let i=3;i>0;i--){const j=Math.floor(r()*(i+1));[ks[i],ks[j]]=[ks[j],ks[i]]}
    const h=(a,b)=>rstep(r,a,b,5);html='<p>Auf dem Karopapier ist der Eckpunkt A zweimal vorgedruckt. 2 Kästchen sind 1 cm.</p>';
    [0,1].forEach(i=>{const A=LK_A[i];let P,tx;
      if(ks[i]==='P'){const a=h(50,90),dx=h(10,35),y=h(25,50);P=[[0,0],[a,0],[a+dx,y],[dx,y]];tx=`ein Parallelogramm: ${G('a = '+fcm(a))} nach rechts. D liegt ${G(fcm(dx)+' weiter rechts')} und ${G(fcm(y)+' höher')} als A.`}
      if(ks[i]==='T'){const a=h(70,120),c=h(30,a-30),dx=h(10,a-c-10),y=h(25,50);P=[[0,0],[a,0],[dx+c,y],[dx,y]];tx=`ein Trapez mit a ∥ c: ${G('a = '+fcm(a))}, ${G('c = '+fcm(c))}. D liegt ${G(fcm(dx)+' weiter rechts')} und ${G(fcm(y)+' höher')} als A.`}
      if(ks[i]==='A'){const e=rstep(r,60,120,10);let q=rstep(r,30,60,10);if(q===e)q-=20;P=[[0,0],[e/2,-q/2],[e,0],[e/2,q/2]];tx=`eine Raute: Die Diagonale e geht von A waagerecht nach rechts, ${G('e = '+fcm(e))}, ${G('f = '+fcm(q))}.`}
      if(ks[i]==='D'){const e=h(70,120),q=rstep(r,30,60,10),x=h(15,Math.floor(e/2/5)*5-10);P=[[0,0],[x,-q/2],[e,0],[x,q/2]];tx=`ein Drachenviereck: Die Diagonale e geht von A waagerecht nach rechts, ${G('e = '+fcm(e))}, ${G('f = '+fcm(q))}. f schneidet e ${G(fcm(x)+' von A entfernt')}.`}
      const Z=P.map(p=>zuFig([A[0]+p[0],A[1]-p[1]]));f.poly(Z);Z.forEach(p=>f.pt(p));labelPts(f,Z,['A','B','C','D']);
      if(ks[i]==='A'||ks[i]==='D'){f.line(Z[0],Z[2],'help');f.line(Z[1],Z[3],'help')}
      html+=`<p><b>Viereck ${i+1}:</b> Zeichne ${tx}</p>`;
      checks.push({t:`Viereck ${i+1}: Alle Eckpunkte liegen in den hellblauen Kreisen.`,tip:'Zähle die Kästchen noch einmal: 2 Kästchen sind 1 cm.'},{t:`Viereck ${i+1}: B, C und D stehen an den richtigen Ecken.`,tip:'Beschrifte gegen den Uhrzeigersinn: A, B, C, D.'})});
    html+=`<p>Miss bei Viereck 1 ${S('die Seite b = '+ov('BC'))}.</p>`;const pts=f.items.filter(i=>i.t==='pt');answer='Bei Viereck 1 ist b ≈ '+fcm(dist(pts[1].p,pts[2].p))+'. 1 mm Abweichung ist in Ordnung.';
  }
  if(k==='X'){
    const V=(k2,y0)=>{for(let i=0;i<4000;i++){let P;const a=[ri(r,1,9),y0+ri(r,0,5)],u=ri(r,2,6),v=ri(r,0,3),p=add(a,[u,v]);
        if(k2==='Q')P=[a,p,add(p,[-v,u]),add(a,[-v,u])];
        if(k2==='R'){const m=pick(r,[1,2,3]),n=pick(r,[1,2,3]),e=ri(r,1,3),g=ri(r,0,2);if(m===n)continue;P=[a,add(a,[m*e,m*g]),add(a,[m*e-n*g,m*g+n*e]),add(a,[-n*g,n*e])]}
        if(k2==='P'){const w=ri(r,1,4),z=ri(r,2,6);if(u*w+v*z===0||u*u+v*v===w*w+z*z||u*z-v*w<6)continue;P=[a,p,add(p,[w,z]),add(a,[w,z])]}
        if(k2==='A'){const e=ri(r,2,5),q=ri(r,1,4);if(e===q)continue;P=[a,add(a,[e,-q]),add(a,[2*e,0]),add(a,[e,q])]}
        if(k2==='D'){const x=ri(r,1,3),e=ri(r,2*x+1,2*x+6),q=ri(r,1,4);if(q*q===x*(e-x))continue;P=[a,add(a,[x,-q]),add(a,[e,0]),add(a,[x,q])]}
        if(k2==='T'){const h=ri(r,2,6),w=ri(r,0,2),c=ri(r,2,6);if(c===u+2)continue;P=[a,add(a,[u+2,0]),add(a,[w+c,h]),add(a,[w,h])];if(w+c>u+3)continue}
        if(P.some(q=>q[0]<0||q[0]>16||q[1]<y0||q[1]>y0+8))continue;if(Math.min(...P.map((q,j)=>dist(q,P[(j+1)%4])))<2)continue;return P}};
    const N={Q:'Quadrat',R:'Rechteck',P:'Parallelogramm',A:'Raute',D:'Drachenviereck',T:'Trapez'},k1=pick(r,[...'QRPA']),k2=pick(r,[...'QRPADT'].filter(x=>x!==k1)),V1=V(k1,1),V2=V(k2,11),xy=p=>`(${p[0]} | ${p[1]})`;
    [V1,V2].forEach(W=>{const Z=W.map(p=>zuFig([LX_O[0]+10*p[0],LX_O[1]-10*p[1]]));f.poly(Z);Z.forEach(p=>f.pt(p));labelPts(f,Z,W===V1?['A','B','C','D']:['E','F','G','H'])});
    const rauteA=k1==='A'?'eine Raute':'ein '+N[k1];
    html=`<p>Auf dem Blatt ist ein Koordinatensystem vorgedruckt. 2 Kästchen sind 1 Einheit.</p><p><b>1.</b> Trage ein: ${G('A'+xy(V1[0]))}, ${G('B'+xy(V1[1]))}, ${G('C'+xy(V1[2]))}. ${S('Finde D')}, sodass ${rauteA} ABCD entsteht, und zeichne es.</p><p><b>2.</b> Trage ein und verbinde: ${G('E'+xy(V2[0]))}, ${G('F'+xy(V2[1]))}, ${G('G'+xy(V2[2]))}, ${G('H'+xy(V2[3]))}. ${S('Wie heißt das Viereck')}? Gib den genauesten Namen an.</p>`;
    checks=[{t:'A, B und C liegen in den hellblauen Kreisen.',tip:'Erst nach rechts, dann nach oben gehen.'},{t:'D liegt im hellblauen Kreis.',tip:'Von A nach D geht es genauso weit nach rechts oder links und nach oben wie von B nach C.'},{t:'E, F, G und H liegen in den hellblauen Kreisen.',tip:'Erst nach rechts, dann nach oben gehen.'},{t:'Beide Vierecke sind der Reihe nach verbunden.',tip:'Verbinde A mit B, B mit C, C mit D und D mit A.'}];
    answer=`1. D${xy(V1[3])}<br>2. EFGH ist ein${k2==='A'?'e':''} <b>${N[k2]}</b>.`;
  }
  const n=LBLATT[k];
  return{head:LT[k][0].toUpperCase()+LT[k].slice(1),fix:k,sheetHtml:`das Blatt <a href="Zeichenblatt ${n}.pdf" target="_blank" rel="noopener">„${n}“</a>`,html,fig:f.items,checks,answer};
}

/* ---------- Rubrik 5: Spiegeln und Verschieben (Klasse 6, ohne Winkelgrößen, ohne Komma) ---------- */
/* Auf den Blättern sind Punkte vorgedruckt. Die Aufgabe sagt, welche drei das Dreieck bilden. */
const AT={K:'Spiegeln auf Karopapier',G:'Spiegeln mit dem Geodreieck',V:'Verschieben',X:'Vier Quadranten'};
const ABLATT={K:'Spiegeln auf Karopapier',G:'Spiegeln mit dem Geodreieck',V:'Verschieben',X:'Vier Quadranten'};
const ABC=[...'ABCDEFGH'];
const AG_A=[[[105,108],78,50],[[105,221],12,88]]; // Punkt auf der Achse, Richtung, halbe Länge
const AG_P=[[[-38,60],[-12,70],[22,63],[39,37],[8,41],[-20,32],[-41,18],[27,15]],[[-68,29],[-42,13],[-14,37],[9,21],[41,33],[66,14],[-52,-19],[24,-16]]]; // entlang der Achse, Abstand
const agP=(i,j)=>{const[p,a]=AG_A[i],[u,d]=AG_P[i][j];return bl(bl(p,a,u),a+90,d)};
const kz=(x,y)=>[14+5*x,54+5*y]; // Kästchen von links oben
const AK_P=[[[3,13],[8,14],[14,12],[5,8],[11,9],[16,6],[8,3],[13,4]],[[5,20],[10,26],[14,18],[19,21],[23,27],[27,19],[32,22],[30,26]],[[5,41],[10,42],[14,39],[4,35],[9,37],[15,35],[8,33],[13,32]]];
const AV_K=[[10,16],[15,18],[18,13],[12,10],[20,8],[23,16],[15,6],[25,11]];
const AV_W=[[72,245],[94,252],[118,240],[80,222],[103,228],[124,215],[88,205],[110,202]];
const AV_V=[['u',[16,196],12,45],['v',[16,212],-24,40],['w',[24,268],62,34]];
const AX_O=[105,164];
function vordruckA(k){
  const L=[],T=[],l=(p,q,c='#111',w=.35)=>L.push({p,q,c,w}),t=(p,s,o={})=>T.push({p,txt:s,...o});
  const pkt=(p,n,bg)=>{l([p[0]-1.1,p[1]-1.1],[p[0]+1.1,p[1]+1.1],'#111',.4);l([p[0]-1.1,p[1]+1.1],[p[0]+1.1,p[1]-1.1],'#111',.4);t([p[0]-3.1,p[1]-2.6],n,{b:1,s:3.8,bg})};
  const karo=(y0,y1)=>{for(let i=0;i<=36;i++)l([14+5*i,54+5*y0],[14+5*i,54+5*y1],'#b4c6d8',.2);for(let i=y0;i<=y1;i++)l([14,54+5*i],[194,54+5*i],'#b4c6d8',.2)};
  if(k==='G'){l([12,164],[198,164],'#999',.2);
    AG_A.forEach(([p,a,h],i)=>{l(bl(p,a+180,h),bl(p,a,h),'#2E7D32',.6);t(bl(bl(p,a,h-3),a-90,4.5),'g',{i:1,b:1,c:'#2E7D32'});ABC.forEach((n,j)=>pkt(agP(i,j),n));t([16,58+112*i],'Aufgabe '+(i+1),{b:1,al:'left'})})}
  if(k==='K'){karo(0,44);[16,30].forEach(y=>l(kz(0,y),kz(36,y),'#777',.4));
    l(kz(18,.2),kz(18,15.8),'#2E7D32',.7);t([kz(18,0)[0]+3.6,kz(0,1)[1]+1],'g',{i:1,b:1,c:'#2E7D32',bg:1});l(kz(.2,23),kz(35.8,23),'#2E7D32',.7);t([kz(35,0)[0],kz(0,23)[1]-3.6],'h',{i:1,b:1,c:'#2E7D32',bg:1});
    const Z=kz(18,37);L.push({p:Z,q:[Z[0]+.01,Z[1]],c:'#C62828',w:1.8});t([Z[0]+3.6,Z[1]-3],'Z',{b:1,c:'#C62828',bg:1});
    AK_P.forEach((P,i)=>{P.forEach((q,j)=>pkt(kz(...q),ABC[j],1));t([16,[58,138,208][i]],'Aufgabe '+(i+1)+(i===2?' ★★★':''),{b:1,al:'left',bg:1})})}
  if(k==='V'){karo(0,22);l([12,164.6],[198,164.6],'#999',.2);AV_K.forEach((q,j)=>pkt(kz(...q),ABC[j],1));AV_W.forEach((p,j)=>pkt(p,ABC[j]));
    AV_V.forEach(([n,p,a,m])=>{const q=bl(p,a,m);l(p,q,'#00838F',.6);l(q,bl(q,a+158,3.4),'#00838F',.6);l(q,bl(q,a-158,3.4),'#00838F',.6);t(bl(bl(p,a,m/2),a+90,3.6),n,{i:1,b:1,c:'#00838F'})});
    t([16,58],'Aufgabe 1',{b:1,al:'left',bg:1});t([16,170],'Aufgabe 2',{b:1,al:'left'})}
  if(k==='X'){const[x,y]=AX_O;for(let i=-16;i<=16;i++)l([x+5*i,y-100],[x+5*i,y+100],'#b4c6d8',.2);for(let i=-20;i<=20;i++)l([x-80,y+5*i],[x+80,y+5*i],'#b4c6d8',.2);
    l([x-80,y],[x+86,y],'#111',.5);l([x,y+100],[x,y-106],'#111',.5);[-1.1,1.1].forEach(d=>{l([x+86,y],[x+83.5,y+d],'#111',.5);l([x,y-106],[x+d,y-103.5],'#111',.5)});
    for(let i=-8;i<=8;i++)if(i){l([x+10*i,y-1],[x+10*i,y+1]);t([x+10*i,y+4],String(i).replace('-','−'),{s:3.2,bg:1})}for(let i=-10;i<=10;i++)if(i){l([x-1,y-10*i],[x+1,y-10*i]);t([x-4.2,y-10*i],String(i).replace('-','−'),{s:3.2,bg:1})}
    t([x-3,y+4],'0',{s:3.2,bg:1});t([x+85,y+5],'x',{i:1,b:1});t([x+4.5,y-104],'y',{i:1,b:1});
    [['Quadrant I',62,-97],['Quadrant II',-62,-97],['Quadrant III',-62,97],['Quadrant IV',62,97]].forEach(([n,a,b])=>t([x+a,y+b],n,{b:1,s:3.6,c:'#00838F',bg:1}))}
  return{L,T};
}
function genAbb(r,k){
  const f=Fig();let html='',checks=[],answer='';const st1=s=>s+'′',ar=P=>Math.abs((P[1][0]-P[0][0])*(P[2][1]-P[0][1])-(P[2][0]-P[0][0])*(P[1][1]-P[0][1]))/2;
  const HL='Hilfslinien hauchdünn zeichnen, die fertige Figur kräftig nachziehen.';
  const wahl=(P,ok=()=>true)=>{for(let i=0;i<5000;i++){const a=ri(r,0,7),b=ri(r,0,7),c=ri(r,0,7);if(!(a<b&&b<c))continue;const Q=[P[a],P[b],P[c]];const mn=Math.min(dist(Q[0],Q[1]),dist(Q[1],Q[2]),dist(Q[0],Q[2]));if(ar(Q)>260&&mn>18&&2*ar(Q)/Math.max(dist(Q[0],Q[1]),dist(Q[1],Q[2]),dist(Q[0],Q[2]))>11&&ok(Q))return{Q,N:[ABC[a],ABC[b],ABC[c]]}}};
  const zeig=(Q,B,N,hilf=true)=>{const q=Q.map(zuFig),b=B.map(zuFig);f.poly(q);if(hilf)q.forEach((p,i)=>f.line(p,b[i],'help'));f.poly(b);b.forEach(p=>f.pt(p));labelPts(f,b,N.map(st1),5)};
  const spG=(p,o,a)=>{const v=sub(p,o),u=[Math.cos(rad(a)),-Math.sin(rad(a))],s=v[0]*u[0]+v[1]*u[1];return sub(add(o,mul(u,2*s)),v)};
  if(k==='G'){
    AG_A.forEach(([o,a],i)=>{const ab=p=>-(p[0]-o[0])*Math.sin(rad(a))-(p[1]-o[1])*Math.cos(rad(a));
      const W=wahl(ABC.map((_,j)=>agP(i,j)),i?Q=>Q.some(p=>ab(p)>0)&&Q.some(p=>ab(p)<0):undefined);zeig(W.Q,W.Q.map(p=>spG(p,o,a)),W.N);
      html+=`<p><b>${i+1}.</b> Verbinde ${G(W.N.join(', '))} zu einem Dreieck. Spiegle es an g.${i?' Achtung: g geht durch das Dreieck!':''}</p>`;
      if(!i){html+=`<p>${S('Miss den Abstand von '+W.N[0]+' zu g')}.</p>`;answer='Der Abstand von '+W.N[0]+' zu g beträgt '+fcm(Math.abs(ab(W.Q[0])))+'.'}
      checks.push({t:`Aufgabe ${i+1}: ${und(W.N.map(st1))} liegen in den hellblauen Kreisen.`,tip:'Lege die Mittellinie des Geodreiecks genau auf g und die lange Kante an den Punkt. Miss auf beiden Seiten von g den gleichen Abstand.'})});
    checks.push({t:'Die Bildpunkte sind mit Strich beschriftet, z. B. A′.',tip:'Der Bildpunkt von A heißt A′.'});
  }
  if(k==='K'){
    const tx=['Spiegle es an g.','Spiegle es an h.','Drehe es mit einer halben Drehung um Z (Punktspiegelung).'],S3=[(x,y)=>[36-x,y],(x,y)=>[x,46-y],(x,y)=>[36-x,74-y]];
    const tp=['Zähle die Kästchen von jedem Punkt bis zur Achse und auf der anderen Seite genauso weit.','Zähle senkrecht zur Achse: hier also nach oben oder nach unten.','Zähle von jedem Punkt aus, wie viele Kästchen es nach rechts und nach oben oder unten bis Z sind. Gehe von Z genauso weiter.'];
    [0,1,2].forEach(i=>{const W=wahl(AK_P[i].map(q=>kz(...q)),i===1?Q=>Q.some(p=>p[1]<169)&&Q.some(p=>p[1]>169):undefined);zeig(W.Q,W.Q.map(p=>kz(...S3[i](Math.round((p[0]-14)/5),Math.round((p[1]-54)/5)))),W.N);
      html+=`<p><b>${i+1}.</b> ${i===2?'★★★ ':''}Verbinde ${G(W.N.join(', '))} zu einem Dreieck. ${tx[i]}</p>`;checks.push({t:`Aufgabe ${i+1}: ${und(W.N.map(st1))} liegen in den hellblauen Kreisen.`,tip:tp[i]})});
  }
  if(k==='V'){
    let W,dx,dy;for(let i=0;i<3000;i++){dx=pick(r,[-1,1])*ri(r,5,12);dy=pick(r,[-1,1])*ri(r,2,6);W=wahl(AV_K.map(q=>kz(...q)));if(W.Q.every(p=>{const x=(p[0]-14)/5+dx,y=(p[1]-54)/5-dy;return x>=1&&x<=35&&y>=2&&y<=21}))break}
    zeig(W.Q,W.Q.map(p=>add(p,[5*dx,-5*dy])),W.N,false);
    html=`<p><b>1.</b> Verbinde ${G(W.N.join(', '))} zu einem Dreieck. Verschiebe es um ${G(Math.abs(dx)+' Kästchen nach '+(dx>0?'rechts':'links'))} und ${G(Math.abs(dy)+' Kästchen nach '+(dy>0?'oben':'unten'))}.</p>`;
    checks.push({t:`Aufgabe 1: ${und(W.N.map(st1))} liegen in den hellblauen Kreisen.`,tip:'Zähle für jeden Eckpunkt neu, erst nach rechts oder links, dann nach oben oder unten.'});
    const[n,,a,m]=pick(r,AV_V),U=wahl(AV_W);zeig(U.Q,U.Q.map(p=>bl(p,a,m)),U.N);
    html+=`<p><b>2.</b> Verbinde ${G(U.N.join(', '))} zu einem Dreieck. Verschiebe es entlang des Pfeils ${G('<i>'+n+'</i>')}.</p><p>${S('Miss die Länge des Pfeils')}.</p>`;
    checks.push({t:`Aufgabe 2: ${und(U.N.map(st1))} liegen in den hellblauen Kreisen.`,tip:'Zeichne durch jeden Eckpunkt eine Parallele zum Pfeil und trage darauf die Länge des Pfeils ab.'});
    answer='Der Pfeil '+n+' ist '+fcm(m)+' lang.';
  }
  if(k==='X'){
    const pz=(n,p)=>n+'('+p.map(v=>String(v).replace('-','−')).join(' | ')+')',mm=p=>[AX_O[0]+10*p[0],AX_O[1]-10*p[1]],an=pick(r,['y','x']);
    const drei=(x0,x1,y0,y1,ok)=>{for(let i=0;i<9000;i++){const Q=[0,1,2].map(()=>[ri(r,x0,x1),ri(r,y0,y1)]),A=ar(Q);if(A<4||A>14||Math.min(dist(Q[0],Q[1]),dist(Q[1],Q[2]),dist(Q[0],Q[2]))<2.5)continue;
        Q.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);if((Q[1][0]-Q[0][0])*(Q[2][1]-Q[0][1])-(Q[2][0]-Q[0][0])*(Q[1][1]-Q[0][1])<0)[Q[1],Q[2]]=[Q[2],Q[1]];if(!ok||ok(Q))return Q}};
    const frei=Q=>{const c=centroid(Q);return Q.every(p=>{const l=add(mul(p,10),mul(nrm(sub(p,c)),5)),x=l[0],y=l[1];return!(x>-9&&x<3)&&!(y>-8&&y<3)&&!(Math.abs(Math.abs(x)-62)<15&&Math.abs(y)>89)&&Math.abs(y)<101})}; // Punktnamen nicht auf Achsenzahlen oder Quadrantennamen
    const sx=pick(r,[-1,1]),sy=pick(r,[-1,1]);let A,B,C,D,dx,dy;
    if(an==='y'){const o=Q=>frei(Q)&&frei(Q.map(p=>[-p[0],p[1]]));A=sx<0?drei(-7,-2,2,8,o):drei(2,7,2,8,o);B=A.map(p=>[-p[0],p[1]])}else{const o=Q=>frei(Q)&&frei(Q.map(p=>[p[0],-p[1]]));A=sy<0?drei(-7,-2,-8,-2,o):drei(-7,-2,2,8,o);B=A.map(p=>[p[0],-p[1]])}
    for(let i=0;i<4000;i++){dx=pick(r,[-1,1])*ri(r,an==='y'?5:0,an==='y'?9:3);dy=pick(r,[-1,1])*ri(r,an==='y'?0:6,an==='y'?3:12);if(!dx||!dy)continue;C=an==='y'?drei(-7,7,-8,-1,frei):drei(1,7,-8,8,frei);D=C.map(p=>add(p,[dx,dy]));if(!frei(D))continue;
      if(D.every(p=>an==='y'?Math.abs(p[0])<=7&&p[1]<=-1&&p[1]>=-9:p[0]>=1&&p[0]<=7&&Math.abs(p[1])<=9)&&(an==='y'?Math.min(...D.map(p=>p[0]))>Math.max(...C.map(p=>p[0]))||Math.max(...D.map(p=>p[0]))<Math.min(...C.map(p=>p[0])):Math.min(...D.map(p=>p[1]))>Math.max(...C.map(p=>p[1]))||Math.max(...D.map(p=>p[1]))<Math.min(...C.map(p=>p[1]))))break}
    const N1=['A','B','C'],N2=['D','E','F'];const mal=(Q,Bi,N,h)=>{zeig(Q.map(mm),Bi.map(mm),N,h);const q=Q.map(p=>zuFig(mm(p)));q.forEach(p=>f.pt(p));labelPts(f,q,N,5)};mal(A,B,N1,true);mal(C,D,N2,false);
    html=`<p>Auf dem Blatt ist ein Koordinatensystem mit vier Quadranten vorgedruckt. 2 Kästchen sind 1 Einheit.</p><p><b>1.</b> Zeichne das Dreieck ${A.map((p,i)=>G(pz(N1[i],p))).join(', ')}. Spiegle es an der ${G(an+'-Achse')}.</p><p><b>2.</b> Zeichne das Dreieck ${C.map((p,i)=>G(pz(N2[i],p))).join(', ')}. Verschiebe es um ${G(Math.abs(dx)+' nach '+(dx>0?'rechts':'links'))} und ${G(Math.abs(dy)+' nach '+(dy>0?'oben':'unten'))}.</p><p>${S('Schreibe die Koordinaten der Bildpunkte auf')}.</p>`;
    const T='Erst nach rechts oder links gehen, dann nach oben oder unten. Bei Minus geht es nach links oder nach unten.';
    checks=[{t:'A, B, C und D, E, F liegen in den hellblauen Kreisen.',tip:T},{t:'A′, B′ und C′ liegen in den hellblauen Kreisen.',tip:`Zähle von jedem Punkt ${an==='y'?'waagerecht zur y-Achse':'senkrecht zur x-Achse'} und auf der anderen Seite genauso weit.`},{t:'D′, E′ und F′ liegen in den hellblauen Kreisen.',tip:'Verschiebe jeden Eckpunkt gleich weit.'}];
    answer='1. '+B.map((p,i)=>pz(st1(N1[i]),p)).join(', ')+'<br>2. '+D.map((p,i)=>pz(st1(N2[i]),p)).join(', ');
  }
  html+=`<p>✎ ${HL}</p>`;
  return{head:AT[k],fix:'A'+k,sheetHtml:`das Blatt <a href="Zeichenblatt ${ABLATT[k]}.pdf" target="_blank" rel="noopener">„${ABLATT[k]}“</a>`,html,fig:f.items,checks,answer};
}
function drawVordruck(c,k){const{L,T}=k[0]==='A'?vordruckA(k[1]):k[0]==='C'?vordruckC(k[1]):vordruck(k);c.save();c.lineCap='round';for(const l of L){c.strokeStyle=l.c;c.lineWidth=l.w;c.beginPath();c.moveTo(...l.p);c.lineTo(...l.q);c.stroke()}
  c.fillStyle='#111';c.textBaseline='middle';for(const t of T){c.fillStyle=t.c||'#111';c.font=`${t.i?'italic ':''}${t.b?'bold ':''}${t.s||4}px Arial`;c.textAlign=t.al||'center';c.fillText(t.txt,t.p[0],t.p[1])}c.restore()}

/* ---------- Rubrik 6: Zirkel und Lineal (Klasse 6, ohne Komma) ---------- */
const CT={D:'Dreieck aus drei Seiten',M:'Mittelsenkrechte',W:'Winkelhalbierende',T:'Kreis und Tangente',H:'Satz des Thales'};
const CBLATT={D:'Dreieck mit dem Zirkel',M:'Mittelsenkrechte',W:'Winkelhalbierende',T:'Kreis und Tangente',H:'Satz des Thales'};
const CP={D:[[[45,152],0,105,'A'],[[45,262],0,105,'A']],M:[[[38,118],8,105,'A'],[[62,252],33,105,'A']],W:[[[42,150],8,80,'S'],[[96,258],0,85,'S']],T:[[[78,112],25,70,'M'],[[70,222],-12,78,'M']],H:[[[42,148],0,115,'A'],[[42,258],0,115,'A']]};
function vordruckC(k){
  const L=[],T=[],l=(p,q,c='#111',w=.35)=>L.push({p,q,c,w}),t=(p,s,o={})=>T.push({p,txt:s,...o});
  l([12,164],[198,164],'#999',.2);
  CP[k].forEach(([p,a,len_,n],i)=>{l(p,bl(p,a,len_));
    if(n==='M'){l([p[0]-1.2,p[1]-1.2],[p[0]+1.2,p[1]+1.2],'#111',.4);l([p[0]-1.2,p[1]+1.2],[p[0]+1.2,p[1]-1.2],'#111',.4)}else if(n==='A')l(bl(p,a+90,1.6),bl(p,a-90,1.6),'#111',.4);
    t(bl(p,a+180,5),n,{b:1});t([16,58+112*i],'Aufgabe '+(i+1),{b:1,al:'left'})});
  return{L,T};
}
function genZirkel(r,k){
  const f=Fig(),checks=[];let html='',ans=[];const ue=(p,a,d)=>bl(p,a,d),strich=(p,a)=>lin(f,bl(p,a+90,1.8),bl(p,a-90,1.8)),nam=(p,n,a,d=5)=>f.text(zuFig(bl(p,a,d)),n),bog=(p,rr,a,w)=>f.arc(zuFig(p),rr,a-w/2,a+w/2);
  const ri2=(a,b)=>2*ri(r,a/2,b/2),AB_=ov('AB'),HZ='Hilfslinien hauchdünn zeichnen. Die Zirkelbögen bleiben stehen.',W2=(p,q)=>angOf([q[0]-p[0],p[1]-q[1]]);
  CP[k].forEach(([p,a,,n],i)=>{const A='Aufgabe '+(i+1)+': ';
    if(k==='D'){let c,x,y,u;for(;;){c=ri(r,60,95);const b=ri(r,42,85),d=i?b:ri(r,42,85);if(b+d<c+14||b+c<d+12||d+c<b+12)continue;x=(b*b-d*d+c*c)/2/c;y=Math.sqrt(b*b-x*x);if(y<24||y>78||x<-18||x>c+18)continue;u=[d,b,c];break}
      const B=bl(p,a,c),C=[p[0]+x,p[1]-y];lin(f,p,B);strich(B,a);lin(f,B,C);lin(f,p,C);f.pt(zuFig(C));f.pt(zuFig(B));nam(B,'B',a);nam(C,'C',90);bog(p,u[1],W2(p,C),26);bog(B,u[0],W2(B,C),26);
      const g=angAt(C,p,B);html+=`<p><b>${i+1}.</b> Konstruiere das Dreieck ABC mit ${G('a = '+fcm(u[0]))}, ${G('b = '+fcm(u[1]))} und ${G('c = '+fcm(u[2]))}.</p>`;ans.push(`${i+1}. γ ≈ ${Math.round(g)}°`);
      checks.push({t:A+'C liegt im hellblauen Kreis.',tip:'Um A zeichnest du den Bogen mit r = b, um B den Bogen mit r = a.'})}
    if(k==='M'){const c=ri2(56,i?82:96),B=bl(p,a,c),m=bl(p,a,c/2),rr=c/2+10,h=Math.sqrt(rr*rr-c*c/4);lin(f,p,B);strich(B,a);f.pt(zuFig(B));nam(B,'B',a);lin(f,bl(m,a+90,h+7),bl(m,a-90,h+7));f.text(zuFig(bl(bl(m,a+90,h+3),a,4)),'m','side');rechts(f,m,a);
      [90,-90].forEach(s=>{const X=bl(m,a+s,h);bog(p,rr,W2(p,X),24);bog(B,rr,W2(B,X),24)});
      html+=`<p><b>${i+1}.</b> Trage ${G(AB_+' = '+fcm(c))} ab. Konstruiere die Mittelsenkrechte m mit Zirkel und Lineal.</p>`;ans.push(`${i+1}. Von A bis zur Mitte: ${fcm(c/2)}`);
      checks.push({t:A+'m liegt überall im hellblauen Streifen.',tip:'Der Radius muss größer als die Hälfte der Strecke sein und bei beiden Bögen gleich bleiben.'})}
    if(k==='W'){const w=i?ri2(100,150):ri2(40,84),e=70;lin(f,p,bl(p,a+w,e));lin(f,p,bl(p,a+w/2,e+6));f.text(zuFig(bl(bl(p,a+w/2,e+2),a+w/2-90,4)),'w','side');const rr=30,P=bl(p,a,rr),Q=bl(p,a+w,rr),q=Math.max(26,rr*Math.sin(rad(w/2))+6),X=bl(p,a+w/2,rr*Math.cos(rad(w/2))+Math.sqrt(q*q-(rr*Math.sin(rad(w/2)))**2));f.arc(zuFig(p),rr,a-6,a+w+6);bog(P,q,W2(P,X),28);bog(Q,q,W2(Q,X),28);
      html+=`<p><b>${i+1}.</b> Trage in S den Winkel ${G('α = '+w+'°')} an. Konstruiere die Winkelhalbierende w mit Zirkel und Lineal.</p>`;ans.push(`${i+1}. Jeder Teil ist ${w/2}° groß.`);
      checks.push({t:A+'Der zweite Schenkel und w liegen in den hellblauen Streifen.',tip:'Miss nach: Beide Teile müssen gleich groß sein.'})}
    if(k==='T'){const rr=i?ri(r,22,33):ri(r,26,41);f.circle(zuFig(p),rr);const quer=(d,h,nm)=>{const m=bl(p,a,d);lin(f,bl(m,a+90,h),bl(m,a-90,h));f.text(zuFig(bl(bl(m,a+90,h-3),a,4)),nm,'side');rechts(f,m,a)};
      if(!i){quer(rr,34,'t');const B=bl(p,a,rr);f.pt(zuFig(B));f.text(zuFig(bl(bl(B,a,5),a-90,5)),'B');html+=`<p><b>1.</b> Zeichne um M einen Kreis mit ${G('r = '+fcm(rr))}. Er schneidet den Strahl in B. Zeichne in B die Tangente t.</p>`;ans.push('1. d = '+fcm(2*rr));checks.push({t:A+'Kreis und Tangente liegen in den hellblauen Streifen.',tip:'Die Tangente steht in B senkrecht auf dem Radius. Lege die Mittellinie des Geodreiecks auf den Strahl.'})}
      else{const d1=rr+ri(r,8,16),d2=rr-ri(r,8,15);quer(d1,30,'p');quer(d2,40,'s');const h=2*Math.sqrt(rr*rr-d2*d2);html+=`<p><b>2.</b> Zeichne um M einen Kreis mit ${G('d = '+fcm(2*rr))}. Zeichne senkrecht zum Strahl die Gerade p mit dem ${G('Abstand '+fcm(d1))} von M und die Gerade s mit dem ${G('Abstand '+fcm(d2))} von M.</p><p>${S('Welche Gerade ist die Passante, welche die Sekante')}?</p>`;ans.push(`2. r = ${fcm(rr)}, p ist eine Passante, s ist eine Sekante. Die Sehne auf s ist etwa ${fcm(h)} lang.`);checks.push({t:A+'Der Kreis, p und s liegen in den hellblauen Streifen.',tip:'Stelle den Zirkel auf den Radius ein, nicht auf den Durchmesser.'})}}
    if(k==='H'){const c=ri2(66,i?96:100),b=ri(r,30,c-22),B=bl(p,a,c),M=bl(p,a,c/2),al=dg(Math.acos(b/c)),C=i?bl(B,180-al,b):bl(p,al,b),o=Math.sqrt(c*c-b*b);lin(f,p,B);strich(B,a);f.pt(zuFig(B));nam(B,'B',a);lin(f,p,C);lin(f,B,C);f.pt(zuFig(C));nam(C,'C',W2(M,C));f.arc(zuFig(M),c/2,0,180);f.text(zuFig([M[0],M[1]+5]),'M','small');strich(M,a);rechts(f,C,W2(C,p));
      html+=`<p><b>${i+1}.</b> Konstruiere mit dem Satz des Thales ein Dreieck ABC mit ${G('γ = 90°')}, ${G('c = '+fcm(c))} und ${G((i?'a':'b')+' = '+fcm(b))}.</p>`;ans.push(`${i+1}. ${i?'b':'a'} ≈ ${fcm(o)}`);
      checks.push({t:A+'C liegt im hellblauen Kreis.',tip:`Zeichne den Halbkreis um die Mitte von ${AB_}. Schlage dann um ${i?'B':'A'} einen Bogen.`})}
  });
  html+=`<p>${{D:S('Miss danach den Winkel γ')+' in beiden Dreiecken.',M:S('Miss die Strecke von A bis zur Mitte')+'.',W:S('Miss beide Teile')+' zur Kontrolle.',T:'',H:S('Miss danach die dritte Seite')+'.'}[k]}</p>`;
  checks.push({t:HZ,tip:'Mit spitzem Bleistift wird es genau.'});if(k!=='W'&&k!=='T')checks.push({t:'Der Endpunkt B hat einen kleinen senkrechten Strich.',tip:'Anfangs- und Endpunkt jeder Strecke werden so gekennzeichnet.'});
  const n=CBLATT[k];return{head:CT[k],fix:'C'+k,sheetHtml:`das Blatt <a href="Zeichenblatt ${n}.pdf" target="_blank" rel="noopener">„${n}“</a>`,html,fig:f.items,checks,answer:'Zum Vergleichen: '+ans.join('<br>')};
}
/* ---------- Codes ---------- */
function makeTask(code){
  const m=/^([A-Z]{1,2}\d?)-(\d{4})$/.exec(code.trim().toUpperCase());if(!m)return null;
  const pre=m[1],seed=+m[2];let h=0;for(const ch of pre)h=h*31+ch.charCodeAt(0);
  const r=mulberry32(seed*7919+h*104729);let t=null,sel={};OHNE_KOMMA=/^(L[SPRQKX]|A[KGVX]|C[DMWTH])$/.test(pre);
  if(pre==='W'){t=genWinkel(r);sel={rub:'winkel'}}
  else if(/^D[1-4]$/.test(pre)){t=genDreieck(r,+pre[1]);sel={rub:'figur',fig:'D'}}
  else if(/^V[QRPATD]$/.test(pre)){t=genViereck(r,pre[1]);sel={rub:'figur',fig:'V'}}
  else if(pre==='K'){t=genKreis(r);sel={rub:'figur',fig:'K'}}
  else if(/^[SZN][WQPDHRC]2?$/.test(pre)){t=genKoerper(r,pre[0],pre[1],pre[2]==='2');sel={rub:'koerper',kmode:pre[0],kbody:pre[1],kmass:pre[2]==='2'?'2':'1'}}
  else if(/^L[SPRQKX]$/.test(pre)){t=genLinien(r,pre[1]);sel={rub:'linien',ltype:pre[1]}}
  else if(/^A[KGVX]$/.test(pre)){t=genAbb(r,pre[1]);sel={rub:'abb',atype:pre[1]}}
  else if(/^C[DMWTH]$/.test(pre)){t=genZirkel(r,pre[1]);sel={rub:'zirkel',ctype:pre[1]}}
  if(!t)return null;t.code=pre+'-'+m[2];t.sel=sel;return t;
}

/* ---------- Auswahl ---------- */
const st={rub:'winkel',fig:'D',dtype:'mix',vtype:'mix',kmode:'S',kbody:'Q',kmass:'1',ltype:'S',atype:'K',ctype:'M'};
try{Object.assign(st,JSON.parse(localStorage.getItem('zw-sel')||'{}'))}catch(e){}
function saveSel(){try{localStorage.setItem('zw-sel',JSON.stringify(st))}catch(e){}}
function seg(label,key,opts){return `<div class="seg"><span class="lbl">${label}</span>${opts.map(([v,t])=>`<button type="button" data-k="${key}" data-v="${v}" aria-pressed="${st[key]===v}">${t}</button>`).join('')}</div>`}
function renderOpts(){
  document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.rub===st.rub));
  let h='';
  if(st.rub==='winkel')h=`<div class="seg"><span class="lbl">Aufgabe</span><span>Fünf Winkel auf dem Winkelblatt: spitz, stumpf, überstumpf und manchmal recht oder gestreckt.</span></div>`;
  else if(st.rub==='figur'){h=seg('Figur','fig',[['D','Dreiecke'],['V','Vierecke'],['K','Kreis']]);
    if(st.fig==='D')h+=seg('Gegeben','dtype',[['mix','gemischt'],...Object.entries(TRI_TYPES)]);
    if(st.fig==='V')h+=seg('Viereck','vtype',[['mix','gemischt'],...Object.entries(VK)]);}
  else if(st.rub==='linien')h=seg('Thema','ltype',Object.entries(LT));
  else if(st.rub==='abb')h=seg('Thema','atype',Object.entries(AT));
  else if(st.rub==='zirkel')h=seg('Thema','ctype',Object.entries(CT));
  else{if(st.kbody==='C')st.kmode='N';if(st.kmode!=='N'&&st.kbody==='H')st.kbody='P';
    const bl=st.kmode==='N'?[['W','Würfel'],['Q','Quader'],['D','Prisma'],['H','Pyramide'],['R','Pyramide mit Rechteck'],['P','Pyramide mit Zirkel ★★★'],['C','Zylinder']]:[['W','Würfel'],['Q','Quader'],['D','Prisma'],['P','Pyramide'],['R','Pyramide mit Rechteck']];
    h=seg('Darstellung','kmode',st.kbody==='C'?[['N','Netz']]:Object.entries(MODE))+seg('Körper','kbody',bl)+seg('Maßstab','kmass',[['1','1 : 1'],['2','1 : 2 ★★']]);}
  $('#opts').innerHTML=h;
}
$('#opts').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;st[b.dataset.k]=b.dataset.v;saveSel();renderOpts();newTask()});
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-rub]');if(!b)return;st.rub=b.dataset.rub;saveSel();renderOpts();newTask()});
function randomCode(){
  const r=Math.random;let pre;
  if(st.rub==='winkel')pre='W';
  else if(st.rub==='figur'){if(st.fig==='D')pre='D'+(st.dtype==='mix'?1+Math.floor(r()*4):st.dtype);else if(st.fig==='V')pre='V'+(st.vtype==='mix'?pick(r,Object.keys(VK)):st.vtype);else pre='K'}
  else if(st.rub==='linien')pre='L'+st.ltype;
  else if(st.rub==='abb')pre='A'+st.atype;
  else if(st.rub==='zirkel')pre='C'+st.ctype;
  else pre=st.kmode+st.kbody+(st.kmass==='2'?'2':'');
  return pre+'-'+(1000+Math.floor(r()*9000));
}
let task=null;
function newTask(){loadTask(makeTask(randomCode()))}
function loadTask(t){
  task=t;$('#taskHead').textContent='Aufgabe · '+t.head;$('#taskCode').textContent='Code '+t.code;$('#codeEcho').textContent=t.code;
  $('#taskText').innerHTML=t.html;if(t.sheetHtml)$('#sheetName').innerHTML=t.sheetHtml;else $('#sheetName').textContent=t.sheet||'ein leeres Blatt „Zeichenwerkstatt“';$('#sketch').innerHTML=t.sketch?sketchSVG(t.fig):'';
  document.querySelectorAll('.nurGrad').forEach(e=>e.hidden='LA'.includes(t.code[0]));
  try{localStorage.setItem('zw-code',t.code)}catch(e){}
  resetCheck();
}
$('#newTask').onclick=newTask;
$('#codeForm').addEventListener('submit',e=>{e.preventDefault();const t=makeTask($('#codeIn').value);if(!t){$('#codeMsg').textContent='Diesen Code gibt es nicht. Beispiele: W-4821, NC-2715';return}
  $('#codeMsg').textContent='';Object.assign(st,t.sel);saveSel();renderOpts();loadTask(t);$('#codeIn').value=''});
function sketchSVG(items){const bb=bbox(items),pad=4,W=bb.w+2*pad,H=bb.h+2*pad;
  const L=items.filter(i=>i.t==='line'&&i.st==='main').map(i=>`<line x1="${(i.p[0]-bb.x0+pad).toFixed(1)}" y1="${(bb.y1-i.p[1]+pad).toFixed(1)}" x2="${(i.q[0]-bb.x0+pad).toFixed(1)}" y2="${(bb.y1-i.q[1]+pad).toFixed(1)}"/>`).join('');
  const Cc=items.filter(i=>i.t==='circle').map(i=>`<circle cx="${(i.c[0]-bb.x0+pad).toFixed(1)}" cy="${(bb.y1-i.c[1]+pad).toFixed(1)}" r="${i.r.toFixed(1)}"/>`).join('');
  return `<div class="cap">Form des Netzes (nicht maßstabsgetreu):</div><svg viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" width="${Math.min(260,W*2)}" role="img" aria-label="Skizze der Netzform"><g stroke="currentColor" stroke-width="0.8" fill="none" stroke-linecap="round">${L}${Cc}</g></svg>`}

/* ---------- Foto-Kontrolle: Folie zum Drauflegen ---------- */
const cv=$('#cv'),ctx=cv.getContext('2d');let dpr=1,img=null;
const V={zoom:1,px:0,py:0};
// F: Lage der Folie im Foto (x,y = Mitte in Bildpixeln, k = Bildpixel pro mm, rot in Grad)
const ck={note:'',phase:'none',F:{x:0,y:0,k:1,rot:0},mirror:false,show:true,alpha:.8,answers:{}};
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function resize(){const r=cv.getBoundingClientRect();dpr=window.devicePixelRatio||1;cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);draw()}
new ResizeObserver(resize).observe(cv);
function cw(){return cv.width/dpr}function chh(){return cv.height/dpr}
function fit(){if(!img)return;const z=Math.min(cw()/img.width,chh()/img.height)*0.96;V.zoom=z;V.px=(cw()-img.width*z)/2;V.py=(chh()-img.height*z)/2;draw()}
const i2s=p=>[p[0]*V.zoom+V.px,p[1]*V.zoom+V.py], s2i=p=>[(p[0]-V.px)/V.zoom,(p[1]-V.py)/V.zoom];
function zoomAt(f,c){const ip=s2i(c);V.zoom=Math.max(0.02,Math.min(40,V.zoom*f));V.px=c[0]-ip[0]*V.zoom;V.py=c[1]-ip[1]*V.zoom;draw()}
const foilCenterScreen=()=>ck.phase==='none'?[cw()/2,chh()/2]:i2s([ck.F.x,ck.F.y]);
$('#zIn').onclick=()=>{zoomAt(1.5,foilCenterScreen());const c=foilCenterScreen();V.px+=cw()/2-c[0];V.py+=chh()/2-c[1];draw()};
$('#zOut').onclick=()=>zoomAt(1/1.5,foilCenterScreen());$('#zFit').onclick=fit;

function figCenter(){const b=bbox(task.fig);return[(b.x0+b.x1)/2,(b.y0+b.y1)/2]}
function mmToImg(p,c){const F=ck.F;let d=[p[0]-c[0],-(p[1]-c[1])];if(ck.mirror)d[0]=-d[0];d=rot(mul(d,F.k),F.rot);return[F.x+d[0],F.y+d[1]]}
const TEXT={none:'Noch kein Foto. Fotografiere deine Zeichnung oder probiere das Beispielfoto aus.',
  size:'Lege den blauen Maßstab genau auf den Maßstab deines Blattes (die zwei Quadrate auf die zwei Quadrate). Mit einem Finger schieben, mit zwei Fingern drehen und größer oder kleiner machen.',
  fit:'Schiebe die Folie mit einem Finger auf deine Zeichnung und drehe sie mit zwei Fingern. Liegen deine Linien im hellblauen Bereich?'};
function updateUI(){
  $('#stepNum').textContent=ck.phase==='fit'?'2':'1';$('#stepNum').classList.toggle('done',ck.phase==='fit');
  $('#stepText').textContent=ck.note||TEXT[ck.phase];
  $('#lockBtn').hidden=ck.phase!=='size';$('#undoBtn').hidden=ck.phase!=='fit';
  $('#tools').hidden=ck.phase==='none';$('#sizeGrp').hidden=ck.phase!=='size';$('#selfcheck').hidden=ck.phase!=='fit';$('#tolNote').hidden=ck.phase!=='fit';
  $('#mirrorBtn').hidden=ck.phase!=='fit'||!!task&&'AC'.includes(task.code[0]);
  $('#mirrorBtn').setAttribute('aria-pressed',ck.mirror);$('#ovToggle').setAttribute('aria-pressed',ck.show);$('#ovToggle').textContent=ck.show?'an':'aus';
  draw();
}
function resetCheck(){ck.answers={};ck.note='';if(task&&task.rebuild)task.fig=task.rebuild();ck.mirror=false;if(img)startSize();else{ck.phase='none'}renderSelfcheck();updateUI()}
function startSize(){ // Startgröße schätzen: Blatt füllt etwa 90 % der Bildhöhe
  const k=Math.min(img.height*0.9/297,img.width*0.9/210);const c=s2i([cw()/2,chh()/2]);
  ck.F={x:c[0],y:c[1],k,rot:0};ck.phase='size';
}
function setImage(src){img=src;fit();resetCheck();runAuto();$('#checkBox').scrollIntoView({behavior:'smooth',block:'start'})}
function loadFile(file){if(!file)return;const url=URL.createObjectURL(file);const im=new Image();im.onload=()=>{
  const max=2400,s=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);setImage(c)};
  im.onerror=()=>{$('#stepText').textContent='Das Bild ließ sich nicht öffnen. Versuche es mit einem Foto (JPG oder PNG).'};im.src=url}
$('#camIn').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''};
$('#fileIn').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''};
$('#demoBtn').onclick=()=>setImage(makeSample(task));
$('#lockBtn').onclick=()=>{ck.phase='fit';ck.note='';updateUI()};
$('#autoBtn').onclick=()=>{ck.note='';runAuto()};
$('#undoBtn').onclick=()=>{ck.phase='size';ck.note='';updateUI()};
$('#mirrorBtn').onclick=()=>{ck.mirror=!ck.mirror;updateUI()};
$('#ovToggle').onclick=()=>{ck.show=!ck.show;updateUI()};
$('#ovAlpha').oninput=e=>{ck.alpha=e.target.value/100;draw()};
document.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{const[x,y]=b.dataset.mv.split(',').map(Number),s=ck.F.k*0.5;ck.F.x+=x*s;ck.F.y+=y*s;draw()});
document.querySelectorAll('[data-rot]').forEach(b=>b.onclick=()=>{ck.F.rot+=0.5*b.dataset.rot;draw()});
document.querySelectorAll('[data-sz]').forEach(b=>b.onclick=()=>{ck.F.k*=1+0.005*b.dataset.sz;draw()});

function sampleArc(c,r,a0,a1){const n=Math.max(8,Math.ceil(Math.abs(a1-a0)/3)),o=[];for(let i=0;i<=n;i++)o.push(add(c,polar(r,a0+(a1-a0)*i/n)));return o}
function pathPts(c,M,pts){c.beginPath();pts.forEach((p,i)=>{const s=M(p);i?c.lineTo(s[0],s[1]):c.moveTo(s[0],s[1])})}
function drawOverlay(c,M,k,alpha){
  const sol=css('--sol')||'#1565C0';c.save();c.globalAlpha=alpha;c.lineCap='round';c.lineJoin='round';
  const band='rgba(21,101,192,0.26)';
  c.strokeStyle=band;c.fillStyle=band;c.lineWidth=2*k;
  for(const it of task.fig){
    if(it.t==='line'&&(it.st==='main'||it.st==='hidden')){pathPts(c,M,[it.p,it.q]);c.stroke()}
    else if(it.t==='circle'){pathPts(c,M,sampleArc(it.c,it.r,0,360));c.stroke()}
    else if(it.t==='wedge'){pathPts(c,M,[it.c,...sampleArc(it.c,it.r,it.a0,it.a1)]);c.closePath();c.fill()}
    else if(it.t==='pt'){const s=M(it.p);c.beginPath();c.arc(s[0],s[1],1.3*k,0,7);c.fill()}
  }
  c.strokeStyle='#8a8f8a';c.lineWidth=Math.max(1,0.18*k);c.setLineDash([6,5]);
  for(const it of task.fig)if(it.t==='line'&&it.st==='help'){pathPts(c,M,[it.p,it.q]);c.stroke()}
  c.setLineDash([]);
  c.strokeStyle=sol;c.fillStyle=sol;const lw=Math.max(1.4,0.3*k);
  for(const it of task.fig){
    c.lineWidth=lw;c.setLineDash([]);
    if(it.t==='line'){if(it.st==='help')continue;if(it.st==='hidden')c.setLineDash([Math.max(5,2*k),Math.max(4,1.4*k)]);if(it.st==='axis')c.lineWidth=lw*1.3;pathPts(c,M,[it.p,it.q]);c.stroke()}
    else if(it.t==='circle'){pathPts(c,M,sampleArc(it.c,it.r,0,360));c.stroke()}
    else if(it.t==='arc'){c.lineWidth=lw*0.8;pathPts(c,M,sampleArc(it.c,it.r,it.a0,it.a1));c.stroke()}
    else if(it.t==='dot'||it.t==='pt'){const s=M(it.p);c.beginPath();c.arc(s[0],s[1],it.t==='dot'?Math.max(1.5,0.5*k):Math.max(1.5,0.35*k),0,7);c.fill()}
  }
  c.setLineDash([]);
  for(const it of task.fig)if(it.t==='text'){const s=M(it.p),fs=Math.max(11,Math.min(30,(it.st==='face'?3:it.st==='small'?3.6:4.2)*k));
    c.font=(it.st==='face'?'':'bold ')+fs+'px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.lineWidth=3;c.strokeStyle='rgba(255,255,255,.9)';c.strokeText(it.s,s[0],s[1]);c.fillStyle=it.st==='face'?'#5a6a7a':sol;c.fillText(it.s,s[0],s[1])}
  c.restore();
}
function drawRulerFoil(c,M,k,alpha){ // 10-cm-Maßstab mit Kreuzen, wie auf dem Blatt (Mitte = Folienmitte)
  const sol=css('--sol')||'#1565C0';c.save();c.globalAlpha=alpha;c.strokeStyle=sol;c.fillStyle=sol;c.lineWidth=Math.max(1.5,0.3*k);c.lineCap='round';
  const L=(p,q)=>{pathPts(c,M,[p,q]);c.stroke()};
  L([-50,5],[50,5]);for(let i=0;i<=100;i++){const h=i%10===0?4:i%5===0?2.6:1.6;L([-50+i,5],[-50+i,5+h])}
  for(const x of [-50,50]){pathPts(c,M,[[x-3,-3],[x+3,-3],[x+3,3],[x-3,3],[x-3,-3]]);c.stroke()}
  const fs=Math.max(12,Math.min(28,3.5*k));c.font='bold '+fs+'px Arial';c.textAlign='center';c.textBaseline='middle';
  [['0',-50],['10 cm',50]].forEach(([s,x])=>{const p=M([x,-8]);c.lineWidth=3;c.strokeStyle='rgba(255,255,255,.9)';c.strokeText(s,p[0],p[1]);c.fillText(s,p[0],p[1])});
  c.restore();
}
function draw(){
  if(!cv.width)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,cw(),chh());
  if(!img){ctx.fillStyle=css('--muted');ctx.font='16px Arial';ctx.textAlign='center';ctx.fillText('Hier erscheint das Foto deiner Zeichnung.',cw()/2,chh()/2);return}
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,V.px,V.py,img.width*V.zoom,img.height*V.zoom);
  if(!ck.show)return;const k=ck.F.k*V.zoom;
  if(ck.phase==='size'){const mir=ck.mirror;ck.mirror=false;drawRulerFoil(ctx,p=>i2s(mmToImg(p,[0,0])),k,ck.alpha);ck.mirror=mir}
  if(ck.phase==='fit'){const c=figCenter();drawOverlay(ctx,p=>i2s(mmToImg(p,c)),k,ck.alpha)}
}
/* ---------- Automatisch anlegen: Marken am Maßstab finden, Folie auf die Zeichnung schieben ---------- */
const MK={side:6,dist:100}; // schwarzes Quadrat bei 0, Quadrat-Rahmen bei 10 cm, je 6 mm
function analyze(src){
  const s=Math.min(1,1200/Math.max(src.width,src.height)),w=Math.max(1,Math.round(src.width*s)),h=Math.max(1,Math.round(src.height*s));
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,w,h);
  const d=g.getImageData(0,0,w,h).data,lum=new Float32Array(w*h);for(let i=0;i<w*h;i++)lum[i]=0.299*d[4*i]+0.587*d[4*i+1]+0.114*d[4*i+2];
  const I=new Float64Array((w+1)*(h+1));for(let y=0;y<h;y++){let row=0;for(let x=0;x<w;x++){row+=lum[y*w+x];I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+row}}
  const R=Math.max(12,Math.round(Math.max(w,h)/30)),mean=new Float32Array(w*h);
  for(let y=0;y<h;y++){const y0=Math.max(0,y-R),y1=Math.min(h,y+R+1);for(let x=0;x<w;x++){const x0=Math.max(0,x-R),x1=Math.min(w,x+R+1);
    mean[y*w+x]=(I[y1*(w+1)+x1]-I[y0*(w+1)+x1]-I[y1*(w+1)+x0]+I[y0*(w+1)+x0])/((x1-x0)*(y1-y0))}}
  return{s,w,h,lum,mean};
}
function findMarkers(A){
  const{w,h,lum,mean}=A,dark=new Uint8Array(w*h);for(let i=0;i<w*h;i++)dark[i]=(lum[i]<0.55*mean[i]||lum[i]<60)?1:0;
  const lab=new Int32Array(w*h),cands=[],stack=[];let id=0;
  for(let i=0;i<w*h;i++){if(!dark[i]||lab[i])continue;id++;let n=0,sx=0,sy=0,x0=w,x1=0,y0=h,y1=0;stack.push(i);lab[i]=id;
    while(stack.length){const j=stack.pop(),x=j%w,y=(j-x)/w;n++;sx+=x;sy+=y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      for(const k of [j-1,j+1,j-w,j+w]){if(k<0||k>=w*h||lab[k]||!dark[k])continue;if((k===j-1&&x===0)||(k===j+1&&x===w-1))continue;lab[k]=id;stack.push(k)}}
    const bw=x1-x0+1,bh=y1-y0+1;if(bw<6||bh<6||bw>160||bh>160||bw/bh>1.5||bh/bw>1.5)continue;
    const fill=n/(bw*bh),cx=sx/n,cy=sy/n,mid=dark[Math.round(cy)*w+Math.round(cx)];
    if(fill>0.8&&mid)cands.push({t:'solid',cx,cy,side:Math.sqrt(n)});
    else if(fill>0.4&&fill<0.8&&!mid)cands.push({t:'ring',cx,cy,side:Math.sqrt(n/0.64)});
  }
  let best=null;
  for(const a of cands)if(a.t==='solid')for(const b of cands)if(b.t==='ring'){
    const r=a.side/b.side;if(r<0.7||r>1.43)continue;const q=Math.hypot(b.cx-a.cx,b.cy-a.cy)/((a.side+b.side)/2)/(MK.dist/MK.side);
    if(q<0.8||q>1.25)continue;const sc=Math.abs(q-1)+Math.abs(Math.log(r));if(!best||sc<best.sc)best={sc,a,b}}
  if(!best)return null;return{r0:[best.a.cx/A.s,best.a.cy/A.s],r10:[best.b.cx/A.s,best.b.cy/A.s]};
}
function autoFit(A,r0,r10){
  const kI=dist(r0,r10)/100,th=angOf(sub(r10,r0)),kA=kI*A.s,o=mul(r0,A.s);
  const C=0.5,X0=-6,Y0=13,NX=Math.round(180/ (C)),NY=Math.round(216/C); // Zeichenfläche relativ zur Marke bei 0 (mm, y nach unten)
  const toA=(x,y)=>add(o,rot([x*kA,y*kA],th));
  const G=new Float32Array(NX*NY);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const p=toA(X0+i*C,Y0+j*C);const px=Math.round(p[0]),py=Math.round(p[1]);let m=0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=px+dx,y=py+dy;if(x<0||y<0||x>=A.w||y>=A.h)continue;const k=y*A.w+x,v=(A.mean[k]-A.lum[k])/Math.max(1,A.mean[k]);if(v>m)m=v}
    G[j*NX+i]=m>0.06?Math.min(1,m*4):0}
  const B=new Float32Array(NX*NY);for(let j=2;j<NY-2;j++)for(let i=2;i<NX-2;i++){let s=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)s+=G[(j+dy)*NX+i+dx];B[j*NX+i]=0.5*G[j*NX+i]+0.5*s/25}
  if(task.fix){const c=figCenter(),ctr=add(r0,rot([c[0]*kI,-c[1]*kI],th));return{x:ctr[0],y:ctr[1],k:kI,rot:th,ok:true}} // Vordruck: Lage steht fest
  if(task.paperFixed){ // Winkelblatt: Scheitelpunkte sind vorgedruckt, nur die Richtung des ersten Schenkels wird angepasst
    const drs=task.angles.map((w,i)=>{const ci=(ANG_S[i][0]-22-X0)/C,cj=(ANG_S[i][1]-43-Y0)/C;let best={s:-1,r:0};
      for(let r=-8;r<=8;r+=0.25){const cs=Math.cos(rad(r)),sn=Math.sin(rad(r));let s=0,n=0;for(let d=4;d<=30;d+=0.5){const i2=Math.round(ci+d*cs/C),j2=Math.round(cj-d*sn/C);n++;if(i2>=0&&j2>=0&&i2<NX&&j2<NY)s+=B[j2*NX+i2]}s/=n;if(s>best.s)best={s,r}}
      return best.s>0.12?best.r:0});
    task.fig=task.rebuild(drs);const c=figCenter(),ctr=add(r0,rot([c[0]*kI,-c[1]*kI],th));
    return{x:ctr[0],y:ctr[1],k:kI,rot:th,ok:true};
  }
  // Lösungspunkte (Folienkoordinaten, y nach unten, um die Folienmitte)
  const c=figCenter(),P=[];const push=p=>P.push([p[0]-c[0],-(p[1]-c[1])]);
  for(const it of task.fig){if(it.t==='line'&&it.st!=='help'){const n=Math.max(2,Math.ceil(dist(it.p,it.q)));for(let i=0;i<=n;i++)push(add(it.p,mul(sub(it.q,it.p),i/n)))}
    else if(it.t==='circle'){const n=Math.ceil(2*Math.PI*it.r);for(let i=0;i<n;i++)push(add(it.c,polar(it.r,360*i/n)))}}
  const score=(cx,cy,r)=>{const cs=Math.cos(rad(r)),sn=Math.sin(rad(r));let s=0;for(const p of P){const i=Math.round(cx+(p[0]*cs-p[1]*sn)/C),j=Math.round(cy+(p[0]*sn+p[1]*cs)/C);if(i>=0&&j>=0&&i<NX&&j<NY)s+=B[j*NX+i]}return s/P.length};
  let best={s:-1};
  for(let r=-10;r<=10;r+=1)for(let cy=0;cy<NY;cy+=4)for(let cx=0;cx<NX;cx+=4){const s=score(cx,cy,r);if(s>best.s)best={s,cx,cy,r}}
  const b0={...best};for(let r=b0.r-1.5;r<=b0.r+1.5;r+=0.25)for(let cy=b0.cy-5;cy<=b0.cy+5;cy++)for(let cx=b0.cx-5;cx<=b0.cx+5;cx++){const s=score(cx,cy,r);if(s>best.s)best={s,cx,cy,r}}
  const ctr=add(r0,rot([(X0+best.cx*C)*kI,(Y0+best.cy*C)*kI],th));
  const fallback=add(r0,rot([83*kI,121*kI],th)); // Mitte der Zeichenfläche
  return best.s>0.12?{x:ctr[0],y:ctr[1],k:kI,rot:th+best.r,ok:true}:{x:fallback[0],y:fallback[1],k:kI,rot:th,ok:false};
}
function runAuto(){
  if(!img)return;$('#stepText').textContent='Die Folie wird angelegt …';
  setTimeout(()=>{let A,M=null;try{A=analyze(img);M=findMarkers(A)}catch(e){}
    if(!M){startSize();ck.note='Den Maßstab habe ich auf dem Foto nicht gefunden. Lege den blauen Maßstab bitte von Hand an. Tipp: Fotografiere das ganze Blatt gerade von oben, ohne Schatten.';updateUI();return}
    const f=autoFit(A,M.r0,M.r10);ck.F={x:f.x,y:f.y,k:f.k,rot:f.rot};ck.phase='fit';
    ck.note=f.ok?'Die Folie liegt automatisch auf deiner Zeichnung. Liegen deine Linien im hellblauen Bereich? Wenn die Folie verrutscht ist, schiebe oder drehe sie mit den Fingern.':'Die Größe stimmt schon. Schiebe die Folie jetzt mit einem Finger auf deine Zeichnung und drehe sie mit zwei Fingern.';
    const s=i2s([f.x,f.y]);V.px+=cw()/2-s[0];V.py+=chh()/2-s[1];updateUI()},30);
}
/* Gesten: ein Finger schiebt die Folie, zwei Finger drehen (und in Schritt 1 auch vergrößern) */
const ptrs=new Map();let gest=null;
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function startGesture(){const P=[...ptrs.values()].map(s2i);gest={P,F:{...ck.F}}}
cv.addEventListener('pointerdown',e=>{if(!img||ck.phase==='none')return;cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,pos(e));startGesture()});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId)||!gest)return;ptrs.set(e.pointerId,pos(e));
  const Q=[...ptrs.values()].map(s2i),P=gest.P,F0=gest.F;
  if(Q.length===1&&P.length===1){ck.F.x=F0.x+Q[0][0]-P[0][0];ck.F.y=F0.y+Q[0][1]-P[0][1]}
  else if(Q.length>=2&&P.length>=2){const mp=mul(add(P[0],P[1]),.5),mq=mul(add(Q[0],Q[1]),.5);
    const s=ck.phase==='size'?dist(Q[0],Q[1])/Math.max(1,dist(P[0],P[1])):1,da=angOf(sub(Q[1],Q[0]))-angOf(sub(P[1],P[0]));
    const off=rot(mul(sub([F0.x,F0.y],mp),s),da);ck.F={x:mq[0]+off[0],y:mq[1]+off[1],k:F0.k*s,rot:F0.rot+da}}
  draw()});
function endPtr(e){if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);if(ptrs.size)startGesture();else gest=null}
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('wheel',e=>{if(!img)return;e.preventDefault();if(e.shiftKey&&ck.phase==='size'){ck.F.k*=e.deltaY<0?1.01:1/1.01;draw()}else if(e.altKey){ck.F.rot+=e.deltaY<0?0.5:-0.5;draw()}else zoomAt(e.deltaY<0?1.15:1/1.15,pos(e))},{passive:false});

/* Selbstcheck */
function renderSelfcheck(){
  if(!task)return;const el=$('#selfcheck');
  el.innerHTML=`<h3>Selbstcheck</h3>`+task.checks.map((c,i)=>{const a=ck.answers[i];return `<div class="ck"><p>${c.t}</p><div class="yn"><button type="button" class="y" data-i="${i}" data-a="1" aria-pressed="${a===1}">✓ passt</button><button type="button" class="n" data-i="${i}" data-a="0" aria-pressed="${a===0}">✗ passt nicht</button></div>${a===0?`<p class="tip">Tipp: ${c.tip}</p>`:''}</div>`}).join('')+('LA'.includes(task.code[0])?verdict().replace(/ bzw\. 1°/g,''):verdict())+
  (task.answer?`<details><summary>Lösung zum Nachmessen</summary><p>${task.answer}</p></details>`:'');
}
function verdict(){const n=task.checks.length,ans=Object.values(ck.answers);if(ans.length<n)return '';const bad=ans.filter(a=>a===0).length;
  if(bad===0)return `<div class="verdict ok">Super, alles korrekt! Alles liegt im hellblauen Bereich, also weniger als 1 mm bzw. 1° daneben. Das ist in Ordnung. Deine Zeichnung ist fertig.</div>`;
  if(bad<=2)return `<div class="verdict mid">Fast geschafft: Einzelne Stellen liegen mehr als 1 mm bzw. 1° daneben. Lies die Tipps und bessere die Stellen aus.</div>`;
  return `<div class="verdict mid">Da stimmt noch einiges nicht. Lies die Tipps und zeichne die Aufgabe noch einmal auf ein neues Blatt.</div>`}
$('#selfcheck').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;ck.answers[b.dataset.i]=+b.dataset.a;renderSelfcheck()});

/* ---------- Beispielfoto (gleiches Layout wie das gedruckte Blatt) ---------- */
const SHEET={r0:[22,43],r10:[122,43],area:[12,52,186,224]};
function drawRuler(c){ // Papier-mm-Koordinaten
  c.strokeStyle='#111';c.fillStyle='#111';c.lineWidth=0.25;
  const y=38;c.beginPath();c.moveTo(22,y);c.lineTo(122,y);c.stroke();
  for(let i=0;i<=100;i++){const h=i%10===0?4:i%5===0?2.6:1.6;c.beginPath();c.moveTo(22+i,y);c.lineTo(22+i,y-h);c.stroke()}
  c.font='3px Arial';c.textAlign='center';for(let i=0;i<=10;i++)c.fillText(String(i),22+i*10,y-5);
  c.fillStyle='#111';c.fillRect(19,40,6,6);c.fillRect(119,40,6,6);c.fillStyle='#fbfaf6';c.fillRect(120.2,41.2,3.6,3.6);c.fillStyle='#111';
  c.textAlign='left';c.font='bold 3.4px Arial';c.fillText('Kontrollmaßstab 10 cm',128,40);c.font='2.8px Arial';c.fillText('Nicht bemalen und nicht abdecken. Die beiden',128,44);c.fillText('Quadrate braucht die Folie zum Anlegen.',128,47.3);
}
function drawAngleSheet(c){ // Felder, vorgedruckte Scheitelpunkte, Feld für die Winkelarten
  c.save();c.strokeStyle='#999';c.lineWidth=0.3;c.beginPath();c.moveTo(105,52);c.lineTo(105,276);[126.67,201.33].forEach(y=>{c.moveTo(12,y);c.lineTo(198,y)});c.stroke();
  c.strokeStyle='#111';c.fillStyle='#111';c.lineWidth=0.3;ANG_S.forEach((p,i)=>{c.beginPath();c.moveTo(p[0]-1.6,p[1]);c.lineTo(p[0]+1.6,p[1]);c.moveTo(p[0],p[1]-1.6);c.lineTo(p[0],p[1]+1.6);c.stroke();});
  ANG_S.forEach((p,i)=>{const x=p[0]<100?16:109,y=p[1]-37.3+5.5;c.font='bold 4px Arial';c.textAlign='left';c.fillText('Winkel '+ANG_NAMES[i],x,y)});
  c.font='bold 3.6px Arial';c.fillText('Winkelarten',109,207);c.font='3.4px Arial';ANG_NAMES.forEach((n,i)=>{const y=216+i*11.5;c.fillText(n+' ist ein',109,y);c.beginPath();c.moveTo(124,y+0.5);c.lineTo(194,y+0.5);c.stroke()});
  c.restore();
}
function makeSample(t){
  const s=6.2,pad=70,W=Math.round(210*s+2*pad),H=Math.round(297*s+2*pad);const cn=document.createElement('canvas');cn.width=W;cn.height=H;const c=cn.getContext('2d');
  c.fillStyle='#8d8a84';c.fillRect(0,0,W,H);
  const th=rad(-1.8);c.setTransform(s*Math.cos(th),s*Math.sin(th),-s*Math.sin(th),s*Math.cos(th),pad+20,pad+10);
  c.fillStyle='#fbfaf6';c.fillRect(0,0,210,297);
  c.fillStyle='#2E7D32';c.fillRect(12,12,186,14);c.fillStyle='#fff';c.font='bold 7px Arial';c.textBaseline='middle';c.fillText(t.paperFixed?'Zeichenwerkstatt · Winkel':'Zeichenwerkstatt',16,19.3);
  c.font='4px Arial';c.fillText('Code:',140,19.5);c.font='5px "Comic Sans MS", "Chalkboard SE", cursive';c.fillText(t.code,152,19.5);c.textBaseline='alphabetic';
  drawRuler(c);c.strokeStyle='#999';c.lineWidth=0.3;c.strokeRect(...SHEET.area);
  // Zeichnung mit Bleistift, leicht ungenau
  if(t.paperFixed)drawAngleSheet(c);if(t.fix)drawVordruck(c,t.fix);
  const bb=bbox(t.fig);let ox=SHEET.area[0]+SHEET.area[2]/2-(bb.x0+bb.x1)/2,oy=SHEET.area[1]+SHEET.area[3]/2+(bb.y0+bb.y1)/2;if(t.paperFixed||t.fix){ox=22;oy=43}
  const rr=mulberry32(4242),J=new Map(),errKey=(()=>{const L=t.fig.filter(i=>i.t==='line'&&i.st==='main');const p=L[L.length-1]?L[L.length-1].q:null;return p?Math.round(p[0])+','+Math.round(p[1]):''})();
  const jit=p=>{const k=Math.round(p[0])+','+Math.round(p[1]);if(!J.has(k)){let j=[(rr()-.5)*1.1,(rr()-.5)*1.1];if(k===errKey)j=[2.6,1.8];J.set(k,j)}return J.get(k)};
  const P=p=>{const j=jit(p);return[ox+p[0]+j[0],oy-p[1]-j[1]]};
  c.strokeStyle='#4a4a4a';c.fillStyle='#3a3a3a';c.lineWidth=0.32;c.lineCap='round';
  for(const it of t.fig){c.setLineDash([]);
    if(it.t==='line'){if(it.st==='hidden')c.setLineDash([2,1.4]);if(it.st==='help'){c.lineWidth=0.15}else c.lineWidth=0.32;const a=P(it.p),b=P(it.q);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
    else if(it.t==='circle'){c.lineWidth=0.32;c.beginPath();c.arc(ox+it.c[0],oy-it.c[1],it.r+0.4,0,7);c.stroke()}
    else if(it.t==='arc'){c.lineWidth=0.22;c.beginPath();sampleArc(it.c,it.r,it.a0,it.a1).forEach((p,i)=>{const q=[ox+p[0],oy-p[1]];i?c.lineTo(...q):c.moveTo(...q)});c.stroke()}
    else if(it.t==='text'&&it.st!=='face'){c.font='4px "Comic Sans MS", "Chalkboard SE", cursive';c.textAlign='center';c.textBaseline='middle';c.fillText(it.s,ox+it.p[0],oy-it.p[1])}}
  const T=c.getTransform();cn._paper=p=>[T.a*p[0]+T.c*p[1]+T.e,T.b*p[0]+T.d*p[1]+T.f];cn._fig=p=>cn._paper([ox+p[0],oy-p[1]]);
  c.setTransform(1,0,0,1,0,0);c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#fff';c.font='bold 22px Arial';c.fillText('Beispielfoto',pad,pad-24);
  return cn;
}

/* ---------- Start ---------- */
renderOpts();
let startCode=null;try{startCode=localStorage.getItem('zw-code')}catch(e){}
const hz={'#figuren':'D','#zirkel':'M','#mittelsenkrechte':'M','#winkelhalbierende':'W','#kreis':'T','#thales':'H'}[location.hash],hs=hz?'zirkel':{'#linien':'linien','#spiegeln':'abb','#winkel':'winkel','#netz':'koerper','#schraegbild':'koerper'}[location.hash];if(hs==='koerper'){st.kmode=location.hash==='#netz'?'N':'S';st.kbody='Q'}if(hz)st.ctype=hz;const st0=(hs?null:startCode&&makeTask(startCode));if(hs){st.rub=hs;renderOpts()}
if(st0){Object.assign(st,st0.sel);renderOpts();loadTask(st0)}else newTask();
window.__zw={vordruck,vordruckA,vordruckC,ABLATT,CBLATT,makeTask,ck,get task(){return task},setImage,makeSample,SHEET,V,s2i,i2s,fit,updateUI};
