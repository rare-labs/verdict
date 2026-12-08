/* ---------- SITE CORE: the graph, links, small shared pieces ---------- */
const GQ=id=>G.questions.find(q=>q.id===id), GS=id=>G.stories.find(s=>s.id===id), GT=id=>G.themes.find(t=>t.id===id), GC=id=>G.causes.find(c=>c.id===id);
const GCL=id=>(G.claimants||[]).find(c=>c.id===id);
const claimsOfQ=qid=>(G.claims||[]).filter(c=>c.question===qid);
const claimsOfClaimant=cid=>(G.claims||[]).filter(c=>c.claimant===cid);
const URL_={q:id=>`q-${id}.html`,s:id=>GS(id).page,t:id=>GT(id).page,c:id=>`cause-${id}.html`,w:id=>GCL(id).page};
const causesOf=qid=>G.involves.filter(e=>e[0]===qid).map(e=>GC(e[1]));
const qsOfCause=cid=>G.involves.filter(e=>e[1]===cid).map(e=>e[0]);
const qsOfStory=sid=>G.questions.filter(q=>q.story===sid).map(q=>q.id);
const storiesOfTheme=tid=>G.stories.filter(s=>s.themes.includes(tid));
const qsOfTheme=tid=>storiesOfTheme(tid).flatMap(s=>qsOfStory(s.id));
const themesOfQ=qid=>GS(GQ(qid).story).themes;
const STATWORD=q=>q.fact?"Checked":q.replay?"Called: yes":q.statusText.replace(", not tested yet","");
const SKEY=q=>q.fact?"checked":q.replay?"called":q.status;
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem("diw:"+k))??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem("diw:"+k,JSON.stringify(v))}catch(e){}}};
function SITE_ON(kind,id,v){const L=store.get("ladder",{});L[kind]=L[kind]||{};L[kind][id]=v??1;store.set("ladder",L);}
/* tiny line for rows: our estimate over time */
function miniSpark(host,q,W=132,H=40){const s=svgBox(host,W,H,"mini");if(q.fact){[[3.4,C.grey2],[9.8,C.warm],[6.5,C.blue]].forEach(([v,c],i)=>{shape(s,RECT(2,4+i*12,v*9,8),{fill:"#fff",hatch:i?(i==1?"hW":"hB"):"hK",stroke:c,sw:1.4,amp:.3,step:40});});return s;}
 const {f,xMax}=sparkData(q);const X=x=>3+x/xMax*(W-14),Y=v=>3+(1-v/100)*(H-8);
 rp(s,[[3,Y(50)],[W-8,Y(50)]],{amp:.3,step:30},{stroke:C.grey3,"stroke-width":1,"stroke-dasharray":"2 4"});
 const pts=[];for(let i=0;i<=40;i++){const x=xMax*i/40;pts.push([X(x),Y(f(x))]);}
 const col=SCOL(q);rp(s,pts,{dense:true,smooth:true,amp:.35},{stroke:col,"stroke-width":2.4});
 shape(s,CIRC(X(xMax),Y(q.now),3.6,8),{fill:col,stroke:"#fff",sw:1.4,amp:.2});return s;}
/* a question row: spark, %, status word, title, place */
function qRow(id,o={}){const q=qById(id),g=GQ(id);const a=document.createElement("a");a.className="qrow"+(o.cls?" "+o.cls:"");a.href=URL_.q(id);
 a.innerHTML=`<span class="qr-sp"></span><span class="qr-n" style="color:${SCOL(q)}">${q.fact?"✓":q.now+"%"}</span><span class="qr-t"><span class="qr-st" style="color:${SCOL(q)}">${STATWORD(q)}</span><b>${q.title}</b><span class="qr-m">${g.place} · ${GS(g.story).name}${o.extra||""}</span></span>`;
 miniSpark($(".qr-sp",a),q);return a;}
function chips(host,items){host.innerHTML=items.map(([href,label,cls])=>`<a class="chip ${cls||""}" href="${href}">${label}</a>`).join("");}
/* stamp: hand-inked rubber stamp */
function stampSVG(host,word,col,rot=-6,w=210){const s=svgBox(host,w,74);const g=el("g",{transform:`rotate(${rot} ${w/2} 37)`},s);
 shape(g,RECT(8,10,w-16,54),{stroke:col,sw:3.2,amp:1.4,step:26});shape(g,RECT(15,17,w-30,40),{stroke:col,sw:1.3,amp:1,step:30});
 const t=NUM(g,w/2,49,word,26,col,{"text-anchor":"middle","letter-spacing":".08em","font-weight":700});
 for(let i=0;i<26;i++){const r=rng(i*13+w);el("circle",{cx:10+r()*(w-20),cy:12+r()*50,r:.6+r()*1.6,fill:"#fff"},g);}return s;}
/* ad slot (home and theme pages only) */
function adSlot(host,shape_="wide"){host.className="ad ad-"+shape_;host.innerHTML=`<div class="adl">Ad · example slot</div><div class="adb">Ads never appear on a question page or next to a verdict. No one can sponsor a question.</div>`;}
/* the knowledge graph of one theme, drawn as a little doodle constellation */
function miniGraph(host,tid,W=640,H=460){const s=svgBox(host,W,H,"mg");const cx=W*.5,cy=H*.5;const st=storiesOfTheme(tid);const T=GT(tid);
 const lines=el("g",{},s),nodes=el("g",{},s);const n=st.length;
 st.forEach((S_,i)=>{const a=-Math.PI/2+(i+.5)*2*Math.PI/n+(n===1?.6:n===2?-.75:0);const k=n<=2?.2:.27;const x=cx+Math.cos(a)*W*k,y=cy+Math.sin(a)*H*.3;
  rp(lines,[[cx,cy],[x,y]],{amp:.8},{stroke:C.grey2,"stroke-width":1.8});
  const qs=qsOfStory(S_.id);qs.forEach((qid,j)=>{const b=a+(j-(qs.length-1)/2)*.5;const rr=qs.length>2?135:112;let qx=x+Math.cos(b)*rr,qy=y+Math.sin(b)*rr*.72;qx=Math.max(22,Math.min(W-22,qx));qy=Math.max(22,Math.min(H-22,qy));const q=qById(qid);
   rp(lines,[[x,y],[qx,qy]],{amp:.6},{stroke:C.grey3,"stroke-width":1.4});
   const lk=el("a",{href:URL_.q(qid)},nodes);const c=SCOL(q);shape(lk,CIRC(qx,qy,19,10),{fill:"#fff",stroke:c,sw:2.2,amp:.5});
   NUM(lk,qx,qy+6,q.fact?"✓":q.now+"%",14,c,{"text-anchor":"middle"});el("title",{},lk).textContent=q.title;});
  const lk=el("a",{href:S_.page},nodes);const lab=S_.name;const w=Math.min(250,lab.length*7.3+26);
  shape(lk,RECT(x-w/2,y-19,w,38),{fill:"#fff",hatch:"hK",stroke:C.ink,sw:1.8,amp:.8,step:30});
  halo(txt(lk,x,y+5,lab,{"text-anchor":"middle","font-size":13,"font-weight":600}),"#fff",4);});
 const hub=el("a",{href:T.page},nodes);shape(hub,CIRC(cx,cy,62,14),{fill:"#E8EEFC",hatch:"hB",stroke:C.blue,sw:2.6,amp:1.4});
 halo(NUM(hub,cx,cy+8,T.name.split(" ")[0].toUpperCase(),T.name.length>9?18:22,C.blue,{"text-anchor":"middle","letter-spacing":".04em"}),"#fff",5);
 [$$("path",lines),$$("a",nodes)].forEach((L,k)=>L.forEach((e,i)=>k?pop(e,300+i*60,420):drawOn(e,600,i*40)));
 return s;}
/* one shared cause in the middle, every question it touches around it, each tied to its story */
function causeGraph(host,cid,W=640,H=420){const s=svgBox(host,W,H,"cg");const c=GC(cid);const cx=W/2,cy=H/2;const qs=qsOfCause(cid);const lines=el("g",{},s),nodes=el("g",{},s);
 qs.forEach((qid,i)=>{const a=-Math.PI/2+(i+.5)*2*Math.PI/qs.length+(qs.length===2?.5:0);const x=cx+Math.cos(a)*W*.3,y=cy+Math.sin(a)*H*.26;const q=qById(qid),S_=GS(GQ(qid).story);
  rp(lines,[[cx,cy],[x,y]],{amp:.7},{stroke:C.gold,"stroke-width":1.8,"stroke-dasharray":"6 5"});
  const sx=x,sy=y+(y>=cy-1?66:-66);rp(lines,[[x,y],[sx,sy]],{amp:.5},{stroke:C.grey2,"stroke-width":1.4});
  const sl=el("a",{href:S_.page},nodes);const w=Math.min(210,S_.name.length*6.6+20);shape(sl,RECT(Math.max(4,Math.min(W-w-4,sx-w/2)),sy-15,w,30),{fill:"#fff",hatch:"hK",stroke:C.ink,sw:1.5,amp:.6,step:30});halo(txt(sl,Math.max(4+w/2,Math.min(W-w/2-4,sx)),sy+5,S_.name,{"text-anchor":"middle","font-size":12,"font-weight":600}),"#fff",3);
  const ql=el("a",{href:URL_.q(qid)},nodes);const col=SCOL(q);shape(ql,CIRC(x,y,22,10),{fill:"#fff",stroke:col,sw:2.2,amp:.5});NUM(ql,x,y+6,q.fact?"✓":q.now+"%",15,col,{"text-anchor":"middle"});el("title",{},ql).textContent=q.title;});
 const w=c.name.length*9+50;const g=el("g",{},nodes);shape(g,[[cx-w/2,cy],[cx-w/2+18,cy-26],[cx+w/2-18,cy-26],[cx+w/2,cy],[cx+w/2-18,cy+26],[cx-w/2+18,cy+26]],{fill:"#FFF6E8",stroke:C.gold,sw:2.2,dash:"7 5",amp:.8});
 halo(NUM(g,cx,cy+7,c.name.toUpperCase(),19,"#7A4A00",{"text-anchor":"middle","letter-spacing":".04em"}),"#FFF6E8",3);
 $$("path",lines).forEach((e,i)=>drawOn(e,600,i*60));$$("a",nodes).forEach((e,i)=>pop(e,300+i*60));return s;}
/* ---------- SITE CHARTS: real data, doodle ink ---------- */
const RED=C.warm, GRN=C.joy;
/* generic yearly bars for a question's "what the data looks like" strip */
function buildBars(q){const box=$("#strip");const st=q.strip;const W=1200,H=230,ml=40,mr=40,top=34,base=H-40;const s=svgBox(box,W,H);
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

/* (a) every province vs its own goal */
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

/* (b1) electric share of new vehicles over time: Québec vs others, with rebate amounts */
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

/* (b2) 2025 share by province, with gaps marked */
function evProv(host){const order=["BC","QC","PEI","ON","NB","MB","NS","SK","NL","AB"];const W=560,rh=38,H=40+order.length*rh+30;const s=svgBox(host,W,H,"evp");const L=150,u=(W-L-80)/20;
 CAP(s,L,20,"2025, share of new vehicles",{});
 order.forEach((p,i)=>{const y=44+i*rh;const v=EVS[p][2025];txt(s,L-12,y+16,PNAME[p],{"text-anchor":"end","font-size":13.5,"font-weight":p==="QC"?700:500});
  if(v==null||v===0&&EVS[p][2024]==null){shape(s,RECT(L,y+2,120,22),{stroke:C.grey2,sw:1.4,dash:"4 4",amp:.4});txt(s,L+130,y+18,"not published",{"font-size":13,fill:C.grey,"font-style":"italic"});return;}
  const g=el("g",{},s);const c=sweepClip(s,L-2,y,v*u+8,28);g.setAttribute("clip-path",c.url);shape(g,RECT(L,y+2,v*u,22),{fill:p==="QC"?"#E8EEFC":"#F3F5F9",hatch:p==="QC"?"hB":"hK",stroke:p==="QC"?C.blue:C.grey,sw:1.8,amp:.4,step:40});
  NUM(s,L+v*u+8,y+20,v+"%",18,p==="QC"?C.blue:C.ink);onSeen(s,()=>setTimeout(()=>c.go(600),i*70),.3);});
 return s;}

/* (b3) heat pumps by province, 2023 */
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

/* near you: southern Canada and the City of Montréal, doodled; pins link to local questions */
function nearYou(host){host.innerHTML=`<div class="ny-c"></div><div class="ny-m"></div>`;
 const s=svgBox($(".ny-c",host),1000,400,"near");s.setAttribute("viewBox","0 430 1000 390");const land=el("g",{},s);
 Object.entries(GEO.canada).forEach(([nm,rs])=>{const hot=nm==="Quebec";rs.forEach(r=>{if(r.length<4)return;shape(land,r,{fill:hot?"#EEF2FC":"#F7F8FB",hatch:hot?"hB":null,stroke:hot?C.blue:C.grey2,sw:hot?1.6:1.1,amp:.5,step:18});});});
 const pin=(p,x,y,href)=>{const a=el("a",{href,class:"pin"},p);shape(a,[[x,y],[x-11,y-20],[x-11,y-30],[x,y-40],[x+11,y-30],[x+11,y-20]],{fill:RED,hatch:"hInk",stroke:"#8E1F18",sw:1.6,amp:.4});shape(a,CIRC(x,y-29,4.5,8),{fill:"#fff",stroke:"#8E1F18",sw:1,amp:.2});return a;};
 const list=(p,lx,ly,label,qs,anchor="start")=>{const g=el("g",{},p);halo(NUM(g,lx,ly,label.toUpperCase(),22,C.ink,{"letter-spacing":".04em","text-anchor":anchor}),"#fff",5);
  qs.forEach((qid,j)=>{const q=qById(qid);const a=el("a",{href:URL_.q(qid)},g);halo(txt(a,lx,ly+24+j*21,`${q.fact?"✓":q.now+"%"}  ${q.short||q.title}`,{"font-size":15,fill:C.blue,"font-weight":600,"text-anchor":anchor}),"#fff",5);});return g;};
 const P=GEO.pins;
 [[P.QuebecCity,"Québec",["evrebate","daycare"],[640,500],"end"],[P.Vancouver,"British Columbia",["bctax"],[40,520],"start"],[P.Charlottetown,"Maritimes",["heatpump"],[985,720],"end"]].forEach(([[x,y],l,qs,[lx,ly],an])=>{
  rp(s,[[x,y-30],[an==="end"&&lx<x?lx+6:lx-6,ly-8]],{amp:.4},{stroke:C.grey,"stroke-width":1.2,"stroke-dasharray":"2 4"});pin(s,x,y,URL_.q(qs[0]));list(s,lx,ly,l,qs,an);});
 const mp=P.Montreal;pin(s,mp[0],mp[1],"q-families.html");halo(txt(s,mp[0]-14,mp[1]+18,"Montréal, see right →",{"font-size":13,"text-anchor":"end","font-weight":600}),"#fff",4);
 // Montréal panel
 const m=svgBox($(".ny-m",host),560,620,"nearm");const sc=1,ox=10,oy=40;
 Object.entries(GEO.montreal).forEach(([nm,rs])=>rs.forEach(r=>{shape(m,r.map(([x,y])=>[ox+x*sc,oy+y*sc]),{fill:/Verdun/.test(nm)?"#EEF2FC":"#F7F8FB",hatch:/Verdun/.test(nm)?"hB":null,stroke:/Verdun/.test(nm)?C.blue:C.grey2,sw:1.1,amp:.3,step:14});}));
 CAP(m,ox,24,"City of Montréal · 19 boroughs",{fill:C.ink});
 const v=GEO.mpins.Verdun;halo(txt(m,ox+v[0]+12,oy+v[1]+26,"Verdun",{"font-size":12.5,fill:C.blue,"font-weight":600}),"#fff",3);
 const d=GEO.mpins.Downtown;pin(m,ox+d[0],oy+d[1],"q-families.html");
 list(m,ox+40,oy+470,"Montréal",["families","shops","repairs","inflation","bikeshops"]);
 rp(m,[[ox+d[0]-4,oy+d[1]+4],[ox+120,oy+448]],{amp:.4},{stroke:C.grey,"stroke-width":1.2,"stroke-dasharray":"2 4"});
 return s;}
/* ---------- PAGES ---------- */
const PAGE={};
/* ===== home ===== */
PAGE.home=()=>{const q=qById("evrebate");
 // question of the week ballot (guess first, then the example split)
 const b=$("#qw-ballot");b.innerHTML=q.guess.opts.map(o=>`<button class="opt" data-k="${o[0]}"><span class="lab">${o[1]}</span><span class="bar"><i class="fill"></i></span><span class="n"></span></button>`).join("");
 {const s=svgBox($("#qw-art"),300,300);iCal(s,150,4,104,110,"JAN","1");halo(CAP(s,150,134,"rebate hits $0",{fill:RED,"font-size":14}));iBallot(s,20,290,200,140);CAP(s,20,312,"",{});}
 $$("#qw-ballot .opt").forEach(btn=>btn.onclick=()=>{if(b.dataset.done)return;b.dataset.done=1;btn.classList.add("picked");SITE_ON("vote","evrebate",btn.dataset.k);
  b.classList.add("done");q.guess.opts.forEach((o,i)=>{const e=$(`.opt[data-k="${o[0]}"]`,b);setTimeout(()=>{$(".fill",e).style.width=o[2]+"%";$(".n",e).textContent=o[2]+"%";},80+i*90);});
  $("#qw-after").classList.add("on");ladder();});
 // just called
 stampSVG($("#st-day"),"CALLED: YES",GRN,-5,250);stampSVG($("#st-inf"),"CHECKED",C.ink,4,190);
 // moving now: the biggest single moves this week, read from the evidence logs
 const wk=["Dec 4","Dec 6"];const mv=[];Q.forEach(q=>{if(q.replay||q.fact)return;q.ev.forEach((e,i)=>{if(i&&wk.includes(e.when)){const d=e.est-q.ev[i-1].est;if(d)mv.push({q,d,why:e.why.split(/(?<=\.)\s/)[0],when:e.when});}});});
 mv.sort((a,b)=>Math.abs(b.d)-Math.abs(a.d));{const seen=new Set();for(let i=mv.length-1;i>=0;i--){}const keep=[];mv.forEach(m=>{if(!seen.has(m.q.id)){seen.add(m.q.id);keep.push(m);}});mv.length=0;mv.push(...keep);}const host=$("#moving");
 mv.slice(0,4).forEach(({q,d,why,when})=>{const a=document.createElement("a");a.className="mv";a.href=URL_.q(q.id);const col=d<0?RED:GRN;
  a.innerHTML=`<span class="mv-n" style="color:${C.ink}"><span class="mv-ar"></span>${d>0?"+":"−"}${Math.abs(d)}</span><span class="mv-t"><b>${q.title}</b><span>${when}: ${why}</span></span><span class="mv-sp"></span><span class="mv-now" style="color:${SCOL(q)}">${q.now}%</span>`;
  host.appendChild(a);const s=svgBox($(".mv-ar",a),26,30);rp(s,d<0?[[13,3],[13,26]]:[[13,27],[13,4]],{amp:.3},{stroke:C.ink,"stroke-width":2.6});rp(s,d<0?[[5,18],[13,27],[21,18]]:[[5,12],[13,3],[21,12]],{amp:.2},{stroke:C.ink,"stroke-width":2.6});miniSpark($(".mv-sp",a),q,150,44);});
 nearYou($("#near"));
 // track record (example)
 const tr=$("#track");tr.innerHTML=`<div class="kick">Track record</div><div class="trn"><b data-n="14">0</b><span>calls made</span></div><div class="trn"><b data-n="12" style="color:${GRN}">0</b><span>held up</span></div><div class="trn"><b data-n="2" style="color:${RED}">0</b><span>corrected in public</span></div><div class="exl">Example numbers. This prototype has made no real calls yet.</div>`;
 onSeen(tr,()=>$$("b[data-n]",tr).forEach(n=>countUp(n,+n.dataset.n,900)),.4);
 // themes poster
 const th=$("#themes-row");G.themes.forEach(t=>{const a=document.createElement("a");a.className="th th-"+t.id;a.href=t.page;const nq=qsOfTheme(t.id).length,ns=storiesOfTheme(t.id).length;a.innerHTML=`<span class="th-n">${nq}</span><b>${t.name}</b><span>${ns} stor${ns===1?"y":"ies"} · ${nq} question${nq===1?"":"s"}</span>`;th.appendChild(a);});
 adSlot($("#ad1"),"wide");ladder();};
/* engagement ladder: vote > follow > suggest a cause > email digest. Email field only on the last rung. */
function ladder(){const host=$("#ladder");if(!host)return;const L=store.get("ladder",{});const done=[!!L.vote,!!L.follow,!!L.suggest,!!L.digest];
 const steps=[["Vote","Guess before you see the data.",`<a class="lnk" href="#qw">Vote on this week's question</a>`],
  ["Follow","Keep a question on your home page. No email needed.",`<button class="lnk" id="ld-follow">Follow this week's question</button>`],
  ["Suggest a cause","Name something we missed. It joins the picture as \"waiting to be tested.\"",`<form class="fld" id="ld-sug"><input id="ld-sin" placeholder="e.g. Gas prices" maxlength="40" required><button class="lnk">Suggest</button></form>`],
  ["Get the weekly email","One email on Sundays: lines that moved, and questions we called.",`<form class="fld" id="ld-mail"><input type="email" placeholder="you@email.com" required><button class="lnk">Sign up</button></form><div class="fnote">Prototype: nothing is sent or saved.</div>`]];
 host.innerHTML=`<div class="kick">Four ways in. Each one asks a little more.</div>`+steps.map((s,i)=>`<div class="rung ${done[i]?"done":""}"><span class="rn">${done[i]?"✓":i+1}</span><div><h4>${s[0]}</h4><p>${s[1]}</p>${done[i]?`<div class="okline">${["You voted.","You follow it. It shows up here.","Thanks. It is waiting to be tested.","You're on the list (example)."][i]}</div>`:s[2]}</div></div>`).join("");
 const f=$("#ld-follow");if(f)f.onclick=()=>{SITE_ON("follow","evrebate");ladder();};
 const sg=$("#ld-sug");if(sg)sg.onsubmit=e=>{e.preventDefault();SITE_ON("suggest","evrebate",$("#ld-sin").value);ladder();};
 const m=$("#ld-mail");if(m)m.onsubmit=e=>{e.preventDefault();SITE_ON("digest","home");ladder();};}

/* ===== search ===== */
const SYN={taxe:"tax",taxes:"tax",impot:"tax",impots:"tax",fonciere:"tax",garderie:"daycare",garderies:"daycare",cpe:"daycare",voiture:"car",voitures:"car",electrique:"electric",electriques:"electric",vehicule:"vehicle",vehicules:"vehicle",ve:"ev",velo:"bike",velos:"bike",cyclable:"bike",cyclables:"bike",piste:"lane",pistes:"lane",loyer:"rent",loyers:"rent",thermopompe:"heat pump",thermopompes:"heat pump",ges:"emissions",emission:"emissions",carbone:"carbon",familles:"families",famille:"families",banlieue:"suburbs",banlieues:"suburbs",commerces:"shops",commerce:"shops",magasin:"shops",magasins:"shops",boutiques:"shops",meres:"moms",mothers:"moms",mamans:"moms",subvention:"rebate",subventions:"rebate",rabais:"rebate",subsidy:"rebate",incentive:"rebate",ev:"electric car",evs:"electric car",prix:"prices",maison:"house",maisons:"house",logement:"housing",climat:"climate",pandemie:"pandemic",covid:"pandemic",teletravail:"remote work",entretien:"repairs",infrastructures:"repairs",infrastructure:"repairs",bc:"british columbia",cb:"british columbia",pei:"prince edward island",ipe:"prince edward island",quebec:"quebec",montreal:"montreal",emploi:"jobs",travail:"work"};
const STOP=new Set("the a an of to in on at for and or is it its did do does will would be was were has have what why how did by with from le la les l d de des du un une et ou est ce que qui au aux en a-t-elle ont il elle sur pour par plus".split(" "));
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9$ -]/g," ");
function lev(a,b){if(Math.abs(a.length-b.length)>1)return 9;const m=a.length,n=b.length;let p=Array(n+1).fill(0).map((_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[n];}
function toks(s){return norm(s).split(/[\s-]+/).filter(w=>w&&!STOP.has(w)).flatMap(w=>norm(SYN[w]||w).split(" "));}
let DOCS=null;
function docs(){if(DOCS)return DOCS;DOCS=G.questions.map(g=>{const q=qById(g.id),S_=GS(g.story);const text=[q.title,g.fr,g.kw,S_.name,S_.fr,g.place,...S_.themes.map(t=>GT(t).name+" "+GT(t).fr),...causesOf(g.id).map(c=>c.name+" "+c.fr),...claimsOfQ(g.id).map(c=>GCL(c.claimant).name+" "+GCL(c.claimant).role)].join(" ");return {id:g.id,words:[...new Set(toks(text))]};});return DOCS;}
function searchQ(qs){const T=toks(qs);if(!T.length)return docs().map(d=>({id:d.id,sc:0}));
 return docs().map(d=>{let sc=0,hit=0;T.forEach(t=>{let best=0;d.words.forEach(w=>{if(w===t)best=Math.max(best,3);else if(t.length>=3&&w.startsWith(t))best=Math.max(best,2);else if(t.length>=4&&lev(t,w)<=1)best=Math.max(best,1.5);});if(best)hit++;sc+=best;});return {id:d.id,sc,ok:hit>=Math.ceil(T.length*.6)};}).filter(r=>r.ok&&r.sc>0).sort((a,b)=>b.sc-a.sc);}
PAGE.search=()=>{const inp=$("#sq"),fp=$("#f-place"),ft=$("#f-theme"),fs=$("#f-status");
 const places=[...new Set(G.questions.map(q=>q.place))];fp.innerHTML=`<option value="">Anywhere</option>`+places.map(p=>`<option>${p}</option>`).join("");
 ft.innerHTML=`<option value="">Any theme</option>`+G.themes.map(t=>`<option value="${t.id}">${t.name}</option>`).join("");
 fs.innerHTML=`<option value="">Any status</option>`+[["open","Open"],["leaning","Leaning"],["called","Called"],["checked","Checked"]].map(([k,l])=>`<option value="${k}">${l}</option>`).join("");
 const u=new URLSearchParams(location.search);if(u.get("q"))inp.value=u.get("q");
 const run=()=>{const r=searchQ(inp.value).filter(r=>{const g=GQ(r.id),q=qById(r.id);return(!fp.value||g.place===fp.value)&&(!ft.value||themesOfQ(r.id).includes(ft.value))&&(!fs.value||SKEY(q)===fs.value);});
  const host=$("#results");host.innerHTML="";$("#rcount").textContent=inp.value.trim()?`${r.length} question${r.length===1?"":"s"} match`:`All ${r.length} questions`;
  r.forEach(x=>host.appendChild(qRow(x.id)));
  {const T=toks(inp.value);const w=$("#whoRes");const hit=T.length?(G.claimants||[]).filter(c=>{const W=toks(c.name+" "+c.role);return T.every(t=>W.some(x=>x.startsWith(t)||(t.length>=4&&lev(t,x)<=1)));}):[];
   w.innerHTML=hit.length?`<div class="kick">Who said it</div>`+hit.map(c=>`<a class="whohit" href="${c.page}"><b>${c.name}</b><span>${c.role} · ${claimsOfClaimant(c.id).length} claim${claimsOfClaimant(c.id).length===1?"":"s"} checked so far</span></a>`).join(""):"";}$("#ask").classList.toggle("on",!r.length);if(!r.length)$("#ask-t").value=inp.value;};
 [inp,fp,ft,fs].forEach(e=>e.addEventListener("input",run));run();
 // the queue: questions people want tested (example seeds, plus yours saved on this device)
 const SEED=[["Did the REM train raise rents near its stations?",41],["Did Montréal's snow-removal changes cut complaints?",27],["Does banning gas furnaces in new homes raise house prices?",19]];
 const draw=()=>{const mine=store.get("asks",[]);const ups=store.get("ups",{});const all=[...mine.map(t=>[t,1,1]),...SEED.map(([t,n])=>[t,n,0])].map(([t,n,m])=>[t,n+(ups[t]?1:0),m]).sort((a,b)=>b[1]-a[1]);
  $("#queue").innerHTML=all.map(([t,n,m])=>`<li><button class="up ${ups[t]?"on":""}" data-t="${t.replace(/"/g,"&quot;")}">▲<b>${n}</b></button><span>${t}${m?' <em>yours</em>':""}</span></li>`).join("");
  $$("#queue .up").forEach(b=>b.onclick=()=>{const u=store.get("ups",{});u[b.dataset.t]=!u[b.dataset.t];store.set("ups",u);draw();});};
 $("#askf").onsubmit=e=>{e.preventDefault();const v=$("#ask-t").value.trim();if(!v)return;const m=store.get("asks",[]);if(!m.includes(v))m.unshift(v);store.set("asks",m);$("#ask-ok").classList.add("on");draw();};draw();};

/* ===== map: the whole graph ===== */
PAGE.map=()=>{const W=1600,H=1180;const host=$("#gmap");const s=svgBox(host,W,H,"gm");
 const N=[];const add=(id,kind,label,href,extra={})=>N.push(Object.assign({id,kind,label,href},extra));
 G.themes.forEach(t=>add("t:"+t.id,"theme",t.name,t.page));G.stories.forEach(st=>add("s:"+st.id,"story",st.name,st.page));
 G.questions.forEach(g=>{const q=qById(g.id);add("q:"+g.id,"q",q.short||q.title,URL_.q(g.id),{q});});G.causes.forEach(c=>add("c:"+c.id,"cause",c.name,URL_.c(c.id)));(G.claimants||[]).forEach(c=>add("w:"+c.id,"claimant",c.name,c.page));
 const E=[];G.stories.forEach(st=>st.themes.forEach(t=>E.push(["s:"+st.id,"t:"+t,"belongs"])));G.questions.forEach(g=>E.push(["q:"+g.id,"s:"+g.story,"belongs"]));G.involves.forEach(([q,c])=>E.push(["q:"+q,"c:"+c,"involves"]));(G.claims||[]).forEach(c=>E.push(["w:"+c.claimant,"q:"+c.question,"claimed"]));
 const by=Object.fromEntries(N.map(n=>[n.id,n]));const r=rng(7);
 // seed positions: themes spread out, stories between their themes, questions by their story, causes on the rim
 const tp={environment:[260,300],transport:[700,200],money:[760,560],housing:[330,700],family:[1180,620],sports:[1180,250],music:[760,830]};Object.values(tp).forEach(p=>{p[0]*=W/1400;p[1]*=H/920;});
 N.forEach(n=>{n.vx=0;n.vy=0;if(n.kind==="theme"){[n.x,n.y]=tp[n.id.slice(2)];}});
 N.filter(n=>n.kind==="story").forEach(n=>{const T=GS(n.id.slice(2)).themes.map(t=>tp[t]);n.x=T.reduce((a,p)=>a+p[0],0)/T.length+(r()-.5)*80;n.y=T.reduce((a,p)=>a+p[1],0)/T.length+(r()-.5)*80;});
 N.filter(n=>n.kind==="q").forEach(n=>{const S_=by["s:"+GQ(n.id.slice(2)).story];n.x=S_.x+(r()-.5)*120;n.y=S_.y+(r()-.5)*120;});
 N.filter(n=>n.kind==="cause").forEach(n=>{const qq=qsOfCause(n.id.slice(2)).map(q=>by["q:"+q]);n.x=qq.reduce((a,p)=>a+p.x,0)/qq.length+(r()-.5)*60;n.y=qq.reduce((a,p)=>a+p.y,0)/qq.length+(r()-.5)*60;});
 N.filter(n=>n.kind==="claimant").forEach(n=>{const qq=claimsOfClaimant(n.id.slice(2)).map(c=>by["q:"+c.question]);n.x=qq.reduce((a,p)=>a+p.x,0)/qq.length+70+(r()-.5)*40;n.y=qq.reduce((a,p)=>a+p.y,0)/qq.length-60+(r()-.5)*40;});
 const R=n=>n.kind==="theme"?72:n.kind==="story"?78:n.kind==="cause"?Math.max(46,n.label.length*3.9+20):n.kind==="claimant"?58:34;
 for(let it=0;it<900;it++){const k=Math.max(.05,1-it/900);
  for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;const min=R(a)+R(b)+18;if(d<min*1.6){const f=(min*1.6-d)/d*.05;a.vx-=dx*f;a.vy-=dy*f;b.vx+=dx*f;b.vy+=dy*f;}}
  E.forEach(([a,b,t])=>{a=by[a];b=by[b];if(a.kind==="theme"||b.kind==="theme"){}const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;const L=t==="involves"?150:t==="claimed"?105:a.kind==="q"?110:170;const st=t==="involves"?.01:.05;const f=(d-L)/d*st;const ta=a.kind==="theme"?.2:1,tb=b.kind==="theme"?.2:1;a.vx+=dx*f*ta;a.vy+=dy*f*ta;b.vx-=dx*f*tb;b.vy-=dy*f*tb;});
  N.forEach(n=>{n.vx+=(W/2-n.x)*.0008;n.vy+=(H/2-n.y)*.001;n.x+=n.vx*k;n.y+=n.vy*k;n.vx*=.6;n.vy*=.6;const m=R(n)*.8+14;n.x=Math.max(m,Math.min(W-m,n.x));n.y=Math.max(m+10,Math.min(H-m,n.y));});}
 const eg=el("g",{},s),ng=el("g",{},s);const EL=[];
 E.forEach(([a,b,t])=>{const A=by[a],B=by[b];const mx=(A.x+B.x)/2+(A.y-B.y)*.08,my=(A.y+B.y)/2+(B.x-A.x)*.08;const p=rp(eg,[[A.x,A.y],[mx,my],[B.x,B.y]],{amp:.7,smooth:true},{stroke:t==="involves"?C.gold:t==="claimed"?C.ink:C.grey2,"stroke-width":t==="involves"?1.6:t==="claimed"?1.5:2.2,"stroke-dasharray":t==="involves"?"5 5":t==="claimed"?"1 6":null});p.classList.add(t==="involves"?"e-inv":t==="claimed"?"e-clm":"e-bel");EL.push({a,b,p});});
 const NG={};
 const RANK={cause:0,claimant:1,story:2,q:3,theme:4};[...N].sort((a,b)=>RANK[a.kind]-RANK[b.kind]).forEach(n=>{const a=el("a",{href:n.href,class:"gn gn-"+n.kind,"data-id":n.id},ng);NG[n.id]=a;
  if(n.kind==="theme"){shape(a,CIRC(n.x,n.y,R(n),16),{fill:"#E8EEFC",hatch:"hB",stroke:C.blue,sw:3,amp:1.6});halo(NUM(a,n.x,n.y+9,n.label.toUpperCase(),n.label.length>10?19:26,C.blue,{"text-anchor":"middle","letter-spacing":".05em"}),"#fff",5);}
  else if(n.kind==="story"){const w=Math.max(130,n.label.length*7.4+24);const lines=n.label.length>24?[n.label.slice(0,n.label.lastIndexOf(" ",22)),n.label.slice(n.label.lastIndexOf(" ",22)+1)]:[n.label];const h=lines.length>1?52:38;const ww=lines.length>1?Math.max(...lines.map(l=>l.length))*7.6+28:w;
   shape(a,RECT(n.x-ww/2,n.y-h/2,ww,h),{fill:"#fff",hatch:"hK",stroke:C.ink,sw:2,amp:1,step:26});lines.forEach((l,i)=>halo(txt(a,n.x,n.y+5+(i-(lines.length-1)/2)*16,l,{"text-anchor":"middle","font-size":13.5,"font-weight":700,fill:"#0F1B3D"}),"#fff",4));}
  else if(n.kind==="q"){const c=SCOL(n.q);shape(a,CIRC(n.x,n.y,R(n),12),{fill:"#fff",stroke:c,sw:2.4,amp:.6});NUM(a,n.x,n.y+7,n.q.fact?"✓":n.q.now+"%",n.q.fact?22:17,c,{"text-anchor":"middle"});halo(txt(a,n.x,n.y+R(n)+16,n.label,{"text-anchor":"middle","font-size":12.5,fill:C.ink}),"#fff",4);}
  else if(n.kind==="claimant"){const w=Math.max(96,n.label.length*7.2+26);const h=34;shape(a,[[n.x-w/2,n.y-h/2],[n.x+w/2,n.y-h/2],[n.x+w/2,n.y+h/2],[n.x-w/2+22,n.y+h/2],[n.x-w/2+10,n.y+h/2+11],[n.x-w/2+12,n.y+h/2],[n.x-w/2,n.y+h/2]],{fill:"#FFF3F1",hatch:"hW",stroke:"#B3392F",sw:1.9,amp:.7,step:22});halo(txt(a,n.x,n.y+5,n.label,{"text-anchor":"middle","font-size":12.5,"font-weight":700,fill:"#7B1F18"}),"#FFF3F1",3);}
  else{const w=n.label.length*7.6+30;shape(a,[[n.x-w/2,n.y],[n.x-w/2+14,n.y-18],[n.x+w/2-14,n.y-18],[n.x+w/2,n.y],[n.x+w/2-14,n.y+18],[n.x-w/2+14,n.y+18]],{fill:"#FFF6E8",stroke:C.gold,sw:1.8,dash:"6 4",amp:.7});halo(txt(a,n.x,n.y+5,n.label,{"text-anchor":"middle","font-size":13,"font-weight":600,fill:"#7A4A00"}),"#FFF6E8",3);}
  el("title",{},a).textContent=n.kind==="q"?n.q.title:n.label;
  a.addEventListener("mouseenter",()=>{const nb=new Set([n.id]);EL.forEach(e=>{if(e.a===n.id||e.b===n.id){nb.add(e.a);nb.add(e.b);}});s.classList.add("hl");N.forEach(m=>NG[m.id].classList.toggle("on",nb.has(m.id)));EL.forEach(e=>e.p.classList.toggle("on",e.a===n.id||e.b===n.id));});
  a.addEventListener("mouseleave",()=>s.classList.remove("hl"));});
 $$(".mp-tog button").forEach(b=>b.onclick=()=>{b.classList.toggle("on");host.classList.toggle("hide-"+b.dataset.k,!b.classList.contains("on"));});
 // draw-on intro
 $$("path",eg).forEach((p,i)=>drawOn(p,700,200+i*14));$$(".gn",ng).forEach((g,i)=>pop(g,i*30,420));};

/* ===== theme, story, cause, question ===== */
PAGE.theme=id=>{miniGraph($("#mg"),id);const h=$("#tq");if(h)qsOfTheme(id).forEach(q=>h.appendChild(qRow(q)));
 const cs=[...new Set(qsOfTheme(id).flatMap(q=>causesOf(q).map(c=>c.id)))];if($("#tcauses"))chips($("#tcauses"),cs.map(c=>[URL_.c(c),GC(c).name,"cause"]));
 $$(".ad").forEach(a=>adSlot(a,a.dataset.shape||"wide"));
 if($("#dist"))distChart($("#dist"));if($("#evl"))evLine($("#evl"));if($("#evp"))evProv($("#evp"));if($("#hpc"))hpChart($("#hpc"));
 $$(".sart").forEach(a=>storyArt(a,a.dataset.s));
 $$(".qs-line").forEach(h=>{h.innerHTML=qsOfStory(h.dataset.s).map(id=>{const q=qById(id);return `<span style="color:${SCOL(q)}"><b>${q.fact?"✓":q.now+"%"}</b> ${STATWORD(q)}</span>`;}).join(" · ");});};
PAGE.story=id=>{const h=$("#sq-list");if(h)qsOfStory(id).forEach(q=>h.appendChild(qRow(q,{cls:"big"})));
 const cs=[...new Set(qsOfStory(id).flatMap(q=>causesOf(q).map(c=>c.id)))];if($("#scauses"))chips($("#scauses"),cs.map(c=>[URL_.c(c),GC(c).name,"cause"]));
 if($("#mg"))miniGraph($("#mg"),GS(id).themes[0]);
 if($("#dist"))distChart($("#dist"));if($("#evl"))evLine($("#evl"));if($("#evp"))evProv($("#evp"));if($("#hpc"))hpChart($("#hpc"));if($("#sart"))storyArt($("#sart"),id);
 if(id==="daycare"){const q=qById("daycare");[["dots",buildMoms],["lineup",buildLineup]].forEach(([k,fn])=>{const h=$("#insb-"+k);if(h){const run=fn(h,q);onSeen(h,()=>setTimeout(run,250),.4);}});}};
PAGE.claimant=id=>{const n=claimsOfClaimant(id).length;const s=svgBox($("#cprog"),340,92,"cp");
 for(let i=0;i<5;i++){const x=32+i*64;const on=i<n;shape(s,CIRC(x,34,22,12),{fill:on?"#E8EEFC":"#fff",hatch:on?"hB":null,stroke:on?C.blue:C.grey2,sw:2.2,amp:.6,dash:on?null:"4 5"});if(on)NUM(s,x,43,String(i+1),24,C.blue,{"text-anchor":"middle"});}
 CAP(s,10,84,n+" of 5 checked claims needed for a score",{});};
PAGE.cause=id=>{causeGraph($("#cgr"),id);const h=$("#cq");qsOfCause(id).forEach(q=>h.appendChild(qRow(q,{cls:"big"})));};
PAGE.question=id=>{initDefs();if(!qById(id).std)openQ(id);const h=$("#related");if(h){const mine=new Set(causesOf(id).map(c=>c.id));const rel=G.questions.filter(g=>g.id!==id&&causesOf(g.id).some(c=>mine.has(c.id))).map(g=>g.id);
  rel.forEach(r=>{const shared=causesOf(r).filter(c=>mine.has(c.id)).map(c=>c.name.toLowerCase()).join(", ");h.appendChild(qRow(r,{extra:` · shares: ${shared}`}));});if(!rel.length)h.innerHTML=`<p class="small">No other question shares a cause yet.</p>`;}};
/* small doodle per story, for cards */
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
document.addEventListener("DOMContentLoaded",()=>{initDefs();const b=document.body;const p=b.dataset.page,id=b.dataset.id;if(PAGE[p])PAGE[p](id);
 const f=$("#navsearch");if(f)f.onsubmit=e=>{e.preventDefault();location.href="search.html?q="+encodeURIComponent($("input",f).value);};});
