/* The prototype's drawing toolkit, served as-is for the three long-form checks (public/checks).
   Changes: site fonts, no line shimmer with reduced motion. */
/* ---------- DOODLE TOOLKIT: hand-inked lines, hatch, line boil, motion ---------- */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS="http://www.w3.org/2000/svg";
const el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const easeOut=t=>1-Math.pow(1-t,3);
function tween(ms,fn,e=ease){return new Promise(res=>{const t0=performance.now();const f=now=>{const t=Math.min(1,(now-t0)/ms);fn(e(t));t<1?requestAnimationFrame(f):res();};requestAnimationFrame(f);});}
const C={ink:"#1B2333",grey:"#7A8299",grey2:"#AEB5C6",grey3:"#D9DDE6",soft:"#F3F5F9",blue:"#1F4FD8",band:"rgba(31,79,216,.10)",warm:"#E0362C",joy:"#12A150",crowd:"#E0662B",gold:"#C07A10",paper:"#FFFFFF",card:"#E4CFA8",coin:"#E6C66E",money:"#B9CDB0"};
const SKIN=["#F2CFAE","#D8A27C","#A8704E","#7B4D35","#E9BE96","#C68C64"],HAIR=["#2A2522","#5B3A22","#1B1B1B","#8A5A2E","#3B2A20","#B9925A"],SHIRT=["#D6DDEB","#E6DDCF","#D5E3D8","#E9D6D3","#DCD7EA","#E3E6EC"];
const FN="'Source Sans 3 Variable', system-ui, sans-serif", FB=FN;
function rng(s){s=Math.abs(Math.floor(s))%2147483646+1;return()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};}
let SEEDC=1;
function densify(pts,closed,step){const out=[];const n=pts.length;const segs=closed?n:n-1;for(let i=0;i<segs;i++){const a=pts[i],b=pts[(i+1)%n];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const k=Math.max(1,Math.round(L/step));for(let j=0;j<k;j++)out.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]);}if(!closed)out.push(pts[n-1]);return out;}
function crPath(p,closed){const n=p.length;if(n<2)return"";const g=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];let d=`M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;const segs=closed?n:n-1;
 for(let i=0;i<segs;i++){const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];d+=`C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;}return d+(closed?"Z":"");}
// returns 3 boil variants of a wobbly path through pts
function rough(pts,o={}){const closed=!!o.closed,amp=o.amp??1.3,step=o.step??26,seed=o.seed??(SEEDC++);const base=o.dense?pts:densify(pts,closed,step);const out=[];
 for(let v=0;v<3;v++){const r=rng(seed*131+v*977);const q=base.map(([x,y],i)=>{const keep=o.pin&&(i===0||i===base.length-1);return keep?[x,y]:[x+(r()-.5)*2*amp,y+(r()-.5)*2*amp];});out.push(o.dense&&!o.smooth?("M"+q.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join("L")+(closed?"Z":"")):crPath(q,closed));}return out;}
const BOIL=[];let BOILI=0;
if(!matchMedia("(prefers-reduced-motion: reduce)").matches)setInterval(()=>{BOILI=(BOILI+1)%3;for(let i=BOIL.length-1;i>=0;i--){const [p,ds]=BOIL[i];if(!p.isConnected){if(!document.body.contains(p)&&p.__dead)BOIL.splice(i,1);p.__dead=1;continue;}p.setAttribute("d",ds[BOILI]);}},170);
function rp(parent,pts,o={},attrs={}){const ds=rough(pts,o);const p=el("path",Object.assign({d:ds[0],fill:"none",stroke:C.ink,"stroke-width":2.2,"stroke-linecap":"round","stroke-linejoin":"round"},attrs),parent);if(o.boil!==false)BOIL.push([p,ds]);return p;}
const RECT=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const CIRC=(cx,cy,r,n=12,a0=0,a1=360)=>{const o=[];const full=a1-a0>=360;const m=full?n:n+1;for(let i=0;i<m;i++){const a=(a0+(a1-a0)*i/(full?n:n))*Math.PI/180;o.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}return o;};
// filled shape: tint + hatch + rough outline
function shape(parent,pts,{fill=null,hatch=null,stroke=C.ink,sw=2.2,closed=true,amp=1.2,step=22,dash=null,op=1}={}){const g=el("g",{},parent);const ds=rough(pts,{closed,amp,step});
 if(fill){const p=el("path",{d:ds[0],fill,stroke:"none",opacity:op},g);BOIL.push([p,ds]);}
 if(hatch){const p=el("path",{d:ds[0],fill:`url(#${hatch})`,stroke:"none"},g);BOIL.push([p,ds]);}
 if(stroke){const p=el("path",{d:ds[0],fill:"none",stroke,"stroke-width":sw,"stroke-linejoin":"round","stroke-linecap":"round"},g);if(dash)p.setAttribute("stroke-dasharray",dash);BOIL.push([p,ds]);p.classList.add("ol");}return g;}
function txt(parent,x,y,s,a={}){const t=el("text",Object.assign({x,y,"font-family":FB,"font-size":14,fill:C.ink},a),parent);t.textContent=s;return t;}
const NUM=(parent,x,y,s,size,fill,a={})=>txt(parent,x,y,s,Object.assign({"font-family":FN,"font-weight":600,"font-size":size,fill,"letter-spacing":"-0.01em"},a));
const CAP=(parent,x,y,s,a={})=>txt(parent,x,y,s.toUpperCase(),Object.assign({"font-family":FN,"font-weight":500,"font-size":12.5,fill:C.grey,"letter-spacing":"0.07em"},a));
function halo(t,c="#fff",w=5){t.setAttribute("paint-order","stroke");t.setAttribute("stroke",c);t.setAttribute("stroke-width",w);t.setAttribute("stroke-linejoin","round");return t;}
function initDefs(){const d=$("#gdefs");if(d.childElementCount)return;
 const h=(id,c,w=1.2,gap=6,ang=45,op=1)=>{const p=el("pattern",{id,width:gap,height:gap,patternUnits:"userSpaceOnUse",patternTransform:`rotate(${ang})`},d);el("line",{x1:gap/2,y1:0,x2:gap/2,y2:gap,stroke:c,"stroke-width":w,opacity:op},p);};
 h("hB",C.blue,1.1,6,45,.4);h("hBl",C.blue,1,7,45,.28);h("hJ",C.joy,1.3,6,45,.6);h("hW",C.warm,1.3,6,45,.65);h("hO",C.crowd,1.4,6,45,.7);h("hK",C.grey2,1,6,45,.8);h("hK2",C.grey2,1,8,-45,.55);
 h("hInk",C.ink,1,5,45,.22);h("hCard",C.gold,1,7,45,.35);h("hWhite","#fff",1.2,6,45,.35);h("hZoneG",C.joy,1,9,45,.16);h("hZoneP","#D9541C",1,9,45,.14);h("hMoney","#6E8E62",1,6,45,.45);}
// motion
function drawOn(p,dur=900,delay=0){p.setAttribute("pathLength",1);p.style.strokeDasharray="1 1";p.style.strokeDashoffset="1";return p.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:dur,delay,easing:"cubic-bezier(.45,.05,.3,1)",fill:"both"}).finished.then(()=>{p.style.strokeDasharray="";p.style.strokeDashoffset="";});}
function drawAll(g,dur=900,delay=0,stag=0){return Promise.all($$(".ol, .dr",g).map((p,i)=>drawOn(p,dur,delay+i*stag)));}
function pop(e,delay=0,dur=460){e.style.transformBox="fill-box";e.style.transformOrigin="center";e.setAttribute("opacity",1);e.style.opacity="";return e.animate([{transform:"scale(0)",opacity:0},{transform:"scale(1.14)",opacity:1,offset:.68},{transform:"scale(1)",opacity:1}],{duration:dur,delay,easing:"ease-out",fill:"backwards"}).finished;}
function fadeIn(e,delay=0,dur=500){e.setAttribute("opacity",1);e.style.opacity="";return e.animate([{opacity:0},{opacity:1}],{duration:dur,delay,easing:"ease-out",fill:"backwards"}).finished;}
function stampIn(e,delay=0){e.style.transformBox="fill-box";e.style.transformOrigin="center";e.setAttribute("opacity",1);return e.animate([{transform:"scale(1.6) rotate(-4deg)",opacity:0},{transform:"scale(.96) rotate(-4deg)",opacity:1,offset:.7},{transform:"scale(1) rotate(-4deg)",opacity:1}],{duration:520,delay,easing:"ease-out",fill:"both"}).finished;}
let CLIPN=0;
function sweepClip(svg,x,y,w,h,dir="x"){const defs=$("defs",svg)||el("defs",{},svg);const id="sw"+(CLIPN++);const cp=el("clipPath",{id},defs);const r=el("rect",{x,y:dir==="up"?y+h:y,width:dir==="x"?0:w,height:dir==="x"?h:0},cp);
 const set=t=>{if(dir==="x")r.setAttribute("width",w*t);else if(dir==="up"){r.setAttribute("y",y+h*(1-t));r.setAttribute("height",h*t);}else r.setAttribute("height",h*t);};
 return {id,url:`url(#${id})`,set,go:(dur=900,delay=0)=>sleep(delay).then(()=>tween(dur,set))};}
function countUp(t,to,dur=900,fmt=v=>Math.round(v)){return tween(dur,k=>t.textContent=fmt(to*k),easeOut);}
function svgBox(host,W,H,cls=""){return el("svg",{viewBox:`0 0 ${W} ${H}`,class:"dd "+cls,preserveAspectRatio:"xMidYMid meet"},host);}
function onSeen(node,fn,th=.45){let done=false;const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!done){done=true;io.disconnect();fn();}}),{threshold:th});io.observe(node);return ()=>{if(!done){done=true;io.disconnect();fn();}};}

/* ---------- ICONS (objects: no faces, no limbs) ---------- */
function iHouse(p,x,yb,w,h,{wall="#EEF1F6",hatch="hK",roof="#C9CEDA",door=C.grey2}={}){const g=el("g",{},p);const rh=h*.42,bh=h-rh;
 shape(g,RECT(x,yb-bh,w,bh),{fill:wall,hatch});shape(g,[[x-w*.08,yb-bh],[x+w/2,yb-h],[x+w*1.08,yb-bh]],{fill:roof,hatch:"hK2"});
 shape(g,RECT(x+w*.58,yb-bh*.62,w*.22,bh*.62),{fill:door,sw:1.8});shape(g,RECT(x+w*.16,yb-bh*.7,w*.26,bh*.3),{fill:"#fff",sw:1.8});return g;}
function iTag(p,x,y,w,label,{col=C.ink,size=30,fill="#fff"}={}){const g=el("g",{},p);const h=size*1.45;shape(g,[[x,y],[x+h*.42,y-h/2],[x+w,y-h/2],[x+w,y+h/2],[x+h*.42,y+h/2]],{fill,amp:1});shape(g,CIRC(x+h*.36,y,4.2,8),{fill:"#fff",sw:1.6,amp:.5});
 NUM(g,x+h*.6,y+size*.36,label,size,col);return g;}
function iCoin(p,cx,cy,r){const g=el("g",{},p);shape(g,CIRC(cx,cy,r,12),{fill:C.coin,sw:1.6,amp:.4});shape(g,CIRC(cx,cy,r*.62,10),{stroke:"#9C7A22",sw:1,amp:.3});return g;}
function iBox(p,x,yb,w,h){const g=el("g",{},p);shape(g,RECT(x,yb-h,w,h),{fill:C.card,hatch:"hCard",sw:2});rp(g,[[x+w*.5,yb-h],[x+w*.5,yb-h*.62]],{amp:.6},{"stroke-width":1.6,stroke:"#9B7A45"});return g;}
function iTruck(p,x,yb,s=1){const g=el("g",{},p);const W=150*s,H=88*s;shape(g,RECT(x,yb-H-14*s,W,H),{fill:"#F3F5F9",hatch:"hK"});
 shape(g,[[x+W+4*s,yb-14*s],[x+W+4*s,yb-H*.72-14*s],[x+W+36*s,yb-H*.72-14*s],[x+W+58*s,yb-H*.36-14*s],[x+W+58*s,yb-14*s]],{fill:"#E3E7EF"});
 shape(g,[[x+W+12*s,yb-H*.62-14*s],[x+W+32*s,yb-H*.62-14*s],[x+W+46*s,yb-H*.4-14*s],[x+W+12*s,yb-H*.4-14*s]],{fill:"#fff",sw:1.6});
 rp(g,[[x-4*s,yb-14*s],[x+W+62*s,yb-14*s]],{amp:.8});[[x+30*s],[x+W+28*s]].forEach(([wx])=>shape(g,CIRC(wx,yb-10*s,13*s,10),{fill:"#5C6478",sw:2}));
 [[x+14*s,40,34],[x+58*s,34,44],[x+98*s,40,30]].forEach(([bx,bw,bh])=>iBox(g,bx,yb-16*s,bw*s,bh*s));return g;}
function iJar(p,x,yb,w,h){return shape(p,[[x+w*.12,yb-h],[x+w*.12,yb-h-10],[x+w*.88,yb-h-10],[x+w*.88,yb-h],[x+w,yb-h+18],[x+w,yb-6],[x+w-6,yb],[x+6,yb],[x,yb-6],[x,yb-h+18]],{fill:null,sw:2.4,amp:1});}
function iBallot(p,x,yb,w,h){const g=el("g",{},p);const d=w*.22;
 shape(g,[[x,yb-h],[x+d,yb-h-d*.7],[x+w+d,yb-h-d*.7],[x+w,yb-h]],{fill:"#E8EBF2",hatch:"hK2"});
 shape(g,[[x+w,yb-h],[x+w+d,yb-h-d*.7],[x+w+d,yb-d*.7],[x+w,yb]],{fill:"#DDE1EA",hatch:"hK"});
 shape(g,RECT(x,yb-h,w,h),{fill:"#F4F6FA"});
 shape(g,[[x+w*.3+d*.5,yb-h-d*.36],[x+w*.74+d*.5,yb-h-d*.36]],{closed:false,sw:5,amp:.4});
 const lab=CAP(g,x+w/2,yb-h*.42,"Guess first",{"text-anchor":"middle","font-size":20,fill:C.grey});return g;}
function iSlip(p,x,y,w,h,rot=0){const g=el("g",{transform:`rotate(${rot} ${x+w/2} ${y+h/2})`},p);shape(g,RECT(x,y,w,h),{fill:"#fff",sw:1.8,amp:.7});[0.3,0.5,0.7].forEach(k=>rp(g,[[x+w*.14,y+h*k],[x+w*(k===.7?.55:.86),y+h*k]],{amp:.4},{"stroke-width":1.2,stroke:C.grey2}));return g;}
function iShop(p,x,yb,w,h){const g=el("g",{},p);shape(g,RECT(x,yb-h*.72,w,h*.72),{fill:"#F3F5F9",hatch:"hK"});
 const aw=[[x-6,yb-h*.72],[x-6,yb-h*.88],[x+w+6,yb-h*.88],[x+w+6,yb-h*.72]];shape(g,aw,{fill:"#E3E7EF"});for(let i=1;i<6;i++)rp(g,[[x-6+(w+12)*i/6,yb-h*.88],[x-6+(w+12)*i/6,yb-h*.72]],{amp:.4},{"stroke-width":1.4,stroke:C.grey});
 shape(g,RECT(x+w*.1,yb-h*.6,w*.46,h*.32),{fill:"#fff",sw:1.8});shape(g,RECT(x+w*.64,yb-h*.6,w*.24,h*.6),{fill:C.grey3,sw:1.8});shape(g,RECT(x+w*.1,yb-h,w*.8,h*.1),{fill:"#fff",sw:1.6});return g;}
function iPipe(p,x,y,w){const g=el("g",{},p);const h=26;shape(g,RECT(x,y,w*.46,h),{fill:"#DDE1EA",hatch:"hK"});shape(g,RECT(x+w*.54,y,w*.46,h),{fill:"#DDE1EA",hatch:"hK"});shape(g,RECT(x+w*.42,y-5,w*.16,h+10),{fill:"#C9CEDA"});
 rp(g,[[x+w*.2,y+3],[x+w*.24,y+12],[x+w*.21,y+21]],{amp:.4},{"stroke-width":1.6});[[x+w*.5,y+h+16],[x+w*.53,y+h+30]].forEach(([dx,dy])=>shape(g,[[dx,dy-8],[dx+4,dy],[dx,dy+3],[dx-4,dy]],{fill:"#9DB6E8",sw:1.4,amp:.3}));return g;}
function iCal(p,x,y,w,h,l1,l2){const g=el("g",{},p);shape(g,RECT(x,y,w,h),{fill:"#fff"});shape(g,RECT(x,y,w,h*.28),{fill:C.grey3,hatch:"hK"});[x+w*.3,x+w*.7].forEach(rx=>rp(g,[[rx,y-7],[rx,y+8]],{amp:.3},{"stroke-width":2.4}));
 NUM(g,x+w/2,y+h*.22,l1,h*.16,C.ink,{"text-anchor":"middle","font-weight":500});NUM(g,x+w/2,y+h*.84,l2,h*.48,C.ink,{"text-anchor":"middle"});return g;}
function iEnvelope(p,x,y,w,h){const g=el("g",{},p);shape(g,RECT(x,y,w,h),{fill:"#fff"});rp(g,[[x,y],[x+w/2,y+h*.58],[x+w,y]],{amp:.6},{"stroke-width":2});return g;}
function iPencil(p,x,y,L){const g=el("g",{transform:`rotate(-32 ${x} ${y})`},p);shape(g,[[x,y],[x+L*.8,y],[x+L*.8,y+16],[x,y+16]],{fill:"#F1D58A",hatch:"hCard"});shape(g,[[x+L*.8,y],[x+L,y+8],[x+L*.8,y+16]],{fill:"#F3E6CC"});shape(g,RECT(x-14,y,14,16),{fill:"#E9B7B0"});return g;}
// person: only where the data is about people. Simple, diverse, mild readable expression.
function iPerson(p,x,y,s,k,{lit=false,litCol=C.joy,ghost=false}={}){const g=el("g",{transform:`translate(${x} ${y}) scale(${s})`},p);const r=rng(k*37+11);
 const skin=SKIN[k%SKIN.length],hair=HAIR[(k*3+1)%HAIR.length],shirt=lit?"#CFEBD9":SHIRT[(k*5+2)%SHIRT.length],hs=k%5;const sw=2.2/s*0.9;
 if(ghost){shape(g,[[-17,62],[-17,42],[-11,31],[0,28],[11,31],[17,42],[17,62]],{stroke:C.grey2,sw,dash:"4 4"});shape(g,CIRC(0,12,11,10),{stroke:C.grey2,sw,dash:"4 4"});return g;}
 if(hs===1)shape(g,[[-13,30],...CIRC(0,12,13.5,8,180,360),[13,30],[8,30],[8,14],[-8,14],[-8,30]],{fill:hair,sw});
 if(hs===4)shape(g,[[-15,34],...CIRC(0,12,15,8,170,370),[15,34]],{fill:"#8E9CC0",hatch:"hInk",sw});
 shape(g,[[-17,62],[-17,42],[-11,31],[0,28],[11,31],[17,42],[17,62]],{fill:shirt,hatch:lit?"hJ":null,sw,stroke:lit?C.ink:C.ink});
 shape(g,CIRC(0,12,hs===4?9.5:11,10),{fill:skin,sw,amp:.6});
 if(hs===0)shape(g,[...CIRC(0,11,12,7,190,350),[9,6],[0,3.5],[-9,6]],{fill:hair,sw,amp:.5});
 if(hs===2){shape(g,[...CIRC(0,11,12,7,190,350),[9,6],[0,4],[-9,6]],{fill:hair,sw,amp:.5});shape(g,CIRC(r()<.5?-8:8,-2,5.5,7),{fill:hair,sw,amp:.4});}
 if(hs===3)[[-10,6],[-5,1],[1,-1],[7,1],[11,6]].forEach(([cx,cy])=>shape(g,CIRC(cx,cy,5,7),{fill:hair,sw:sw*.8,amp:.3}));
 el("circle",{cx:-4,cy:12,r:1.5,fill:C.ink},g);el("circle",{cx:4,cy:12,r:1.5,fill:C.ink},g);
 rp(g,lit?[[-4.5,16],[0,19.5],[4.5,16]]:[[-3.5,16.5],[0,18],[3.5,16.5]],{amp:.15,step:3},{"stroke-width":1.5/s*.9});
 if(lit){shape(g,RECT(12,44,15,12),{fill:litCol,sw});rp(g,[[16,44],[16,40],[23,40],[23,44]],{amp:.2},{"stroke-width":1.6});}
 return g;}
