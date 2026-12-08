/* check "pwhl-girls", brought in by build.py. Wrapped so its names cannot clash with the site. */
(function(){

const STILL=location.search.includes("still")||matchMedia("(prefers-reduced-motion: reduce)").matches;
initDefs();
const R={"years": ["2019-20", "2021-22", "2022-23", "2023-24", "2024-25"], "by_group": {"Québec": [4840, 4677, 5690, 6075, 6664], "Ontario": [34334, 28474, 30121, 35450, 37303], "British Columbia": [5708, 5629, 6005, 6435, 6940], "Alberta": [7165, 7333, 8080, 8618, 8703], "Sask. + Man.": [7713, 7613, 8554, 9000, 9561], "Atlantic (4 provinces)": [6193, 8225, 8674, 8901, 9156]}, "team": [39174, 33151, 35811, 41525, 43967], "noteam": [26779, 28800, 31313, 32954, 34360], "noteam_ex_atlantic": [20586, 20575, 22639, 24053, 25204], "index_2022_23": {"team": [109.4, 92.6, 100.0, 116.0, 122.8], "noteam": [85.5, 92.0, 100.0, 105.2, 109.7]}, "growth_21_22_to_22_23": {"team": 8.0, "noteam": 8.7}, "growth_22_23_to_23_24": {"team": 16.0, "noteam": 5.2}, "growth_23_24_to_24_25": {"team": 5.9, "noteam": 4.3}, "growth_22_23_to_24_25": {"team": 22.8, "noteam": 9.7, "by_group": {"Québec": 17.1, "Ontario": 23.8, "British Columbia": 15.6, "Alberta": 7.7, "Sask. + Man.": 11.8, "Atlantic (4 provinces)": 5.6}}, "gap_points": 13.0, "extra_girls_if_team_grew_like_noteam": 4671, "vs_2019_20": {"Québec": 37.7, "Ontario": 8.6, "British Columbia": 21.6, "Alberta": 21.5, "Sask. + Man.": 24.0, "Atlantic (4 provinces)": 47.8, "no-team ex Atlantic (BC, AB, SK, MB)": 22.4}, "drop_19_20_to_21_22": {"team": -15.4, "noteam_ex_atlantic": -0.1, "atlantic": 32.8}, "quebec_vs_noteam_22_23_to_24_25": 7.4, "national_female_all_players": {"2008-09": 85308, "2009-10": 85624, "2010-11": 85827, "2011-12": 86675, "2012-13": 87230, "2013-14": 86612, "2014-15": 87494, "2015-16": 86925, "2016-17": 88541, "2017-18": 83711, "2018-19": 102959, "2019-20": 101879, "2021-22": 88141, "2022-23": 96217, "2023-24": 108313, "2024-25": 114758}, "national_growth": {"21-22_to_22-23": 9.2, "22-23_to_23-24": 12.6, "23-24_to_24-25": 6.0, "21-22_to_24-25": 30.2}};
const BLUE=C.blue, SLATE="#5B6478", INK=C.ink;

/* ---------- hero doodle: stick and puck ---------- */
(function(){const host=$("#heroart");const s=svgBox(host,420,300);
 shape(s,[[10,236],[410,236],[400,288],[22,288]],{fill:"#EAF1FF",hatch:"hBl",stroke:C.grey2,sw:1.6});
 rp(s,[[40,264],[380,264]],{amp:1.2},{stroke:C.grey2,"stroke-width":1.4,"stroke-dasharray":"8 8"});
 // stick: shaft then blade, resting on the ice
 shape(s,[[268,14],[290,18],[342,214],[322,220]],{fill:"#F1D58A",hatch:"hCard",sw:2.4});
 shape(s,[[268,14],[290,18],[294,34],[272,30]],{fill:C.blue,sw:2});
 shape(s,[[322,220],[342,214],[352,216],[404,218],[406,246],[316,246]],{fill:"#F1D58A",hatch:"hCard",sw:2.4});
 // puck: a short cylinder
 const px=150,py=236;
 shape(s,[[px-34,py-18],[px+34,py-18],[px+34,py],[px-34,py]],{fill:"#2B3350",hatch:"hInk",sw:2.2,amp:.6});
 shape(s,CIRC(px,py,34,14,0,180).concat([[px-34,py]]),{fill:"#2B3350",sw:0,stroke:null});
 shape(s,CIRC(px,py-18,34,16).map(([x,y])=>[x,py-18+(y-(py-18))*.3]),{fill:"#3A4468",sw:2.2,amp:.5});
 // speed marks
 [[196,216,236,208],[206,230,240,226]].forEach(([a,b,c,d])=>rp(s,[[a,b],[c,d]],{amp:.6},{stroke:C.joy,"stroke-width":3}));
 NUM(s,16,60,"3 teams",36,C.blue);CAP(s,18,84,"in Canada at launch",{"font-size":13});
 NUM(s,16,150,"1 in 3",36,C.joy);CAP(s,18,174,"more girls signed up",{"font-size":13});
})();

/* ---------- estimate meter ---------- */
(function(){const host=$("#meterart");const W=1000,H=70;const s=svgBox(host,W,H);
 const x0=20,x1=980,x=p=>x0+(x1-x0)*p/100;
 shape(s,RECT(x0,22,x1-x0,20),{fill:"#F3F5F9",stroke:C.grey2,sw:1.6});
 shape(s,RECT(x(10),22,x(90)-x(10),20),{fill:null,hatch:"hK",stroke:null});
 [10,90].forEach(p=>{rp(s,[[x(p),14],[x(p),50]],{amp:.4},{"stroke-width":2.2});});
 CAP(s,x(10),64,"10%: we call it no",{"text-anchor":"middle","font-size":12});CAP(s,x(90),64,"90%: we call it yes",{"text-anchor":"middle","font-size":12});
 CAP(s,x0,64,"No",{"font-size":12});CAP(s,x1,64,"Yes",{"text-anchor":"end","font-size":12});
 shape(s,CIRC(x(55),32,13,12),{fill:C.blue,sw:2.4,amp:.6});
 NUM(s,x(55)+22,38,"55%",22,C.blue);
})();

/* ---------- chart helpers ---------- */
function ticks(s,x0,x1,y,vals,fmt,pos){vals.forEach(v=>{const p=pos(v);rp(s,[[x0,p],[x1,p]],{amp:.7},{stroke:C.grey3,"stroke-width":1.4,"stroke-dasharray":"2 7"});NUM(s,x0-12,p+5,fmt(v),15,C.grey,{"text-anchor":"end","font-weight":500});});}
function dot(s,x,y,col,r=7,hollow=false){return shape(s,CIRC(x,y,r,10),{fill:hollow?"#fff":col,sw:2.2,stroke:col,amp:.5});}
function arrowHead(s,x,y,ang,col,size=12){const a=ang*Math.PI/180,b=a+2.65,c=a-2.65;el("path",{d:`M${x},${y} L${x+size*Math.cos(b)},${y+size*Math.sin(b)} L${x+size*Math.cos(c)},${y+size*Math.sin(c)}Z`,fill:col},s);}

/* ---------- chart 1: index lines ---------- */
(function(){const host=$("#chart1");const W=1000,H=470;const s=svgBox(host,W,H);
 const xs=[110,320,530,740],lab=["2021-22","2022-23","2023-24","2024-25"];
 const y0=70,y1=380,lo=88,hi=126,py=v=>y1-(v-lo)/(hi-lo)*(y1-y0);
 ticks(s,70,860,0,[90,100,110,120],v=>v,py);
 // after-league zone
 shape(s,RECT(425,y0-20,435,y1-y0+20),{fill:null,hatch:"hZoneG",stroke:null});
 rp(s,[[425,y0-26],[425,y1+6]],{amp:.8},{stroke:C.joy,"stroke-width":2.4,"stroke-dasharray":"7 6"});
 CAP(s,436,y0-34,"League announced Jun 2023",{fill:C.joy,"font-size":13.5});
 CAP(s,436,y0-18,"First game Jan 1, 2024",{fill:C.joy,"font-size":13.5});
 CAP(s,300,y0+6,"Before the league",{"text-anchor":"end","font-size":13.5,fill:C.grey});
 const T=R.index_2022_23.team.slice(1),N=R.index_2022_23.noteam.slice(1);
 const tp=T.map((v,i)=>[xs[i],py(v)]),np=N.map((v,i)=>[xs[i],py(v)]);
 const l2=rp(s,np,{amp:1.5,step:30},{stroke:SLATE,"stroke-width":4.2});
 const l1=rp(s,tp,{amp:1.5,step:30},{stroke:BLUE,"stroke-width":5});
 np.forEach(p=>dot(s,p[0],p[1],SLATE,7));tp.forEach(p=>dot(s,p[0],p[1],BLUE,8));
 lab.forEach((l,i)=>NUM(s,xs[i],y1+36,l,18,C.ink,{"text-anchor":"middle","font-weight":500}));
 // end labels
 NUM(s,xs[3]+30,py(T[3])+10,Math.round(T[3]),38,BLUE);CAP(s,xs[3]+30,py(T[3])+30,"Team provinces",{fill:BLUE,"font-size":13.5});
 NUM(s,xs[3]+30,py(N[3])+14,Math.round(N[3]),38,SLATE);CAP(s,xs[3]+30,py(N[3])+34,"Other provinces",{fill:SLATE,"font-size":13.5});
 // gap bracket
 const gx=xs[3]-26;rp(s,[[gx,py(T[3])+3],[gx,py(N[3])-3]],{amp:.5},{stroke:C.warm,"stroke-width":2.6});
 rp(s,[[gx-6,py(T[3])+3],[gx+6,py(T[3])+3]],{amp:.3},{stroke:C.warm,"stroke-width":2.6});rp(s,[[gx-6,py(N[3])-3],[gx+6,py(N[3])-3]],{amp:.3},{stroke:C.warm,"stroke-width":2.6});
 const my=(py(T[3])+py(N[3]))/2;NUM(s,gx+14,my-2,"13 more",20,C.warm);NUM(s,gx+14,my+20,"girls per 100",20,C.warm);
 // same-pace tag
 txt(s,70,py(107),"Same pace before the league: +8% and +9%",{"font-size":14.5,fill:C.grey,"font-style":"italic"});
 if(!STILL){const c=sweepClip(s,0,0,W,H);[l1,l2].forEach(p=>p.setAttribute("clip-path",c.url));onSeen(host,()=>c.go(1400),.3);}
})();

/* ---------- chart 2: province bars ---------- */
(function(){const host=$("#chart2");const W=1000,H=440;const s=svgBox(host,W,H);
 const g=R.growth_22_23_to_24_25.by_group;
 const rows=[["Ontario",g["Ontario"],1,"Toronto and Ottawa"],["Québec",g["Québec"],1,"Montréal"],["British Columbia",g["British Columbia"],0,"no team until fall 2025"],["Sask. + Man.",g["Sask. + Man."],0,"two provinces"],["Alberta",g["Alberta"],0,"one neutral game in Edmonton"],["Atlantic provinces",g["Atlantic (4 provinces)"],0,"four provinces"]];
 const x0=300,sc=26,y0=40,rh=58;
 rows.forEach((r,i)=>{const y=y0+i*rh,w=r[1]*sc;
  NUM(s,x0-20,y+22,r[0],22,C.ink,{"text-anchor":"end","font-weight":500});CAP(s,x0-20,y+40,r[3],{"text-anchor":"end","font-size":12});
  shape(s,RECT(x0,y,w,38),{fill:r[2]?"#DCE6FF":"#EEF0F5",hatch:r[2]?"hB":"hK",stroke:r[2]?BLUE:SLATE,sw:2.4});
  NUM(s,x0+w+12,y+29,"+"+Math.round(r[1])+"%",28,r[2]?BLUE:SLATE);});
 rp(s,[[x0,y0-14],[x0,y0+rows.length*rh]],{amp:.6},{stroke:C.ink,"stroke-width":2.4});
 // average line of other provinces
 const ax=x0+R.growth_22_23_to_24_25.noteam*sc;rp(s,[[ax,y0-14],[ax,y0+rows.length*rh-6]],{amp:.8},{stroke:C.warm,"stroke-width":2,"stroke-dasharray":"6 6"});
 const a=CAP(s,ax+8,y0-20,"All other provinces: +10%",{fill:C.warm,"font-size":13});
 // BC callout
 const by=y0+2*rh+27;
 txt(s,820,by-6,"No team, still grew",{"font-size":15.5,fill:C.warm,"font-weight":700});txt(s,820,by+14,"almost like Québec",{"font-size":15.5,fill:C.warm,"font-weight":700});
 // legend
 shape(s,RECT(x0,H-34,26,18),{fill:"#DCE6FF",hatch:"hB",stroke:BLUE,sw:2});txt(s,x0+36,H-20,"Province with a team",{"font-size":15,fill:C.ink});
 shape(s,RECT(x0+240,H-34,26,18),{fill:"#EEF0F5",hatch:"hK",stroke:SLATE,sw:2});txt(s,x0+276,H-20,"Province without a team",{"font-size":15,fill:C.ink});
})();

/* ---------- chart 3: long view ---------- */
(function(){const host=$("#chart3");const W=1000,H=430;const s=svgBox(host,W,H);
 const seasons=["2008-09","2009-10","2010-11","2011-12","2012-13","2013-14","2014-15","2015-16","2016-17","2017-18","2018-19","2019-20","2020-21","2021-22","2022-23","2023-24","2024-25","2025-26"];
 const N=R.national_female_all_players;const xa=84,xb=940;const px=i=>xa+(xb-xa)*i/(seasons.length-1);
 const y0=60,y1=370,lo=70000,hi=125000,py=v=>y1-(v-lo)/(hi-lo)*(y1-y0);
 ticks(s,60,960,0,[80000,100000,120000],v=>(v/1000)+"k",py);
 const pts=(from,to)=>{const o=[];for(let i=from;i<=to;i++){const v=N[seasons[i]];if(v)o.push([px(i),py(v)]);}return o;};
 // league + olympics markers
 const xl=px(15)-8;rp(s,[[xl,y0-20],[xl,y1+6]],{amp:.8},{stroke:C.joy,"stroke-width":2.4,"stroke-dasharray":"7 6"});
 CAP(s,xl-8,y0-26,"League first game, Jan 2024",{fill:C.joy,"text-anchor":"end","font-size":13});
 const xo=px(13)-8;rp(s,[[xo,y0+4],[xo,y1+6]],{amp:.8},{stroke:C.gold,"stroke-width":2.2,"stroke-dasharray":"5 6"});
 CAP(s,xo-8,y0+8,"Olympics, Feb 2022",{fill:C.gold,"text-anchor":"end","font-size":13});
 // flat decade band
 shape(s,RECT(px(0)-8,py(90000),px(9)-px(0)+16,py(80000)-py(90000)),{fill:null,hatch:"hK",stroke:null});
 // lines
 const a=rp(s,pts(0,9),{amp:1.2,step:26},{stroke:SLATE,"stroke-width":4});
 const b=rp(s,pts(10,11),{amp:1,step:26},{stroke:SLATE,"stroke-width":4});
 const c=rp(s,pts(13,16),{amp:1.2,step:26},{stroke:BLUE,"stroke-width":5});
 rp(s,[[px(9),py(N["2017-18"])],[px(10),py(N["2018-19"])]],{amp:.6},{stroke:C.warm,"stroke-width":3,"stroke-dasharray":"3 7"});
 rp(s,[[px(11),py(N["2019-20"])],[px(13),py(N["2021-22"])]],{amp:.6},{stroke:C.grey2,"stroke-width":3,"stroke-dasharray":"3 8"});
 rp(s,[[px(16),py(N["2024-25"])],[px(17),py(121000)]],{amp:.6},{stroke:BLUE,"stroke-width":3.4,"stroke-dasharray":"7 6"});
 [0,1,2,3,4,5,6,7,8,9,10,11].forEach(i=>dot(s,px(i),py(N[seasons[i]]),SLATE,4.5));
 [13,14,15,16].forEach(i=>dot(s,px(i),py(N[seasons[i]]),BLUE,6.5));
 dot(s,px(17),py(121000),BLUE,7,true);
 // labels
 seasons.forEach((l,i)=>{if([0,5,9,10,11,13,14,15,16,17].includes(i)){NUM(s,px(i),y1+34,l.slice(2),14.5,C.grey,{"text-anchor":"middle","font-weight":500});}});
 halo(NUM(s,px(13)-4,py(N["2021-22"])+34,"88,141",20,BLUE,{"text-anchor":"middle"}));
 halo(NUM(s,px(14)+8,py(N["2022-23"])+34,"96,217",20,BLUE,{"text-anchor":"start"}));
 halo(NUM(s,px(16)+4,py(N["2024-25"])+36,"114,758",20,BLUE,{"text-anchor":"middle"}));
 NUM(s,px(17)+8,py(121000)-16,"121,000+",20,BLUE,{"text-anchor":"end"});
 CAP(s,px(17)+6,py(121000)+30,"news release",{"text-anchor":"end","font-size":11.5});
 NUM(s,px(10),py(N["2018-19"])-18,"102,959",18,SLATE,{"text-anchor":"middle"});
 // notes
 txt(s,px(0),py(90000)-12,"About 85,000 for ten years",{"font-size":15,fill:C.grey,"font-style":"italic"});
 txt(s,px(9.5),py(97000),"Counting change: about 16,000",{"text-anchor":"end","font-size":13.5,fill:C.warm,"font-weight":600});
 txt(s,px(9.5),py(97000)+17,"players added, not new girls",{"text-anchor":"end","font-size":13.5,fill:C.warm,"font-weight":600});
 txt(s,px(12),py(76000),"2020-21: no split by gender",{"text-anchor":"middle","font-size":13,fill:C.grey,"font-style":"italic"});
 CAP(s,60,y0-34,"Girls and women signed up, Canada, all ages",{"font-size":13.5});
 if(!STILL){const cl=sweepClip(s,0,0,W,H);[a,b,c].forEach(p=>p.setAttribute("clip-path",cl.url));onSeen(host,()=>cl.go(1500),.3);}
})();

/* ---------- causal diagram ---------- */
(function(){const host=$("#dag");const W=1100,H=620;const s=svgBox(host,W,H);
 const GOLD="#C07A10";
 function node(x,y,w,h,lines,type,size=17){const g=el("g",{},s);
  const st={out:{fill:"#12A150",stroke:null,col:"#fff",bold:700},test:{fill:"#1F4FD8",stroke:null,col:"#fff",bold:700},pkg:{fill:"#FFF0D6",stroke:GOLD,col:"#7A4A00",bold:600},bg:{fill:"#fff",stroke:"#8A94A6",col:"#2C3348",bold:600},left:{fill:"#FFF6E8",stroke:GOLD,col:"#7A4A00",bold:600,dash:"7 5"}}[type];
  shape(g,RECT(x,y,w,h),Object.assign({fill:st.fill,stroke:st.stroke,sw:2.2,amp:1.1},st.dash?{dash:st.dash}:{}));
  const n=lines.length,lh=size*1.25,y0=y+h/2-(n-1)*lh/2+size*.33;
  lines.forEach((l,i)=>txt(g,x+w/2,y0+i*lh,l,{"text-anchor":"middle","font-size":size,"font-weight":st.bold,fill:st.col}));return g;}
 function arrow(pts,{col=SLATE,w=2,dash=null,head=12}={}){
  const last=pts[pts.length-1],prev=pts[pts.length-2];const ang=Math.atan2(last[1]-prev[1],last[0]-prev[0]);
  const end=[last[0]-Math.cos(ang)*head*.8,last[1]-Math.sin(ang)*head*.8];
  const p=rp(s,pts.slice(0,-1).concat([end]),{amp:.7,step:40},{stroke:col,"stroke-width":w,"stroke-dasharray":dash||"none"});
  arrowHead(s,last[0],last[1],ang*180/Math.PI,col,head);return p;}
 // tray (background causes)
 shape(s,RECT(655,418,250,186),{fill:"#F5F7FB",stroke:"#D0D6E2",sw:1.6,amp:1});
 CAP(s,670,440,"Hits every province",{"font-size":14,fill:C.grey});
 node(670,452,220,40,["Olympic hockey"],"bg",18);node(670,500,220,40,["Cost of hockey"],"bg",18);node(670,548,220,40,["Pandemic bounce-back"],"bg",17);
 // main nodes
 node(40,215,250,80,["Pro women's","hockey league"],"test",20);
 node(790,215,270,80,["Girls signed","up for hockey"],"out",20);
 node(385,20,280,66,["Big hockey cities"],"bg",21);
 node(385,116,280,72,["Girls' hockey boom","already under way"],"bg",21);
 node(40,430,250,84,["The big push for","women's hockey"],"pkg",20);
 node(345,430,250,84,["More girls-only teams","and starter programs"],"pkg",20);
 node(930,418,150,138,["Deeper slump","in Québec","and Ontario"],"left",19);
 // arrows
 arrow([[290,255],[784,255]],{col:BLUE,w:5,head:18});
 arrow([[385,58],[150,212]]);arrow([[665,58],[860,212]]);
 arrow([[385,152],[245,212]]);arrow([[665,152],[805,212]]);
 arrow([[165,430],[165,299]],{col:GOLD,w:2.5,dash:"7 6"});
 arrow([[290,472],[341,472]],{col:GOLD,w:2.5,dash:"7 6"});
 arrow([[595,450],[838,299]],{col:GOLD,w:2.5,dash:"7 6"});
 arrow([[790,418],[900,299]]);
 arrow([[1005,418],[1005,299]],{col:SLATE,w:2});
})();

})();
