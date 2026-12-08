// New questions for the site. "est" = OUR judgement estimate. "crowd" and vote % = EXAMPLE (mock) numbers.
Object.assign(S,{
 rv:{t:"Gouvernement du Québec, About the Roulez vert program (updated Oct 22, 2026)",u:"https://www.quebec.ca/en/transports/electric-transportation/financial-assistance-electric-vehicle/about-roulez-vert-program"},
 izev:{t:"Transport Canada, Pause of the iZEV program, January 2025",u:"https://www.canada.ca/en/transport-canada/news/2025/01/pause-of-the-incentives-for-zero-emission-vehicles-program.html"},
 zev:{t:"Statistics Canada, table 20-10-0025-01, new vehicle registrations",u:"https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=2010002501"},
 nir:{t:"Environment and Climate Change Canada, greenhouse gas emissions indicator (National Inventory Report 2026, years 1990 to 2024)",u:"https://www.canada.ca/en/environment-climate-change/services/environmental-indicators/greenhouse-gas-emissions.html"},
 nirdata:{t:"National Inventory Report 2026, data file by province and sector",u:"https://data-donnees.az.ec.gc.ca/api/file?path=%2Fsubstances%2Fmonitor%2Fcanada-s-official-greenhouse-gas-inventory%2FB-Economic-Sector%2FGHG_Econ_Can_Prov_Terr.csv"},
 murray:{t:"Murray and Rivers 2015, Energy Policy 86: 674-683 (review of studies on BC's carbon tax)",u:"https://doi.org/10.1016/j.enpol.2015.08.011"},
 bcend:{t:"Government of BC, Carbon tax elimination (April 1, 2025)",u:"https://www2.gov.bc.ca/gov/content/taxes/sales-taxes/motor-fuel-carbon-tax/carbon-tax-elimination"},
 bclaw:{t:"BC Climate Change Accountability Act (40% below 2007 by 2030)",u:"https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/07042_01"},
 qc2035:{t:"Gouvernement du Québec, Jan 22, 2026: target of 37.5% below 1990 moved to 2035",u:"https://www.quebec.ca/nouvelles/actualites/details/cible-de-reduction-des-ges-quebec-maintient-une-cible-ambitieuse-mais-realiste-68116"},
 onplan:{t:"Made-in-Ontario Environment Plan, 2018 (30% below 2005 by 2030)",u:"https://ero.ontario.ca/public/2018-11/EnvironmentPlan.pdf"},
 nsact:{t:"Nova Scotia Environmental Goals and Climate Change Reduction Act (at least 53% below 2005 by 2030)",u:"https://nslegislature.ca/sites/default/files/legc/statutes/environmental%20goals%20and%20climate%20change%20reduction.pdf"},
 nbact:{t:"New Brunswick Climate Change Act (10.7 million tonnes by 2030)",u:"https://laws.gnb.ca/en/document/cs/2018-c.11/"},
 peiact:{t:"PEI Net-zero Carbon Act, SPEI 2020 c 90 (under 1.2 million tonnes by 2030)",u:"https://www.canlii.org/en/pe/laws/stat/spei-2020-c-90/latest/spei-2020-c-90.html"},
 nlplan:{t:"Government of Newfoundland and Labrador, June 30, 2025: climate plans 2025-2030 (30% below 2005 by 2030)",u:"https://www.gov.nl.ca/releases/2025/ecc-en/0630n03/"},
 canplan:{t:"Government of Canada, 2030 Emissions Reduction Plan (40% to 45% below 2005)",u:"https://www.canada.ca/en/services/environment/weather/climatechange/climate-plan/climate-plan-overview/emissions-reduction-2030.html"},
 hp:{t:"Statistics Canada, table 38-10-0286-01, main heating system of households",u:"https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3810028601"}
});
const T0=[{x:0,l:"Dec 6"},{x:FX([2027,1,1]),l:"2027"},{x:FX([2028,1,1]),l:"2028"},{x:FX([2029,1,1]),l:"2029"}];
const OPENQ=(o)=>Object.assign({status:"open",statusText:"Open",today:0.435,ticks:T0},o);
Q.push(
OPENQ({id:"evrebate",now:50,crowdNow:62,ann:[{i:0,t:"Dec 6: question opens",a:"start",y:34},{i:1,t:"Rebate cut in 2025: share fell",a:"start",y:66}],
 tileWho:"Our question · Roulez vert ends Dec 31, 2026",
 title:"Did Québec's rebate cause its electric car boom?",short:"Rebate drove electric cars",
 whyAsk:"Québec paid up to $7,000 back on a new electric car in 2024. That fell to $4,000 in 2025 and $2,000 in 2026. On January 1, 2027 it drops to $0. A natural test is coming.",whyKey:"rv",
 yLabel:"How sure we are the rebate caused most of the boom",
 axisNote:"Flat line: we have the numbers, but we have not done the fair comparison yet.",
 ev:[
  {x:0,when:"Dec 6",est:50,band:34,crowd:64,why:"The question opens. We start at 50: we don't know yet.",src:"rv"},
  {x:0.30,when:"Dec 6",est:50,band:34,crowd:62,why:"In 2024, 30.9% of new vehicles registered in Québec were electric or plug-in. In 2025 it was 16.8%. That year Québec cut its rebate from $7,000 to $4,000 and paused it for two months, and the federal $5,000 rebate stopped in January. Two rebates changed at once, so this alone does not say which one mattered. The line stays put until we test it.",src:"zev"}
 ],
 future:[
  {x:FX([2027,1,1]),when:"Jan 1, 2027",what:"Roulez vert is over. No Québec rebate on new electric cars.",sure:"real date",src:"rv"},
  {x:FX([2027,6,15]),when:"Mid 2027",what:"Statistics Canada registrations for early 2027: the first months with no Québec rebate.",sure:"expected, date not announced",src:"zev"}
 ],
 guess:{ask:"Before you see what we found: what got Québec drivers into electric cars?",
  opts:[["rebate","The rebates",46],["power","Cheap clean electricity",18],["gas","Gas prices",14],["rules","Rules for carmakers",9],["other","Other",13]],
  data:[],verdictBadge:"OPEN",
  verdict:"We have not tested this one yet. What we know: when the rebates shrank in 2025, the electric share of new vehicles in Québec fell from 30.9% to 16.8%. Other things changed that year too. The cleanest test comes in 2027, with no Québec rebate at all.",
  shareYes:p=>"",shareNo:(p,l)=>`You were with the ${p}% who said ${l.toLowerCase()}. We test it in 2027.`},
 strip:{title:"What the data looks like: share of new vehicles in Québec that were electric or plug-in, each year",kind:"bars",unit:"%",
  data:{2017:1.6,2018:3.8,2019:5.9,2020:6.8,2021:9.0,2022:12.3,2023:19.2,2024:30.9,2025:16.8,2026:17.7},red:[2025],part:[2026],
  marks:[[2025,"rebates cut"]],
  note:"Red: 2025, the year both rebates were cut. Dashed: 2026, January to June only. Source: Statistics Canada, table 20-10-0025-01. Electric means battery electric plus plug-in hybrid."},
 diagram:"ev",
 follow:{t:"First numbers with no Québec rebate",b:"Example: Statistics Canada publishes early 2027 registrations. We line Québec up against provinces whose rules did not change."}}),
OPENQ({id:"bctax",now:60,crowdNow:57,ann:[{i:0,t:"Dec 6: opens at 50",a:"start",y:34},{i:1,t:"2015 review: 5% to 15% lower",a:"end",y:80}],
 tileWho:"Our question · BC ended the consumer tax April 1, 2025",
 title:"Did BC's carbon tax cut emissions?",short:"Carbon tax cut emissions",
 whyAsk:"BC put a tax on carbon in fuel in 2008, one of the first in North America. On April 1, 2025 it set the consumer tax to zero. Did 17 years of it make a difference?",whyKey:"bcend",
 yLabel:"How sure we are the tax cut BC's emissions",
 axisNote:"The line rose once, on a review of earlier studies. Our own test is not done.",
 ev:[
  {x:0,when:"Dec 6",est:50,band:34,crowd:58,why:"The question opens. We start at 50: we don't know yet.",src:"bcend"},
  {x:0.30,when:"Dec 6",est:60,band:28,crowd:57,why:"A 2015 review of the studies found BC's emissions were about 5% to 15% lower than they would have been with no tax. Real evidence, but mostly about the first years, and one review. So the line moves up a little, not a lot.",src:"murray"}
 ],
 future:[
  {x:FX([2027,4,15]),when:"Spring 2027",what:"National Inventory Report with 2025 numbers: the first year after BC ended the consumer tax.",sure:"expected, date not announced",src:"nir"}
 ],
 guess:{ask:"Before you see what we found: what moved BC's emissions most since 2008?",
  opts:[["tax","The carbon tax",38],["economy","The economy",21],["tech","Cleaner technology",19],["hydro","Clean electricity",9],["other","Other",13]],
  data:[],verdictBadge:"OPEN",
  verdict:"Not called. A review of earlier studies says the tax cut emissions by about 5% to 15%. That moves our line to 60%. We have not run our own test yet, and the end of the tax in 2025 gives us a second natural test.",
  shareYes:p=>"",shareNo:(p,l)=>`You were with the ${p}% who said ${l.toLowerCase()}. Still open.`},
 strip:{title:"What the data looks like: BC's greenhouse gas emissions each year, in millions of tonnes",kind:"bars",unit:"",dec:1,
  data:Object.fromEntries(Object.entries(GHG.BC).filter(([y])=>+y>=2000)),blueFrom:2008,blueTo:2024,marks:[[2008,"tax starts"]],
  note:"Blue: years with the carbon tax (from July 2008). The consumer tax ended April 1, 2025, after these numbers. Source: National Inventory Report 2026."},
 diagram:"bc",
 follow:{t:"2025 emissions are out for BC",b:"Example: the first year after the consumer tax ended. We compare BC with provinces that had no change."}}),
OPENQ({id:"heatpump",now:50,crowdNow:55,ann:[{i:0,t:"Dec 6: question opens",a:"start",y:34}],
 tileWho:"Our question · 36% of PEI homes heat with one",
 title:"Did rebates make the Maritimes lead on heat pumps?",short:"Rebates drove heat pumps",
 whyAsk:"In 2023, a heat pump was the main heating in 36% of homes in Prince Edward Island, 27% in New Brunswick and 25% in Nova Scotia. For Canada as a whole it was 8%. Was it the rebates, or something else?",whyKey:"hp",
 yLabel:"How sure we are rebates explain the lead",
 axisNote:"Flat line: not tested yet.",
 ev:[
  {x:0,when:"Dec 6",est:50,band:34,crowd:56,why:"The question opens. We start at 50: we don't know yet.",src:"hp"},
  {x:0.30,when:"Dec 6",est:50,band:34,crowd:55,why:"Not tested yet. We need each province's rebate start dates next to the survey, which runs every two years. Other things may matter as much, like how homes were heated before.",src:"hp"}
 ],
 future:[
  {x:FX([2027,9,1]),when:"2027",what:"Next results of the household survey behind these numbers (it runs every two years).",sure:"expected, date not announced",src:"hp"}
 ],
 guess:{ask:"Before you see what we found: why do the Maritimes lead on heat pumps?",
  opts:[["rebates","Rebates",37],["oil","Getting off heating oil",25],["power","Electricity prices",16],["winter","Milder winters",11],["other","Other",11]],
  data:[],verdictBadge:"OPEN",
  verdict:"We have not tested this one yet. The lead is real and large. What caused it is open.",
  shareYes:p=>"",shareNo:(p,l)=>`You were with the ${p}% who said ${l.toLowerCase()}. We test it next.`},
 strip:{title:"What the data looks like: homes in Prince Edward Island where a heat pump is the main heating",kind:"bars",unit:"%",
  data:{2013:8,2015:11,2017:9,2019:21,2021:27,2023:36},faint:[2013,2015,2017],
  note:"Faint bars: Statistics Canada says use with caution. From 2023 the survey also counts mini-split heat pumps separately (another 5% in PEI, not added here). Source: Statistics Canada, table 38-10-0286-01."},
 diagram:"hp",
 follow:{t:"New heat pump numbers by province",b:"Example: the next survey lands. We line up each province's rebate dates with the jump."}}),
OPENQ({id:"bikeshops",now:50,crowdNow:61,ann:[{i:0,t:"Dec 6: question opens",a:"start",y:34}],
 tileWho:"Our question · Montréal streets",
 title:"Do new bike lanes hurt shops on the street?",short:"Bike lanes hurt shops",
 whyAsk:"When a street gets a bike lane, some shop owners worry about losing parking and customers. Others say more people walk and bike by. We want to test it street by street.",whyKey:"vdm",
 yLabel:"How sure we are new lanes close shops",
 axisNote:"Flat line: not tested yet.",
 ev:[
  {x:0,when:"Dec 6",est:50,band:34,crowd:62,why:"The question opens. We start at 50: we don't know yet.",src:"vdm"},
  {x:0.30,when:"Dec 6",est:50,band:34,crowd:61,why:"Not tested yet. We need empty shop counts by street and year, before and after each lane.",src:"vdm"}
 ],
 future:[
  {x:FX([2027,9,1]),when:"2027",what:"City's survey of empty shop spaces (yearly since 2021). Lets us compare streets with and without a new lane.",sure:"expected, date not announced",src:"vdm"}
 ],
 guess:{ask:"Before you see what we found: what empties shops on a Montréal street?",
  opts:[["lane","The bike lane",30],["rent","Rent",28],["online","Online shopping",20],["works","Road work",12],["other","Other",10]],
  data:[],verdictBadge:"OPEN",
  verdict:"We have not tested this one yet. Your vote helps us pick what to test first.",
  shareYes:p=>"",shareNo:(p,l)=>`You were with the ${p}% who said ${l.toLowerCase()}. We test it next.`},
 diagram:"bike",
 follow:{t:"We started testing: do bike lanes empty shops?",b:"Example: we now compare empty shops on streets with and without new lanes."}})
);
Object.assign(DIAG,{
 ev:{h:340,nodes:[
   {id:"out",type:"outcome",x:800,y:170,w:220,h:64,l:["Electric share","of new cars"]},
   {id:"rv",type:"tested",x:400,y:60,w:220,h:60,l:["Québec rebate"]},
   {id:"fed",type:"tied",x:400,y:170,w:220,h:60,l:["Federal rebate"]},
   {id:"gas",type:"bg",x:120,y:280,w:200,h:52,l:["Gas prices"]},
   {id:"mod",type:"bg",x:400,y:285,w:220,h:52,l:["Cheaper models"]},
   {id:"rules",type:"worry",x:120,y:120,w:200,h:64,l:["Rules for","carmakers"]}],
  edges:[{id:"e1",f:"rv",t:"out",type:"tested"},{id:"e2",f:"fed",t:"out",type:"tied"},{id:"e3",f:"gas",t:"out",type:"other"},{id:"e4",f:"mod",t:"out",type:"other"},{id:"e5",f:"rules",t:"out",type:"other"}],
  steps:[{show:["out"],cap:"What we watch: the share of new vehicles that are electric."},
   {show:["rv","e1"],glow:"e1",cap:"The link we test: Québec's rebate, $7,000 in 2024, $0 in 2027."},
   {show:["fed","e2"],cap:"Tied: the federal rebate stopped in January 2025, the same year Québec cut its own. Hard to split the credit."},
   {show:["gas","mod","e3","e4"],cap:"Also in play: gas prices and how many cheaper models were for sale."},
   {show:["rules","e5"],cap:"Our worry: Québec also has rules that push carmakers to sell electric. They change slowly, so they are hard to see."}],
  propSlots:[[800,300],[640,30],[880,40],[620,320]]},
 bc:{h:320,nodes:[
   {id:"out",type:"outcome",x:800,y:160,w:200,h:64,l:["BC emissions"]},
   {id:"tax",type:"tested",x:400,y:70,w:240,h:60,l:["Carbon tax","2008 to 2025"]},
   {id:"eco",type:"bg",x:400,y:250,w:220,h:52,l:["The economy"]},
   {id:"fuel",type:"bg",x:120,y:250,w:200,h:52,l:["Fuel prices"]},
   {id:"tech",type:"worry",x:120,y:90,w:200,h:64,l:["Cleaner technology","everywhere"]}],
  edges:[{id:"e1",f:"tax",t:"out",type:"tested"},{id:"e2",f:"eco",t:"out",type:"other"},{id:"e3",f:"fuel",t:"out",type:"other"},{id:"e4",f:"tech",t:"out",type:"other"}],
  steps:[{show:["out"],cap:"What we watch: BC's yearly emissions."},
   {show:["tax","e1"],glow:"e1",cap:"The link we test: the carbon tax, from July 2008 to April 2025."},
   {show:["eco","fuel","e2","e3"],cap:"Also in play: good and bad years for the economy, and fuel prices."},
   {show:["tech","e4"],cap:"Our worry: cleaner cars and furnaces arrived everywhere, tax or not. Comparing BC with other provinces helps take that out."}],
  propSlots:[[800,290],[640,30],[880,40],[620,300]]},
 hp:{h:320,nodes:[
   {id:"out",type:"outcome",x:800,y:160,w:220,h:64,l:["Homes heated by","a heat pump"]},
   {id:"reb",type:"tested",x:400,y:70,w:220,h:60,l:["Rebates"]},
   {id:"fuel",type:"bg",x:400,y:250,w:220,h:52,l:["Fuel prices"]},
   {id:"before",type:"worry",x:120,y:160,w:220,h:64,l:["How homes were","heated before"]}],
  edges:[{id:"e1",f:"reb",t:"out",type:"tested"},{id:"e2",f:"fuel",t:"out",type:"other"},{id:"e3",f:"before",t:"out",type:"other"}],
  steps:[{show:["out"],cap:"What we watch: homes whose main heating is a heat pump."},
   {show:["reb","e1"],glow:"e1",cap:"The link we test: rebates for buying one."},
   {show:["fuel","e2"],cap:"Also in play: what oil, gas and electricity cost."},
   {show:["before","e3"],cap:"Our worry: homes that burned oil had more to gain from switching, rebate or not."}],
  propSlots:[[800,290],[640,30],[880,40],[120,290]]},
 bike:{h:320,nodes:[
   {id:"out",type:"outcome",x:800,y:160,w:220,h:64,l:["Empty shops","on the street"]},
   {id:"lane",type:"tested",x:400,y:70,w:220,h:60,l:["New bike lane"]},
   {id:"rent",type:"bg",x:400,y:250,w:200,h:52,l:["Rent"]},
   {id:"onl",type:"bg",x:120,y:250,w:200,h:52,l:["Online shopping"]},
   {id:"pan",type:"worry",x:120,y:90,w:200,h:60,l:["The pandemic"]}],
  edges:[{id:"e1",f:"lane",t:"out",type:"tested"},{id:"e2",f:"rent",t:"out",type:"other"},{id:"e3",f:"onl",t:"out",type:"other"},{id:"e4",f:"pan",t:"out",type:"other"}],
  steps:[{show:["out"],cap:"What we watch: empty shops on a street."},
   {show:["lane","e1"],glow:"e1",cap:"The link we test: a new bike lane on that street."},
   {show:["rent","onl","e2","e3"],cap:"Also in play: rent, and sales moving online."},
   {show:["pan","e4"],cap:"Our worry: some lanes opened during the pandemic, which hit shops everywhere at once."}],
  propSlots:[[800,290],[640,30],[880,40],[640,300]]}
});
Q.find(q=>q.id==="inflation").short="Three times inflation";

/* Merged standalone checks (pages built from /checks/*). "std" = the page is the check itself, not the tracker view. est = OUR judgement. */
Q.push(
OPENQ({id:"pwhl-girls",std:true,now:55,status:"open",statusText:"Unclear, leans a little yes",crowdNow:0,tileWho:"Check #4 · Women's pro hockey",title:"Did the women's pro hockey league get more girls playing hockey?",short:"Pro league, more girls",
 ev:[{x:0,when:"Dec 6",est:50,band:34,why:"The question opens. We start at 50: we don't know yet."},
     {x:0.30,when:"Dec 6",est:55,band:30,why:"Girls' sign-ups grew faster in the provinces with a team after the league began, but they were already rising before it."}]}),
OPENQ({id:"award-streams",std:true,now:25,status:"leaning",statusText:"Leaning no",crowdNow:0,tileWho:"Check #5 · Félix and Juno",title:"Does winning a music award boost an artist's streams?",short:"Awards boost streams",
 ev:[{x:0,when:"Dec 6",est:50,band:34,why:"The question opens. We start at 50: we don't know yet."},
     {x:0.30,when:"Dec 6",est:25,band:26,why:"Winners get a quick spike, but six months later they are only about 5% ahead of nominees who lost, and that could be zero."}]}),
OPENQ({id:"streamact",std:true,now:5,status:"open",statusText:"Unclear: too early",crowdNow:0,tileWho:"Check #6 · Canada's streaming law",title:"Did Canada's streaming law help Canadian artists?",short:"Streaming law helped",
 ev:[{x:0,when:"Dec 6",est:50,band:34,why:"The question opens. We start at 50: we don't know yet."},
     {x:0.30,when:"Dec 6",est:5,band:12,why:"No music rule from the law is in force yet, so it cannot have helped so far."}]})
);
