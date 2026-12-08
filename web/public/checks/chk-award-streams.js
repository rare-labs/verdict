/* check "award-streams", brought in by build.py. Wrapped so its names cannot clash with the site. */
(function(){
const DATA={"traj": {"win": [[-12, -0.1409, 160], [-11, -0.3646, 163], [-10, -0.2703, 165], [-9, -0.2157, 166], [-8, -0.1557, 167], [-7, -0.0908, 169], [-6, -0.0346, 169], [-5, 0.0187, 169], [-4, -0.0733, 169], [-3, -0.2077, 169], [-2, -0.1734, 169], [-1, -0.1095, 169], [0, 0.2229, 169], [1, -0.1343, 169], [2, -0.1411, 169], [3, -0.2247, 169], [4, -0.1525, 169], [5, -0.1883, 169], [6, -0.284, 169], [7, -0.2884, 169], [8, -0.3214, 169], [9, -0.3392, 151], [10, -0.3904, 151], [11, -0.4024, 151], [12, -0.2679, 151]], "lose": [[-12, -0.0637, 510], [-11, -0.1033, 516], [-10, -0.0777, 522], [-9, -0.0801, 521], [-8, -0.0121, 529], [-7, -0.0799, 533], [-6, -0.0731, 535], [-5, -0.0309, 536], [-4, -0.0624, 536], [-3, -0.1508, 536], [-2, -0.1431, 536], [-1, -0.1446, 536], [0, -0.0665, 536], [1, -0.2067, 536], [2, -0.2285, 536], [3, -0.2285, 536], [4, -0.1984, 536], [5, -0.254, 536], [6, -0.2926, 536], [7, -0.2894, 536], [8, -0.2862, 536], [9, -0.3091, 478], [10, -0.3276, 478], [11, -0.3381, 478], [12, -0.3, 478]]}, "examples": [{"winner": ["Tate McRae", 202103, 265287], "losers": [["Kaytranada", 31687, 23456], ["Shawn Mendes", 138175, 92476], ["The Weeknd", 210595, 246433]], "eff_pct": 57.4, "label": "Juno 2025 · Artist of the Year", "typ": -16.61759830495483, "w": 31.263266750122455}, {"winner": ["Tate McRae", 263954, 111533], "losers": [["Justin Bieber", 305929, 335921], ["The Weeknd", 218556, 159750]], "eff_pct": -52.8, "label": "Juno 2026 · Artist of the Year", "typ": -10.412520050855933, "w": -57.74528895186282}], "bars": [{"kind": "side", "v": 33.4, "lo": 15.3, "hi": 58.6, "l": ["Gala month", ""]}, {"kind": "side", "v": 5.6, "lo": -2.2, "hi": 14.2, "l": ["Months 1 to 3", "after the gala"]}, {"kind": "main", "v": 4.9, "lo": -0.8, "hi": 11.0, "l": ["Months 1 to 6", "after the gala"]}, {"kind": "side", "v": -3.2, "lo": -10.8, "hi": 5.9, "l": ["Months 7 to 12", "after the gala"]}, {"kind": "fake", "v": 26.4, "lo": 14.4, "hi": 41.4, "l": ["Fake gala,", "one year too early"]}], "estimate": 25};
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
const FN="'Source Sans 3 Variable', 'Bebas Neue', 'Barlow Condensed', 'Roboto Condensed', Impact, sans-serif", FB="'Source Sans 3 Variable', system-ui, sans-serif";
function rng(s){s=Math.abs(Math.floor(s))%2147483646+1;return()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};}
let SEEDC=1;
function densify(pts,closed,step){const out=[];const n=pts.length;const segs=closed?n:n-1;for(let i=0;i<segs;i++){const a=pts[i],b=pts[(i+1)%n];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const k=Math.max(1,Math.round(L/step));for(let j=0;j<k;j++)out.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]);}if(!closed)out.push(pts[n-1]);return out;}
function crPath(p,closed){const n=p.length;if(n<2)return"";const g=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];let d=`M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;const segs=closed?n:n-1;
 for(let i=0;i<segs;i++){const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];d+=`C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;}return d+(closed?"Z":"");}
// returns 3 boil variants of a wobbly path through pts
function rough(pts,o={}){const closed=!!o.closed,amp=o.amp??1.3,step=o.step??26,seed=o.seed??(SEEDC++);const base=o.dense?pts:densify(pts,closed,step);const out=[];
 for(let v=0;v<3;v++){const r=rng(seed*131+v*977);const q=base.map(([x,y],i)=>{const keep=o.pin&&(i===0||i===base.length-1);return keep?[x,y]:[x+(r()-.5)*2*amp,y+(r()-.5)*2*amp];});out.push(o.dense&&!o.smooth?("M"+q.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join("L")+(closed?"Z":"")):crPath(q,closed));}return out;}
const BOIL=[];let BOILI=0;
setInterval(()=>{BOILI=(BOILI+1)%3;for(let i=BOIL.length-1;i>=0;i--){const [p,ds]=BOIL[i];if(!p.isConnected){if(!document.body.contains(p)&&p.__dead)BOIL.splice(i,1);p.__dead=1;continue;}p.setAttribute("d",ds[BOILI]);}},170);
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

/* Charts and diagram for "Does winning a music award boost streams?" (check #005).
   Hand-inked with the shared doodle toolkit (doodle.js). All numbers come from window.DATA, which build_page.py fills from data/results.json. */
const PCT=v=>(v>0?"+":v<0?"\u2212":"")+Math.abs(Math.round(v))+"%";
function iTrophy(p,x,yb,s=1,{col="#E6C66E"}={}){const g=el("g",{},p);
 shape(g,[[x-14*s,yb],[x+14*s,yb],[x+14*s,yb-7*s],[x-14*s,yb-7*s]],{fill:"#D9DDE6",hatch:"hK",sw:1.8,amp:.5});
 shape(g,[[x-4*s,yb-7*s],[x+4*s,yb-7*s],[x+3*s,yb-20*s],[x-3*s,yb-20*s]],{fill:col,sw:1.8,amp:.4});
 shape(g,[[x-17*s,yb-48*s],[x+17*s,yb-48*s],[x+14*s,yb-30*s],[x+6*s,yb-21*s],[x-6*s,yb-21*s],[x-14*s,yb-30*s]],{fill:col,hatch:"hCard",sw:2,amp:.6});
 rp(g,[[x-17*s,yb-44*s],[x-25*s,yb-42*s],[x-23*s,yb-32*s],[x-12*s,yb-30*s]],{amp:.4},{"stroke-width":1.8});
 rp(g,[[x+17*s,yb-44*s],[x+25*s,yb-42*s],[x+23*s,yb-32*s],[x+12*s,yb-30*s]],{amp:.4},{"stroke-width":1.8});return g;}
function iPageIcon(p,x,y,w=34){const g=el("g",{},p);shape(g,RECT(x,y,w,w*1.25),{fill:"#fff",sw:1.8,amp:.6});[.28,.46,.64,.82].forEach(f=>rp(g,[[x+5,y+w*1.25*f],[x+w-5-(f>.7?10:0),y+w*1.25*f]],{amp:.3},{"stroke-width":1.4,stroke:C.grey2}));return g;}

/* ---------- chart A: one contest, side by side ---------- */
function chartLineup(host,ex,x0,label){const g=el("g",{},host);
 const cols=[ex.winner,...ex.losers];const ch=cols.map(c=>({n:c[0],v:(c[2]/c[1]-1)*100}));
 const y0=225,k=1.7,cw=108,bw=58;
 CAP(g,x0+8,36,label,{"font-size":13,fill:C.ink});
 rp(g,[[x0,y0],[x0+cols.length*cw+10,y0]],{amp:.8,step:30},{stroke:C.grey,"stroke-width":2});
 const items=[];
 ch.forEach((c,i)=>{const cx=x0+20+i*cw+bw/2,win=i===0;const h=Math.abs(c.v)*k;const top=c.v>=0?y0-h:y0;const gi=el("g",{opacity:0},g);
  CAP(gi,cx,66,c.n.replace(/ \(.*\)/,""),{"text-anchor":"middle","font-size":11.5,fill:win?C.blue:C.grey});
  shape(gi,RECT(cx-bw/2,top,bw,h),{fill:win?"#DCE6FB":"#EEF0F5",hatch:win?"hB":"hK",stroke:win?C.blue:C.grey,sw:2,amp:1,dash:win?null:"6 4"});
  const ly=c.v>=0?top-12:top+h+34;NUM(gi,cx,ly,PCT(c.v),32,win?C.blue:"#5B6478",{"text-anchor":"middle"});
  if(win)iTrophy(gi,cx,c.v>=0?top-52:y0-6,.8);
  items.push(gi);});
 const eff=el("g",{opacity:0},g);
 CAP(eff,x0+8,404,"The winner against the others",{"font-size":12.5});
 NUM(eff,x0+8,452,PCT(ex.eff_pct),52,C.blue);
 txt(eff,x0+150,444,(ex.eff_pct>=0?"better":"worse")+" than the others' typical change",{"font-size":14.5,fill:C.ink,"font-weight":600});
 txt(eff,x0+8,484,"Winner "+PCT(ex.w)+". The others' typical change: "+PCT(ex.typ)+".",{"font-size":13.5,fill:C.grey});
 return {items,eff};}
function buildLineup(){const host=$("#chart-lineup");const s=svgBox(host,1000,500);el("defs",{},s);
 const A=chartLineup(s,DATA.examples[0],10,DATA.examples[0].label),B=chartLineup(s,DATA.examples[1],520,DATA.examples[1].label);
 rp(s,[[505,26],[505,490]],{amp:.8,step:30},{stroke:C.grey3,"stroke-width":1.6,"stroke-dasharray":"4 6"});
 return ()=>{[A,B].forEach((p,pi)=>{p.items.forEach((g,i)=>pop(g,pi*200+i*140,420));fadeIn(p.eff,pi*200+900,600);});};}

/* ---------- chart B: attention over time ---------- */
function buildTraj(){const host=$("#chart-traj");const s=svgBox(host,1000,470);el("defs",{},s);
 const T=DATA.traj,L=84,Rr=956,top=70,bot=380,vmin=.6,vmax=1.35,m0=-9,m1=12;
 const X=m=>L+(m-m0)/(m1-m0)*(Rr-L),Y=v=>bot-(v-vmin)/(vmax-vmin)*(bot-top);
 // bands
 shape(s,RECT(X(-9),top-10,X(-4)-X(-9),bot-top+10),{fill:"#F5F7FB",hatch:"hK2",stroke:C.grey3,sw:1.4,dash:"5 6",amp:.8});
 CAP(s,X(-9)+8,top+8,"Before: the usual level",{"font-size":12});
 shape(s,RECT(X(1),top-10,X(6)-X(1),bot-top+10),{fill:"rgba(31,79,216,.06)",hatch:"hBl",stroke:C.blue,sw:1.4,dash:"5 6",amp:.8});
 CAP(s,X(1)+8,top+8,"After: what we measure",{"font-size":12,fill:C.blue});
 [.6,.8,1,1.2].forEach(v=>{rp(s,[[L,Y(v)],[Rr,Y(v)]],{amp:.5,step:40,boil:false},{stroke:v===1?C.grey:C.grey3,"stroke-width":v===1?1.8:1,"stroke-dasharray":v===1?"":"3 6"});NUM(s,L-12,Y(v)+6,Math.round(v*100)+"%",16,C.grey,{"text-anchor":"end","font-weight":500});});
 CAP(s,L-72,top-24,"Visits to the artist's page, compared with their usual month",{"font-size":12});
 [-9,-6,-3,0,3,6,9,12].forEach(m=>{CAP(s,X(m),bot+26,m===0?"Gala month":(m>0?"+":"\u2212")+Math.abs(m),{"text-anchor":"middle","font-size":m===0?13:12,fill:m===0?C.ink:C.grey});});
 CAP(s,(L+Rr)/2,bot+50,"Months before and after the gala",{"text-anchor":"middle","font-size":12});
 rp(s,[[X(0),top-6],[X(0),bot]],{amp:.8,step:30},{stroke:C.ink,"stroke-width":2,"stroke-dasharray":"3 5"});
 const pts=k=>T[k].filter(d=>d[0]>=m0&&d[0]<=m1).map(d=>[X(d[0]),Y(Math.exp(d[1]))]);
 const lose=rp(s,pts("lose"),{dense:true,smooth:true,amp:.9},{stroke:"#7A8299","stroke-width":3.4});lose.classList.add("ol");
 const win=rp(s,pts("win"),{dense:true,smooth:true,amp:.9},{stroke:C.blue,"stroke-width":4.4});win.classList.add("ol");
 const w0=Math.exp(T.win.find(d=>d[0]===0)[1]),l0=Math.exp(T.lose.find(d=>d[0]===0)[1]);
 const gl=el("g",{opacity:0},s);
 const tn=NUM(gl,X(0)+16,Y(w0)+4,Math.round(w0*100)+"%",34,C.blue);halo(tn);
 iTrophy(gl,X(0)-1,Y(w0)-14,.62);
 halo(NUM(gl,X(0)-52,Y(l0)-6,Math.round(l0*100)+"%",28,"#5B6478",{"text-anchor":"end"}));
 const ends=el("g",{opacity:0},s);
 rp(ends,[[560,28],[606,28]],{amp:.5,step:30},{stroke:C.blue,"stroke-width":4.4});txt(ends,616,34,"Winners",{"font-weight":700,fill:C.blue,"font-size":16});
 rp(ends,[[720,28],[766,28]],{amp:.5,step:30},{stroke:"#7A8299","stroke-width":3.4});txt(ends,776,34,"Nominees who lost",{"font-weight":700,fill:"#5B6478","font-size":16});
 return async()=>{await Promise.all([drawOn(lose,1500),drawOn(win,1700)]);fadeIn(gl,0,500);fadeIn(ends,300,600);};}

/* ---------- chart C: the number by time window ---------- */
function buildBars(){const host=$("#chart-bars");const s=svgBox(host,1000,520);el("defs",{},s);
 const B=DATA.bars,L=96,Rr=960,top=70,bot=360,vmin=-20,vmax=65;
 const Y=v=>bot-(v-vmin)/(vmax-vmin)*(bot-top);
 [-20,0,20,40,60].forEach(v=>{rp(s,[[L,Y(v)],[Rr,Y(v)]],{amp:.5,step:40,boil:false},{stroke:v===0?C.ink:C.grey3,"stroke-width":v===0?2:1,"stroke-dasharray":v===0?"":"3 6"});NUM(s,L-12,Y(v)+6,(v>0?"+":v<0?"\u2212":"")+Math.abs(v)+"%",16,C.grey,{"text-anchor":"end","font-weight":500});});
 CAP(s,L-78,top-34,"Extra change in visits for winners, compared with nominees who lost",{"font-size":12});
 const n=B.length,cw=(Rr-L)/n,bw=88;const items=[];
 B.forEach((b,i)=>{const cx=L+cw*(i+.5),g=el("g",{opacity:0},s);const y1=Y(Math.max(b.v,0)),y2=Y(Math.min(b.v,0));
  const kind=b.kind;const st={main:{fill:"#DCE6FB",hatch:"hB",stroke:C.blue,dash:null,col:C.blue},side:{fill:"#EAF0FD",hatch:"hBl",stroke:"#6C8CE8",dash:null,col:"#3B63D6"},fake:{fill:"#F3F5F9",hatch:"hK",stroke:C.grey,dash:"6 5",col:"#5B6478"}}[kind];
  shape(g,RECT(cx-bw/2,y1,bw,Math.max(2,y2-y1)),{fill:st.fill,hatch:st.hatch,stroke:st.stroke,sw:kind==="main"?2.8:2,dash:st.dash,amp:1});
  rp(g,[[cx,Y(b.hi)],[cx,Y(b.lo)]],{amp:.4,step:50},{stroke:C.ink,"stroke-width":2.2});
  rp(g,[[cx-12,Y(b.hi)],[cx+12,Y(b.hi)]],{amp:.2,step:50},{stroke:C.ink,"stroke-width":2.2});rp(g,[[cx-12,Y(b.lo)],[cx+12,Y(b.lo)]],{amp:.2,step:50},{stroke:C.ink,"stroke-width":2.2});
  const ty=b.v>=0?Y(b.hi)-14:Y(b.lo)+44;halo(NUM(g,cx+bw/2*0,ty,PCT(b.v),kind==="main"?46:34,st.col,{"text-anchor":"middle"}));
  b.l.forEach((t,j)=>txt(g,cx,bot+60+j*19,t,{"text-anchor":"middle","font-size":14.5,"font-weight":j===0?700:500,fill:j===0?C.ink:C.grey}));
  if(kind==="fake"){const f=CAP(g,cx,bot+60+b.l.length*19+4,"not a real win",{"text-anchor":"middle","font-size":11.5,fill:C.warm});}
  items.push(g);});
 CAP(s,L-78,bot+138,"Thin line = plausible range. About 9 times in 10, the true number should fall inside it",{"font-size":11.5});
 return ()=>items.forEach((g,i)=>pop(g,i*220,480));}

/* ---------- our estimate gauge ---------- */
function buildGauge(){const host=$("#chart-gauge");const s=svgBox(host,1000,200);el("defs",{},s);
 const L=40,Rr=960,y=100,X=p=>L+p/100*(Rr-L);
 shape(s,RECT(X(0),y-22,X(10)-X(0),44),{fill:"rgba(217,84,28,.06)",hatch:"hZoneP",stroke:"#D9541C",sw:1.6,amp:.8,dash:"5 5"});
 shape(s,RECT(X(90),y-22,X(100)-X(90),44),{fill:"rgba(18,161,80,.06)",hatch:"hZoneG",stroke:C.joy,sw:1.6,amp:.8,dash:"5 5"});
 rp(s,[[X(0),y],[X(100),y]],{amp:.8,step:30},{stroke:C.grey,"stroke-width":2.4});
 [0,10,25,50,75,90,100].forEach(p=>{rp(s,[[X(p),y-8],[X(p),y+8]],{amp:.2,step:30},{stroke:C.grey,"stroke-width":1.8});NUM(s,X(p),y+38,p+"%",16,C.grey,{"text-anchor":"middle","font-weight":500});});
 CAP(s,X(0)+2,y-34,"Under 10%: no lasting boost",{"font-size":11.5,fill:"#D9541C"});
 CAP(s,X(100)-2,y-34,"Over 90%: real lasting boost",{"text-anchor":"end","font-size":11.5,fill:C.joy});
 const g=el("g",{opacity:0},s);const e=DATA.estimate;
 shape(g,[[X(e),y+2],[X(e)-13,y-34],[X(e)+13,y-34]],{fill:C.blue,stroke:"#14348F",sw:2,amp:.5});
 halo(NUM(g,X(e)+22,y-50,e+"%",54,C.blue),"#fff",6);
 return ()=>stampIn(g,0);}

/* ---------- the causal diagram ---------- */
const NSTYLE={outcome:{fill:"#12A150",hatch:"hInk",stroke:"#0B6B35",text:"#fff"},tested:{fill:"#1F4FD8",hatch:"hInk",stroke:"#14348F",text:"#fff"},package:{fill:"#FFF0D6",hatch:"hCard",stroke:"#C07A10",text:"#7A4A00"},tied:{fill:"#FFF0D6",hatch:"hCard",stroke:"#C07A10",text:"#7A4A00"},bg:{fill:"#FFFFFF",stroke:"#8A94A6",text:"#2C3348"},worry:{fill:"#FFF6E8",stroke:"#C07A10",text:"#7A4A00",dash:"6 5"}};
const ESTYLE={tested:{c:"#1F4FD8",w:4.5},tied:{c:"#C07A10",w:2.6,d:"9 7"},other:{c:"#5B6478",w:2}};
function arrowPts(x1,y1,x2,y2){const a=Math.atan2(y2-y1,x2-x1),Lh=14;return [[x2-Lh*Math.cos(a-.45),y2-Lh*Math.sin(a-.45)],[x2,y2],[x2-Lh*Math.cos(a+.45),y2-Lh*Math.sin(a+.45)]];}
function dNode(p,n){const st=NSTYLE[n.type];const g=el("g",{},p);shape(g,RECT(n.x-n.w/2,n.y-n.h/2,n.w,n.h),{fill:st.fill,hatch:st.hatch,stroke:st.stroke,sw:2.2,dash:st.dash,amp:1.3,step:30});
 const lh=20,y0=n.y-(n.l.length-1)*lh/2+6;n.l.forEach((t,i)=>txt(g,n.x,y0+i*lh,t,{"text-anchor":"middle","font-size":16,"font-weight":650,fill:st.text}));return g;}
function dEdge(p,pts,type,label){const st=ESTYLE[type];const g=el("g",{},p);const [a,b]=pts;
 const mx=(a[0]+b[0])/2+(b[1]-a[1])*.03,my=(a[1]+b[1])/2-(b[0]-a[0])*.03;
 const l=rp(g,[a,[mx,my],b],{amp:.9,step:40,pin:true},{stroke:st.c,"stroke-width":st.w});if(st.d)l.setAttribute("stroke-dasharray",st.d);
 rp(g,arrowPts(mx,my,b[0],b[1]),{amp:.4,step:40},{stroke:st.c,"stroke-width":Math.max(2.2,st.w*.8)});
 if(label)halo(txt(g,mx,my-14,label,{"text-anchor":"middle","font-size":14,"font-style":"italic","font-weight":600,fill:st.c}));return g;}
function buildDag(){const host=$("#chart-dag");const s=svgBox(host,1000,700);el("defs",{},s);
 const gT=el("g",{},s),gE=el("g",{},s),gN=el("g",{},s);
 // tray for things that hit every nominee alike
 shape(gT,RECT(742,520,236,168),{fill:"#F5F7FB",hatch:"hK2",stroke:C.grey3,sw:1.6,dash:"5 6",amp:.8});
 CAP(gT,754,540,"Hit every nominee alike,",{"font-size":11.5});CAP(gT,754,555,"so the comparison removes them",{"font-size":11.5});
 const N={win:{type:"tested",x:140,y:400,w:200,h:70,l:["Winning","the trophy"]},out:{type:"outcome",x:860,y:400,w:220,h:90,l:["Streams and","attention after","the gala"]},
  c1:{type:"worry",x:500,y:70,w:250,h:50,l:["Already rising fame"]},c2:{type:"worry",x:500,y:148,w:250,h:50,l:["Label money and push"]},c3:{type:"worry",x:500,y:226,w:250,h:50,l:["Album out at the right time"]},c4:{type:"worry",x:500,y:304,w:250,h:50,l:["A slot to perform on TV"]},
  tied:{type:"tied",x:500,y:500,w:270,h:60,l:["Speech, TV clip and","headlines about the win"]},pack:{type:"package",x:500,y:628,w:230,h:56,l:["The gala night"]},
  t1:{type:"bg",x:860,y:580,w:200,h:34,l:["Season and summer"]},t2:{type:"bg",x:860,y:622,w:200,h:34,l:["Spotify changes"]},t3:{type:"bg",x:860,y:664,w:200,h:34,l:["Nomination news"]}};
 const items={};
 const edge=(id,a,b,type,label)=>{items[id]=dEdge(gE,[a,b],type,label);};
 // fans: confounders into the trophy and into the outcome
 const lt=[[78,365],[116,365],[160,365],[206,365]],rt=[[925,355],[886,355],[846,355],[802,355]];
 ["c1","c2","c3","c4"].forEach((id,i)=>{const n=N[id];edge(id+"w",[n.x-n.w/2,n.y],lt[i],"other");edge(id+"o",[n.x+n.w/2,n.y],rt[i],"other");});
 edge("tested",[240,400],[750,400],"tested","the link we tested");
 edge("pw",[400,628],[150,436],"tied");edge("pt",[500,600],[500,532],"tied");edge("to",[635,490],[800,446],"tied");
 edge("tray",[930,520],[930,446],"other");
 Object.entries(N).forEach(([id,n])=>{items["n_"+id]=dNode(gN,n);});
 // labels on the tray nodes need to sit above the tray
 return ()=>{const order=[["n_win","n_out"],["tested"],["n_c1","n_c2","n_c3","n_c4","c1w","c2w","c3w","c4w","c1o","c2o","c3o","c4o"],["n_pack","n_tied","pw","pt","to"],["n_t1","n_t2","n_t3","tray"]];
  Object.values(items).forEach(g=>g.setAttribute("opacity",0));
  order.forEach((grp,k)=>grp.forEach(id=>{const g=items[id];if(!g)return;if(id.startsWith("n_"))pop(g,k*700,420);else fadeIn(g,k*700+200,700);}));};}

function legendHTML(){return [["#1F4FD8",4.5,"","The link we tested"],["#5B6478",2,"","Other causes"],["#C07A10",2.6,"9 7","Tied-together causes we can't separate"]].map(([c,w,d,l])=>`<span><svg width="46" height="14" viewBox="0 0 46 14"><path d="M2,8 C14,5 30,10 44,6" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d}" fill="none" stroke-linecap="round"/></svg>${l}</span>`).join("");}

const STILL=location.hash==="#still"||matchMedia("(prefers-reduced-motion: reduce)").matches;
if(STILL){drawOn=()=>Promise.resolve();pop=e=>{e.setAttribute("opacity",1);e.style.opacity="";return Promise.resolve();};fadeIn=pop;stampIn=pop;}
document.addEventListener("DOMContentLoaded",()=>{initDefs();
 $("#dkey").innerHTML=legendHTML();
 const jobs=[["#chart-lineup",buildLineup],["#chart-traj",buildTraj],["#chart-bars",buildBars],["#chart-gauge",buildGauge],["#chart-dag",buildDag]];
 window.__runs=[];jobs.forEach(([sel,fn])=>{const raw=fn();let d=null;const run=()=>d||(d=Promise.resolve(raw()));window.__runs.push(run);onSeen($(sel),run,.3);});
 if(STILL)window.__runs.forEach(r=>r());
 window.addEventListener("keydown",e=>{if(e.key==="a")window.__runs.forEach(r=>r());});});

})();
