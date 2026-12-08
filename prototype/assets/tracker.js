// Tracker app from ../tracker, patched by build.py for the multi-page site.
const qById=id=>Q.find(q=>q.id===id);
function mono(pts){const n=pts.length;if(n===1)return()=>pts[0][1];const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const dx=[],m=[];for(let i=0;i<n-1;i++){dx[i]=xs[i+1]-xs[i];m[i]=(ys[i+1]-ys[i])/dx[i];}
 const t=[m[0]];for(let i=1;i<n-1;i++){if(m[i-1]*m[i]<=0)t[i]=0;else{const w1=2*dx[i]+dx[i-1],w2=dx[i]+2*dx[i-1];t[i]=(w1+w2)/(w1/m[i-1]+w2/m[i]);}}t[n-1]=m[n-2];
 return x=>{if(x<=xs[0])return ys[0];if(x>=xs[n-1])return ys[n-1];let i=0;while(x>xs[i+1])i++;const h=dx[i],s=(x-xs[i])/h,s2=s*s,s3=s2*s;return (2*s3-3*s2+1)*ys[i]+(s3-2*s2+s)*h*t[i]+(-2*s3+3*s2)*ys[i+1]+(s3-s2)*h*t[i+1];};}
function knots(ev,key,bandKey){const k=[];ev.forEach((e,i)=>{if(i>0){const hx=e.x-Math.min(0.018,(e.x-ev[i-1].x)*0.5);k.push([hx,ev[i-1][key],bandKey?ev[i-1][bandKey]:0]);}k.push([e.x,e[key],bandKey?e[bandKey]:0]);});return k;}
const STAT=q=>q.replay?"called":q.status;
const SCOL=q=>({called:C.joy,leaning:C.blue,open:C.grey,checked:C.ink})[STAT(q)];
let SPD=1,DIAG_STEP=2300,CUR=null;
function srcLink(k){const s=S[k];return s?`<a href="${s.u}" target="_blank" rel="noopener">${s.t}</a>`:"";}
const srcShort=k=>srcLink(k).replace(/>[^<]*</,">source<");
const swirl=(w=180,c=C.blue)=>`<svg class="ul" viewBox="0 0 ${w} 12" width="${w}" height="12"><path d="M2,8 C${w*.3},3 ${w*.6},11 ${w-2},5" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`;

/* ================= HUB ================= */
function sparkData(q){const k=knots(q.ev,"est","band");return {f:mono(k.map(p=>[p[0],p[1]])),fb:mono(k.map(p=>[p[0],p[2]])),xMax:q.ev[q.ev.length-1].x};}
function bandPaths(f,fb,a,b,X,Y,N=90){const up=[],lo=[],ln=[];for(let i=0;i<=N;i++){const x=a+(b-a)*i/N,v=f(x),w=fb?fb(x):0;up.push([X(x),Y(Math.min(100,v+w))]);lo.push([X(x),Y(Math.max(0,v-w))]);ln.push([X(x),Y(v)]);}return {up,lo,ln};}
function hubSpark(host,q,W,H,o={}){const s=svgBox(host,W,H,"spark");const {f,fb,xMax}=sparkData(q);const ml=o.ml||4,mr=o.mr||110,mt=12,mb=o.mb||22;const X=x=>ml+x/xMax*(W-ml-mr),Y=v=>mt+(1-v/100)*(H-mt-mb);
 const z=el("g",{},s);el("rect",{x:ml,y:Y(100),width:W-ml-mr,height:Y(90)-Y(100),fill:"rgba(18,161,80,.09)"},z);el("rect",{x:ml,y:Y(10),width:W-ml-mr,height:Y(0)-Y(10),fill:"rgba(226,110,60,.09)"},z);
 rp(z,[[ml,Y(50)],[W-mr,Y(50)]],{amp:.5,step:40},{stroke:C.grey3,"stroke-width":1.4,"stroke-dasharray":"3 5"});
 const {up,lo,ln}=bandPaths(f,fb,0,xMax,X,Y);const cl=sweepClip(s,0,0,W,H);const g=el("g",{"clip-path":cl.url},s);
 const bp=[...up,...lo.reverse()];el("path",{d:"M"+bp.map(p=>p.join(",")).join("L")+"Z",fill:C.band},g);el("path",{d:"M"+bp.map(p=>p.join(",")).join("L")+"Z",fill:"url(#hBl)"},g);
 rp(g,ln,{dense:true,smooth:true,amp:.7},{stroke:o.col||C.blue,"stroke-width":o.sw||3.2});
 const e=q.ev[q.ev.length-1];const dot=el("g",{opacity:0},s);shape(dot,CIRC(X(e.x),Y(e.est),5.5,8),{fill:o.col||C.blue,stroke:"#fff",sw:2,amp:.3});
 const num=NUM(s,X(e.x)+14,Y(e.est)+o.size*.36,"0%",o.size||48,o.col||C.blue,{opacity:0});
 return async(d=0)=>{await sleep(d);cl.go(1300);await sleep(1150);pop(dot);fadeIn(num,0,200);await countUp(num,q.now,700,v=>Math.round(v)+"%");};}
function buildHub(){initDefs();
 // hero art: the tax bill, numbers beside what they measure
 const art=$("#heroArt");const s=svgBox(art,560,440,"heroart");
 iHouse(s,150,330,190,210,{});const hl=el("g",{},s);
 // tag on house: +6.5%
 const ar=el("g",{opacity:0},s);rp(ar,[[250,108],[268,78],[290,60]],{amp:.6},{stroke:C.warm,"stroke-width":3});rp(ar,[[276,58],[292,58],[288,74]],{amp:.4},{stroke:C.warm,"stroke-width":3});
 const n1=NUM(s,300,74,"+6.5%",58,C.warm,{opacity:0});const n1b=CAP(s,302,96,"on homes · cut from 9.8%",{opacity:0,fill:C.ink});
 const coin=el("g",{opacity:0},s);iCoin(coin,96,360,20);const n2=NUM(s,124,372,"$341",36,C.ink,{opacity:0});const n2b=CAP(s,126,392,"a year, average home · $28 a month",{opacity:0});
 const shop=el("g",{opacity:0},s);iShop(shop,392,330,110,120);const n3=NUM(s,392,372,"+5.4%",32,C.warm,{opacity:0});const n3b=CAP(s,393,392,"shops and offices",{opacity:0});
 const cal=el("g",{opacity:0},s);iCal(cal,22,150,84,92,"DEC","14");const n4=CAP(s,22,268,"council votes",{opacity:0,fill:C.ink});
 rp(s,[[10,331],[548,331]],{amp:.8},{stroke:C.grey2,"stroke-width":2});
 const hg=$$("g",s)[0];hg.setAttribute("opacity",0);
 HUBANIM.push(async()=>{fadeIn(hg,0,300);await drawAll(hg,900,0,60);fadeIn(ar);await drawAll(ar,500);pop(n1);fadeIn(n1b,200);await sleep(350);pop(coin);pop(n2,120);fadeIn(n2b,250);await sleep(300);fadeIn(shop,0,200);drawAll(shop,600);pop(n3,250);fadeIn(n3b,350);await sleep(300);pop(cal);fadeIn(n4,200);});
 buildHow();
 // poster of questions
 const P=$("#tiles");
 const fam=qById("families"),sh=qById("shops"),rep=qById("repairs"),inf=qById("inflation"),day=qById("daycare");
 const mk=(q,cls,inner)=>{const a=document.createElement("article");a.className="tile "+cls;a.dataset.q=q.id;a.innerHTML=inner;a.onclick=()=>{location.href="q-"+q.id+".html"};P.appendChild(a);return a;};
 const st=q=>`<div class="sw" style="color:${SCOL(q)}">${q.replay?"Called: yes · replay":q.statusText}${swirl(120,SCOL(q))}</div>`;
 const t1=mk(fam,"t-fam",`${st(fam)}<h3>${fam.title}</h3><div class="who">${fam.tileWho}</div><div class="art"></div><div class="lbl"><b>our estimate</b> that the hike pushes families out. Started at 50: we didn't know yet.</div>`);
 HUBANIM.push(hubSpark($(".art",t1),fam,620,240,{size:64,mr:150}));
 const t2=mk(sh,"t-shop",`<div class="art a2"></div><div class="tx">${st(sh)}<h3>${sh.title}</h3><div class="who">${sh.tileWho}</div></div>`);
 {const s2=svgBox($(".a2",t2),170,200);NUM(s2,4,44,"50%",44,C.grey);CAP(s2,98,30,"our",{});CAP(s2,98,44,"estimate",{});iShop(s2,14,196,130,120);}
 const t3=mk(rep,"t-rep",`<div class="tx">${st(rep)}<h3>${rep.title}</h3><div class="who">${rep.tileWho}</div></div><div class="art a3"></div>`);
 {const s3=svgBox($(".a3",t3),220,160);NUM(s3,20,44,"48%",44,C.blue);CAP(s3,108,40,"our",{});CAP(s3,108,54,"estimate",{});iPipe(s3,20,84,180);}
 const t4=mk(inf,"t-inf",`${st(inf)}<h3>${inf.title}</h3><div class="who">${inf.tileWho}</div><div class="art a4"></div>`);
 {const s4=svgBox($(".a4",t4),420,120);[[3.4,"inflation",C.grey2,"hK"],[9.8,"first plan",C.warm,"hW"],[6.5,"new plan",C.blue,"hB"]].forEach(([v,l,c,h],i)=>{const y=10+i*36,w=v/10*300;shape(s4,RECT(0,y,w,22),{fill:"#fff",hatch:h,stroke:c,sw:2});NUM(s4,w+10,y+19,v+"%",22,c===C.grey2?C.grey:c);CAP(s4,w+64,y+17,l,{});});}
 const t5=mk(day,"t-day",`<div class="tx">${st(day)}<h3>${day.title}</h3><div class="who">${day.tileWho}. We replay how the line would have moved, 1997 to today.</div></div><div class="art a5"></div>`);
 HUBANIM.push(hubSpark($(".a5",t5),day,760,230,{size:64,mr:150,col:C.joy}));
}
const HUBANIM=[];
async function animateHub(){const [hero,fam,day]=HUBANIM;hero();await sleep(500);howAnim&&howAnim();await sleep(400);fam(200);await sleep(300);day(0);}
let howAnim=null;
function buildHow(){const host=$("#howArt");const W=1180,H=210;const s=svgBox(host,W,H,"how");const X=x=>40+x*820,Y=v=>16+(1-v/100)*150;
 const pts=[[0,50,34],[.12,50,34],[.2,58,28],[.32,56,24],[.42,66,19],[.55,72,14],[.68,80,10],[.8,86,7],[.92,92,5],[1,93,5]];const f=mono(pts.map(p=>[p[0],p[1]])),fb=mono(pts.map(p=>[p[0],p[2]]));
 el("rect",{x:X(0),y:Y(100),width:820,height:Y(90)-Y(100),fill:"rgba(18,161,80,.09)"},s);CAP(s,X(1)+8,Y(90)-8,"90%: we call it yes",{fill:C.joy});
 rp(s,[[X(0),Y(50)],[X(1),Y(50)]],{amp:.5},{stroke:C.grey3,"stroke-width":1.4,"stroke-dasharray":"3 5"});CAP(s,X(.2),Y(50)+20,"50%: we don't know yet");
 const {up,lo,ln}=bandPaths(f,fb,0,1,X,Y,120);const cl=sweepClip(s,0,0,W,H);const g=el("g",{"clip-path":cl.url},s);const bp=[...up,...lo.reverse()];
 el("path",{d:"M"+bp.map(p=>p.join(",")).join("L")+"Z",fill:C.band},g);el("path",{d:"M"+bp.map(p=>p.join(",")).join("L")+"Z",fill:"url(#hBl)"},g);rp(g,ln,{dense:true,smooth:true,amp:.6},{stroke:C.blue,"stroke-width":3});
 const notes=[[0,"1","Start at 50%.","We don't know yet."],[.42,"2","New data moves the line.","The reason is written down."],[.68,"3","The band narrows","as evidence piles up."],[.92,"4","At 90% we call it yes.","At 10%, no."]];
 const items=notes.map(([x,n,a,b],i)=>{const gg=el("g",{opacity:0},s);const cx=X(x),cy=Y(f(x));shape(gg,CIRC(cx,cy,6,8),{fill:C.blue,stroke:"#fff",sw:2,amp:.3});
  const below=i%2===0;const ty=below?cy+46:cy-52;if(i===3){} rp(gg,[[cx,below?cy+10:cy-10],[cx+6,below?ty-18:ty+12]],{amp:.5},{stroke:C.ink,"stroke-width":1.3});
  NUM(gg,cx+8,ty+(below?0:-4),n,26,C.blue);txt(gg,cx+28,ty-8,a,{"font-weight":600,"font-size":14.5});txt(gg,cx+28,ty+10,b,{"font-size":14,fill:C.grey});return [x,gg];});
 const stamp=el("g",{opacity:0},s);shape(stamp,RECT(X(1)+24,Y(90)+10,138,40),{stroke:C.joy,sw:3,amp:1.2});NUM(stamp,X(1)+93,Y(90)+38,"CALLED",24,C.joy,{"text-anchor":"middle","letter-spacing":".06em"});
 howAnim=async()=>{const t0=performance.now();cl.go(2600);for(const [x,gg] of items){await sleep(Math.max(0,x*2500-(performance.now()-t0)));pop(gg,0,420);}await sleep(250);stampIn(stamp);};}

/* ================= DETAIL ================= */
function head(q,extra=""){return `
 <header class="dhead"><div class="dl"><div class="sw big" style="color:${SCOL(q)}">${q.fact?"Checked":(q.replay?"Called: yes · replay":q.statusText)}${swirl(150,SCOL(q))}</div>${extra}<h2>${q.title}</h2></div>
  ${q.quoteEn?`<blockquote><svg class="qm" viewBox="0 0 60 50"><path d="M8,44 C2,30 6,12 24,6 M34,44 C28,30 32,12 50,6" stroke="${C.grey3}" stroke-width="7" fill="none" stroke-linecap="round"/></svg>${q.quoteFr?`<div class="fr">${q.quoteFr}</div>`:""}<div class="en">${q.quoteEn}</div><div class="src">${q.quoteSrc} · ${srcShort(q.quoteKey)}</div></blockquote>`:`<div class="whyask"><div class="kick">Why we ask</div><p>${q.whyAsk}</p><div class="src">${srcShort(q.whyKey)}</div></div>`}</header>`;}
function openQ(id){const q=qById(id);CUR=q;if($("#hub"))$("#hub").style.display="none";const d=$("#detail");d.innerHTML="";d.className="";void d.offsetWidth;d.className="on";window.scrollTo({top:0});
 if(q.fact)return buildFact(q,d);
 const ask=(s=>s[0].toUpperCase()+s.slice(1))(q.guess.ask.replace("Before you see what we found: ","").replace("Before the replay: ",""));
 d.innerHTML=`${head(q)}
 <section class="guess" id="guess"><div class="gArt" id="gArt"></div>
  <div class="gR"><div class="kick">Guess first. Make up your mind before you see what we found.</div><h3 class="ask">${ask}</h3>
  <div class="ballot" id="ballot">${q.guess.opts.map((o,i)=>`<button class="opt" data-k="${o[0]}" style="--r:${[-.6,.5,-.3,.7,-.5][i]}deg"><span class="lab">${o[1]}</span><span class="bar"><i class="fill"></i></span><span class="n">0%</span><span class="dk">the data</span></button>`).join("")}</div>
  <button class="skip" id="skipg">Skip, just show me</button>
  <p class="exnote" id="exnote">Example votes. People who voted here, not a scientific poll.</p></div>
  <div class="verdict" id="verdict"><div class="vb">${q.guess.verdictBadge}</div><p>${q.guess.verdict}</p>
   <div class="share" id="share"><div class="t"></div><div class="m">The percent is from example votes. <button>Copy the line</button></div></div></div></section>
 <div class="locked hide" id="locked">
 <section class="chartsec"><div class="chead"><div class="kick">${q.replay?"Replay: how the verdict formed":"What the data says, over time"}</div><p><b>${q.yLabel}.</b> Our estimate, not a poll. Hover or tap a dot to see why the line moved.</p></div>
  <div class="chartbox" id="chartbox"><div class="tip" id="tip"></div></div>
  <p class="chartnote">${q.axisNote}${q.future.length?" Hollow dots: data not out yet.":""}</p></section>
 <section class="logsec"><div class="setnote"><svg class="brk" viewBox="0 0 20 300" preserveAspectRatio="none"><path d="M16,2 C6,4 10,40 8,150 C10,260 6,296 16,298" stroke="${C.blue}" stroke-width="2.5" fill="none"/></svg><div><h4>How we set this number</h4><p>It is our judgement, not a poll and not a formula. We start at 50, which means "we don't know yet." Each new piece of evidence moves it up or down. Strong, direct evidence moves it more. Weak or old evidence moves it less.</p><p>The hatched band shows how far it could still move. It gets narrower as evidence piles up. If it reaches 90 or more and new evidence keeps agreeing, we call it yes. At 10 or less, we call it no.</p><p class="small">The orange dotted line is made-up example votes for this prototype.</p></div></div>
  <div class="logw"><h4>Why the line moved</h4><ol class="log" id="log"></ol></div></section>
 ${q.strip?`<section class="stripsec"><div class="kick">${q.strip.title}</div><div id="strip"></div></section>`:""}
 ${insHTML(q)}
 <section class="dgm" id="diag"><div class="dhd"><h3>What else could have done this?</h3><p>Every arrow means "this can push that." Press play to build the picture one step at a time.</p><button class="lnk" id="dplay">▶ Build it step by step</button></div>
  <div id="dsvg"></div><div class="dcap" id="dcap"><span class="stepn">0/${DIAG[q.diagram].steps.length}</span><span>Press play to build the picture one step at a time.</span></div>
  <div class="key" id="dkey"></div></section>
 <section class="act">
  <div id="followcard"><div class="aArt" id="fArt"></div><h4>Follow this question</h4><p class="s">It goes on your home page. A dot shows when the line moves, and the day we call it.</p>
   <button class="lnk" id="followbtn">Follow this question</button>
   
   <div class="fnote">No email needed. Saved on this device only.</div>
   <div class="preview" id="preview"><div class="ph"><span>Did it work? · update</span><span class="ex">Example</span></div><div class="t">${q.follow.t}</div><div class="b">${q.follow.b}</div><div class="fnote">This is the kind of note you would get. Not real data.</div></div>
  </div>
  <div id="suggestcard"><div class="aArt" id="sArt"></div><h4>Suggest another cause</h4><p class="s">Think we missed something? Name it. It joins the picture above as "proposed, waiting to be tested."</p>
   <form class="fld" id="sform"><input id="sinput" placeholder="e.g. Rent going up" maxlength="40" required><button class="lnk" type="submit">Suggest</button></form>
   <div class="fnote strong">Suggestions choose what we test next. The data decides the answer.</div>
   <ul class="proplist" id="plist"></ul>
  </div>
 </section>
 <div class="srcs"><b>Sources</b> ${[...new Set([q.quoteKey,...q.ev.map(e=>e.src),...q.future.map(f=>f.src),...(q.whyKey?[q.whyKey]:[]),...(q.id==="families"?["qpareb","isq"]:[]),...(q.id==="daycare"?["statcan"]:[])])].map(srcLink).filter(Boolean).join(" · ")}</div>
 </div>`;
 
 buildBallotArt(q);
 $$(".opt",d).forEach(b=>b.onclick=()=>vote(q,b.dataset.k));$("#skipg").onclick=()=>vote(q,null);
 buildDiagram(q);$("#dplay").onclick=()=>playDiagram(q);
 {const s=svgBox($("#fArt"),120,80);iEnvelope(s,14,14,92,58);const s2=svgBox($("#sArt"),120,80);iPencil(s2,18,58,96);}
 $("#followbtn").onclick=()=>{SITE_ON("follow",q.id);$("#followbtn").outerHTML=`<div class="okline">You follow this question. It shows on your home page.</div>`;$("#preview").classList.add("on");};
 
 $("#sform").onsubmit=e=>{e.preventDefault();const v=$("#sinput").value.trim();if(v){SITE_ON("suggest",q.id,v);addProposal(q,v);$("#sinput").value="";}};
}
function goHub(){$("#detail").className="";$("#detail").innerHTML="";$("#hub").style.display="block";window.scrollTo({top:0});}

let BAL=null;
function buildBallotArt(q){const host=$("#gArt");const s=svgBox(host,340,330);iBallot(s,40,300,220,170);const sl=el("g",{},s);
 [[60,30,-8],[150,8,6],[214,52,-3]].forEach(([x,y,r])=>{const g=iSlip(sl,x,y,64,46,r);g.setAttribute("opacity",.9);});BAL={s,sl};
 CAP(s,40,322,"example votes",{});}
async function vote(q,k){const gd=$("#guess");if(gd.dataset.done)return;gd.dataset.done=1;SITE_ON("vote",q.id,k||"skip");
 $$(".opt").forEach(b=>{b.disabled=true;if(b.dataset.k===k)b.classList.add("picked");});$("#skipg").style.display="none";
 // the picked slip drops into the slot
 if(BAL){const g=el("g",{},BAL.s);const sl=iSlip(g,124,40,70,48,0);g.animate([{transform:"translate(0,-30px)",opacity:0},{transform:"translate(0,0)",opacity:1,offset:.3},{transform:"translate(0,72px) scaleY(.2)",opacity:0}],{duration:1100,easing:"cubic-bezier(.5,0,.8,.4)",fill:"forwards"});g.style.transformBox="fill-box";g.style.transformOrigin="top center";}
 await sleep(500);$("#ballot").classList.add("done");$("#exnote").classList.add("on");
 q.guess.opts.forEach((o,i)=>{const b=$(`.opt[data-k="${o[0]}"]`);setTimeout(()=>{$(".fill",b).style.width=o[2]+"%";tween(900,t=>$(".n",b).textContent=Math.round(o[2]*t)+"%",easeOut);},100+i*90);});
 await sleep(1400*SPD);
 q.guess.data.forEach(dk=>$(`.opt[data-k="${dk}"]`).classList.add("data"));
 $("#verdict").classList.add("on");
 if(k){const o=q.guess.opts.find(o=>o[0]===k);const ok=q.guess.data.includes(k);const line=ok?q.guess.shareYes(o[2]):q.guess.shareNo(o[2],o[1]);if(line){$("#share").style.display="block";$("#share .t").textContent=line;}}
 await sleep(900*SPD);$("#locked").classList.remove("hide");buildChart(q);initIns(q);await sleep(200);
 $("#locked").scrollIntoView({behavior:"smooth",block:"start"});await sleep(600);
 await playChart(q);}

/* ================= HERO LINE CHART (hand-inked) ================= */
let CH=null;
function buildChart(q){const box=$("#chartbox");const W=1200,H=520,ml=48,mr=q.replay?200:60,mt=34,mb=78,pw=W-ml-mr,ph=H-mt-mb;
 const X=x=>ml+x*pw,Y=v=>mt+(1-v/100)*ph;const s=el("svg",{viewBox:`0 0 ${W} ${H}`,class:"dd hero"});box.prepend(s);el("defs",{},s);
 const cl=sweepClip(s,0,0,W,H),clE=sweepClip(s,X(q.today),0,W-X(q.today),H);
 // zones
 el("rect",{x:ml,y:Y(100),width:pw,height:Y(90)-Y(100),fill:"rgba(18,161,80,.09)"},s);el("rect",{x:ml,y:Y(100),width:pw,height:Y(90)-Y(100),fill:"url(#hZoneG)"},s);
 el("rect",{x:ml,y:Y(10),width:pw,height:Y(0)-Y(10),fill:"rgba(226,110,60,.08)"},s);el("rect",{x:ml,y:Y(10),width:pw,height:Y(0)-Y(10),fill:"url(#hZoneP)"},s);
 CAP(s,ml+8,Y(90)+17,"90%: we call it yes",{fill:C.joy});CAP(s,ml+8,Y(10)-7,"10%: we call it no",{fill:"#C2410C"});
 [0,50,100].forEach(v=>CAP(s,ml-10,Y(v)+4,v+"%",{"text-anchor":"end"}));
 rp(s,[[ml,Y(50)],[ml+pw,Y(50)]],{amp:.6,step:40},{stroke:C.grey2,"stroke-width":1.3,"stroke-dasharray":"4 6"});CAP(s,ml+pw-4,Y(50)-8,"50% = we don't know yet",{"text-anchor":"end"});
 rp(s,[[ml,H-mb],[ml+pw,H-mb]],{amp:.8,step:40},{stroke:C.ink,"stroke-width":2});
 q.ticks.forEach(t=>{if(t.bracket){const a=X(t.bracket[0]),b=X(t.bracket[1]);rp(s,[[a,H-mb+14],[a,H-mb+20],[b,H-mb+20],[b,H-mb+14]],{amp:.4,step:30},{stroke:C.grey2,"stroke-width":1.4});txt(s,(a+b)/2,H-mb+40,t.l,{"text-anchor":"middle","font-size":13,fill:C.grey});}
  else{rp(s,[[X(t.x),H-mb],[X(t.x),H-mb+7]],{amp:.3},{"stroke-width":1.6});CAP(s,X(t.x),H-mb+24,t.l,{"text-anchor":t.x===0?"start":"middle",fill:C.ink});}});
 if(!q.replay){const tx=X(q.today);rp(s,[[tx,mt-8],[tx,H-mb]],{amp:.6,step:30},{stroke:C.ink,"stroke-width":1.4});CAP(s,tx+6,mt-12,"today",{fill:C.ink});}
 let yrT=null;if(q.replay){yrT=NUM(s,ml+pw*.3,Y(13),"1997",104,"#EEF1F6",{"text-anchor":"middle","font-weight":700});s.insertBefore(yrT,s.children[1]);}
 // data
 const k=knots(q.ev,"est","band"),kc=knots(q.ev,"crowd");const f=mono(k.map(p=>[p[0],p[1]])),fb=mono(k.map(p=>[p[0],p[2]])),fc=mono(kc.map(p=>[p[0],p[1]]));
 const xEnd=q.ev[q.ev.length-1].x+(q.replay?0.003:0);const N=240;const {up,lo,ln}=bandPaths(f,fb,0,xEnd,X,Y,N);const lc=[];for(let i=0;i<=N;i++){const x=xEnd*i/N;lc.push([X(x),Y(fc(x))]);}
 const gN=el("g",{"clip-path":cl.url},s);const bp=[...up,...[...lo].reverse()];
 el("path",{d:"M"+bp.map(p=>p.map(v=>v.toFixed(1)).join(",")).join("L")+"Z",fill:C.band},gN);el("path",{d:"M"+bp.map(p=>p.map(v=>v.toFixed(1)).join(",")).join("L")+"Z",fill:"url(#hB)"},gN);
 rp(gN,up,{dense:true,smooth:true,amp:.6},{stroke:C.blue,"stroke-width":1,opacity:.45});rp(gN,lo,{dense:true,smooth:true,amp:.6},{stroke:C.blue,"stroke-width":1,opacity:.45});
 rp(gN,lc,{dense:true,smooth:true,amp:.6},{stroke:C.crowd,"stroke-width":2.4,"stroke-dasharray":"2 7"});
 rp(gN,ln,{dense:true,smooth:true,amp:.8},{stroke:C.blue,"stroke-width":4.2});
 // example future (grey, labelled)
 let exG=null,exLab=null;if(q.example){exG=el("g",{"clip-path":clE.url},s);const pts=q.example.pts;const fe=mono(pts.map(p=>[p[0],p[1]])),fbe=mono(pts.map(p=>[p[0],p[2]]));const b2=bandPaths(fe,fbe,pts[0][0],pts[pts.length-1][0],X,Y,120);
  el("path",{d:"M"+[...b2.up,...b2.lo.reverse()].map(p=>p.map(v=>v.toFixed(1)).join(",")).join("L")+"Z",fill:"url(#hK)",opacity:.6},exG);rp(exG,b2.ln,{dense:true,smooth:true,amp:.6},{stroke:C.grey2,"stroke-width":2.6,"stroke-dasharray":"3 7"});
  exLab=el("g",{opacity:0},s);const lx=X(FX([2027,9,1])),vy=Y(fe(FX([2027,9,1])));rp(exLab,[[lx,vy-40],[lx+2,vy-8]],{amp:.4},{stroke:C.grey,"stroke-width":1.3});
  CAP(exLab,lx-6,vy-64,"example, not real data",{fill:C.grey,"font-size":13});txt(exLab,lx-6,vy-47,"if later numbers show no jump",{"font-size":13,fill:C.grey});
  const ex=pts[pts.length-1];txt(exLab,X(0.99)-4,Y(ex[1])-14,"example call: no",{"font-size":13,fill:C.grey,"text-anchor":"end"});}
 // future hollow dots
 const futG=el("g",{opacity:0},s);if(q.monthly){q.monthly.xs.forEach(x=>shape(futG,CIRC(X(x),H-mb-8,2.8,6),{fill:"#fff",stroke:C.grey,sw:1.2,amp:.25}));txt(futG,X(q.monthly.xs[0])-2,H-mb-20,"monthly home sales (expected)",{"font-size":12.5,fill:C.grey});}
 q.future.forEach((fu,i)=>{const g=el("g",{class:"ev"},futG);const cy=Y(83);rp(g,[[X(fu.x),cy+9],[X(fu.x),H-mb]],{amp:.4},{stroke:C.grey2,"stroke-width":1.2,"stroke-dasharray":"2 5"});
  el("circle",{cx:X(fu.x),cy,r:14,fill:"transparent"},g);shape(g,CIRC(X(fu.x),cy,7,9),{fill:"#fff",sw:2,amp:.5});
  CAP(g,X(fu.x),cy+(i%2?28:-15),fu.when.replace(", 2026",""),{"text-anchor":i===0&&q.future.length>1?"end":"middle",fill:C.ink});
  g.onmouseenter=g.onclick=()=>showTip(X(fu.x),cy,`<b>${fu.when} · ${fu.sure}</b>${fu.what}`);g.onmouseleave=hideTip;});
 // annotations + dots
 const annG=el("g",{},s),evG=el("g",{},s);
 const anns=(q.ann||[]).map(a=>{const e=q.ev[a.i],cx=X(e.x),cy=Y(e.est),ty=Y(a.y),below=ty>cy;const g=el("g",{opacity:0},annG);
  const y1=below?cy+9:cy-9,y2=below?ty-15:ty+5;rp(g,[[cx,y1],[cx+(a.a==="end"?-4:4),(y1+y2)/2],[cx,y2]],{amp:.4,step:20},{stroke:C.ink,"stroke-width":1.3});
  halo(txt(g,cx+(a.a==="end"?-6:6),ty,a.t,{"text-anchor":a.a,"font-size":14,"font-weight":500}));return {i:a.i,g};});
 const dots=q.ev.map((e,i)=>{const g=el("g",{class:"ev",opacity:0},evG);const cx=X(e.x),cy=Y(e.est);el("circle",{cx,cy,r:13,fill:"transparent"},g);const d=shape(g,CIRC(cx,cy,6.5,9),{fill:C.blue,stroke:"#fff",sw:2.2,amp:.4});
  const prev=i?q.ev[i-1].est:e.est,dd=e.est-prev;g.onmouseenter=g.onclick=()=>{showTip(cx,cy,`<b>${e.when} · ${i?(dd>0?"+":"")+dd+" to ":""}${e.est}%</b>${e.why}`);markLog(i);};g.onmouseleave=hideTip;return {g,cx,cy,e,i};});
 // the big numbers live at the end of their lines
 const big=NUM(s,0,0,"50%",q.replay?78:74,C.blue,{opacity:0,id:"rnum","font-weight":700});halo(big,"#fff",6);
 const bigc=CAP(s,0,0,"our estimate",{opacity:0,fill:C.blue,"font-size":13.5});
 const cr=NUM(s,0,0,"",30,C.crowd,{opacity:0,id:"cnum"});halo(cr,"#fff",5);const crl=CAP(s,0,0,"what people here believe",{opacity:0,fill:C.crowd});const crl2=txt(s,0,0,"example votes",{opacity:0,fill:C.crowd,"font-size":12.5,"font-style":"italic"});
 [bigc,crl,crl2].forEach(t=>halo(t,"#fff",4));
 let stamp=null;if(q.call){stamp=el("g",{opacity:0},s);const sx=X(q.call.x)-400,sy=Y(64);shape(stamp,RECT(sx,sy,300,92),{stroke:C.joy,sw:3.4,amp:1.6,fill:"rgba(255,255,255,.92)"});
  NUM(stamp,sx+150,sy+48,q.call.s1,40,C.joy,{"text-anchor":"middle","font-weight":700,"letter-spacing":".04em"});txt(stamp,sx+150,sy+74,q.call.s2,{"text-anchor":"middle","font-size":14,"font-weight":600,fill:C.ink});}
 // log
 const log=$("#log");q.ev.forEach((e,i)=>{const prev=i?q.ev[i-1].est:null,d=prev===null?null:e.est-prev;const li=document.createElement("li");li.innerHTML=`<span class="d">${e.when}</span><span class="m ${d===null?"flat":d>0?"up":d<0?"down":"flat"}">${d===null?"start":(d>0?"+":"")+d}</span><span class="w">${e.why}</span>`;log.appendChild(li);});
 q.future.forEach(fu=>{const li=document.createElement("li");li.className="fut";li.dataset.f=1;li.innerHTML=`<span class="d">${fu.when}</span><span class="m flat">next</span><span class="w">${fu.what} <span class="tag">${fu.sure}</span></span>`;log.appendChild(li);});
 if(q.strip)buildStrip(q);
 CH={q,s,X,Y,cl,clE,dots,anns,f,fc,futG,exG,exLab,xEnd,big,bigc,cr,crl,crl2,stamp,yrT,ml,pw};}
function showTip(x,y,html){const box=$("#chartbox"),tip=$("#tip");const r=box.getBoundingClientRect(),sc=r.width/1200;tip.innerHTML=html;tip.classList.add("on");let L=x*sc+16,T=y*sc-24;if(L+310>r.width)L=x*sc-326;tip.style.left=Math.max(0,L)+"px";tip.style.top=Math.max(0,T)+"px";}
function hideTip(){$("#tip").classList.remove("on");}
function markLog(i){$$("#log li").forEach((tr,j)=>tr.classList.toggle("act",j===i));}
function placeNums(c,x,v,cv){const q=c.q;const px=q.replay?c.X(x)+16:Math.max(c.X(x)+16,c.X(q.today)+12);const yd=c.Y(v),yc=c.Y(cv);const above=cv<v;
 // estimate number goes on the side away from the crowd line
 let by=yd-16;
 [c.big,c.bigc,c.cr,c.crl,c.crl2].forEach(t=>t.setAttribute("opacity",1));
 c.big.setAttribute("x",px);c.big.setAttribute("y",by);c.bigc.setAttribute("x",px+4);c.bigc.setAttribute("y",q.replay?by-66:yd+22);
 let cy2=above?yc+34:Math.min(yc-14,by-70);if(q.replay)cy2=yc+44;c.cr.setAttribute("x",px);c.cr.setAttribute("y",cy2);c.crl.setAttribute("x",px+62);c.crl.setAttribute("y",cy2-12);c.crl2.setAttribute("x",px+62);c.crl2.setAttribute("y",cy2+4);
 c.big.textContent=Math.round(v)+"%";c.cr.textContent=Math.round(cv)+"%";}
async function playChart(q){const c=CH;const dur=(q.replay?9000:6500)*SPD;const landed=new Set();const trs=$$("#log li");
 await tween(dur,t=>{const x=c.xEnd*t;c.cl.set((c.X(x)+2)/1200);const v=c.f(x),cv=c.fc(x);placeNums(c,x,v,cv);if(c.yrT)c.yrT.textContent=Math.min(2026,Math.floor(q.yearFrom+x*29.5));
  c.dots.forEach(d=>{if(!landed.has(d.i)&&x>=d.e.x-0.002){landed.add(d.i);pop(d.g,0,380);const a=c.anns.find(a=>a.i===d.i);if(a)fadeIn(a.g,120,450);trs[d.i].classList.add("in");markLog(d.i);}});},t=>t);
 if(c.stamp){await sleep(250);stampIn(c.stamp);}
 fadeIn(c.futG,0,600);trs.forEach(tr=>{if(tr.dataset.f)tr.classList.add("in");});
 if(c.exG){await sleep(400);await c.clE.go(2000*SPD);fadeIn(c.exLab,0,600);}
 markLog(-1);}

/* ================= DIAGRAM (hand-inked, card-standard colours) ================= */
const NSTYLE={outcome:{fill:"#12A150",hatch:"hInk",stroke:"#0B6B35",text:"#fff"},tested:{fill:"#1F4FD8",hatch:"hInk",stroke:"#14348F",text:"#fff"},package:{fill:"#FFF0D6",hatch:"hCard",stroke:"#C07A10",text:"#7A4A00"},tied:{fill:"#FFF0D6",hatch:"hCard",stroke:"#C07A10",text:"#7A4A00"},bg:{fill:"#FFFFFF",stroke:"#8A94A6",text:"#2C3348"},worry:{fill:"#FFF6E8",stroke:"#C07A10",text:"#7A4A00",dash:"6 5"},prop:{fill:"#fff",stroke:C.grey,text:"#2C3348",dash:"7 6",italic:1}};
const ESTYLE={tested:{c:"#1F4FD8",w:4.5},tied:{c:"#C07A10",w:2.6,d:"9 7"},other:{c:"#5B6478",w:2},prop:{c:C.grey,w:1.8,d:"6 6"}};
let DG=null;
function clipToRect(cx,cy,tx,ty,n){const dx=tx-cx,dy=ty-cy;const hw=n.w/2+8,hh=n.h/2+8;const s=Math.min(hw/Math.abs(dx||1e-6),hh/Math.abs(dy||1e-6));return [cx+dx*s,cy+dy*s];}
function buildDiagram(q){const D=DIAG[q.diagram];const host=$("#dsvg");host.innerHTML="";const s=el("svg",{viewBox:`0 0 1000 ${D.h}`,class:"dd"},host);el("defs",{},s);
 const gT=el("g",{},s),gE=el("g",{},s),gN=el("g",{},s);const map={};const items={};
 if(D.tray){const t=D.tray;const g=el("g",{class:"dn"},gT);shape(g,RECT(t.x-t.w/2,t.y-20,t.w,t.h+20),{fill:"#F5F7FB",hatch:"hK2",stroke:C.grey3,sw:1.6,dash:"5 6"});const ws=t.cap.split(" ");let a="",b="";ws.forEach(w=>{if((a+" "+w).length<=44&&!b)a=(a+" "+w).trim();else b=(b+" "+w).trim();});CAP(g,t.x-t.w/2+12,t.y-4,a,{"font-size":11.5});if(b)CAP(g,t.x-t.w/2+12,t.y+10,b,{"font-size":11.5});items.tray=g;}
 D.nodes.forEach(n=>{map[n.id]=n;items[n.id]=drawNode(gN,n);});
 D.edges.forEach(e=>{items[e.id]=drawEdge(gE,map[e.f],map[e.t],e.type,e.id);});
 Object.values(items).forEach(g=>g.classList.add("hidden"));
 DG={q,D,s,gE,gN,map,items,props:[]};
 $("#dkey").innerHTML=[["#1F4FD8",4.5,"","The link we tested"],["#5B6478",2,"","Other causes"],["#C07A10",2.6,"9 7","Tied-together causes we can't separate"],[C.grey,1.8,"6 6","Proposed, waiting to be tested"]].map(([c,w,d,l])=>`<span><svg width="46" height="14" viewBox="0 0 46 14"><path d="M2,8 C14,5 30,10 44,6" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d}" fill="none" stroke-linecap="round"/></svg>${l}</span>`).join("");}
function drawNode(p,n){const st=NSTYLE[n.type];const g=el("g",{class:"dn","data-id":n.id},p);shape(g,RECT(n.x-n.w/2,n.y-n.h/2,n.w,n.h),{fill:st.fill,hatch:st.hatch,stroke:st.stroke,sw:2.2,dash:st.dash,amp:1.4,step:30});
 const lh=20,y0=n.y-(n.l.length-1)*lh/2+6;n.l.forEach((t,i)=>txt(g,n.x,y0+i*lh,t,{"text-anchor":"middle","font-size":16,"font-weight":st.italic?500:650,"font-style":st.italic?"italic":"normal",fill:st.text}));
 if(n.sub)CAP(g,n.x,n.y+n.h/2+17,n.sub,{"text-anchor":"middle","font-size":11.5});return g;}
function arrowPts(x1,y1,x2,y2){const a=Math.atan2(y2-y1,x2-x1),L=14;return [[x2-L*Math.cos(a-.45),y2-L*Math.sin(a-.45)],[x2,y2],[x2-L*Math.cos(a+.45),y2-L*Math.sin(a+.45)]];}
function drawEdge(p,a,b,type,id){const st=ESTYLE[type];const [x1,y1]=clipToRect(a.x,a.y,b.x,b.y,a),[x2,y2]=clipToRect(b.x,b.y,a.x,a.y,b);const g=el("g",{class:"de","data-id":id},p);
 const mx=(x1+x2)/2+(y2-y1)*.04,my=(y1+y2)/2-(x2-x1)*.04;const l=rp(g,[[x1,y1],[mx,my],[x2,y2]],{amp:1,step:40,pin:true},{stroke:st.c,"stroke-width":st.w});if(st.d)l.setAttribute("stroke-dasharray",st.d);else l.classList.add("dr");
 const h=rp(g,arrowPts(mx,my,x2,y2),{amp:.5,step:40},{stroke:st.c,"stroke-width":Math.max(2.2,st.w*.8)});
 if(type==="tested"){halo(txt(g,mx+10,my-14,"the link we tested",{"font-size":13.5,"font-style":"italic","font-weight":600,fill:"#1F4FD8"}));}
 return g;}
async function playDiagram(q){const D=DG.D;const cap=$("#dcap");$("#dplay").disabled=true;const n=D.steps.length;
 Object.entries(DG.items).forEach(([k,g])=>{if(!k.startsWith("p_")&&!k.startsWith("pe_")){g.classList.add("hidden");g.classList.remove("dim","glow");}});
 for(let i=0;i<n;i++){const st=D.steps[i];(st.show||[]).forEach(id=>{const g=DG.items[id];if(!g)return;g.classList.remove("hidden");if(g.classList.contains("de"))drawAll(g,700);else pop(g,0,420);});
  if(i===0&&DG.items.tray&&D.steps.some(s=>(s.show||[]).includes("tray"))){} 
  (st.dim||[]).forEach(id=>DG.items[id]&&DG.items[id].classList.add("dim"));$$(".de").forEach(g=>g.classList.remove("glow"));if(st.glow)DG.items[st.glow].classList.add("glow");
  cap.innerHTML=`<span class="stepn">${i+1}/${n}</span><span>${st.cap}</span>`;cap.animate([{opacity:0},{opacity:1}],{duration:400,easing:"ease-out"});await sleep(DIAG_STEP);}
 $("#dplay").disabled=false;$("#dplay").textContent="▶ Play again";}
function addProposal(q,txt0){const D=DG.D;const i=DG.props.length;if(i>=D.propSlots.length){alert("Thanks! We keep up to four new ideas per picture in this prototype.");return;}const [x,y]=D.propSlots[i];
 const words=txt0.split(" ");let l1="",l2="";words.forEach(w=>{if((l1+" "+w).trim().length<=18&&!l2)l1=(l1+" "+w).trim();else l2=(l2+" "+w).trim();});
 const n={id:"p_"+i,type:"prop",x,y,w:200,h:l2?56:44,l:l2?[l1,l2]:[l1],sub:"proposed, waiting to be tested"};
 const ge=drawEdge(DG.gE,n,DG.map.out,"prop","pe_"+i);const gn=drawNode(DG.gN,n);DG.items[n.id]=gn;DG.items["pe_"+i]=ge;DG.props.push(n);
 DG.items.out.classList.remove("hidden");pop(gn,0,500);fadeIn(ge,200,700);
 $("#diag").scrollIntoView({behavior:"smooth",block:"center"});
 const li=document.createElement("li");li.innerHTML=`${txt0}<small>Suggested by you · proposed, waiting to be tested</small>`;$("#plist").appendChild(li);}

/* ================= DEMO CURSOR ================= */
async function demoClick(sel,wait=500){const e=typeof sel==="string"?$(sel):sel;if(!e)return;e.scrollIntoView({behavior:"smooth",block:"center"});await sleep(650);const r=e.getBoundingClientRect();const c=$("#cursor");c.style.display="block";c.style.left=(r.left+Math.min(r.width/2,90))+"px";c.style.top=(r.top+r.height/2)+"px";await sleep(600);c.classList.remove("click");void c.offsetWidth;c.classList.add("click");e.dispatchEvent(new MouseEvent("mouseenter"));await sleep(150);e.click();setTimeout(()=>{c.style.display='none';},1400);await sleep(wait);}
async function demoType(sel,t){const e=$(sel);e.focus();for(const ch of t){e.value+=ch;await sleep(45);}}
async function demoHover(e2){const r=e2.getBoundingClientRect();const c=$("#cursor");c.style.display="block";c.style.left=(r.left+r.width/2)+"px";c.style.top=(r.top+r.height/2)+"px";await sleep(600);e2.dispatchEvent(new MouseEvent("mouseenter"));}
window.DEMO={openQ,goHub,demoClick,demoType,demoHover,setStep:v=>DIAG_STEP=v,setSpeed:v=>SPD=v,playDiagram:()=>playDiagram(CUR)};
document.addEventListener("DOMContentLoaded",()=>{if($("#hub")){initDefs();buildHub();animateHub();}});
/* ================= INFOGRAPHIC CHARTS ================= */
const INS_RUN={};
function insHTML(q){if(q.id==="families")return `
 <section class="ins ins-price" id="ins-price"><div class="itx"><div class="kick">The biggest number in that choice</div><h3>A house, not a tax bill.</h3><p>A typical house on the island costs <b>$811,000</b>. In Laval it costs <b>$630,000</b>. That is <b class="w">$181,000</b> less.</p><p>The hike is <b>$341 a year</b> for the average home. That is 0.2% of the gap.</p><p class="small">Bars are drawn to scale. At this scale the $341 would be less than one pixel tall, so we draw it as a coin.</p></div><div class="iart" id="insb-price"></div></section>
 <section class="ins ins-jar" id="ins-dots"><div class="iart" id="insb-dots"></div><div class="itx"><div class="kick">Picture it as one jar of people</div><h3>About 1 in 100 leaves, every year.</h3><p>Fill a jar with everyone living in Montréal. Each year, a little more than 1 in 100 more people leave for another region than arrive. That has gone on for 25 years, long before the hike.</p><p><b>How many of those does the hike add?</b> We see none yet. So we draw none, rather than guess.</p><p class="small">Institut de la statistique du Québec, 2024-25: net rate -1.28% (50,922 left, 27,158 arrived). People, not households, and all ages. Jar filled to scale.</p></div></section>`;
 if(q.id==="daycare")return `
 <section class="ins ins-moms" id="ins-dots"><div class="kick">Picture it as 20 moms</div><div class="iart" id="insb-dots"></div><div class="cols"><p>Take Québec moms with a child under 6. Here 20 moms stand for 100. <b>One lights up: about 5 extra moms in 100 had a job</b>, because of the plan. Our best count. Fair range: 3 to 7.</p><p>The other 19 are not part of the effect. Some had a job, some did not. That would be the same without $5 daycare. Full-day kindergarten came in the same year, so it shares the credit.</p><p class="small">Source: our comparison of Québec with the rest of Canada, Statistics Canada table 14-10-0120-01. Moms whose youngest child is under 6. About 5 is the simple count, 2 to 5 when we check harder.</p></div></section>
 <section class="ins ins-ghost" id="ins-ghost"><div class="ihd"><div class="kick">What would have happened?</div><h3>The gap between the two lines is the effect.</h3><p>The grey dotted line is Québec if it had moved like the rest of Canada.</p></div><div class="iart" id="insb-ghost"></div><p class="chartnote">Share of moms with a child under 6 who have a job. Grey dotted: the rest of Canada's line, moved down by 2.3 points, the average gap before 1997. Hatched: the gap between what happened and what the grey line says would have happened. Faint hatching after 2005: the gap keeps growing, but other changes muddy it. Source: Statistics Canada, Labour Force Survey, table 14-10-0120-01.</p></section>
 <section class="ins ins-lineup" id="ins-lineup"><div class="iart" id="insb-lineup"></div><div class="itx"><div class="kick">A fair test: the lineup</div><h3>Does Québec stand out?</h3><p>We pretended every other province got $5 daycare in 1997 and measured its "effect" the same way. If Québec is special, it should stand out.</p><p class="lineupnote">It does not stand out much. Québec is 4th of 10. New Brunswick, Prince Edward Island and Nova Scotia jumped more with no such program, and Newfoundland and Labrador was close. Part of Québec's gain may be catching up. That is why we say "fairly sure, not totally sure."</p><p class="small">Each line is a pretend test: how much a province's gap with the other provinces (leaving out Québec) grew, comparing 1985 to 1996 with 2000 to 2005. Only Québec really got $5 daycare. Source: our calculation from Statistics Canada table 14-10-0120-01.</p></div></section>`;
 return "";}
function initIns(q){const T=q.id==="families"?[["price",buildPrice],["dots",buildJar]]:q.id==="daycare"?[["dots",buildMoms],["ghost",buildGhost],["lineup",buildLineup]]:[];
 T.forEach(([k,fn])=>{const host=$("#insb-"+k);if(!host)return;const run=fn(host,q);INS_RUN[k]=run;onSeen(host,()=>setTimeout(run,250),.5);});}

/* families: house price tags vs a tiny coin */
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

/* families: jar of people, a thin slice leaves */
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
let iJarRun=null;

/* daycare: 20 moms, one lights up */
function buildMoms(host,q){const W=1180,H=300;const s=svgBox(host,W,H);const sp=58,x0=40,y0=24,rowH=128;const moms=[];const LIT=9;
 for(let i=0;i<20;i++){const r=Math.floor(i/10),c=i%10;const g=el("g",{opacity:0},s);iPerson(g,x0+c*sp+24,y0+r*rowH,1.1,i*7+3);moms.push(g);}
 const lit=el("g",{opacity:0},s);const r=Math.floor(LIT/10),c=LIT%10;iPerson(lit,x0+c*sp+24,y0+r*rowH,1.1,LIT*7+3,{lit:true});
 const ring=el("g",{opacity:0},s);shape(ring,CIRC(x0+c*sp+30,y0+r*rowH+44,52,12),{stroke:C.joy,sw:2.6,amp:2});
 const nx=660;const lead=el("g",{opacity:0},s);rp(lead,[[x0+c*sp+84,y0+r*rowH+30],[nx-30,120]],{amp:.6},{stroke:C.joy,"stroke-width":1.6});
 const pre=CAP(s,nx+4,40,"about",{opacity:0,fill:C.joy,"font-size":22});const n5=NUM(s,nx,170,"5",140,C.joy,{opacity:0,"font-weight":700});const n100=NUM(s,nx+84,170,"in 100",58,C.joy,{opacity:0});
 const nc=CAP(s,nx+4,198,"extra moms had a job, because of the plan",{opacity:0,fill:C.ink,"font-size":15});const nr=CAP(s,nx+4,220,"fair range: 3 to 7 in 100 · 20 moms stand for 100",{opacity:0});
 return async()=>{for(let i=0;i<20;i++){pop(moms[i],0,380);await sleep(70*SPD+25);}await sleep(500*SPD);
  moms[LIT].animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});pop(lit,0,520);fadeIn(ring,100,200);drawAll(ring,600,100);await sleep(500);fadeIn(lead,0,300);drawAll(lead,500);
  fadeIn(pre,200);await stampIn(n5,250).catch(()=>{});n5.getAnimations().forEach(a=>a.cancel());n5.setAttribute("opacity",1);fadeIn(n100,0,300);fadeIn(nc,200);fadeIn(nr,400);};}

/* daycare: ghost line */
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

/* daycare: lineup of provinces */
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

/* real data strip */
function buildStrip(q){if(q.strip.kind==="bars")return buildBars(q);const box=$("#strip");const W=1200,H=190,ml=48,mr=60;const s=svgBox(box,W,H);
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
const STRIPG=[];

/* fact check: inflation */
function buildFact(q,d){d.innerHTML=`${head(q,'<div class="kick" style="margin-top:6px">Fact check, not cause and effect</div>')}
 <section class="fact"><div class="ftx"><p class="lead">This is a plain fact, not a cause and effect question. Nothing has to be ruled out. We just divide. So it gets a check, not a line.</p>
  <p><b>9.8 is about 2.9 times 3.4.</b> So "three times inflation" was close to true for the first plan.</p><p><b>After the cut, 6.5 is about 1.9 times.</b> Now it is about twice inflation.</p><p>The broken promise part is true either way: the mayor had promised hikes at inflation.</p>
  <p class="small">Inflation figure as reported by La Presse (about 3.4% in Québec in October 2026). Worth checking against Statistics Canada before publishing.</p></div>
  <div class="fart" id="fart"></div></section>
 <div class="srcs"><b>Sources</b> ${["lpplus","rc24","rc4","city4"].map(srcLink).join(" · ")}</div>`;
 
 const s=svgBox($("#fart"),700,420);const u=44;const x0=20;
 const rows=[[3.4,"inflation in Québec (October)",C.grey,"hK",""],[9.8,"first plan, homes",C.warm,"hW","2.9×"],[6.5,"new plan, homes",C.blue,"hB","1.9×"]];
 const parts=rows.map(([v,l,c,h,m],i)=>{const y=40+i*130,w=v*u;const g=el("g",{opacity:0},s);const cp=sweepClip(s,x0-4,y-4,w+8,60);const gf=el("g",{"clip-path":cp.url},g);
  shape(gf,RECT(x0,y,w,52),{fill:"#fff",hatch:h,stroke:c,sw:2.4,amp:1,step:30});
  if(i>0){for(let k=1;k*3.4<v;k++)rp(gf,[[x0+k*3.4*u,y-8],[x0+k*3.4*u,y+60]],{amp:.4},{stroke:C.ink,"stroke-width":1.6,"stroke-dasharray":"3 4"});}
  CAP(g,x0,y-12,l,{fill:C.ink,"font-size":14});const n=NUM(g,x0+w+14,y+42,v+"%",40,c===C.grey?C.ink:c,{"font-weight":700});
  let mm=null;if(m){mm=NUM(g,x0+w+116,y+42,m,40,c,{opacity:0,"font-weight":700});CAP(g,x0+w+120,y+64,"inflation",{fill:c});}
  return {g,cp,mm};});
 CAP(s,x0,410,"dashed marks: one inflation (3.4%) each",{});
 (async()=>{await sleep(300);for(const p of parts){fadeIn(p.g,0,200);await p.cp.go(900);if(p.mm)pop(p.mm);await sleep(200);}})();}
