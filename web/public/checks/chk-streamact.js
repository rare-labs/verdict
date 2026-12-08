/* check "streamact", brought in by build.py. Wrapped so its names cannot clash with the site. */
(function(){
/* Charts for check #006. Uses assets/doodle.js (same toolkit as the site). All numbers come from NOTES.md. */
const STILL=/still/.test(location.search)||matchMedia("(prefers-reduced-motion: reduce)").matches;
const COL={blue:"#1F4FD8",warm:"#E0362C",joy:"#12A150",gold:"#C07A10",slate:"#5B6478",grey:"#8A94A6",ink:"#1B2333"};
const FNT="'Source Sans 3 Variable', 'Bebas Neue', sans-serif";
function T(g,x,y,s,size=16,o={}){return txt(g,x,y,s,Object.assign({"font-size":size},o));}
function lines(g,x,y,arr,size,lh,o={}){arr.forEach((s,i)=>T(g,x,y+i*lh,s,size,o));}
function arrow(g,x1,y1,x2,y2,{col=COL.slate,w=2,dash=null,head=11}={}){
  const a=Math.atan2(y2-y1,x2-x1),hx=Math.cos(a),hy=Math.sin(a);
  const ex=x2-hx*head*.85,ey=y2-hy*head*.85;
  const p=rp(g,[[x1,y1],[ex,ey]],{amp:.9,step:34},{stroke:col,"stroke-width":w});p.classList.add("ol");if(dash)p.setAttribute("stroke-dasharray",dash);
  const hw=head*.52;const px=-hy,py=hx;
  el("path",{d:`M${x2},${y2} L${x2-hx*head+px*hw},${y2-hy*head+py*hw} L${x2-hx*head-px*hw},${y2-hy*head-py*hw}Z`,fill:col,stroke:col,"stroke-width":1,"stroke-linejoin":"round"},g);}
function node(g,x,y,w,h,kind,l1,sub){
  const S={out:{fill:"#12A150",stroke:null,tc:"#fff",sc:"#D9F3E3"},test:{fill:"#1F4FD8",stroke:null,tc:"#fff",sc:"#D5E0FF"},pack:{fill:"#FFF0D6",stroke:"#C07A10",tc:"#7A4A00",sc:"#9A6A20"},bg:{fill:"#FFFFFF",stroke:"#8A94A6",tc:"#2C3348",sc:"#6A7390"},worry:{fill:"#FFF6E8",stroke:"#C07A10",tc:"#7A4A00",sc:"#9A6A20",dash:"6 4"}}[kind];
  shape(g,RECT(x,y,w,h),{fill:S.fill,stroke:S.stroke,sw:2,dash:S.dash||null,amp:1.1});
  const n=l1.length,size=h>=80?19:16.5,lh=size*1.2;const subH=sub?15:0;
  let y0=y+h/2-((n-1)*lh)/2-subH/2+size*.34;
  l1.forEach((s,i)=>T(g,x+w/2,y0+i*lh,s,size,{"text-anchor":"middle","font-weight":700,fill:S.tc}));
  if(sub)T(g,x+w/2,y0+(n-1)*lh+19,sub,13.5,{"text-anchor":"middle","font-weight":500,fill:S.sc});
}
function reveal(host){
  const svg=host.querySelector("svg");if(STILL)return;svg.style.opacity=0;
  onSeen(host,()=>{svg.style.transition="opacity .5s";svg.style.opacity=1;drawAll(svg,800,0,12);},.25);}
function mk(id,W,H){const host=document.getElementById(id);const svg=svgBox(host,W,H);return {host,svg,g:el("g",{},svg)};}

/* ---------- gauge: where our estimate sits ---------- */
function gauge(){const {host,svg,g}=mk("gauge",720,70);
  const x0=10,x1=710,y=34;const X=v=>x0+(x1-x0)*v/100;
  shape(g,RECT(x0,y-6,X(10)-x0,12),{fill:"#FBE3E0",hatch:"hW",stroke:null});
  shape(g,RECT(X(90),y-6,x1-X(90),12),{fill:"#DCF1E4",hatch:"hJ",stroke:null});
  rp(g,[[x0,y],[x1,y]],{amp:.6,step:40},{stroke:COL.slate,"stroke-width":2});
  [[10,"10: call it a no"],[90,"90: call it a yes"]].forEach(([v,l])=>{rp(g,[[X(v),y-14],[X(v),y+14]],{amp:.3,step:10},{stroke:COL.slate,"stroke-width":2});T(g,X(v),y+32,l,12.5,{"text-anchor":v<50?"start":"end","font-family":FNT,"font-weight":500,fill:"#6A7390","letter-spacing":".05em"});});
  T(g,x0,y-18,"0",12.5,{"font-family":FNT,fill:"#6A7390"});T(g,x1,y-18,"100",12.5,{"font-family":FNT,fill:"#6A7390","text-anchor":"end"});
  const d=shape(g,CIRC(X(5),y,10,10),{fill:COL.warm,sw:2,amp:.5});
  const t=NUM(g,X(5)+16,y-12,"Dec 6: 5",22,COL.warm);
  if(!STILL)onSeen(host,()=>{pop(d,200);fadeIn(t,500);},.3);
}

/* ---------- chart 1: five switches ---------- */
function chart1(){const W=1000,rowH=104,H=60+rowH*5;const {host,svg,g}=mk("c1",W,H);
  CAP(g,10,26,"When it happened",{"font-size":13});CAP(g,170,26,"On or off",{"font-size":13});CAP(g,280,26,"What it is",{"font-size":13});CAP(g,985,26,"Status today",{"font-size":13,"text-anchor":"end"});
  rp(g,[[0,38],[W,38]],{amp:.7,step:40},{stroke:COL.ink,"stroke-width":2});
  const rows=[
   {d:["Apr 27,","2023"],on:1,tt:"Parliament passes the law",sub:["Streaming apps now count as part of Canada's","broadcasting system. The regulator writes the rules."],st:"ON",col:COL.joy},
   {d:["Sep 2023 to","Mar 2024"],on:1,tt:"Big apps must sign up",sub:["Apps earning $10 million or more in Canada register.","The public list came out Mar 13, 2024."],st:"ON",col:COL.joy},
   {d:["Jun 2024"],on:0,tt:"Apps pay 5 in 100 of their Canadian sales",sub:["Music apps: 2 of those 5 points go to the two main music funds.","Court paused it Dec 2024. Government says it will drop it (Jul 2026)."],st:["PAUSED,","MAY BE DROPPED"],col:COL.warm},
   {d:["Sep 2025","to today"],on:0,tt:"Music apps must make Canadian songs easy to find",sub:["Hearing held Sep 2025.","The regulator has not published its decision."],st:["NOT WRITTEN","YET"],col:COL.slate,dash:1},
   {d:["Nov 8,","2026"],on:1,tt:"Taxpayers pay instead: $600 million, one year",sub:["Includes $52.5 million for two music funds.","Runs to Mar 2027. Apps do not pay it."],st:["STOPGAP","1 YEAR"],col:COL.gold}];
  rows.forEach((r,i)=>{const y=52+i*rowH;
    r.d.forEach((s,k)=>NUM(g,10,y+40+k*26-(r.d.length-1)*13,s,r.d.length>1?24:28,COL.ink,{"font-weight":500}));
    // switch
    const sx=178,sy=y+34;
    shape(g,[[sx,sy-17],[sx+74,sy-17],[sx+74,sy+17],[sx,sy+17]],{fill:r.on?"#CFEBD9":"#EEF1F6",hatch:r.on?"hJ":"hK",sw:2.2,amp:1.4});
    shape(g,CIRC(r.on?sx+57:sx+17,sy,13,12),{fill:"#fff",sw:2.2,amp:.6});
    // text
    T(g,282,y+30,r.tt,19.5,{"font-weight":700,fill:COL.ink});
    lines(g,282,y+54,r.sub,15.5,21,{fill:"#4A5268"});
    // status stamp
    const sw=Array.isArray(r.st)?r.st:[r.st];const bx=806,bw=184,bh=sw.length>1?58:42,by=y+34-bh/2;
    shape(g,RECT(bx,by,bw,bh),{fill:"#fff",stroke:r.col,sw:2.4,dash:r.dash?"6 4":null,amp:1.2});
    sw.forEach((s,k)=>NUM(g,bx+bw/2,by+bh/2+(sw.length>1?(k?19:-3):8),s,sw.length>1?(k?17:20):24,r.col,{"text-anchor":"middle","letter-spacing":".04em"}));
    if(i<rows.length-1)rp(g,[[0,y+rowH-10],[W,y+rowH-10]],{amp:.6,step:40},{stroke:"#D9DDE6","stroke-width":1.3,"stroke-dasharray":"3 6"});
  });
  reveal(host);}

/* ---------- chart 2: share of plays at home ---------- */
function chart2(){const W=1000,H=480;const {host,svg,g}=mk("c2",W,H);
  const X=yr=>110+(yr-2021)*205,Y=v=>420-v*25;
  const lx=X(2023.32);
  shape(g,RECT(lx,Y(14),X(2025.45)-lx,Y(0)-Y(14)),{fill:"#F3F5F9",hatch:"hK",stroke:null});
  CAP(g,lx+14,Y(14)+22,"Law passed. No music rule in force.",{"font-size":14,fill:COL.slate});
  [0,4,8,12].forEach(v=>{rp(g,[[70,Y(v)],[W-30,Y(v)]],{amp:.5,step:40},{stroke:v?"#E1E5EE":COL.slate,"stroke-width":v?1.2:2});NUM(g,58,Y(v)+6,String(v),18,"#6A7390",{"text-anchor":"end","font-weight":500});});
  CAP(g,70,24,"Plays out of every 100 that go to home-country artists",{"font-size":13.5});
  [2021,2022,2023,2024,2025].forEach(yr=>NUM(g,X(yr),Y(0)+34,String(yr),20,"#6A7390",{"text-anchor":"middle","font-weight":500}));
  rp(g,[[lx,Y(14)],[lx,Y(0)]],{amp:.5,step:24},{stroke:COL.ink,"stroke-width":2,"stroke-dasharray":"7 5"});
  const A=[[2021,12],[2024,8]];
  const ap=rp(g,A.map(([a,b])=>[X(a),Y(b)]),{amp:.7,step:40},{stroke:COL.grey,"stroke-width":3,"stroke-dasharray":"2 7"});ap.classList.add("ol");
  const C=[[2021,10.5],[2022,10.4],[2023,10.2],[2025,8.1]];
  const c1=rp(g,C.slice(0,3).map(([a,b])=>[X(a),Y(b)]),{amp:.7,step:40},{stroke:COL.blue,"stroke-width":4});c1.classList.add("ol");
  const c2=rp(g,C.slice(2).map(([a,b])=>[X(a),Y(b)]),{amp:.7,step:40},{stroke:COL.blue,"stroke-width":3,"stroke-dasharray":"9 7"});c2.classList.add("ol");
  function rec(x,y,col){const o=shape(g,CIRC(x,y,12,12),{fill:col,sw:2,amp:.5});shape(g,CIRC(x,y,3.6,6),{fill:"#fff",sw:1.4,amp:.2});return o;}
  C.forEach(([a,b])=>rec(X(a),Y(b),a==2025?COL.warm:COL.blue));
  A.forEach(([a,b])=>rec(X(a),Y(b),COL.grey));
  // numbers: placed so they never sit on the other line
  const below={2021:1,2022:1,2023:0,2025:0};
  C.forEach(([a,b])=>NUM(g,X(a),Y(b)+(below[a]?44:-20),String(b),30,a==2025?COL.warm:COL.blue,{"text-anchor":"middle"}));
  NUM(g,X(2021),Y(12)-20,"12",30,"#6A7390",{"text-anchor":"middle"});
  NUM(g,X(2024),Y(8)+46,"8",30,"#6A7390",{"text-anchor":"middle"});
  CAP(g,X(2024),Y(8)+68,"Australia, no such rule",{"font-size":14,fill:"#6A7390","text-anchor":"middle"});
  CAP(g,X(2021)+26,Y(12)-8,"Australia",{"font-size":14,fill:"#6A7390"});
  CAP(g,X(2021)+26,Y(10.5)+62,"Canada",{"font-size":14,fill:COL.blue});
  CAP(g,X(2025),Y(8.1)+44,"Jan to Aug only",{"font-size":13,"text-anchor":"middle",fill:COL.warm});
  CAP(g,X(2024)-8,Y(9.15)-26,"no 2024 figure found",{"font-size":12.5,fill:COL.slate,"text-anchor":"middle"});
  reveal(host);}

/* ---------- chart 3: where Canadian artists' Spotify pay comes from ---------- */
function chart3(){const W=1000,H=520;const {host,svg,g}=mk("c3",W,H);
  const base=392,hMax=260,bw=84;const bars=[["2023",435,"$435M"],["2024",460,"$460M"],["2025",544,"$544M"]];
  CAP(g,10,34,"Spotify pay, Canadian artists",{"font-size":14});
  rp(g,[[10,base],[400,base]],{amp:.6,step:40},{stroke:COL.slate,"stroke-width":2});
  bars.forEach(([yr,v,l],i)=>{const h=hMax*v/544,x=40+i*120;
    shape(g,RECT(x,base-h,bw,h),{fill:"#DCE6FF",hatch:"hB",stroke:COL.blue,sw:2.2,amp:1.1});
    NUM(g,x+bw/2,base-h-12,l,30,COL.blue,{"text-anchor":"middle"});
    CAP(g,x+bw/2,base+26,yr,{"font-size":15});});
  T(g,40,base+56,"+15%, then +5%, then +19% a year",14,{fill:"#6A7390",});
  // coins
  CAP(g,520,34,"Where the pay comes from (every 100 dollars)",{"font-size":14});
  const cx0=560,cy0=100,dx=84,dy=76;
  for(let i=0;i<20;i++){const c=i%5,r=Math.floor(i/5);const x=cx0+c*dx,y=cy0+r*dy;
    const gg=el("g",{},g);const inside=i>=18;
    iCoin(gg,x,y,25);
    if(inside){shape(gg,CIRC(x,y,31,14),{stroke:COL.joy,sw:3.4,amp:.5,fill:null});}
  }
  NUM(g,520,cy0+4*dy+44,"92",74,COL.warm);
  CAP(g,622,cy0+4*dy+14,"come from listeners",{"font-size":15,fill:COL.warm});
  CAP(g,622,cy0+4*dy+38,"outside Canada",{"font-size":15,fill:COL.warm});
  NUM(g,800,cy0+4*dy+44,"8",74,COL.joy);
  CAP(g,842,cy0+4*dy+14,"from inside",{"font-size":15,fill:COL.joy});
  CAP(g,842,cy0+4*dy+38,"Canada",{"font-size":15,fill:COL.joy});
  T(g,520,cy0+4*dy+84,"Green ring: the only slice the law can reach.",14.5,{fill:"#4A5268"});
  reveal(host);}

/* ---------- chart 4: radio rule vs apps in Québec ---------- */
function iRadio(p,x,y,w,h){const g=el("g",{},p);
  rp(g,[[x+w*.78,y],[x+w*.3,y-h*.55]],{amp:.4,step:12},{stroke:COL.ink,"stroke-width":2});
  shape(g,RECT(x,y,w,h),{fill:"#EEF1F6",hatch:"hK",sw:2.2});
  shape(g,CIRC(x+w*.28,y+h*.55,h*.26,10),{fill:"#fff",sw:2});
  [0,1,2].forEach(i=>rp(g,[[x+w*.58,y+h*(.32+.18*i)],[x+w*.86,y+h*(.32+.18*i)]],{amp:.3,step:8},{stroke:COL.slate,"stroke-width":2}));
  return g;}
function iPhone(p,x,y,w,h){const g=el("g",{},p);
  shape(g,RECT(x,y,w,h),{fill:"#EEF1F6",hatch:"hK",sw:2.2,amp:.9});
  shape(g,RECT(x+w*.12,y+h*.1,w*.76,h*.74),{fill:"#fff",sw:1.6,amp:.6});
  shape(g,CIRC(x+w/2,y+h*.92,3.6,6),{fill:COL.ink,sw:1,amp:.2});
  [0,1,2].forEach(i=>rp(g,[[x+w*.22,y+h*(.28+.17*i)],[x+w*(i==2?.6:.78),y+h*(.28+.17*i)]],{amp:.3,step:8},{stroke:COL.grey,"stroke-width":2}));
  return g;}
function chart4(){const W=1000,H=400;const {host,svg,g}=mk("c4",W,H);
  const base=320,jh=250,jw=170;
  function jar(x,level,col,hatch,big,cap1,cap2,icon){
    shape(g,RECT(x,base-jh,jw,jh),{fill:null,sw:2.6,amp:1.3});
    const fh=jh*level/100;shape(g,RECT(x+4,base-fh,jw-8,fh),{fill:col,hatch,stroke:null});
    rp(g,[[x+4,base-fh],[x+jw-4,base-fh]],{amp:.6,step:30},{stroke:COL.ink,"stroke-width":2.6});
    icon(x);
    NUM(g,x+jw/2,base-jh-14,big,56,col==="#FFD9D5"?COL.warm:COL.joy,{"text-anchor":"middle"});
    CAP(g,x+jw/2,base+28,cap1,{"font-size":15,"text-anchor":"middle"});CAP(g,x+jw/2,base+50,cap2,{"font-size":13,"text-anchor":"middle",fill:COL.grey});}
  jar(140,65,"#CFEBD9","hJ","65","French radio","a rule: at least",x=>iRadio(g,x-96,base-60,70,54));
  jar(560,9.8,"#FFD9D5","hW","9.8","Streaming in Québec","no rule: measured",x=>iPhone(g,x+jw+18,base-82,50,78));
  // arrows between
  T(g,430,base-jh/2-6,"French songs",19,{"text-anchor":"middle",fill:"#4A5268","font-weight":600});
  T(g,430,base-jh/2+18,"out of every 100",19,{"text-anchor":"middle",fill:"#4A5268","font-weight":600});
  reveal(host);}

/* ---------- DAG ---------- */
function dag(){const W=1000,H=610;const {host,svg,g}=mk("dag",W,H);
  // tray
  shape(g,RECT(15,12,970,132),{fill:"#F5F7FB",stroke:null});
  T(g,30,34,"Same in Canada and Australia, so the comparison mostly takes these out. Each one pushes both the law and the share.",13.5,{fill:"#5D6680","font-weight":500});
  node(g,40,52,280,70,"bg",["Streaming keeps growing"]);
  node(g,360,52,280,70,"bg",["Apps lean toward old global hits"]);
  node(g,680,52,280,70,"bg",["American stars top every chart"]);
  // arrows from tray
  arrow(g,215,146,150,236,{col:COL.slate,w:2});
  arrow(g,790,146,860,236,{col:COL.slate,w:2});
  // package, tested, tied, outcome
  node(g,20,236,230,92,"pack",["The 2023 law"],"Online Streaming Act");
  node(g,380,186,270,92,"test",["Music apps told to push","Canadian songs"],"not started yet");
  node(g,380,344,270,92,"pack",["Apps pay into","music funds"],"on hold since Dec 2024");
  node(g,760,236,220,92,"out",["Canadian share","of plays at home"]);
  arrow(g,250,262,380,230,{col:COL.gold,w:2.5,dash:"7 5"});
  arrow(g,250,304,380,386,{col:COL.gold,w:2.5,dash:"7 5"});
  arrow(g,650,232,760,262,{col:COL.blue,w:4.2,head:15});
  arrow(g,650,390,760,304,{col:COL.gold,w:2.5,dash:"7 5"});
  // bottom row
  node(g,20,492,230,84,"bg",["Pressure from","the United States"]);
  node(g,380,492,270,84,"worry",["Canada started low","about 10 in 100"]);
  node(g,760,492,220,84,"worry",["Star release years","Drake, The Weeknd"]);
  arrow(g,85,492,85,330,{col:COL.slate,w:2});
  arrow(g,400,492,220,332,{col:COL.slate,w:2});
  arrow(g,640,492,830,332,{col:COL.slate,w:2});
  arrow(g,900,492,925,332,{col:COL.slate,w:2});
  reveal(host);}

document.addEventListener("DOMContentLoaded",()=>{initDefs();gauge();chart1();chart2();chart3();chart4();dag();document.body.dataset.ready=1;});

})();
