const ST=["New","Contacted","Quote Sent","Demo/Visit","Negotiation","Won","Lost"];
const SRCS=["IndiaMART","WhatsApp","Call","Website","Old Customer Referral","Old Lead"];
const PRODS=["Sev/Bhujia machine","Namkeen frying line","Mixture/Seasoning","Namkeen packing","Chakli/Murukku","Millet/Pulse extruder","Custom machine"];
const D=864e5,TABS=["Dashboard","Today","Pipeline","WhatsApp Bot","Research","Setup"];
const AG={instant:["IndiaMART Instant Responder","New IndiaMART lead → reply with qualification questions in minutes, then log it.","Needs IndiaMART CRM/lead-push API"],
bot:["WhatsApp Qualifier Bot","Asks product, capacity, budget, city, timeline and creates a scored lead.","Needs WhatsApp Cloud API + webhook"],
follow:["Follow-up Cadence","Drafts the next message when a lead goes quiet (by stage).","Runs on this app’s data"],
react:["Old Lead Reactivation","Old leads silent 14+ days get a fresh-reason message.","Runs on this app’s data"],
ref:["Referral Harvester","Won customers silent 30+ days are asked for referrals.","Runs on this app’s data"],
call:["Call Logger","After each call, log outcome and set the next step.","Needs Exotel/Knowlarity-type webhook"],
web:["Website Visitor Capture","Enquiry form and product-page visits become leads.","Needs form/GA4 webhook"]};
let S;
try{S=JSON.parse(localStorage.getItem("rmos")||"null")}catch(x){S=null}
if(!S){const n=Date.now(),L=(i,nm,ph,c,s,p,b,st,d,nt)=>({id:i,nm,ph,c,s,p,b,st,lc:n-d*D,nt});
S={sample:1,tab:"Dashboard",ag:{instant:1,bot:1,follow:1,react:1,ref:1,call:1,web:1},nid:20,leads:[
L(1,"Sample: Mahesh Namkeen","9800000001","Indore","IndiaMART","Namkeen frying line",12,"New",0,""),
L(2,"Sample: Shree Bhujia","9800000002","Bikaner","WhatsApp","Sev/Bhujia machine",4,"Contacted",3,""),
L(3,"Sample: Gopi Sweets","9800000003","Rajkot","Old Customer Referral","Namkeen packing",6,"Quote Sent",4,""),
L(4,"Sample: Anand Foods","9800000004","Pune","Website","Custom machine",15,"Demo/Visit",5,""),
L(5,"Sample: Kisan FPO","9800000005","Nashik","IndiaMART","Millet/Pulse extruder",30,"Negotiation",4,""),
L(6,"Sample: Raj Snacks","9800000006","Jaipur","Old Lead","Mixture/Seasoning",3,"Contacted",20,""),
L(7,"Sample: Patel Farsan","9800000007","Surat","Call","Chakli/Murukku",2.5,"Won",35,"")]}}
const save=()=>{try{localStorage.setItem("rmos",JSON.stringify(S))}catch(x){}};
const e=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const days=l=>Math.floor((Date.now()-l.lc)/D);
function score(l){const sb={"Old Customer Referral":30,Call:25,WhatsApp:22,IndiaMART:15,Website:12,"Old Lead":8}[l.s]||10;
let x=sb+(l.b>=10?25:l.b>=3?15:5)+({"Quote Sent":10,"Demo/Visit":20,Negotiation:25}[l.st]||0)+(l.p=="Custom machine"?5:0)+(l.urg?10:0);
const d=days(l);x+=d<=2?10:d>14?-10:0;return Math.max(0,Math.min(100,x))}
const lab=x=>x>=70?["Hot","hot"]:x>=45?["Warm","warm"]:["Cold","cold"];
function msg(l,k){const n=l.nm.replace("Sample: ",""),p=l.p;return({
first:`Namaste ${n} ji, Rajat Machinery se. Aapne ${p} ke liye enquiry ki thi. Kripya batayein: kaunsa product, daily kitna production (kg/hr) aur aapka shehar? Main sahi machine ke saath quote bhej deta hoon.`,
follow:`Namaste ${n} ji, pichli baat ke baad follow-up kar raha hoon. Kya ${p} ke baare mein koi sawaal hai? Chahein to video demo ya factory visit arrange kar dete hain.`,
quote:`Namaste ${n} ji, humne ${p} ka quote bheja tha. Koi sawaal ho to batayein. Agar aap bank loan ya PMFME subsidy se le rahe hain to quotation/project details format mein madad kar sakte hain.`,
demo:`Namaste ${n} ji, demo/visit ke baad kya feedback raha? Output, oil usage ya packing ke baare mein kuch aur dikhana ho to batayein.`,
nego:`Namaste ${n} ji, final price aur delivery timeline par baat kar lein? Is hafte confirm karein to dispatch slot hold kar sakte hain.`,
react:`Namaste ${n} ji, kaafi samay pehle ${p} par baat hui thi. Humne naye models aur options add kiye hain. Kya aapki requirement abhi bhi hai?`,
ref:`Namaste ${n} ji, umeed hai machine achhi chal rahi hai. Agar aapke jaan-pehchaan mein koi namkeen/food unit shuru ya upgrade kar raha ho, to unka number share kar dein. Hum unhe achhi service denge.`}[k])}
function tasks(){const t=[],a=S.ag,thr={New:0,Contacted:2,"Quote Sent":3,"Demo/Visit":4,Negotiation:3};
S.leads.forEach(l=>{const d=days(l);let k=0,why="";
if(l.st=="Won"){if(a.ref&&d>=30){k="ref";why="Won customer, "+d+"d silent: ask for referral"}}
else if(l.st!="Lost"){
if(l.st=="New"){if(l.s=="IndiaMART"?a.instant:a.follow){k="first";why="New "+l.s+" lead: first response"}}
else if(l.s=="Old Lead"&&d>=14&&a.react){k="react";why="Old lead silent "+d+"d: reactivate"}
else if(a.follow&&d>=thr[l.st]){k={Contacted:"follow","Quote Sent":"quote","Demo/Visit":"demo",Negotiation:"nego"}[l.st];why=l.st+", silent "+d+"d"}}
if(k)t.push({l,k,why,sc:score(l)})});return t.sort((x,y)=>y.sc-x.sc)}
const wa=(l,m)=>"https://wa.me/91"+String(l.ph).replace(/\D/g,"").slice(-10)+"?text="+encodeURIComponent(m);
function go(t){S.tab=t;save();R()}
function logc(i,adv){const l=S.leads.find(x=>x.id==i);l.lc=Date.now();if(adv&&l.st=="New")l.st="Contacted";save();R()}
function setst(i,v){S.leads.find(x=>x.id==i).st=v;save();R()}
function copyT(i){const t=document.getElementById("t"+i);t.select();try{document.execCommand("copy")}catch(x){}}
function openwa(i,k){const T=tasks().find(x=>x.l.id==i);window.open(wa(T.l,document.getElementById("t"+i).value),"_blank");logc(i,1)}
function addLead(f){const g=n=>f.elements[n].value;S.leads.push({id:S.nid++,nm:g("nm"),ph:g("ph"),c:g("c"),s:g("s"),p:g("p"),b:parseFloat(g("b"))||0,st:"New",lc:Date.now(),nt:g("nt")});
if(S.sample){S.leads=S.leads.filter(l=>!l.nm.startsWith("Sample:"));S.sample=0}save();R();return false}
function tog(k){S.ag[k]=S.ag[k]?0:1;save();R()}
function clr(){S.leads=[];S.sample=0;save();R()}
/* WhatsApp bot */
const BQ=[["Namaste! Rajat Machinery mein swagat hai. Aap kaunsa product banana chahte hain? (sev/bhujia, mixture, chakli, frying line, custom)","p"],["Daily production kitna chahiye (kg/hour)?","cap"],["Approx budget kitna hai (₹ lakh mein)?","b"],["Aap kis shehar mein hain?","c"],["Machine kab tak chahiye? (turant / 1-3 mahine / sirf jaankari)","tm"],["Aapka naam aur phone number?","nm"]];
let chat=[["b",BQ[0][0]]],bi=0,ba={};
function bsend(){const i=document.getElementById("bi"),v=i.value.trim();if(!v)return;chat.push(["u",v]);ba[BQ[bi][1]]=v;bi++;
if(bi<BQ.length)chat.push(["b",BQ[bi][0]]);else{const ph=(v.match(/\d{10}/)||[""])[0],b=parseFloat(String(ba.b).replace(/[^\d.]/g,""))||0;
const pm=PRODS.find(p=>p.toLowerCase().split("/")[0].split(" ")[0]&&String(ba.p).toLowerCase().includes(p.toLowerCase().split(/[\/ ]/)[0]))||"Custom machine";
const l={id:S.nid++,nm:v.replace(/\d{10}/,"").trim()||"WhatsApp lead",ph:ph,c:ba.c,s:"WhatsApp",p:pm,b,st:"New",lc:Date.now(),urg:/turant|urgent|now|asap/i.test(ba.tm),nt:"Wants: "+ba.p+" | "+ba.cap+" kg/hr | timeline: "+ba.tm};
if(S.sample){S.leads=S.leads.filter(x=>!x.nm.startsWith("Sample:"));S.sample=0}
S.leads.push(l);const sc=score(l);chat.push(["b","Dhanyavaad! Hamari team jald aapko call karegi aur quote bhejegi."]);chat.push(["b","✔ Lead created · score "+sc+" ("+lab(sc)[0]+") · now in Pipeline & Today queue"]);bi=99;save()}R()}
function brst(){chat=[["b",BQ[0][0]]];bi=0;ba={};R()}
/* views */
const SEG=[
["New entrepreneurs (first unit)","High","Want to start a namkeen/snack unit; funding via bank loan + PMFME subsidy (35% of project cost, up to ₹10 lakh per unit).","Don’t know which machines or capacity to buy; fear of wrong investment; need project report and training.","Turnkey starter package + quotation format for bank/PMFME + free capacity advice.","IndiaMART, WhatsApp, YouTube/Instagram demos, DIC/bank referrals","Small–mid (assumption: ₹3–15L), fast decision once financed"],
["Existing small namkeen makers (manual → semi/auto)","Very high","Demand growth, retail/distributor orders, hygiene and FSSAI pressure, labour shortage.","Inconsistent quality and output, labour cost, fear of downtime and no service.","Payback maths (labour saved, oil saved, kg/hr), live demo, spares and service promise.","Old customers, old leads, IndiaMART, WhatsApp, factory visits","Small–mid; repeat buyers (add packing, fryer, seasoning)"],
["Regional packaged brands scaling up","High value","Moving from loose to branded packs; adding capacity and consistency.","Throughput, continuous frying, seasoning, packing integration, after-sales response.","Custom lines, engineering credibility, AMC, reference visits.","Direct outreach, referrals, exhibitions, WhatsApp","Large; long cycle; several decision-makers"],
["Sweet shops, caterers, restaurants adding snacks","Medium","Want packaged namkeen under own name for walk-in and online sales.","Space, small batch sizes, ease of use.","Compact machines, small-batch models, easy cleaning.","Local reference, Instagram, WhatsApp, IndiaMART","Small; quick, price-sensitive"],
["FPOs, SHGs, cooperatives, ODOP clusters","Medium","Common-infrastructure grants (35% up to ₹3 crore) and group formalization.","Paperwork, approvals, delayed payments, training.","Documentation help, group package pricing, training.","Government channels, DICs, referrals","Mid–large; slower, document-heavy"],
["Other food processors needing custom machines","Medium","Millet, pulse, rice-flake, makhana and similar products; new product lines.","Standard machines don’t fit their product.","Engineering/prototype capability, trial runs on their product.","IndiaMART custom enquiries, website, referrals","Variable; high margin"]];
function V(){const T=S.tab,Ls=S.leads;
if(T=="Dashboard"){const act=Ls.filter(l=>l.st!="Won"&&l.st!="Lost"),hot=act.filter(l=>score(l)>=70),pv=act.reduce((a,l)=>a+l.b,0),tk=tasks(),won=Ls.filter(l=>l.st=="Won").length;
const bs=SRCS.map(s=>[s,Ls.filter(l=>l.s==s).length,Ls.filter(l=>l.s==s&&l.st=="Won").length]),mx=Math.max(1,...bs.map(x=>x[1])),fm=Math.max(1,...ST.map(s=>Ls.filter(l=>l.st==s).length));
return(S.sample?`<div class="note">Showing <b>sample data</b> so you can see how it works. It clears automatically when you add your first real lead.</div>`:"")+
`<div class="g"><div class="c"><div class="mu">Active leads</div><div class="k">${act.length}</div></div><div class="c"><div class="mu">Hot leads</div><div class="k">${hot.length}</div></div><div class="c"><div class="mu">Open pipeline value</div><div class="k">₹${pv.toFixed(1)}L</div></div><div class="c"><div class="mu">Actions due today</div><div class="k">${tk.length}</div></div><div class="c"><div class="mu">Won / total</div><div class="k">${won}/${Ls.length}</div></div></div>
<h2>Leads by source (won in brackets)</h2><div class="c">${bs.map(x=>`<div class="row"><span style="width:150px">${x[0]}</span><div class="bar" style="width:${x[1]/mx*50}%"></div><span class="mu">${x[1]} (${x[2]})</span></div>`).join("")}</div>
<h2>Funnel</h2><div class="c">${ST.map(s=>{const n=Ls.filter(l=>l.st==s).length;return`<div class="row"><span style="width:110px">${s}</span><div class="bar" style="width:${n/fm*50}%"></div><span class="mu">${n}</span></div>`}).join("")}</div>
<h2>Where to push for maximum outcome</h2><div class="c"><ol style="margin:0;padding-left:18px"><li>Clear the <b>Today</b> queue first: speed of reply and follow-up consistency decide most B2B machinery deals.</li><li>Log every call and WhatsApp the same day so scores and follow-ups stay accurate.</li><li>Ask every Won customer for a referral after 30 days (the highest-scoring source here).</li><li>Reactivate old leads in batches of 10–20 a week instead of all at once.</li></ol></div>`}
if(T=="Today"){const tk=tasks();return`<div class="note">Agent queue, highest score first. Messages are drafts: edit, then send on WhatsApp. Sending opens WhatsApp in your browser and logs the contact.</div>`+
(tk.length?tk.map(x=>{const l=x.l,sc=x.sc,[bn,bc]=lab(sc);return`<div class="c" style="margin-bottom:10px"><div class="row" style="margin:0"><b>${e(l.nm)}</b><span class="tag ${bc}">${bn} ${sc}</span><span class="tag">${e(l.s)}</span><span class="mu">${e(l.c)} · ${e(l.p)} · ₹${l.b}L</span></div><div class="mu">${e(x.why)}</div><textarea id="t${l.id}">${e(msg(l,x.k))}</textarea><div class="row"><button class="b p" onclick="openwa(${l.id})" ${l.ph?"":"disabled"}>Send on WhatsApp</button><button class="b" onclick="copyT(${l.id})">Copy</button><button class="b" onclick="logc(${l.id},1)">Mark contacted</button>${l.ph?`<a class="b" style="text-decoration:none;padding:6px 10px;border:1px solid var(--bd);border-radius:8px;color:var(--tx)" href="tel:${e(l.ph)}">Call</a>`:""}</div></div>`}).join(""):`<div class="c">Nothing due. Add leads or wait for follow-ups to come due.</div>`)}
if(T=="Pipeline"){return`<details class="c" ${Ls.length?"":"open"}><summary><b>+ Add lead</b> (IndiaMART, call, referral, old lead…)</summary><form onsubmit="return addLead(this)" class="row"><input name="nm" placeholder="Name / firm" required><input name="ph" placeholder="Phone (10 digit)"><input name="c" placeholder="City"><select name="s">${SRCS.map(s=>`<option>${s}</option>`).join("")}</select><select name="p">${PRODS.map(s=>`<option>${s}</option>`).join("")}</select><input name="b" type="number" step="0.1" placeholder="Budget ₹ lakh" style="width:130px"><input name="nt" placeholder="Notes"><button class="b p">Add</button></form></details>
<div class="row"><button class="b" onclick="clr()">Clear all leads</button></div><h2>Pipeline</h2><div class="cols">${ST.map(s=>`<div class="col"><h3>${s} <span class="mu">(${Ls.filter(l=>l.st==s).length})</span></h3>${Ls.filter(l=>l.st==s).sort((a,b)=>score(b)-score(a)).map(l=>{const sc=score(l),[bn,bc]=lab(sc);return`<div class="c lead"><b>${e(l.nm)}</b> <span class="tag ${bc}">${bn} ${sc}</span><div class="mu">${e(l.c)} · ${e(l.p)} · ₹${l.b}L</div><div class="mu">${e(l.s)} · last contact ${days(l)}d ago</div>${l.nt?`<div class="mu">${e(l.nt)}</div>`:""}<div class="row"><select onchange="setst(${l.id},this.value)">${ST.map(x=>`<option ${x==l.st?"selected":""}>${x}</option>`).join("")}</select><button class="b" onclick="logc(${l.id},1)">Log contact</button></div></div>`}).join("")}</div>`).join("")}</div>`}
if(T=="WhatsApp Bot"){return`<div class="note">This is a working <b>simulation</b> of the qualifier flow. Type as a customer would. Connecting it to real WhatsApp needs the WhatsApp Business Cloud API (see Setup).</div><div class="c"><div class="chat" id="ch">${chat.map(m=>`<div class="m ${m[0]=="u"?"u":""}">${e(m[1])}</div>`).join("")}</div><div class="row">${bi<BQ.length?`<input id="bi" style="flex:1" placeholder="Type reply…" onkeydown="if(event.key=='Enter')bsend()"><button class="b p" onclick="bsend()">Send</button>`:""}<button class="b" onclick="brst()">New chat</button></div></div>`}
if(T=="Research"){return`<div class="note">Sourced market facts come from published research summaries and government releases, which use different definitions, so treat numbers as directional. Segment sizing, ticket sizes and messaging below are working hypotheses to validate against your own IndiaMART and sales data.</div>
<h2>Market facts that shape your marketing</h2><div class="g">
<div class="c"><h3>Namkeen is growing fast</h3><span class="mu">Technavio projects about USD 4.89B added over 2025–2030 (10.2% CAGR), driven by retail expansion in tier-2/3 cities. IMARC puts ethnic snacks at USD 5.9B (2025) → 7.0B (2026).</span></div>
<div class="c"><h3>Formalization is the engine</h3><span class="mu">Loose, unorganized sales are shifting to hygienic, branded, packaged namkeen. Unorganized producers remain large in tier-2/3 and rural India. That drives upgrades from manual to machine production.</span></div>
<div class="c"><h3>Product mix signal</h3><span class="mu">Mordor: bhujia/sev is the largest traditional snack type (about 30% share in 2025), pulse-based leads by ingredient, while millet-based (~13% CAGR) and rice-flake/cereal-mix lines grow fastest. Implication: lead with sev/bhujia, push millet/pulse extruders as growth.</span></div>
<div class="c"><h3>Subsidy is a sales hook</h3><span class="mu">PMFME gives 35% credit-linked subsidy up to ₹10 lakh per micro unit (₹3 crore for common infrastructure). Over 25 lakh micro food units exist, mostly informal; about 1.6 lakh micro enterprises had loans sanctioned by Oct 2025.</span></div>
<div class="c"><h3>Regional skew</h3><span class="mu">One estimate: North India about 40% of ethnic namkeen consumption, West 28%, South 18%. Worth testing for ad and outreach targeting.</span></div>
<div class="c"><h3>Risks buyers worry about</h3><span class="mu">Volatile potato and edible-oil prices, FSSAI labeling/hygiene rules, price pressure from unorganized rivals. Machines that cut oil use and ensure consistency answer these directly.</span></div></div>
<h2>Target audience segments</h2><div style="overflow-x:auto"><table><tr><th>Segment</th><th>Priority</th><th>Why they buy</th><th>Pain points</th><th>Winning message</th><th>Best channels</th><th>Deal profile</th></tr>${SEG.map(r=>`<tr>${r.map((c,i)=>`<td>${i==0?"<b>"+e(c)+"</b>":e(c)}</td>`).join("")}</tr>`).join("")}</table></div>
<h2>Buyer journey and what to automate</h2><div class="c"><ol style="margin:0;padding-left:18px"><li><b>Enquiry</b> (IndiaMART, WhatsApp, call, website): respond in minutes and qualify on product, kg/hr, budget, city, timeline.</li><li><b>Trust</b>: video demos, working-machine reels, customer references, factory visit offer.</li><li><b>Quote</b>: ROI/payback sheet, PMFME/bank-loan quotation support.</li><li><b>Decision</b>: follow up every 3–4 days, resolve objections (service, spares, delivery).</li><li><b>After sale</b>: installation, training, then referral ask at 30 days and upgrade offers (packing, fryer, seasoning).</li></ol></div>`}
if(T=="Setup"){return`<h2>Agents</h2>${Object.keys(AG).map(k=>`<div class="c sw" style="margin-bottom:8px"><input type="checkbox" ${S.ag[k]?"checked":""} onchange="tog('${k}')"><div><b>${AG[k][0]}</b><div class="mu">${AG[k][1]}</div><span class="tag">${AG[k][2]}</span></div></div>`).join("")}
<h2>Go-live checklist</h2><div class="c"><ol style="margin:0;padding-left:18px"><li>Import old customers and old leads (Add lead, source = Old Customer Referral / Old Lead).</li><li>IndiaMART: enable lead push/CRM integration so new leads arrive automatically.</li><li>WhatsApp: apply for the Business Cloud API, get template messages approved (needed for messaging people who haven’t written in the last 24h).</li><li>Calls: use a cloud-telephony number with a webhook so every call logs itself.</li><li>Website: add an enquiry form and WhatsApp button that post to this system.</li></ol></div>
<div class="note" style="margin-top:10px"><b>What this app is today:</b> a working front-end system (pipeline, scoring, follow-up engine, message drafts, qualifier bot) that stores data in this browser only. The real-time connections above need a small backend. Do that as the next step.</div>`}}
function R(){document.getElementById("nav").innerHTML=TABS.map(t=>`<button class="${t==S.tab?"on":""}" onclick="go('${t}')">${t}${t=="Today"?" ("+tasks().length+")":""}</button>`).join("");document.getElementById("app").innerHTML=V();const c=document.getElementById("ch");if(c)c.scrollTop=1e9;const i=document.getElementById("bi");if(i)i.focus()}
R();
