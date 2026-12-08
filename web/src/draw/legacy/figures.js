// @ts-nocheck
/* Drawings ported from the prototype (site.js, tracker.js, doodle.js) with as few changes as
 * possible, so they keep its look. Changes: hosts are parameters instead of page lookups, and
 * timers go through the toolkit so the build can render each drawing at its last frame.
 * Kept out of type checking and lint on purpose; new drawings go in typed modules next to it. */
import {
  C as C0, CAP, CIRC, drawAll, drawOn, ease, easeOut, el, FB, FN, fadeIn, halo, instant, NUM, pop,
  RECT, rng, rp, shape, sleep, stampIn, svgBox, sweepClip, tween, txt, countUp, onSeen,
} from "../core";
import DATA from "../../data/legacy/datasets.json";

const { ISQ, HIKE_BIG, GAP, QC85, ROC85, PLACEBO, GHG, TGT, EVS, HP, HPM, PNAME, T0 } = DATA;
let iJarRun = null;
const C = { ...C0, paper: "#FFFFFF", card: "#E4CFA8", coin: "#E6C66E", money: "#B9CDB0" };
const RED = C.warm, GRN = C.joy;
const SPD = 1;
const STRIPG = [];
/** Timers jump straight to their end while the page is built. */
const setTimeout = (fn, ms) => (instant() ? fn() : globalThis.setTimeout(fn, ms));
function fadeOut(e) {
  if (instant()) return e.setAttribute("opacity", 0);
  e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
}
function mono(pts){const n=pts.length;if(n===1)return()=>pts[0][1];const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const dx=[],m=[];for(let i=0;i<n-1;i++){dx[i]=xs[i+1]-xs[i];m[i]=(ys[i+1]-ys[i])/dx[i];}
 const t=[m[0]];for(let i=1;i<n-1;i++){if(m[i-1]*m[i]<=0)t[i]=0;else{const w1=2*dx[i]+dx[i-1],w2=dx[i]+2*dx[i-1];t[i]=(w1+w2)/(w1/m[i-1]+w2/m[i]);}}t[n-1]=m[n-2];
 return x=>{if(x<=xs[0])return ys[0];if(x>=xs[n-1])return ys[n-1];let i=0;while(x>xs[i+1])i++;const h=dx[i],s=(x-xs[i])/h,s2=s*s,s3=s2*s;return (2*s3-3*s2+1)*ys[i]+(s3-2*s2+s)*h*t[i]+(-2*s3+3*s2)*ys[i+1]+(s3-s2)*h*t[i+1];};}
function knots(ev,key,bandKey){const k=[];ev.forEach((e,i)=>{if(i>0){const hx=e.x-Math.min(0.018,(e.x-ev[i-1].x)*0.5);k.push([hx,ev[i-1][key],bandKey?ev[i-1][bandKey]:0]);}k.push([e.x,e[key],bandKey?e[bandKey]:0]);});return k;}
function bandPaths(f,fb,a,b,X,Y,N=90){const up=[],lo=[],ln=[];for(let i=0;i<=N;i++){const x=a+(b-a)*i/N,v=f(x),w=fb?fb(x):0;up.push([X(x),Y(Math.min(100,v+w))]);lo.push([X(x),Y(Math.max(0,v-w))]);ln.push([X(x),Y(v)]);}return {up,lo,ln};}
const STAT=q=>q.replay?"called":q.status;
const SCOL=q=>({called:C.joy,leaning:C.blue,open:C.grey,checked:C.ink})[STAT(q)];
const SKIN=["#F2CFAE","#D8A27C","#A8704E","#7B4D35","#E9BE96","#C68C64"],HAIR=["#2A2522","#5B3A22","#1B1B1B","#8A5A2E","#3B2A20","#B9925A"],SHIRT=["#D6DDEB","#E6DDCF","#D5E3D8","#E9D6D3","#DCD7EA","#E3E6EC"];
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
function miniSpark(host,q,W=132,H=40){const s=svgBox(host,W,H,"mini");if(q.fact){[[3.4,C.grey2],[9.8,C.warm],[6.5,C.blue]].forEach(([v,c],i)=>{shape(s,RECT(2,4+i*12,v*9,8),{fill:"#fff",hatch:i?(i==1?"hW":"hB"):"hK",stroke:c,sw:1.4,amp:.3,step:40});});return s;}
 const {f,xMax}=sparkData(q);const X=x=>3+x/xMax*(W-14),Y=v=>3+(1-v/100)*(H-8);
 rp(s,[[3,Y(50)],[W-8,Y(50)]],{amp:.3,step:30},{stroke:C.grey3,"stroke-width":1,"stroke-dasharray":"2 4"});
 const pts=[];for(let i=0;i<=40;i++){const x=xMax*i/40;pts.push([X(x),Y(f(x))]);}
 const col=SCOL(q);rp(s,pts,{dense:true,smooth:true,amp:.35},{stroke:col,"stroke-width":2.4});
 shape(s,CIRC(X(xMax),Y(q.now),3.6,8),{fill:col,stroke:"#fff",sw:1.4,amp:.2});return s;}
function stampSVG(host,word,col,rot=-6,w=210){const s=svgBox(host,w,74);const g=el("g",{transform:`rotate(${rot} ${w/2} 37)`},s);
 shape(g,RECT(8,10,w-16,54),{stroke:col,sw:3.2,amp:1.4,step:26});shape(g,RECT(15,17,w-30,40),{stroke:col,sw:1.3,amp:1,step:30});
 const t=NUM(g,w/2,49,word,26,col,{"text-anchor":"middle","letter-spacing":".08em","font-weight":700});
 for(let i=0;i<26;i++){const r=rng(i*13+w);el("circle",{cx:10+r()*(w-20),cy:12+r()*50,r:.6+r()*1.6,fill:"#fff"},g);}return s;}
function buildBars(box,q){const st=q.strip;const W=1200,H=230,ml=40,mr=40,top=34,base=H-40;const s=svgBox(box,W,H);
 const yrs=Object.keys(st.data).map(Number);const vals=yrs.map(y=>st.data[y]);const max=Math.max(...vals)*1.12;const bw=(W-ml-mr)/yrs.length;
 rp(s,[[ml,base],[W-mr,base]],{amp:.6,step:40},{"stroke-width":2});const gs=[];
 yrs.forEach((y,i)=>{const v=st.data[y],h=v/max*(base-top);const x=ml+i*bw+bw*.16,w=bw*.68;const red=(st.red||[]).includes(y),part=(st.part||[]).includes(y),faint=(st.faint||[]).includes(y);
  const blue=st.blueFrom?(y>=st.blueFrom&&y<=st.blueTo):!red;const col=red?RED:blue?C.blue:C.grey;
  const g=el("g",{},s);const c=sweepClip(s,x-4,base-h-4,w+8,h+6,"up");g.setAttribute("clip-path",c.url);
  shape(g,RECT(x,base-h,w,h),{fill:red?"#FCE9E7":blue?"#E8EEFC":"#F3F5F9",hatch:red?"hW":blue?"hB":"hK",stroke:col,sw:part?1.6:2,dash:part?"5 4":null,amp:.35,step:60,op:faint?.45:1});
  if(faint)g.setAttribute("opacity",.55);
  const lab=(st.dec?v.toFixed(st.dec):String(v))+(st.unit||"");
  if(yrs.length<=12||i%3===0||red||y===yrs[yrs.length-1])NUM(s,x+w/2,base-h-8,lab,yrs.length>12?15:20,col===C.grey?C.ink:col,{"text-anchor":"middle"});
  if(yrs.length<=12||i%4===0||y===st.blueFrom||y===yrs[yrs.length-1])CAP(s,x+w/2,base+22,String(y)+(part?" (half)":""),{"text-anchor":"middle",fill:red?RED:C.grey});
  gs.push([g,c,i]);});
 (st.marks||[]).forEach(([y,l])=>{const i=yrs.indexOf(y);if(i<0)return;const x=ml+i*bw+bw*.1;rp(s,[[x,top-14],[x,base]],{amp:.3},{stroke:C.ink,"stroke-width":1.2,"stroke-dasharray":"2 5"});txt(s,x+6,top-16,l,{"font-size":13,"font-weight":600});});
 onSeen(s,()=>gs.forEach(([g,c,i])=>setTimeout(()=>c.go(650),i*45)),.3);
 box.insertAdjacentHTML("beforeend",`<p class="chartnote">${st.note}</p>`);}
function distChart(host,o={}){const rows=TGT.filter(t=>!t.none&&t.p!=="CAN").sort((a,b)=>(a.act-a.line)-(b.act-b.line));const can=TGT.find(t=>t.p==="CAN"),none=TGT.filter(t=>t.none);
 const all=[...rows,null,can,null,...none];const W=1200,rh=58,top=92,H=top+all.length*rh-rh*0.6+60;const s=svgBox(host,W,H,"dist");
 const L=250,R=W-300;const X=v=>L+(1.08-v)/(1.08-0.42)*(R-L);// leftward = lower emissions
 // axis: 100 = starting year
 rp(s,[[X(1),top-40],[X(1),H-50]],{amp:.4},{stroke:C.grey2,"stroke-width":1.4,"stroke-dasharray":"3 5"});
 CAP(s,X(1),top-48,"100 = their starting year",{"text-anchor":"middle"});
 [0.5,0.6,0.7,0.8,0.9].forEach(v=>{CAP(s,X(v),H-28,String(Math.round(v*100)),{"text-anchor":"middle"});rp(s,[[X(v),top-24],[X(v),H-46]],{amp:.2},{stroke:C.grey3,"stroke-width":.8,"stroke-dasharray":"1 6"});});
 CAP(s,X(0.42),H-8,"less pollution →",{"text-anchor":"end"});CAP(s,X(1.08),H-8,"← more",{});
 const parts=[];let y=top;
 all.forEach(t=>{if(!t){rp(s,[[30,y-rh*.25],[W-30,y-rh*.25]],{amp:.5,step:40},{stroke:C.grey3,"stroke-width":1.2});y+=rh*.4;return;}
  const g=el("g",{opacity:0},s);parts.push(g);const nm=PNAME[t.p];
  txt(g,30,y+6,nm,{"font-family":"Fraunces, Georgia, serif","font-weight":700,"font-size":19,fill:"#0F1B3D"});
  if(t.none){txt(g,30,y+25,"no 2030 goal found",{"font-size":13,fill:C.grey,"font-style":"italic"});
   rp(g,[[X(1),y],[X(t.act),y]],{amp:.5},{stroke:C.grey,"stroke-width":3,"stroke-dasharray":"2 6"});
   shape(g,CIRC(X(t.act),y,8,9),{fill:"#fff",hatch:"hK",stroke:C.grey,sw:2,amp:.4});
   const d=Math.round((t.act-1)*1000)/10;txt(g,R+40,y+6,`${d>0?"+":""}${d}% since 2005`,{"font-size":15,"font-weight":600,fill:d>0?RED:C.ink});y+=rh;return;}
  txt(g,30,y+25,`goal: ${t.txt.replace(" (was 2030 until Jan 2026)","").replace(" (we use 40%)","")}`,{"font-size":12.5,fill:C.grey});
  // track from start to goal
  shape(g,RECT(X(t.frac),y-9,X(1)-X(t.frac),18),{fill:"#F5F7FB",hatch:"hK",stroke:C.grey2,sw:1.2,amp:.5,step:40});
  // flag at goal
  const fx=X(t.frac);rp(g,[[fx,y+12],[fx,y-30]],{amp:.3},{stroke:C.ink,"stroke-width":2});shape(g,[[fx,y-30],[fx-24,y-24],[fx,y-17]],{fill:GRN,hatch:"hInk",stroke:"#0B6B35",sw:1.4,amp:.3});
  NUM(g,fx-30,y-20,String(t.ty),14,"#0B6B35",{"text-anchor":"end"});
  // where a straight path says they should be now
  const lx=X(t.line);shape(g,CIRC(lx,y,9,10),{fill:"#fff",stroke:C.ink,sw:2,amp:.4,dash:"3 3"});
  const behind=t.act-t.line;const pts=Math.round(behind*100);const col=pts>=2?RED:GRN;
  const ax=X(t.act);const ar=el("g",{class:"arr"},g);rp(ar,[[X(1),y],[ax+(ax<X(1)?10:-10),y]],{amp:.4},{stroke:col,"stroke-width":3.4});
  shape(g,CIRC(ax,y,8,9),{fill:col,stroke:"#fff",sw:2,amp:.3});
    NUM(g,R+40,y+8,pts>=2?`${pts} POINTS BEHIND`:pts<=-1?`${-pts} POINT${pts<-1?"S":""} AHEAD`:"ON THE PATH",22,col);
  txt(g,R+40,y+26,`${Math.round(t.act*100)} now, path says ${Math.round(t.line*100)}`,{"font-size":12.5,fill:C.grey});
  y+=rh;});
 // key
 const k=el("g",{},s);const ky=22;shape(k,CIRC(36,ky,7,9),{fill:RED,stroke:"#fff",sw:1.6,amp:.3});txt(k,50,ky+5,"2024, behind",{"font-size":13});
 shape(k,CIRC(170,ky,7,9),{fill:GRN,stroke:"#fff",sw:1.6,amp:.3});txt(k,184,ky+5,"2024, on or ahead",{"font-size":13});
 shape(k,CIRC(330,ky,8,9),{fill:"#fff",stroke:C.ink,sw:1.6,amp:.3,dash:"3 3"});txt(k,345,ky+5,"where a steady path to the goal puts them in 2024",{"font-size":13});
 rp(k,[[700,ky+8],[700,ky-14]],{amp:.2},{"stroke-width":1.8});shape(k,[[700,ky-14],[684,ky-10],[700,ky-5]],{fill:GRN,stroke:"#0B6B35",sw:1.2,amp:.2});txt(k,712,ky+5,"their own goal",{"font-size":13});
 onSeen(s,async()=>{for(const g of parts){fadeIn(g,0,350);drawAll(g,600);await sleep(110);}},.2);return s;}
function evLine(host){const W=1200,H=520,ml=60,mr=190,mt=50,mb=60;const s=svgBox(host,W,H,"evl");const yrs=[2017,2018,2019,2020,2021,2022,2023,2024,2025,2026];
 const X=y=>ml+(y-2017)/(2027-2017)*(W-ml-mr),Y=v=>mt+(1-v/35)*(H-mt-mb);
 [0,10,20,30].forEach(v=>{rp(s,[[ml,Y(v)],[W-mr,Y(v)]],{amp:.2,step:60},{stroke:v?C.grey3:C.ink,"stroke-width":v?1:2,"stroke-dasharray":v?"2 6":null});CAP(s,ml-12,Y(v)+4,v+"%",{"text-anchor":"end"});});
 yrs.forEach(y=>CAP(s,X(y),H-mb+26,y===2026?"2026 (half)":String(y),{"text-anchor":"middle",fill:y===2025?RED:C.grey}));CAP(s,X(2027),H-mb+26,"2027",{"text-anchor":"middle",fill:C.ink});
 const ser=[["BC","British Columbia",C.grey,2],["CAN","Canada",C.ink,2.2],["ON","Ontario",C.grey2,2]];const gs=[];
 const line=(p,col,w,dash)=>{const pts=yrs.filter(y=>EVS[p][y]!=null).map(y=>[X(y),Y(EVS[p][y])]);const g=el("g",{},s);const c=sweepClip(s,0,0,W,H);g.setAttribute("clip-path",c.url);rp(g,pts.slice(0,-1),{amp:.5,smooth:true},{stroke:col,"stroke-width":w});rp(g,pts.slice(-2),{amp:.3},{stroke:col,"stroke-width":w,"stroke-dasharray":"4 5"});gs.push(c);return pts;};
 ser.forEach(([p,n,c,w])=>{const pts=line(p,c,w);const e=pts[pts.length-1];txt(s,e[0]+12,e[1]+(p==="ON"?10:p==="CAN"?4:-8),n+" "+EVS[p][2026]+"%",{"font-size":13.5,fill:c===C.grey2?C.grey:c,"font-weight":600});});
 // Québec in blue, 2024 to 2025 drop in red
 const qp=yrs.map(y=>[X(y),Y(EVS.QC[y])]);const g=el("g",{},s);const c=sweepClip(s,0,0,W,H);g.setAttribute("clip-path",c.url);gs.push(c);
 rp(g,qp.slice(0,8),{amp:.6,smooth:true},{stroke:C.blue,"stroke-width":4.5});rp(g,qp.slice(7,9),{amp:.4},{stroke:RED,"stroke-width":5});rp(g,qp.slice(8),{amp:.3},{stroke:C.blue,"stroke-width":4,"stroke-dasharray":"5 5"});
 qp.forEach((p,i)=>shape(g,CIRC(p[0],p[1],i===7||i===8?7:4.5,8),{fill:i===8?RED:C.blue,stroke:"#fff",sw:1.6,amp:.2}));
 NUM(s,qp[7][0]-14,qp[7][1]-12,"30.9%",40,C.blue,{"text-anchor":"end"});NUM(s,qp[8][0]+14,qp[8][1]+44,"16.8%",40,RED);
 txt(s,qp[9][0]+12,qp[9][1]+16,"Québec "+EVS.QC[2026]+"%",{"font-size":14.5,fill:C.blue,"font-weight":700});
 // rebate tags under the axis area
 const tags=[[2024,"$7,000",C.ink],[2025,"$4,000",RED],[2026,"$2,000",RED],[2027,"$0",RED]];CAP(s,ml,mt-26,"Québec rebate on a new electric car:",{fill:C.ink});
 tags.forEach(([y,t,col],i)=>{const tg=el("g",{},s);iTag(tg,X(y)-36,mt-10,86,"",{size:18});NUM(tg,X(y)+8,mt-3,t,19,col,{"text-anchor":"middle"});});
 rp(s,[[X(2027),mt+4],[X(2027),H-mb]],{amp:.3},{stroke:RED,"stroke-width":1.6,"stroke-dasharray":"3 5"});txt(s,X(2027)+8,Y(4),"program ends",{"font-size":13,fill:RED,"font-weight":600});
 txt(s,X(2025)+8,Y(33),"Jan 2025: federal $5,000 rebate stops too",{"font-size":13,fill:C.ink,"font-style":"italic"});rp(s,[[X(2025)+4,Y(32)],[X(2025),Y(24)]],{amp:.3},{stroke:C.ink,"stroke-width":1.2});
 onSeen(s,()=>gs.forEach((c,i)=>setTimeout(()=>c.go(1500),i*250)),.3);return s;}
function evProv(host){const order=["BC","QC","PEI","ON","NB","MB","NS","SK","NL","AB"];const W=560,rh=38,H=40+order.length*rh+30;const s=svgBox(host,W,H,"evp");const L=150,u=(W-L-80)/20;
 CAP(s,L,20,"2025, share of new vehicles",{});
 order.forEach((p,i)=>{const y=44+i*rh;const v=EVS[p][2025];txt(s,L-12,y+16,PNAME[p],{"text-anchor":"end","font-size":13.5,"font-weight":p==="QC"?700:500});
  if(v==null||v===0&&EVS[p][2024]==null){shape(s,RECT(L,y+2,120,22),{stroke:C.grey2,sw:1.4,dash:"4 4",amp:.4});txt(s,L+130,y+18,"not published",{"font-size":13,fill:C.grey,"font-style":"italic"});return;}
  const g=el("g",{},s);const c=sweepClip(s,L-2,y,v*u+8,28);g.setAttribute("clip-path",c.url);shape(g,RECT(L,y+2,v*u,22),{fill:p==="QC"?"#E8EEFC":"#F3F5F9",hatch:p==="QC"?"hB":"hK",stroke:p==="QC"?C.blue:C.grey,sw:1.8,amp:.4,step:40});
  NUM(s,L+v*u+8,y+20,v+"%",18,p==="QC"?C.blue:C.ink);onSeen(s,()=>setTimeout(()=>c.go(600),i*70),.3);});
 return s;}
function hpChart(host){const P=["PEI","NB","NS","QC","BC","NL","ON","MB","SK","AB"];const vals=P.map(p=>[p,HP[p][2023]]);const W=1200,H=420,ml=40,mr=30,base=330,top=40;const s=svgBox(host,W,H,"hp");
 const bw=(W-ml-mr)/P.length,max=40;const Yh=v=>v/max*(base-top);
 rp(s,[[ml,base],[W-mr,base]],{amp:.6,step:40},{"stroke-width":2});
 const cy=base-Yh(8);rp(s,[[ml,cy],[W-mr,cy]],{amp:.3,step:50},{stroke:C.ink,"stroke-width":1.4,"stroke-dasharray":"6 5"});halo(txt(s,W-mr,cy-10,"Canada 8%",{"text-anchor":"end","font-size":14,"font-weight":700}));
 const gs=[];vals.forEach(([p,[v,f]],i)=>{const x=ml+i*bw+bw*.18,w=bw*.64;
  CAP(s,x+w/2,base+24,PNAME[p].replace("Newfoundland and Labrador","Newfoundland").replace("Prince Edward Island","PEI").replace("British Columbia","BC").replace("New Brunswick","N. Brunswick"),{"text-anchor":"middle",fill:C.ink});
  if(!v){shape(s,RECT(x,base-34,w,34),{stroke:C.grey2,sw:1.4,dash:"4 4",amp:.4});txt(s,x+w/2,base-13,"too unreliable",{"text-anchor":"middle","font-size":12,fill:C.grey,"font-style":"italic"});txt(s,x+w/2,base+42,"not published",{"text-anchor":"middle","font-size":11.5,fill:C.grey});return;}
  const n=+v,h=Yh(n),lead=n>=25;const g=el("g",{},s);const c=sweepClip(s,x-4,base-h-4,w+8,h+6,"up");g.setAttribute("clip-path",c.url);
  shape(g,RECT(x,base-h,w,h),{fill:lead?"#E3F4EA":"#E8EEFC",hatch:lead?"hJ":"hB",stroke:lead?GRN:C.blue,sw:2,amp:.4,step:50});if(f==="E")g.setAttribute("opacity",.55);
  NUM(s,x+w/2,base-h-10,n+"%"+(f==="E"?"*":""),lead?30:22,lead?GRN:C.blue,{"text-anchor":"middle"});
  const m=HPM[p];if(m&&m[0]&&+m[0]>=5)txt(s,x+w/2,base+42,`+${m[0]}% mini-split`,{"text-anchor":"middle","font-size":11.5,fill:C.grey});gs.push([c,i]);});
 onSeen(s,()=>gs.forEach(([c,i])=>setTimeout(()=>c.go(700),i*60)),.3);return s;}
function storyArt(host,id){const s=svgBox(host,240,150);
 if(id==="tax-hike"){iHouse(s,10,140,110,120);NUM(s,132,62,"+6.5%",36,RED);CAP(s,134,82,"on homes",{});}
 else if(id==="daycare"){[0,1,2,3,4].forEach(i=>iPerson(s,30+i*42,70,1,i+2,{lit:i===2}));CAP(s,20,148,"1 in 20 lit: the effect",{});}
 else if(id==="bike-lanes"){iShop(s,120,140,100,110);rp(s,[[10,142],[230,142]],{amp:.6},{"stroke-width":2});[[40,124],[88,124]].forEach(([x,y])=>shape(s,CIRC(x,y,15,10),{stroke:C.ink,sw:2,amp:.4}));rp(s,[[40,124],[60,104],[88,124],[64,124],[52,104]],{amp:.4},{"stroke-width":2});}
 else if(id==="climate-targets"){rp(s,[[20,40],[210,110]],{amp:.6},{stroke:C.ink,"stroke-width":1.6,"stroke-dasharray":"3 5"});rp(s,[[20,40],[80,50],[140,48],[200,64]],{amp:.8,smooth:true},{stroke:RED,"stroke-width":3.4});rp(s,[[210,110],[210,70]],{amp:.3},{"stroke-width":2});shape(s,[[210,70],[188,76],[210,83]],{fill:GRN,stroke:"#0B6B35",sw:1.4,amp:.3});CAP(s,20,140,"actual vs a steady path",{});}
 else if(id==="electric-cars"){shape(s,[[20,110],[40,80],[80,70],[150,70],[190,86],[215,92],[215,112],[20,112]],{fill:"#E8EEFC",hatch:"hB",stroke:C.blue,sw:2.2,amp:.8});[[60,114],[175,114]].forEach(([x,y])=>shape(s,CIRC(x,y,14,10),{fill:"#fff",stroke:C.ink,sw:2,amp:.4}));NUM(s,100,48,"30.9→16.8",26,RED,{"text-anchor":"middle"});}
 else if(id==="pwhl-girls"){[[23,C.blue,"hB","provinces with a team"],[10,"#5B6478","hK","the others"]].forEach(([v,c,h,l],i)=>{const w=v*4.6,y=40+i*54;CAP(s,24,y-8,l,{});shape(s,RECT(24,y,w,26),{fill:"#fff",hatch:h,stroke:c,sw:2.2,amp:.7});NUM(s,24+w+10,y+24,"+"+v+"%",28,c);});CAP(s,24,148,"girls signed up, 2 seasons",{});}
 else if(id==="music-awards"){const pts=[[24,120],[70,118],[100,40],[125,76],[165,104],[215,106]];rp(s,pts,{amp:.8,smooth:true},{stroke:C.blue,"stroke-width":3.2});rp(s,[[24,122],[215,114]],{amp:.6},{stroke:C.grey2,"stroke-width":2.4,"stroke-dasharray":"3 5"});shape(s,[[90,22],[110,22],[108,36],[92,36]],{fill:"#F1D58A",hatch:"hCard",stroke:C.gold,sw:1.8,amp:.4});CAP(s,24,146,"a spike, then it fades",{});}
 else if(id==="streaming-law"){NUM(s,14,66,"10.2%",34,C.ink);rp(s,[[104,52],[130,52]],{amp:.3},{"stroke-width":2.4});rp(s,[[122,45],[130,52],[122,59]],{amp:.2},{"stroke-width":2.4});NUM(s,138,66,"8.1%",34,RED);CAP(s,14,92,"Canadian songs' share of plays",{});CAP(s,14,146,"2023 to early 2025",{});}
 else if(id==="heat-pumps"){shape(s,RECT(40,50,150,80),{fill:"#E3F4EA",hatch:"hJ",stroke:GRN,sw:2.2,amp:.8});shape(s,CIRC(115,90,28,12),{stroke:C.ink,sw:2,amp:.5});[0,60,120,180,240,300].forEach(a=>{const r=a*Math.PI/180;rp(s,[[115,90],[115+Math.cos(r)*24,90+Math.sin(r)*24]],{amp:.2},{"stroke-width":1.4});});NUM(s,40,38,"36% PEI",24,GRN);}
 return s;}
function sparkData(q){const k=knots(q.ev,"est","band");return {f:mono(k.map(p=>[p[0],p[1]])),fb:mono(k.map(p=>[p[0],p[2]])),xMax:q.ev[q.ev.length-1].x};}
function hubSpark(host,q,W,H,o={}){const s=svgBox(host,W,H,"spark");const {f,fb,xMax}=sparkData(q);const ml=o.ml||4,mr=o.mr||110,mt=12,mb=o.mb||22;const X=x=>ml+x/xMax*(W-ml-mr),Y=v=>mt+(1-v/100)*(H-mt-mb);
 const z=el("g",{},s);el("rect",{x:ml,y:Y(100),width:W-ml-mr,height:Y(90)-Y(100),fill:"rgba(18,161,80,.09)"},z);el("rect",{x:ml,y:Y(10),width:W-ml-mr,height:Y(0)-Y(10),fill:"rgba(226,110,60,.09)"},z);
 rp(z,[[ml,Y(50)],[W-mr,Y(50)]],{amp:.5,step:40},{stroke:C.grey3,"stroke-width":1.4,"stroke-dasharray":"3 5"});
 const {up,lo,ln}=bandPaths(f,fb,0,xMax,X,Y);const cl=sweepClip(s,0,0,W,H);const g=el("g",{"clip-path":cl.url},s);
 const bp=[...up,...lo.reverse()];el("path",{d:"M"+bp.map(p=>p.join(",")).join("L")+"Z",fill:C.band},g);el("path",{d:"M"+bp.map(p=>p.join(",")).join("L")+"Z",fill:"url(#hBl)"},g);
 rp(g,ln,{dense:true,smooth:true,amp:.7},{stroke:o.col||C.blue,"stroke-width":o.sw||3.2});
 const e=q.ev[q.ev.length-1];const dot=el("g",{opacity:0},s);shape(dot,CIRC(X(e.x),Y(e.est),5.5,8),{fill:o.col||C.blue,stroke:"#fff",sw:2,amp:.3});
 const num=NUM(s,X(e.x)+14,Y(e.est)+o.size*.36,"0%",o.size||48,o.col||C.blue,{opacity:0});
 return async(d=0)=>{await sleep(d);cl.go(1300);await sleep(1150);pop(dot);fadeIn(num,0,200);await countUp(num,q.now,700,v=>Math.round(v)+"%");};}
function buildHow(host,L){const W=1180,H=210;const s=svgBox(host,W,H,"how");const X=x=>40+x*820,Y=v=>16+(1-v/100)*150;
 const pts=[[0,50,34],[.12,50,34],[.2,58,28],[.32,56,24],[.42,66,19],[.55,72,14],[.68,80,10],[.8,86,7],[.92,92,5],[1,93,5]];const f=mono(pts.map(p=>[p[0],p[1]])),fb=mono(pts.map(p=>[p[0],p[2]]));
 el("rect",{x:X(0),y:Y(100),width:820,height:Y(90)-Y(100),fill:"rgba(18,161,80,.09)"},s);CAP(s,X(1)+8,Y(90)-8,L.yes,{fill:C.joy});
 rp(s,[[X(0),Y(50)],[X(1),Y(50)]],{amp:.5},{stroke:C.grey3,"stroke-width":1.4,"stroke-dasharray":"3 5"});CAP(s,X(.2),Y(50)+20,L.dontKnow);
 const {up,lo,ln}=bandPaths(f,fb,0,1,X,Y,120);const cl=sweepClip(s,0,0,W,H);const g=el("g",{"clip-path":cl.url},s);const bp=[...up,...lo.reverse()];
 el("path",{d:"M"+bp.map(p=>p.join(",")).join("L")+"Z",fill:C.band},g);el("path",{d:"M"+bp.map(p=>p.join(",")).join("L")+"Z",fill:"url(#hBl)"},g);rp(g,ln,{dense:true,smooth:true,amp:.6},{stroke:C.blue,"stroke-width":3});
 const notes=[[0,"1",L.s1a,L.s1b],[.42,"2",L.s2a,L.s2b],[.68,"3",L.s3a,L.s3b],[.92,"4",L.s4a,L.s4b]];
 const items=notes.map(([x,n,a,b],i)=>{const gg=el("g",{opacity:0},s);const cx=X(x),cy=Y(f(x));shape(gg,CIRC(cx,cy,6,8),{fill:C.blue,stroke:"#fff",sw:2,amp:.3});
  const below=i%2===0;const ty=below?cy+46:cy-52;if(i===3){} rp(gg,[[cx,below?cy+10:cy-10],[cx+6,below?ty-18:ty+12]],{amp:.5},{stroke:C.ink,"stroke-width":1.3});
  NUM(gg,cx+8,ty+(below?0:-4),n,26,C.blue);txt(gg,cx+28,ty-8,a,{"font-weight":600,"font-size":14.5});txt(gg,cx+28,ty+10,b,{"font-size":14,fill:C.grey});return [x,gg];});
 const stamp=el("g",{opacity:0},s);shape(stamp,RECT(X(1)+24,Y(90)+10,138,40),{stroke:C.joy,sw:3,amp:1.2});NUM(stamp,X(1)+93,Y(90)+38,L.called,24,C.joy,{"text-anchor":"middle","letter-spacing":".06em"});
 return async()=>{const t0=performance.now();cl.go(2600);for(const [x,gg] of items){await sleep(Math.max(0,x*2500-(performance.now()-t0)));pop(gg,0,420);}await sleep(250);stampIn(stamp);};}
function buildPrice(host,q,o={}){const W=o.W||1000,H=o.H||560;const s=svgBox(host,W,H);const gy=H-50,sc=330/811000,cw=120;const ox=o.ox||0;
 const xa=ox+330,xb=ox+560,ha=811000*sc,hb=630000*sc;
 const ground=el("g",{opacity:0},s);rp(ground,[[ox+150,gy],[ox+900,gy]],{amp:1},{stroke:C.grey2,"stroke-width":2.2});
 const colA=el("g",{},s),colB=el("g",{},s);const ca=sweepClip(s,xa-10,gy-ha-10,cw+20,ha+10,"up"),cb=sweepClip(s,xb-10,gy-hb-10,cw+20,hb+10,"up");colA.setAttribute("clip-path",ca.url);colB.setAttribute("clip-path",cb.url);
 const stack=(g,x,h)=>{shape(g,RECT(x,gy-h,cw,h),{fill:"#E4EDE0",hatch:"hMoney",stroke:"#5E7A55",sw:2.2,step:40});for(let y=gy-22;y>gy-h+8;y-=22)rp(g,[[x+6,y],[x+cw-6,y]],{amp:.6,step:40},{stroke:"#7F9C74","stroke-width":1.2});};
 stack(colA,xa,ha);stack(colB,xb,hb);
 const gap=el("g",{opacity:0},s);el("path",{d:`M${xa},${gy-ha}H${xa+cw}V${gy-hb}H${xa}Z`,fill:"url(#hW)"},gap);shape(gap,RECT(xa,gy-ha,cw,ha-hb),{stroke:C.warm,sw:2.6,amp:.8});
 const gl=rp(gap,[[xa-16,gy-hb],[xb+cw+12,gy-hb]],{amp:.6,step:40},{stroke:C.warm,"stroke-width":1.6,"stroke-dasharray":"5 6"});
 const gnum=NUM(s,xa-26,gy-hb-14,"$0",o.big||60,C.warm,{"text-anchor":"end",opacity:0,"font-weight":700});const gcap=CAP(s,xa-26,gy-hb+8,"cheaper in Laval",{"text-anchor":"end",opacity:0,fill:C.warm,"font-size":14});
 const hA=el("g",{opacity:0},s),hB=el("g",{opacity:0},s);iHouse(hA,xa+10,gy-ha,cw-20,86);iHouse(hB,xb+10,gy-hb,cw-20,86);
 const tA=el("g",{opacity:0},s),tB=el("g",{opacity:0},s);rp(tA,[[xa+cw*.3,gy-ha+40],[xa-30,gy-ha+120]],{amp:.4},{"stroke-width":1.4,stroke:C.grey});iTag(tA,xa-210,gy-ha+150,180,"$811,000",{size:30});
 rp(tB,[[xb+cw*.7,gy-hb+40],[xb+cw+30,gy-hb+110]],{amp:.4},{"stroke-width":1.4,stroke:C.grey});iTag(tB,xb+cw+24,gy-hb+140,180,"$630,000",{size:30});
 const la=CAP(s,xa+cw/2,gy+26,"island of Montréal",{"text-anchor":"middle",fill:C.ink,opacity:0,"font-size":14}),lb=CAP(s,xb+cw/2,gy+26,"Laval",{"text-anchor":"middle",fill:C.ink,opacity:0,"font-size":14});
 const cx=xb+cw+120,cy=gy-40;const coin=el("g",{opacity:0},s);iCoin(coin,cx,cy,11);
 const cn=NUM(s,cx+22,cy+12,"$341",40,C.ink,{opacity:0});const cc=CAP(s,cx+24,cy+32,"the hike, per year",{opacity:0});
 const cpt=el("g",{opacity:0},s);rp(cpt,[[cx+2,cy-18],[cx+20,gy-ha-60],[xa+cw+30,gy-ha-40],[xa+cw+6,gy-ha+2]],{amp:.6,step:50},{stroke:C.grey,"stroke-width":1.2,"stroke-dasharray":"2 5"});
 const run=async()=>{await fadeIn(ground,0,200);drawAll(ground,700);ca.go(1200);await cb.go(1100,150);
  pop(hA);await sleep(150);pop(hB);await sleep(250);pop(tA);pop(tB,150);fadeIn(la);fadeIn(lb);await sleep(600);
  fadeIn(gap,0,200);drawAll(gap,700);await sleep(400);fadeIn(gnum,0,150);fadeIn(gcap,200);await countUp(gnum,181000,1000,v=>"$"+Math.round(v/1000).toLocaleString("en-US")+",000");
  await sleep(500);pop(coin,0,520);await sleep(200);pop(cn);fadeIn(cc,200);await sleep(300);fadeIn(cpt,0,600);};
 return run;}
function buildJar(host,q){const W=760,H=470;const s=svgBox(host,W,H);const x=70,yb=430,w=230,h=360;
 const jar=el("g",{opacity:0},s);
 const fillH=h-14;const ftop=yb-fillH;const sl=fillH*0.0128;
 const fc=sweepClip(s,x,ftop-4,w,fillH+4,"up");const fl=el("g",{"clip-path":fc.url},s);
 el("rect",{x:x+4,y:ftop,width:w-8,height:fillH-4,fill:"#EEF1F6",rx:6},fl);el("rect",{x:x+4,y:ftop,width:w-8,height:fillH-4,fill:"url(#hK)",rx:6},fl);
 // the leaving slice, to scale
 const slc=el("g",{opacity:0},s);el("rect",{x:x+4,y:ftop,width:w-8,height:sl,fill:C.warm},slc);rp(slc,[[x-14,ftop+sl],[x+w+14,ftop+sl]],{amp:.3,step:40},{stroke:C.ink,"stroke-width":2});
 iJar(jar,x,yb,w,h);CAP(s,x+w/2,yb-140,"everyone in",{"text-anchor":"middle",fill:C.ink,"font-size":15});CAP(s,x+w/2,yb-120,"Montréal",{"text-anchor":"middle",fill:C.ink,"font-size":15});
 const num=NUM(s,x+w+46,ftop+14,"1.3",86,C.warm,{opacity:0,"font-weight":700});const nl=CAP(s,x+w+50,ftop+42,"in 100 leave each year",{opacity:0,fill:C.warm,"font-size":15});const nl2=CAP(s,x+w+50,ftop+60,"more leave than arrive",{opacity:0});
 const ld=el("g",{opacity:0},s);rp(ld,[[x+w+6,ftop+2],[x+w+40,ftop-10]],{amp:.4},{"stroke-width":1.6,stroke:C.warm});
 const truck=el("g",{opacity:0},s);iTruck(truck,x+w+60,yb-110,1.05);
 const ar=el("g",{opacity:0},s);rp(ar,[[x+w+14,ftop+84],[x+w+46,ftop+104],[x+w+70,yb-226]],{amp:.6,step:30},{stroke:C.warm,"stroke-width":2.4,"stroke-dasharray":"6 6"});rp(ar,[[x+w+58,yb-236],[x+w+71,yb-224],[x+w+76,yb-242]],{amp:.3},{stroke:C.warm,"stroke-width":2.4});
 const hk=el("g",{opacity:0},s);shape(hk,RECT(x+w+60,yb-76,300,62),{stroke:C.grey2,sw:2,dash:"6 6",amp:.8});CAP(hk,x+w+78,yb-48,"added by the hike:",{fill:C.ink,"font-size":14});NUM(hk,x+w+78,yb-24,"none seen yet",22,C.grey,{"font-weight":500});
 iJarRun=null;
 return async()=>{fadeIn(jar,0,200);await drawAll(jar,900);await fc.go(1200);await sleep(200);fadeIn(slc,0,300);drawAll(slc,500);fadeIn(ld,200);await sleep(300);pop(num);fadeIn(nl,250);fadeIn(nl2,350);await sleep(500);
  fadeIn(truck,0,200);await drawAll(truck,700,0,25);fadeIn(ar,0,200);drawAll(ar,700);await sleep(700);fadeIn(hk,0,300);drawAll(hk,600);};}
function buildMoms(host,q){const W=1180,H=300;const s=svgBox(host,W,H);const sp=58,x0=40,y0=24,rowH=128;const moms=[];const LIT=9;
 for(let i=0;i<20;i++){const r=Math.floor(i/10),c=i%10;const g=el("g",{opacity:0},s);iPerson(g,x0+c*sp+24,y0+r*rowH,1.1,i*7+3);moms.push(g);}
 const lit=el("g",{opacity:0},s);const r=Math.floor(LIT/10),c=LIT%10;iPerson(lit,x0+c*sp+24,y0+r*rowH,1.1,LIT*7+3,{lit:true});
 const ring=el("g",{opacity:0},s);shape(ring,CIRC(x0+c*sp+30,y0+r*rowH+44,52,12),{stroke:C.joy,sw:2.6,amp:2});
 const nx=660;const lead=el("g",{opacity:0},s);rp(lead,[[x0+c*sp+84,y0+r*rowH+30],[nx-30,120]],{amp:.6},{stroke:C.joy,"stroke-width":1.6});
 const pre=CAP(s,nx+4,40,"about",{opacity:0,fill:C.joy,"font-size":22});const n5=NUM(s,nx,170,"5",140,C.joy,{opacity:0,"font-weight":700});const n100=NUM(s,nx+84,170,"in 100",58,C.joy,{opacity:0});
 const nc=CAP(s,nx+4,198,"extra moms had a job, because of the plan",{opacity:0,fill:C.ink,"font-size":15});const nr=CAP(s,nx+4,220,"fair range: 3 to 7 in 100 · 20 moms stand for 100",{opacity:0});
 return async()=>{for(let i=0;i<20;i++){pop(moms[i],0,380);await sleep(70*SPD+25);}await sleep(500*SPD);
  fadeOut(moms[LIT]);pop(lit,0,520);fadeIn(ring,100,200);drawAll(ring,600,100);await sleep(500);fadeIn(lead,0,300);drawAll(lead,500);
  fadeIn(pre,200);await stampIn(n5,250).catch(()=>{});if(instant())n5.removeAttribute("style");else n5.getAnimations().forEach(a=>a.cancel());n5.setAttribute("opacity",1);fadeIn(n100,0,300);fadeIn(nc,200);fadeIn(nr,400);};}
function buildGhost(host,q){const W=1200,H=470,ml=50,mr=230,mt=40,mb=66,pw=W-ml-mr,ph=H-mt-mb;
 const y0=1985,y1=2020,v0=40,v1=85;const X=y=>ml+(y-y0)/(y1-y0)*pw,Y=v=>mt+(1-(v-v0)/(v1-v0))*ph;
 const s=svgBox(host,W,H);const cl=sweepClip(s,0,0,W,H);
 const yrs=[...Array(36)].map((_,i)=>1985+i);const pre=yrs.filter(y=>y<=1996).map(y=>QC85[y-1985]-ROC85[y-1985]);const shift=pre.reduce((a,b)=>a+b,0)/pre.length;const CF=yrs.map(y=>ROC85[y-1985]+shift);
 [40,60,80].forEach(v=>CAP(s,ml-10,Y(v)+4,v+"%",{"text-anchor":"end"}));[60,80].forEach(v=>rp(s,[[ml,Y(v)],[ml+pw,Y(v)]],{amp:.5,step:50},{stroke:C.grey3,"stroke-width":1.2,"stroke-dasharray":"3 6"}));
 [1985,1990,1997,2000,2005,2010,2015,2020].forEach(y=>{rp(s,[[X(y),H-mb],[X(y),H-mb+7]],{amp:.3},{"stroke-width":1.6});CAP(s,X(y),H-mb+24,String(y),{"text-anchor":"middle",fill:y===1997?C.blue:C.ink});});
 rp(s,[[ml,H-mb],[ml+pw,H-mb]],{amp:.8,step:40},{"stroke-width":2});
 const g=el("g",{"clip-path":cl.url},s);
 const seg=(a,b,op)=>{const xs=yrs.filter(y=>y>=a&&y<=b);const top=xs.map(y=>X(y)+","+Y(QC85[y-1985])).join("L");const bot=[...xs].reverse().map(y=>X(y)+","+Y(CF[y-1985])).join("L");el("path",{d:"M"+top+"L"+bot+"Z",fill:"rgba(18,161,80,.08)",opacity:op},g);el("path",{d:"M"+top+"L"+bot+"Z",fill:"url(#hJ)",opacity:op},g);};
 seg(1997,2005,1);seg(2005,2020,.35);
 const P=arr=>yrs.map((y,i)=>[X(y),Y(arr[i])]);
 rp(g,P(CF),{amp:.7,step:22},{stroke:C.grey,"stroke-width":2.6,"stroke-dasharray":"2 7"});rp(g,P(QC85),{amp:.8,step:22},{stroke:C.blue,"stroke-width":4.2});
 const m97=el("g",{opacity:0},s);rp(m97,[[X(1997),mt-8],[X(1997),H-mb]],{amp:.6,step:40},{"stroke-width":1.4});halo(txt(m97,X(1997)-8,mt-14,"1997: $5 daycare starts",{"text-anchor":"end","font-size":14,"font-weight":600}));
 const m06=el("g",{opacity:0},s);rp(m06,[[X(2006),H-mb-80],[X(2006),H-mb]],{amp:.4},{stroke:C.grey2,"stroke-width":1.2,"stroke-dasharray":"2 5"});halo(txt(m06,X(2006)+6,H-mb-64,"2006: new parental leave plan.",{"font-size":13,fill:C.grey}));halo(txt(m06,X(2006)+6,H-mb-48,"We stop counting here.",{"font-size":13,fill:C.grey}));
 const pre_=el("g",{opacity:0},s);rp(pre_,[[X(1985),Y(37)],[X(1985),Y(37)+6],[X(1996),Y(37)+6],[X(1996),Y(37)]],{amp:.4,step:30},{stroke:C.grey2,"stroke-width":1.4});halo(txt(pre_,(X(1985)+X(1996))/2,Y(37)+26,"1985 to 1996: side by side",{"text-anchor":"middle","font-size":13,fill:C.grey}));
 const eff=el("g",{opacity:0},s);const q1=X(2000),q2=X(2005);rp(eff,[[q1,Y(80)],[q1,Y(80)-6],[q2,Y(80)-6],[q2,Y(80)]],{amp:.4,step:30},{stroke:C.joy,"stroke-width":2});rp(eff,[[(q1+q2)/2,Y(80)],[(q1+q2)/2,Y(QC85[17])-8]],{amp:.4},{stroke:C.joy,"stroke-width":1.4});
 NUM(eff,q2+14,Y(80)+8,"+5",48,C.joy,{"font-weight":700});halo(txt(eff,q2+70,Y(80)-8,"the effect: about 5 more",{"font-size":14,"font-weight":600,fill:C.joy}));halo(txt(eff,q2+70,Y(80)+9,"moms out of 100",{"font-size":14,"font-weight":600,fill:C.joy}));
 const lab=el("g",{opacity:0},s);const lx=X(2020)+12;halo(CAP(lab,lx,Y(QC85[35])+2,"Québec, what happened",{fill:C.blue,"font-size":14}));
 halo(CAP(lab,lx,Y(CF[35])-6,"Québec if it had moved",{fill:C.ink,"font-size":13}));halo(CAP(lab,lx,Y(CF[35])+10,"like the rest of Canada",{fill:C.ink,"font-size":13}));halo(txt(lab,lx,Y(CF[35])+27,"(moved down 2.3 points)",{"font-size":12.5,"font-style":"italic",fill:C.grey}));
 return async()=>{fadeIn(pre_,0,500);await sleep(300*SPD);const x97=X(1997);await tween(2600*SPD,t=>cl.set((ml+(x97-ml+10)*t)/W));fadeIn(m97,0,400);
  await tween(3800*SPD,t=>cl.set((x97+10+(W-x97-10)*t)/W));fadeIn(lab,0,500);await sleep(300*SPD);fadeIn(m06,0,500);await sleep(500*SPD);pop(eff,0,520);};}
function buildLineup(host,q){const names={"New Brunswick":"New Brunswick","Prince Edward Island":"Prince Edward Island","Nova Scotia":"Nova Scotia","Quebec":"Québec","Newfoundland and Labrador":"Newfoundland and Labrador","British Columbia":"British Columbia","Manitoba":"Manitoba","Saskatchewan":"Saskatchewan","Ontario":"Ontario","Alberta":"Alberta"};
 const rows=Object.entries(PLACEBO).sort((a,b)=>b[1]-a[1]);const W=760,rh=38,mt=40,mb=44,ml=230,mr=60,H=mt+rows.length*rh+mb,vmin=-5,vmax=9;const X=v=>ml+(v-vmin)/(vmax-vmin)*(W-ml-mr);
 const s=svgBox(host,W,H);rp(s,[[X(0),mt-10],[X(0),H-mb]],{amp:.5,step:40},{"stroke-width":1.6});CAP(s,X(0),mt-18,"no change",{"text-anchor":"middle",fill:C.ink});
 [-4,0,4,8].forEach(v=>CAP(s,X(v),H-mb+20,(v>0?"+":"")+v,{"text-anchor":"middle"}));txt(s,X(vmax),H-4,"more moms with a job, out of 100 →",{"text-anchor":"end","font-size":12.5,fill:C.grey});
 const items=rows.map(([n,v],i)=>{const y=mt+i*rh+rh/2;const isQ=n==="Quebec",atl=i<3;const col=isQ?C.blue:atl?C.warm:C.grey2;const g=el("g",{opacity:0},s);
  const l=rp(g,[[X(0),y],[X(v),y]],{amp:.6,step:30,pin:true},{stroke:col,"stroke-width":isQ?4:2.4});l.classList.add("dr");
  shape(g,CIRC(X(v),y,isQ?8:6,9),{fill:isQ?C.blue:atl?C.warm:"#fff",stroke:isQ?C.blue:atl?C.warm:C.grey,sw:2,amp:.4});
  txt(g,ml-16,y+5,`${i+1}. ${names[n]}`,{"text-anchor":"end","font-size":isQ?16:14.5,"font-weight":isQ?700:400,fill:isQ?C.blue:C.ink});
  NUM(g,X(v)+(v>=0?14:-14),y+7,(v>0?"+":"")+v.toFixed(1),isQ?22:17,isQ?C.blue:atl?C.warm:C.grey,{"text-anchor":v>=0?"start":"end","font-weight":isQ?700:500});return {g,n,v,y};});
 const ann=el("g",{opacity:0},s);rp(ann,[[X(-0.4),items[0].y-8],[X(-0.6),items[1].y],[X(-0.4),items[2].y+8]],{amp:.5,step:20},{stroke:C.warm,"stroke-width":1.6});
 halo(txt(ann,X(-0.8),items[0].y+6,"No $5 daycare here,",{"text-anchor":"end","font-size":13,"font-style":"italic",fill:C.warm}));halo(txt(ann,X(-0.8),items[1].y+8,"and still a bigger jump.",{"text-anchor":"end","font-size":13,"font-style":"italic",fill:C.warm}));
 const qi=items.find(i=>i.n==="Quebec");const note2=el("g",{opacity:0},s);NUM(note2,X(7.2),qi.y+8,"4th of 10",22,C.blue,{"font-weight":700});
 return async()=>{for(const it of items){it.g.setAttribute("opacity",1);drawAll(it.g,520);fadeIn(it.g,0,300);await sleep(230*SPD+40);}await sleep(300*SPD);pop(note2);await sleep(500*SPD);fadeIn(ann,0,500);};}
function buildStrip(box,q){if(q.strip.kind==="bars")return buildBars(box,q);const W=1200,H=190,ml=48,mr=60;const s=svgBox(box,W,H);
 if(q.strip.kind==="isq"){const yrs=Object.keys(ISQ).map(Number);const bw=(W-ml-mr)/yrs.length;const max=50000;const top=16;
  rp(s,[[ml,top],[W-mr,top]],{amp:.6,step:40},{"stroke-width":2});
  yrs.forEach((y,i)=>{const v=-ISQ[y],h=v/max*(H-64);const big=HIKE_BIG.includes(y);const g=el("g",{},s);const c=sweepClip(s,ml+i*bw,top,bw,h+4,"down");
   g.setAttribute("clip-path",c.url);shape(g,RECT(ml+i*bw+5,top,bw-10,h),{fill:big?"#E8EEFC":"#F3F5F9",hatch:big?"hB":"hK",stroke:big?C.blue:C.grey,sw:big?2.2:1.6,amp:.35,step:80});
   g.__go=()=>c.go(700);STRIPG.push([g,i]);
   if(i%3===0||big)CAP(s,ml+i*bw+bw/2,H-10,String(y),{"text-anchor":"middle",fill:big?C.blue:C.grey});
   if(y===2020){NUM(s,ml+i*bw+bw/2,top+h+24,"48,257",20,C.ink,{"text-anchor":"middle"});}});
  txt(s,W-mr,top+150,"",{});}
 else{const yrs=Object.keys(GAP).map(Number);const bw=(W-ml-mr)/yrs.length;const z=100,sc=7;rp(s,[[ml,z],[W-mr,z]],{amp:.6,step:40},{"stroke-width":2});
  yrs.forEach((y,i)=>{const v=GAP[y];const h=Math.abs(v)*sc;const after=y>=1997;const g=el("g",{},s);const c=sweepClip(s,ml+i*bw,v>=0?z-h-2:z,bw,h+2,v>=0?"up":"down");g.setAttribute("clip-path",c.url);
   shape(g,RECT(ml+i*bw+3,v>=0?z-h:z,bw-6,h),{fill:after?"#E8EEFC":"#F3F5F9",hatch:after?"hB":"hK",stroke:after?C.blue:C.grey,sw:1.6,amp:.3,step:80});
   g.__go=()=>c.go(600);STRIPG.push([g,i]);if(y%5===0||y===1997)CAP(s,ml+i*bw+bw/2,H-6,String(y),{"text-anchor":"middle",fill:y===1997?C.blue:C.grey});});
  const x97=ml+(1997-1985)*bw;rp(s,[[x97,8],[x97,H-24]],{amp:.4},{"stroke-width":1.3,"stroke-dasharray":"2 5"});txt(s,x97+8,22,"$5 daycare starts",{"font-size":13.5,"font-weight":600});
  txt(s,ml,22,"Above the line: Québec ahead",{"font-size":13,fill:C.grey,"font-style":"italic"});txt(s,ml,z+40,"Below: Québec behind",{"font-size":13,fill:C.grey,"font-style":"italic"});}
 const mine=STRIPG.splice(0);onSeen(s,()=>mine.forEach(([g,i])=>setTimeout(()=>g.__go(),i*40)),.3);
 box.insertAdjacentHTML("beforeend",`<p class="chartnote">${q.strip.kind==="isq"?"Bars hang down: people lost each year. Blue: the year after a hike over 4% (2010, 2023, 2024). Source: Institut de la statistique du Québec, net moves between Montréal and other Québec regions, July to June years.":"Source: Statistics Canada, Labour Force Survey, table 14-10-0120-01. Moms whose youngest child is under 6. Québec minus the rest of Canada."}</p>`);}

export {
  buildGhost, buildHow, buildJar, buildLineup, buildMoms, buildPrice, buildStrip, distChart, evLine, evProv,
  hpChart, hubSpark, iBallot, iCal, iEnvelope, iHouse, iPencil, iPerson, iShop, miniSpark, stampSVG, storyArt,
};
