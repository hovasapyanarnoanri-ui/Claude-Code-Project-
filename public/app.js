// Out & About: find things to do near any zip / postal code. No sign-in, no AI, free data.
"use strict";
{
// ---------------- text (English; other languages load from i18n/<code>.json) ----------------
const E = {
 lang:"Language",install:"Install app",appTag:"Fun things to do near you, for any age and any budget, anywhere in the world.",
 zipLbl:"Zip / postal code or town",zipPh:"e.g. 91405",countryLbl:"Country",anywhere:"Other / anywhere",goLbl:"How far will you go?",
 drive:"Driving",transit:"Bus / train",bike:"Biking",walk:"Walking",find:"Find things to do",min:"{n} min",locate:"Use my location",myLocation:"your location",
 tIdeas:"Ideas",tPlan:"Plan my day",tSaved:"Saved",offline:"You're offline. Your saved ideas still work.",
 who:"Who's going?",exact:"Or a specific age:",agePh:"Age",price:"Price",kinds:"Kinds of fun",when:"When (for events)",limitedOnly:"Limited time only",indoorOnly:"Indoors only",
 a_all:"Everyone",a_tod:"Little kids 0–5",a_kid:"Kids 6–12",a_teen:"Teens 13–17",a_adult:"Adults",a_senior:"Seniors",p_free:"Free",p_any:"Any price",
 g_out:"Outdoors",g_cul:"Museums & culture",g_fun:"Games & activities",g_food:"Treats & markets",g_town:"Town events",g_night:"Nightlife & wine ({n}+)",
 w_today:"Today",w_weekend:"This weekend",w_week:"Next 7 days",w_month:"Next 30 days",
 v_free:"Free fun",v_little:"With little kids",v_teen:"Teen hangout",v_nightout:"Night out ({n}+)",v_date:"Date night",v_rain:"Rainy day",v_outside:"Get outside",v_season:"Only for a limited time",v_senior:"Easygoing for seniors",
 whereTo:"Where to?",startHint:"Type a zip code above, or tap Use my location.",filters:"Filters",filterPh:"Filter by name",sortLbl:"Sort",sNear:"Closest first",sCheap:"Cheapest first",sSoon:"Soonest events",sAz:"A to Z",
 looking:"Looking around…",countN:"{n} things to do",count1:"1 thing to do",none:"Nothing matches yet",metaLine:"Within about {m} min {mode} of {place}",
 m_drive:"drive",m_transit:"by transit",m_bike:"bike ride",m_walk:"walk",
 noMatch:"No matches with these filters.",noMatchHint:"Try a longer travel time, a higher price, or turn on more kinds of fun.",
 welcome:"Ready when you are.",welcomeHint:"Type your zip code or town and pick the country, then press Find things to do. Or tap Use my location.",
 pick:"Pick of the day",today:"Today",limited:"Limited time",allAges:"All ages",ageOnly:"{n}+ only",ageRange:"Ages {a}–{b}",agePlus:"Ages {n}+",
 free:"Free",typical:"{p} typical",priceOnSite:"Price on site",hours:"Hours: {h}",from:"From {site}",townEvent:"{town} event",moreDates:"+ {n} more dates",onNow:"On now, through {d}",allDay:"all day",
 map:"Map",directions:"Directions",website:"Website",eventPage:"Event page",hide:"Hide",save:"Save",saved:"Saved",unsave:"Remove from saved",
 showMore:"Show more",showHidden:"Show {n} hidden",share:"Share this list",shareSaved:"Share saved list",sharePlan:"Share plan",swapStop:"Swap",removeStop:"Remove",noSwap:"No other idea fits here.",planTooShort:"A plan needs at least 2 stops.",
 tSavedHint:"Tap the heart on any idea to keep it here. Saved on this device.",noSaved:"No saved ideas yet.",noSavedHint:"Tap the heart on any idea to keep it here for later.",
 planIntro:"We'll put together a few stops close to each other, using your filters for who's going and budget.",s_morning:"Morning",s_afternoon:"Afternoon",s_evening:"Evening",s_full:"Full day",
 makePlan:"Make my plan",newPlan:"Try another plan",noPlan:"No plan yet.",noPlanHint:"Pick a time of day and tap Make my plan.",noPlanFirst:"First find ideas near you, then come back here.",
 planFail:"Not enough matching ideas for a plan. Try a longer travel time or fewer filters.",planTitle:"{slot} near {place}",stayFor:"About {n} min there",legTo:"{n} min {mode} to the next stop",
 townSites:"Town websites checked",nEvents:"{n} events",noCal:"no calendar found",
 e_notFound:"We couldn't find “{q}”. Check the code and the country, or try a town name.",e_net:"Couldn't reach the map service. Check your connection and try again.",
 e_busy:"The places service is busy right now. Wait a few seconds and search again.",e_fewer:"The map service is busy, so only the bigger places are shown for now. Try again in a few minutes for the full list.",e_loc:"Location is blocked. Type a zip code instead.",
 toastSaved:"Saved. Find it in the Saved tab.",toastRemoved:"Removed from saved",toastHidden:"Hidden. You can bring it back below the list.",toastCopied:"Copied. Paste it in a text or email.",toastNoCopy:"Couldn't copy here.",toastNight:"Nightlife & wine turned on",
 iosInstall:"To install: tap Share, then Add to Home Screen.",close:"Close",
 listHead:"Things to do near {place}",savedHead:"My saved outings",foundWith:"Found with Out & About",
 footer:"Places come from OpenStreetMap and events from town websites. Travel times are estimates and prices are typical ranges, so check before you go.",
 openNow:"Open now",closedNow:"Closed now",catAll:"All",railNow:"Today & limited time",railFree:"Free things to do",showMap:"Map",showList:"List",editSearch:"Change",tryAgain:"Try again",wxRain:"It's raining near you, so indoor ideas come first.",wxSnow:"It's snowing near you, so indoor ideas come first.",wxStorm:"There's a storm near you, so indoor ideas come first.",wxHot:"It's very hot near you, so indoor ideas come first.",wxCold:"It's freezing near you, so indoor ideas come first.",wxUndo:"Show normal order",report:"Wrong info? Fix it",addPlace:"Missing a place? Add it to the map",savedCopy:"The places server is busy, so these are results saved from earlier.",
 k_park:"Park",k_playground:"Playground",k_nature:"Nature reserve",k_garden:"Garden",k_beach:"Beach",k_viewpoint:"Viewpoint",k_dogpark:"Dog park",k_picnic:"Picnic spot",
 k_museum:"Museum",k_gallery:"Art gallery",k_library:"Library",k_arts:"Arts centre",k_theatre:"Theatre",k_planetarium:"Planetarium",k_historic:"Historic site",k_attraction:"Attraction",
 k_farm:"Farm animals",k_cinema:"Cinema",k_zoo:"Zoo",k_aquarium:"Aquarium",k_themepark:"Theme park",k_waterpark:"Water park",k_bowling:"Bowling",k_minigolf:"Mini golf",
 k_trampoline:"Trampoline park",k_indoorplay:"Indoor play",k_escape:"Escape room",k_icerink:"Ice rink",k_climbing:"Climbing gym",k_swimming:"Swimming",k_arcade:"Arcade",k_horse:"Horse riding",
 k_icecream:"Ice cream",k_market:"Market",k_foodcourt:"Food hall",k_bar:"Bar / pub",k_winebar:"Wine bar",k_nightclub:"Nightclub",k_brewery:"Brewery",k_winery:"Winery / wine tasting",k_music:"Live music",k_casino:"Casino"
};
const LANGS=[["en","English"],["es","Español"],["fr","Français"],["de","Deutsch"],["pt","Português"],["hy","Հայերեն"],["ru","Русский"],["zh","中文"],["ar","العربية",1]];
let TX=E;
const t=(k,v={})=>String(TX[k]??E[k]??k).replace(/\{(\w+)\}/g,(m,x)=>v[x]!=null?v[x]:m);

// ---------------- data ----------------
const COUNTRIES=[["us","United States"],["ca","Canada"],["mx","México"],["gb","United Kingdom"],["ie","Ireland"],["au","Australia"],["nz","New Zealand"],["am","Հայաստան / Armenia"],["fr","France"],["de","Deutschland"],["es","España"],["it","Italia"],["pt","Portugal"],["nl","Nederland"],["be","Belgique"],["ch","Schweiz"],["at","Österreich"],["se","Sverige"],["no","Norge"],["dk","Danmark"],["fi","Suomi"],["pl","Polska"],["cz","Česko"],["gr","Ελλάδα"],["ge","Georgia"],["ru","Россия"],["ua","Україна"],["tr","Türkiye"],["il","Israel"],["ae","UAE"],["sa","Saudi Arabia"],["eg","Egypt"],["in","India"],["pk","Pakistan"],["cn","中国"],["jp","日本"],["kr","대한민국"],["sg","Singapore"],["ph","Philippines"],["th","Thailand"],["vn","Việt Nam"],["id","Indonesia"],["my","Malaysia"],["br","Brasil"],["ar","Argentina"],["cl","Chile"],["co","Colombia"],["pe","Perú"],["za","South Africa"],["ng","Nigeria"],["ke","Kenya"]];
const DRINK={us:21,kr:19,ca:19,jp:20,th:20,is:20,id:21,lk:21,eg:21,pw:21}; // everywhere else 18
const SPEED={drive:55,transit:22,bike:15,walk:4.8},DETOUR=1.3;
const GROUPS=[
 {id:"out",c:"#2e9e5b",ic:'<path d="M12 3 5 14h4l-3 5h12l-3-5h4z"/><path d="M12 19v3"/>'},
 {id:"cul",c:"#7b4ddb",ic:'<path d="M3 10 12 4l9 6"/><path d="M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>'},
 {id:"fun",c:"#e57a12",ic:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'},
 {id:"food",c:"#c2410c",ic:'<path d="M7 11a5 5 0 0 1 10 0z"/><path d="m8 11 4 10 4-10"/>'},
 {id:"town",c:"#0e9aa7",ic:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'},
 {id:"night",c:"#d6336c",ic:'<path d="M8 3h8l-1 7a3 3 0 0 1-6 0zM12 13v7M8 21h8"/>'}];
const A="ADULT";
// id, group, OpenStreetMap filter, min age, max age, typical price tier (0 free .. 4), indoors, usual minutes spent
const KINDS=[
 ["park","out",'["leisure"="park"]',0,120,0,0,60],["playground","out",'["leisure"="playground"]',1,12,0,0,45],["nature","out",'["leisure"="nature_reserve"]',0,120,0,0,90],
 ["garden","out",'["leisure"="garden"]["access"!="private"]',0,120,0,0,45],["beach","out",'["natural"="beach"]',0,120,0,0,120],["viewpoint","out",'["tourism"="viewpoint"]',0,120,0,0,20],
 ["dogpark","out",'["leisure"="dog_park"]',0,120,0,0,40],["picnic","out",'["tourism"="picnic_site"]',0,120,0,0,60],
 ["museum","cul",'["tourism"="museum"]',4,120,2,1,90],["gallery","cul",'["tourism"="gallery"]',8,120,1,1,45],["library","cul",'["amenity"="library"]',0,120,0,1,45],
 ["arts","cul",'["amenity"="arts_centre"]',6,120,2,1,90],["theatre","cul",'["amenity"="theatre"]',8,120,3,1,150],["planetarium","cul",'["amenity"="planetarium"]',5,120,2,1,75],
 ["historic","cul",'["historic"~"^(castle|monument|fort|ruins|monastery)$"]',6,120,1,0,45],["farm","fun",'["tourism"="attraction"]["attraction"="animal"]',0,120,1,0,60],
 ["attraction","cul",'["tourism"="attraction"]',0,120,1,0,45],
 ["cinema","fun",'["amenity"="cinema"]',4,120,2,1,130],["zoo","fun",'["tourism"="zoo"]',0,120,3,0,180],["aquarium","fun",'["tourism"="aquarium"]',0,120,3,1,120],
 ["themepark","fun",'["tourism"="theme_park"]',3,120,4,0,300],["waterpark","fun",'["leisure"="water_park"]',3,120,3,0,240],["bowling","fun",'["leisure"="bowling_alley"]',5,120,2,1,90],
 ["minigolf","fun",'["leisure"="miniature_golf"]',4,120,2,0,60],["trampoline","fun",'["leisure"="trampoline_park"]',3,17,2,1,75],["indoorplay","fun",'["leisure"="indoor_play"]',1,10,2,1,90],
 ["escape","fun",'["leisure"="escape_game"]',12,120,3,1,75],["icerink","fun",'["leisure"="ice_rink"]',4,120,2,1,75],
 ["climbing","fun",'["sport"="climbing"]["leisure"~"^(sports_centre|fitness_centre)$"]',6,120,3,1,90],
 ["swimming","fun",'["leisure"~"^(sports_centre|swimming_pool)$"]["sport"="swimming"]["access"!="private"]',3,120,1,1,90],
 ["arcade","fun",'["leisure"="amusement_arcade"]',8,120,2,1,60],["horse","fun",'["leisure"="horse_riding"]',6,120,3,0,90],
 ["icecream","food",'["amenity"="ice_cream"]',0,120,1,1,25],["market","food",'["amenity"="marketplace"]',0,120,1,0,45],["foodcourt","food",'["amenity"="food_court"]',0,120,2,1,50],
 ["nightclub","night",'["amenity"="nightclub"]',A,120,3,1,150],["music","night",'["amenity"="music_venue"]',A,120,2,1,120],
 ["bar","night",'["amenity"~"^(pub|bar)$"]',A,120,2,1,90],["brewery","night",'["craft"="brewery"]',A,120,2,1,75],
 ["winery","night",'["craft"="winery"]',A,120,2,1,90],["winery","night",'["tourism"="wine_cellar"]',A,120,2,1,90],["casino","night",'["amenity"="casino"]',A,120,3,1,120]
].map(([id,group,filter,min,max,price,indoor,stay])=>({id,group,filter,min,max,price,indoor:!!indoor,stay,parts:[...filter.matchAll(/\["([^"]+)"(!=|=|~)"([^"]+)"\]/g)].map(m=>[m[1],m[2],m[2]==="~"?new RegExp(m[3]):m[3]])}));
const AGES=[{id:"all",r:[0,120]},{id:"tod",r:[0,5]},{id:"kid",r:[6,12]},{id:"teen",r:[13,17]},{id:"adult",r:[18,64]},{id:"senior",r:[65,120]}];
const PRICES=[{id:0,k:"p_free"},{id:1,l:"$"},{id:2,l:"$$"},{id:3,l:"$$$"},{id:4,k:"p_any"}];
const WHENS=["today","weekend","week","month"],SLOTS=["morning","afternoon","evening","full"];
const DEF_GROUPS=["out","cul","fun","food","town"];
const VIBES=[
 {id:"free",set:{price:0}},{id:"little",set:{age:"tod"}},{id:"teen",set:{age:"teen"}},
 {id:"nightout",set:{age:"adult",groups:["night","food","town"]}},{id:"date",set:{age:"adult",groups:["night","cul","fun","food","town"]}},
 {id:"rain",set:{indoor:true}},{id:"outside",set:{groups:["out"]}},{id:"season",set:{limited:true,groups:["town"]}},{id:"senior",set:{age:"senior"}}];
const APPLE=/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
const HEART='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.3C1.2 8.4 3.3 5 6.8 5c2.1 0 3.5 1.1 5.2 3 1.7-1.9 3.1-3 5.2-3 3.5 0 5.6 3.4 4.3 6.7C19.5 16.4 12 21 12 21z"/></svg>';
const ICON=p=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;

// ---------------- state ----------------
const store={get(k,d){try{const v=localStorage.getItem("oa:"+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{if(k==="items")v=v.map(i=>i&&i.photo&&i.photo.goo?{...i,photo:null,gTried:0}:i);localStorage.setItem("oa:"+k,JSON.stringify(v))}catch{}}};
const guessCountry=()=>{const r=(navigator.languages||[navigator.language||""]).map(l=>l.split("-")[1]).find(Boolean);const c=(r||"").toLowerCase();return COUNTRIES.some(x=>x[0]===c)?c:"us"};
const guessLang=()=>{const n=(navigator.language||"en").toLowerCase().split("-")[0];return LANGS.some(l=>l[0]===n)?n:"en"};
const S={zip:store.get("zip",""),country:store.get("country",guessCountry()),mode:store.get("mode","drive"),minutes:store.get("minutes",30),
 age:store.get("age","all"),exact:store.get("exact",""),price:store.get("price",4),groups:store.get("groups",DEF_GROUPS),when:store.get("when","month"),
 limited:store.get("limited",false),indoor:store.get("indoor",false),vibe:store.get("vibe",""),saved:store.get("saved",[]),hidden:store.get("hidden",[]),
 recent:store.get("recent",[]),slot:store.get("slot","afternoon"),lang:store.get("lang",guessLang()),
 origin:store.get("origin",null),items:store.get("items",[]),sites:store.get("sites",[]),plan:null,shown:24,sel:null,view:"ideas"};
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=u=>/^https?:\/\/[^\s"'<>]+$/i.test(u||"")?u:"";
const drinkAge=()=>DRINK[(S.origin&&S.origin.cc)||S.country]||18;
const locale=()=>S.lang||"en";
const gOf=id=>GROUPS.find(g=>g.id===id)||GROUPS[2];

// ---------------- small helpers ----------------
// anonymous usage counts for the owner's stats page (no personal data is sent)
// GoatCounter (free, no cookies) keeps the numbers for good; the site code comes from the server setting GOATCOUNTER_CODE
// where the helper server lives: same site by default, or the address in config.js (used on GitHub Pages)
const API=String(window.OA_API||"").trim().replace(/\/+$/,""),apiUrl=p=>(/^https?:\/\/[^\s"'<>]+$/.test(API)?API+"/":"")+"api/"+p;
if(API&&/^https?:$/.test(location.protocol))fetch(apiUrl("health")).catch(()=>{}); // wakes a sleeping free server while the page loads
const GC_SET=String(window.OA_GOATCOUNTER||"").trim().toLowerCase();
let GC="";const gcReady=/^[a-z0-9-]{2,50}$/.test(GC_SET)?Promise.resolve(GC=GC_SET):/^https?:$/.test(location.protocol)?fetch(apiUrl("config")).then(r=>r.ok?r.json():{}).then(c=>{if(/^[a-z0-9-]{2,50}$/.test(c.goatcounter||""))GC=c.goatcounter}).catch(()=>{}):Promise.resolve();
function gc(path,title,ev){if(!GC)return;const q=new URLSearchParams({p:path,t:title,e:ev?"true":"false",s:String(screen.width),rnd:Math.random().toString(36).slice(2)});if(!ev&&document.referrer&&!document.referrer.startsWith(location.origin))q.set("r",document.referrer);new Image().src=`https://${GC}.goatcounter.com/count?${q}`}
function hit(t,extra={}){if(!/^https?:$/.test(location.protocol))return;try{fetch(apiUrl("hit"),{method:"POST",keepalive:true,headers:{"Content-Type":"application/json"},body:JSON.stringify({t,...extra})}).catch(()=>{})}catch{}
 gcReady.then(()=>{if(t==="visit"){gc("/","Out & About",false);gc("language-"+extra.lang,"Language: "+extra.lang,true);if(extra.app)gc("opened-as-app","Opened as installed app",true)}
  else if(t==="search"){gc("search","Search",true);if(/^[a-z]{2}$/.test(extra.country||""))gc("search-"+extra.country,"Search in "+extra.country.toUpperCase(),true)}
  else gc(t,{save:"Saved an idea",plan:"Made a day plan",share:"Shared",install:"Installed the app"}[t]||t,true)})}
let toastT;
function toast(m){let el=document.querySelector(".toast");if(!el){el=document.createElement("div");el.className="toast";el.setAttribute("role","status");document.body.append(el)}el.textContent=m;clearTimeout(toastT);toastT=setTimeout(()=>el.remove(),2600)}
async function share(title,text){
 hit("share");
 if(navigator.share){try{await navigator.share({title,text});return}catch(e){if(e&&e.name==="AbortError")return}}
 try{await navigator.clipboard.writeText(text);toast(t("toastCopied"))}catch{toast(t("toastNoCopy"))}
}
function km(a,b){const r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dn=r(b.lon-a.lon);const h=Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dn/2)**2;return 2*6371*Math.asin(Math.sqrt(h))}
const reachKm=()=>S.minutes/60*SPEED[S.mode]/DETOUR;
const travelMin=d=>Math.max(1,Math.round(d*DETOUR/SPEED[S.mode]*60));
async function getJSON(url,opt){const r=await fetch(url,opt);if(!r.ok){const e=new Error("HTTP "+r.status);e.status=r.status;throw e}return r.json()}
const parseLocal=d=>d?new Date(/T/.test(d)?d:d+"T00:00:00"):null;
function openNow(h){
 if(!h)return null;if(/^24\/7$/.test(h.trim()))return true;
 const D=["Su","Mo","Tu","We","Th","Fr","Sa"],now=new Date(),d=now.getDay(),m=now.getHours()*60+now.getMinutes(),y=(d+6)%7;
 const hasDay=(spec,day)=>!spec||spec.split(",").some(p=>{const [a,b]=p.split("-").map(x=>D.indexOf(x));if(a<0)return false;if(b==null)return a===day;return a<=b?day>=a&&day<=b:day>=a||day<=b});
 let res=false;
 for(const raw of h.split(";")){const r=raw.trim();if(!r)continue;
  const x=r.match(/^((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?(?:,(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?)*)?\s*(.*)$/);
  const spec=x[1],rest=x[2].trim();
  if(/^(off|closed)$/i.test(rest)){if(hasDay(spec,d))res=false;continue}
  const tm=[...rest.matchAll(/(\d\d):(\d\d)-(\d\d):(\d\d)/g)];
  if(!tm.length||rest.replace(/(\d\d):(\d\d)-(\d\d):(\d\d)|,|\s/g,""))return null; // a format we don't read
  let today=false;
  for(const t of tm){const a=+t[1]*60+ +t[2],b=+t[3]*60+ +t[4];
   if(hasDay(spec,d)&&(b>a?m>=a&&m<b:m>=a))today=true;
   if(b<=a&&hasDay(spec,y)&&m<b)today=true}
  if(hasDay(spec,d))res=today;else if(today)res=true}
 return res;
}
const minAge=k=>k.min===A?drinkAge():k.min;

// ---------------- text on the page ----------------
async function loadLang(code){
 if(code==="en"){TX=E;return}
 try{const j=await getJSON(`i18n/${code}.json`);TX={...E,...j}}catch{TX=E}
}
function applyText(){
 const rtl=(LANGS.find(l=>l[0]===S.lang)||[])[2];
 document.documentElement.lang=S.lang;document.documentElement.dir=rtl?"rtl":"ltr";
 for(const el of document.querySelectorAll("[data-t]"))el.textContent=t(el.dataset.t);
 for(const el of document.querySelectorAll("[data-tp]"))el.placeholder=t(el.dataset.tp);
 for(const el of document.querySelectorAll("[data-ta]"))el.setAttribute("aria-label",t(el.dataset.ta));
 let names=null;try{names=new Intl.DisplayNames([S.lang],{type:"region"})}catch{}
 for(const o of $("country").options){if(!o.value){o.textContent=t("anywhere");continue}const c=COUNTRIES.find(x=>x[0]===o.value);let n=c[1];try{n=names?.of(o.value.toUpperCase())||n}catch{}o.textContent=n}
 showMins();drawAll();drawRecent();render();renderPlan();renderSaved();
}

// ---------------- controls ----------------
$("lang").innerHTML=LANGS.map(([c,n])=>`<option value="${c}">${esc(n)}</option>`).join("");
$("country").innerHTML=COUNTRIES.map(([c,n])=>`<option value="${c}">${esc(n)}</option>`).join("")+`<option value="">Other / anywhere</option>`;
$("lang").value=S.lang;$("country").value=S.country;$("zip").value=S.zip;$("mode").value=S.mode;$("minutes").value=S.minutes;$("exactAge").value=S.exact;
function showMins(){$("minsOut").textContent=t("min",{n:$("minutes").value})}
$("minutes").addEventListener("input",showMins);
const draws=[];
function chips(el,opts,label,isOn,onClick,after=()=>{clearVibe();render()}){
 const draw=()=>{$(el).innerHTML=opts.map(o=>`<button type="button" class="chip" data-id="${o.id}" aria-pressed="${isOn(o.id)}">${o.c?`<span class="dot" style="background:${o.c}"></span>`:""}${esc(label(o))}</button>`).join("")};
 $(el).addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;onClick(opts.find(x=>String(x.id)===b.dataset.id).id);draw();after()});
 draws.push(draw);return draw;
}
function nightOn(){if(!S.groups.includes("night")){S.groups=[...S.groups,"night"];store.set("groups",S.groups);drawGroups();toast(t("toastNight"))}}
chips("ages",AGES,o=>t("a_"+o.id),id=>S.age===id&&S.exact==="",id=>{S.age=id;S.exact="";$("exactAge").value="";store.set("age",id);store.set("exact","");if(id==="adult")nightOn()});
chips("prices",PRICES,o=>o.k?t(o.k):o.l,id=>S.price===id,id=>{S.price=id;store.set("price",id)});
const drawGroups=chips("groups",GROUPS,o=>t("g_"+o.id,{n:drinkAge()}),id=>S.groups.includes(id),id=>{S.groups=S.groups.includes(id)?S.groups.filter(g=>g!==id):[...S.groups,id];store.set("groups",S.groups)});
chips("whens",WHENS.map(id=>({id})),o=>t("w_"+o.id),id=>S.when===id,id=>{S.when=id;store.set("when",id)});
chips("slots",SLOTS.map(id=>({id})),o=>t("s_"+o.id),id=>S.slot===id,id=>{S.slot=id;store.set("slot",id)},()=>{});
function toggles(){$("limited").setAttribute("aria-pressed",String(S.limited));$("indoor").setAttribute("aria-pressed",String(S.indoor))}
$("limited").addEventListener("click",()=>{S.limited=!S.limited;store.set("limited",S.limited);toggles();clearVibe();render()});
$("indoor").addEventListener("click",()=>{S.indoor=!S.indoor;store.set("indoor",S.indoor);toggles();clearVibe();render()});
$("exactAge").addEventListener("input",()=>{S.exact=$("exactAge").value;store.set("exact",S.exact);if(+S.exact>=drinkAge())nightOn();drawAll();render()});
$("q").addEventListener("input",()=>{S.shown=24;render()});
$("sort").addEventListener("change",render);
$("more").addEventListener("click",()=>{S.shown+=24;render()});
$("filtBtn").addEventListener("click",()=>{const o=$("filters").classList.toggle("open");$("filtBtn").setAttribute("aria-expanded",String(o));if(o)$("filters").scrollIntoView({behavior:"smooth",block:"start"})});
function drawVibes(){$("vibes").innerHTML=VIBES.map(v=>`<button type="button" class="vibe" data-id="${v.id}" aria-pressed="${S.vibe===v.id}">${esc(t("v_"+v.id,{n:drinkAge()}))}</button>`).join("")}
function drawAll(){draws.forEach(d=>d());toggles();drawVibes()}
function clearVibe(){if(S.vibe){S.vibe="";store.set("vibe","");drawVibes()}}
$("vibes").addEventListener("click",e=>{
 const b=e.target.closest(".vibe");if(!b)return;
 const v=VIBES.find(x=>x.id===b.dataset.id),on=S.vibe!==v.id;
 // every mood starts from the normal filters, then changes a few
 Object.assign(S,{price:4,age:"all",exact:"",groups:[...DEF_GROUPS],limited:false,indoor:false,vibe:""});
 if(on){const s=v.set;S.vibe=v.id;if(s.price!=null)S.price=s.price;if(s.age)S.age=s.age;if(s.groups)S.groups=[...s.groups];if(s.limited)S.limited=true;if(s.indoor)S.indoor=true}
 $("exactAge").value="";["price","age","exact","groups","limited","indoor","vibe"].forEach(k=>store.set(k,S[k]));
 S.shown=24;drawAll();render();
 if(!S.origin&&$("zip").value.trim())$("search").requestSubmit();
});
function drawRecent(){
 const r=S.recent.filter(x=>x.zip!==S.zip||x.country!==S.country).slice(0,4);
 $("recent").innerHTML=r.map((x,n)=>`<button type="button" data-n="${n}">${esc(x.zip)}</button>`).join("");
 $("recent").onclick=e=>{const b=e.target.closest("button");if(!b)return;const x=r[+b.dataset.n];$("zip").value=x.zip;$("country").value=x.country;$("search").requestSubmit()};
}

// ---------------- views ----------------
function show(v){
 S.view=v;
 for(const x of ["ideas","plan","saved"]){$("v-"+x).hidden=x!==v;$("t-"+x).setAttribute("aria-selected",String(x===v))}
 $("main").classList.toggle("solo",v!=="ideas");
 if(location.hash.slice(1)!==v)history.replaceState(null,"","#"+v);
 if(v==="saved")renderSaved();
 if(v==="plan")renderPlan();
 if(v==="ideas"&&map)setTimeout(()=>map.invalidateSize(),0);
}
document.querySelector("nav.tabs").addEventListener("click",e=>{const b=e.target.closest(".tab");if(b)show(b.dataset.v)});
addEventListener("hashchange",()=>{const h=location.hash.slice(1);if(["ideas","plan","saved"].includes(h)&&h!==S.view)show(h)});

// ---------------- finding the place ----------------
async function geocode(text,cc){
 const base="https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&accept-language="+encodeURIComponent(S.lang)+(cc?"&countrycodes="+cc:"");
 let res=await getJSON(base+"&postalcode="+encodeURIComponent(text));
 if(!res.length)res=await getJSON(base+"&q="+encodeURIComponent(text));
 if(!res.length)return null;
 const r=res[0],a=r.address||{};
 const place=a.city||a.town||a.village||a.suburb||a.county||a.state||"";
 return {lat:+r.lat,lon:+r.lon,name:[text,place].filter(Boolean).join(", "),cc:a.country_code||cc||""};
}
async function reverse(lat,lon){
 try{const r=await getJSON(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=12&lat=${lat}&lon=${lon}&accept-language=${encodeURIComponent(S.lang)}`);const a=r.address||{};
  return {name:a.city||a.town||a.village||a.suburb||t("myLocation"),cc:a.country_code||""}}catch{return {name:t("myLocation"),cc:""}}
}

// ---------------- places from OpenStreetMap ----------------
const OVERPASS=["https://overpass-api.de/api/interpreter","https://overpass.private.coffee/api/interpreter","https://overpass.kumi.systems/api/interpreter"];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// the free map servers are often busy: ask one, and if it hasn't answered in a few seconds ask the next too; the first answer wins
async function overpass(q){
 const ctl=[],body="data="+encodeURIComponent(q);let done=false;
 const ask=url=>new Promise((ok,no)=>{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),60000);ctl.push(ac);
  getJSON(url,{method:"POST",body,headers:{"Content-Type":"application/x-www-form-urlencoded"},signal:ac.signal}).then(j=>Array.isArray(j.elements)?ok(j.elements):no(new Error("bad answer")),no).finally(()=>clearTimeout(tm))});
 try{
  return await new Promise((ok,no)=>{let left=OVERPASS.length,last;
   OVERPASS.forEach((url,n)=>setTimeout(()=>{if(done)return;ask(url).then(ok,x=>{last=x;if(--left===0)no(last)})},n*7000));});
 }finally{done=true;ctl.forEach(c=>c.abort())}
}
// when every map server is busy: the bigger places (museums, parks, zoos, libraries...) from Wikidata, so the search still shows something
const WD_KINDS={Q33506:"museum",Q207694:"museum",Q7075:"library",Q28564:"library",Q22698:"park",Q43501:"zoo",Q2281788:"aquarium",Q194195:"themepark",Q740326:"waterpark",
 Q24354:"theatre",Q153562:"theatre",Q1007870:"gallery",Q167346:"garden",Q148319:"planetarium",Q41253:"cinema",Q179049:"nature",Q40080:"beach",Q1060829:"music"};
let WDC=null;
function wdCached(o,rk){const k=o.lat.toFixed(3)+","+o.lon.toFixed(3)+","+Math.min(rk,15).toFixed(1)+S.lang;
 if(!WDC||WDC.k!==k){const p=wdPlaces(o,rk);WDC={k,p};p.catch(()=>{if(WDC&&WDC.p===p)WDC=null})}return WDC.p}
async function wdPlaces(o,rk){
 const q=`SELECT ?i ?iLabel ?loc ?k ?site ?img WHERE { SERVICE wikibase:around { ?i wdt:P625 ?loc. bd:serviceParam wikibase:center "Point(${o.lon} ${o.lat})"^^geo:wktLiteral. bd:serviceParam wikibase:radius "${Math.min(rk,15).toFixed(1)}". }
  VALUES ?k { ${Object.keys(WD_KINDS).map(k=>"wd:"+k).join(" ")} } ?i wdt:P31 ?k. FILTER NOT EXISTS { ?i wdt:P576 [] } FILTER NOT EXISTS { ?i wdt:P3999 [] } OPTIONAL { ?i wdt:P856 ?site } OPTIONAL { ?i wdt:P18 ?img }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "${S.lang},en". } } LIMIT 600`;
 const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),45000);
 try{
  const j=await getJSON("https://query.wikidata.org/sparql?format=json&query="+encodeURIComponent(q),{signal:ac.signal});
  const out=[],seen=new Set();
  for(const b of j.results.bindings){
   const qid=b.i.value.split("/").pop(),name=b.iLabel?.value||"",m=b.loc.value.match(/Point\(([-\d.eE]+) ([-\d.eE]+)\)/);
   if(seen.has(qid)||!m||!name||name===qid||/^(former|old|closed|ehemalig|ancien|antiguo|antigo|ex)\b/i.test(name))continue;seen.add(qid);
   const k=KINDS.find(x=>x.id===WD_KINDS[b.k.value.split("/").pop()]);if(!k)continue;
   let pic="";try{pic=b.img?decodeURIComponent(b.img.value.split("/").pop()).replace(/_/g," "):""}catch{}
   out.push({id:"wd"+qid,type:"place",pic,qid,name,kind:k.id,group:k.group,min:minAge(k),max:k.max,price:k.price,typical:true,indoor:k.indoor,stay:k.stay,
    lat:+m[2],lon:+m[1],site:safeUrl(b.site?.value||""),hours:"",osm:"https://www.wikidata.org/wiki/"+qid});
  }
  return out;
 }finally{clearTimeout(tm)}
}
// recent results are kept on the phone, so repeat searches are instant and still work when the servers are busy
const PC_KEY="oa:placeCache";
function pcAll(){try{return JSON.parse(localStorage.getItem(PC_KEY)||"[]")}catch{return []}}
async function getPlaces(o,rk){
 const R=Math.round(Math.min(rk,40)*1000),loc=o.lat.toFixed(3)+","+o.lon.toFixed(3),all=pcAll();
 const fresh=all.find(c=>c.loc===loc&&c.lang===S.lang&&c.R>=R&&Date.now()-c.t<6*36e5);
 if(fresh)return {items:fresh.items,towns:fresh.towns||[]};
 try{
  const save=els=>{const items=els.map(placeItem).filter(Boolean),towns=townsOf(els,o),rest=pcAll().filter(c=>!(c.loc===loc&&c.lang===S.lang));
   for(let n=3;n>=0;n--){try{localStorage.setItem(PC_KEY,JSON.stringify([{loc,lang:S.lang,R,t:Date.now(),items,towns},...rest].slice(0,n)));break}catch{}}
   return {items,towns}};
  const full=places(o,rk);full.catch(()=>{});
  let wdP=null;const wdT=setTimeout(()=>{wdP=wdCached(o,rk).catch(()=>[])},6000); // ready in case the map servers are slow
  // don't keep people waiting on a slow map server: after 18 s show the bigger places, and add the full list if it still comes
  const quick=await Promise.race([full.then(els=>({els}),x=>({x})),sleep(18000).then(()=>null)]);
  if(quick&&quick.els){clearTimeout(wdT);return save(quick.els)}
  const old=all.find(c=>c.loc===loc);
  if(quick&&old)return {items:old.items,towns:old.towns||[],stale:true};
  clearTimeout(wdT);const wd=await (wdP||wdCached(o,rk).catch(()=>[]));
  if(wd.length)return {items:wd,towns:[],fewer:true,later:quick?null:full.then(save)};
  if(old)return {items:old.items,towns:old.towns||[],stale:true};
  let els;try{els=await full}catch(x){throw x}
  return save(els);
 }catch(x){const old=all.find(c=>c.loc===loc);if(old)return {items:old.items,towns:old.towns||[],stale:true};throw x}
}
async function places(o,radiusKm){
 const R=Math.round(Math.min(radiusKm,40)*1000);
 const seen=new Set(),parts=KINDS.filter(k=>{if(seen.has(k.filter))return false;seen.add(k.filter);return true}).map(k=>`nwr${k.filter}["name"](around:${R},${o.lat},${o.lon});`);
 parts.push(`nwr["place"~"^(city|town|village|suburb)$"]["name"]["website"](around:${R},${o.lat},${o.lon});`);
 const q=`[out:json][timeout:45];(${parts.join("")});out center tags 1500;`;
 return overpass(q);
}
// nearby towns with a website, nearest first: their event calendars are read by the server
function townsOf(els,o){
 const out=[],seen=new Set();
 for(const e of els){const tg=e.tags||{};if(!tg.place)continue;
  let u=tg.website||tg["contact:website"]||"";u=safeUrl(/^https?:\/\//i.test(u)?u:"https://"+u);if(!u)continue;
  const h=hostName(u);if(seen.has(h))continue;seen.add(h);
  const lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon;if(lat==null)continue;
  out.push({n:String(tg["name:"+S.lang]||tg.name).slice(0,80),u,la:+lat.toFixed(4),lo:+lon.toFixed(4),k:km(o,{lat,lon})});}
 return out.sort((a,b)=>a.k-b.k).slice(0,6).map(({k,...t})=>({...t,t:"t"}));
}
// libraries, museums, arts centres and theatres list their own events: the nearest few with a website
function venueSources(items){
 const pick=(kinds,n)=>items.filter(i=>i.type==="place"&&i.site&&kinds.includes(i.kind)).sort((a,b)=>a.km-b.km).slice(0,n);
 const seen=new Set();
 return [...pick(["library"],4),...pick(["arts","theatre","museum","planetarium"],4)].filter(i=>{const h=hostName(i.site);if(seen.has(h))return false;seen.add(h);return true})
  .map(i=>({n:i.name.slice(0,80),u:i.site,la:+i.lat.toFixed(4),lo:+i.lon.toFixed(4),t:"v"}));
}
function kindOf(tg){
 for(const k of KINDS){
  if(k.parts.every(([key,op,val])=>{const v=tg[key];return op==="="?v===val:op==="!="?v!==val:v!=null&&val.test(v)}))return k;
 }
 return null;
}
function placeItem(e){
 const tg=e.tags||{},k=kindOf(tg);if(!k)return null;
 const lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon;if(lat==null)return null;
 let kind=k.id;
 if(kind==="bar"&&/wine|vino|vin\b|wein|ваин|вино|գինի|enoteca|bodega/i.test(tg.name+" "+(tg.cuisine||"")+" "+(tg.drink||"")))kind="winebar";
 let price=k.price;if(tg.fee==="no"||tg.fee==="free")price=0;else if(tg.fee==="yes"&&price===0)price=1;
 const site=tg.website||tg["contact:website"]||tg.url||"";
 const pic=commonsFile(tg),qid=/^Q\d+$/.test(tg.wikidata||"")?tg.wikidata:"";
 return {id:e.type+e.id,type:"place",pic,qid,name:tg["name:"+S.lang]||tg.name,kind,group:k.group,min:minAge(k),max:k.max,price,typical:!(tg.fee==="no"||tg.fee==="free"),
  indoor:k.indoor,stay:k.stay,lat,lon,site:safeUrl(/^https?:\/\//i.test(site)?site:site?"https://"+site:""),hours:String(tg.opening_hours||"").slice(0,90),osm:`https://www.openstreetmap.org/${e.type}/${e.id}`};
}

// ---------------- real photos from Wikimedia Commons (free, with credit to the photographer) ----------------
function commonsFile(tg){
 const w=String(tg.wikimedia_commons||"");if(/^File:/i.test(w))return w.slice(5).replace(/_/g," ");
 const im=String(tg.image||"");let m=im.match(/^File:(.+)/i)||im.match(/commons\.wikimedia\.org\/wiki\/File:([^?#]+)/i)||im.match(/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/i);
 if(!m)return "";try{return decodeURIComponent(m[1]).replace(/_/g," ")}catch{return ""}
}
const PH_KEY="oa:photos";let PH=(()=>{try{return JSON.parse(localStorage.getItem(PH_KEY)||"{}")}catch{return {}}})();
function phSave(){const ks=Object.keys(PH);if(ks.length>900)for(const k of ks.slice(0,ks.length-900))delete PH[k];try{localStorage.setItem(PH_KEY,JSON.stringify(PH))}catch{}}
const plain=h=>(new DOMParser().parseFromString(String(h||""),"text/html").body.textContent||"").replace(/\s+/g," ").trim().slice(0,70);
function applyPhotos(list){let n=0;for(const i of list){if(i.type!=="place")continue;if(!i.pic&&i.qid&&PH["q:"+i.qid])i.pic=PH["q:"+i.qid];const f=i.pic?PH["f:"+i.pic]:null;if(f&&(!i.photo||i.photo.w||i.photo.st||i.photo.fp)){i.photo=f;n++}}return n} // Commons photos win over website pictures
// the main picture on the place's (or event's) own website, the one shown when its link is shared
// a picture that won't load: remember it, and show the drawn cover instead
function phFail(img){const src=img.getAttribute("src"),box=img.parentNode;let hit=null;
 for(const i of S.items)if(i.photo&&i.photo.s===src){const fp=i.photo.fp;i.photo=null;i.pv=1;if(!fp)i.noPic=1;else i.fpBad=1;if(i.type==="place"){i.mapc=1;hit=i}}
 if(box){box.querySelector(".phcred")?.remove();img.remove();
  // a place whose photo would not load: show the little map of the spot in its place
  if(hit&&box.classList.contains("cover")){box.classList.add("ismap");box.insertAdjacentHTML("beforeend",mapHtml(hit))}else box.classList.remove("hasph")}else img.remove()}
window.phFail=phFail;
// events without a picture: drop one picture shared by many different events (a site's logo), then borrow the photo of the place it's at
function eventPhotos(){
 const ev=S.items.filter(i=>i.type==="event"),by={};
 for(const i of ev)if(i.photo&&i.photo.w)(by[i.photo.s]||=new Set()).add(i.name);
 for(const i of ev)if(i.photo&&i.photo.w&&by[i.photo.s].size>=3){i.photo=null;i.noPic=1}
 const places={};for(const i of S.items)if(i.type==="place"&&i.photo&&!i.photo.w)places[i.name.toLowerCase()]=i.photo;
 const keys=Object.keys(places);if(!keys.length)return;
 for(const i of ev){if(i.photo)continue;
  const names=[i.venue,i.town].map(x=>String(x||"").split(/[,(–—|]/)[0].trim().toLowerCase()).filter(x=>x.length>3);
  for(const n of names){const k=places[n]?n:keys.find(k=>k.length>5&&(n.startsWith(k)||k.startsWith(n)));if(k){i.photo={...places[k]};break}}}
}
const hostName=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch{return ""}};
const webPhoto=(src,page)=>/^https:\/\/[^\s"'<>]+$/.test(src||"")?{s:src,a:hostName(page),l:"",p:page,w:1}:null;
let pvBusy=false,pvOff=false,pvTimer,pvDraw;
function schedulePreviews(){clearTimeout(pvTimer);pvTimer=setTimeout(loadPreviews,500)}
async function loadPreviews(){
 if(pvBusy||!S.origin||!/^https?:$/.test(location.protocol))return;if(pvOff)return loadStreet();pvBusy=true;let found=0;
 const drawSoon=()=>{found++;clearTimeout(pvDraw);pvDraw=setTimeout(render,700)};
 try{
  const v=visible(),want=v.slice(0,S.shown+12).filter(i=>!i.photo&&i.site&&!i.pv&&!i.noPic);
  for(const i of want){const c=PH["w:"+i.site];if(c!==undefined){i.pv=1;const p=c&&webPhoto(c,i.site);if(p){i.photo=p;drawSoon()}}}
  const todo=want.filter(i=>!i.pv).slice(0,36);let k=0;
  const worker=async()=>{while(k<todo.length&&!pvOff){const i=todo[k++];i.pv=1;
   try{const j=await getJSON(apiUrl("preview?url="+encodeURIComponent(i.site)));const p=webPhoto(j.image,i.site);if(!j.retry)PH["w:"+i.site]=p?p.s:"";if(p&&!i.photo){i.photo=p;drawSoon()}}
   catch(x){if(x.status===404||x.status===405)pvOff=true;else if(x.status===429)break}}};
  await Promise.all([worker(),worker(),worker(),worker()]);
 }finally{pvBusy=false;if(found){phSave();try{store.set("items",S.items.slice(0,900))}catch{}}setTimeout(loadStreet,found?1200:300)}
}
// ---------------- finding a real photo for places the map has none for ----------------
// 1) match the place to its Wikidata entry (same name, close by): its photo, and its website if the map has none
// 2) else a Wikimedia Commons photo taken right there whose title names the place
const nameKey=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’'`]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").replace(/\b(the|of|and|at|a)\b/g," ").replace(/\s+/g," ").trim();
const GENERIC=/^(park|parque|parc|library|branch|public|regional|museum|theatre|theater|cinema|cinemas|garden|gardens|center|centre|community|city|county|recreation|playground|reserve|nature|area|memorial|the|de|la|el|le|del|des|san|santa|st|saint|north|south|east|west|old|new|hall|house|art|arts|square|plaza)$/;
const tokens=s=>nameKey(s).split(" ").filter(w=>w.length>1);
const keyTokens=s=>tokens(s).filter(w=>w.length>2&&!/^\d+$/.test(w)&&!GENERIC.test(w));
const TYPEW={park:"park",parque:"park",parc:"park",library:"library",biblioteca:"library",bibliotheque:"library",museum:"museum",museo:"museum",musee:"museum",theatre:"theatre",theater:"theatre",playhouse:"theatre",cinema:"cinema",cinemas:"cinema",garden:"garden",gardens:"garden",zoo:"zoo",aquarium:"aquarium",gallery:"gallery",church:"church",school:"school",beach:"beach",playa:"beach"};
const typesOf=s=>new Set(tokens(s).map(w=>TYPEW[w]).filter(Boolean));
function sameName(a,b){
 const A=nameKey(a),B=nameKey(b);if(!A||!B)return false;if(A===B)return true;
 const ta=typesOf(a),tb=typesOf(b);if(ta.size&&![...ta].some(x=>tb.has(x)))return false; // a park must match a park
 const ka=keyTokens(a),kb=new Set(keyTokens(b));if(!ka.length||!kb.size)return false;
 const hit=ka.filter(w=>kb.has(w)).length;return hit>=Math.max(1,Math.ceil(ka.length*.7))&&hit>=Math.ceil(kb.size*.5);
}
let fpNo=0;
async function findPhotos(o,rk,my){
 if(!/^https?:$/.test(location.protocol))return;const run=++fpNo;
 const need=()=>S.items.filter(i=>i.type==="place"&&(!i.photo||i.photo.st)&&!i.pic&&!i.noPic);
 const near=(i,w)=>km(i,w)<=(["park","nature","garden","beach","zoo","themepark"].includes(i.kind)?1.5:.5)&&sameName(i.name,w.name);
 let changed=0;
 // 1) Wikidata
 try{
  const todo=need().filter(i=>!i.qid&&!String(i.id).startsWith("wd"));
  if(todo.length){
   const wd=await wdCached(o,rk);
   for(const i of todo){
    const m=wd.find(w=>near(i,w));
    if(!m)continue;i.qid=m.qid;if(m.pic)i.pic=m.pic;if(!i.site&&m.site)i.site=m.site;changed++;
   }
  }
 }catch{}
 if(run!==fpNo||my!==searchNo)return;
 // 2) Commons photos taken at the spot: one wide lookup around the search spot, then a few close-up lookups for the nearest places
 const fileOk=(i,t)=>/\.(jpe?g|png|webp)$/i.test(t)&&sameName(i.name,t.replace(/\.[a-z]+$/i,"").replace(/[_\-()]+/g," "));
 const geo=async(lat,lon,r,n)=>{const j=await getJSON(`https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&list=geosearch&gsnamespace=6&gslimit=${n}&gsradius=${r}&gscoord=${lat.toFixed(5)}|${lon.toFixed(5)}`);
  return (j.query?.geosearch||[]).map(g=>({t:String(g.title||"").replace(/^File:/,""),lat:g.lat,lon:g.lon}))};
 for(const i of need())if(PH["g:"+i.id]){i.pic=PH["g:"+i.id];changed++}
 let left=need().filter(i=>keyTokens(i.name).length&&PH["g:"+i.id]===undefined).sort((a,b)=>(a.km||0)-(b.km||0));
 const take=(i,f)=>{PH["g:"+i.id]=f;i.pic=f;changed++};
 try{
  const wide=await geo(o.lat,o.lon,Math.round(Math.min(rk,10)*1000),500);
  for(const i of left){const r=["park","nature","garden","beach","zoo","themepark"].includes(i.kind)?.6:.25;
   const f=wide.find(g=>km(i,g)<=r&&fileOk(i,g.t));if(f)take(i,f.t)}
 }catch{}
 left=left.filter(i=>!i.pic).slice(0,15);
 for(const i of left){if(run!==fpNo)break;
  try{const r=["park","nature","garden","beach","zoo","themepark"].includes(i.kind)?500:150;
   const f=(await geo(i.lat,i.lon,r,50)).find(g=>fileOk(i,g.t));if(f)take(i,f.t);else PH["g:"+i.id]=""}
  catch(x){if(x.status===429)break}}
 if(run!==fpNo||my!==searchNo)return;
 phSave();if(changed){try{store.set("items",S.items.slice(0,900))}catch{}render();loadPhotos()}
}
// ---------------- last resort: a street-level photo of the spot (Mapillary, Panoramax, KartaView) ----------------
let stBusy=false,stOff=true; // street-level photos switched off: they showed the street more than the place
const BIG_AREA=["park","nature","garden","beach","zoo","themepark","viewpoint","picnic","playground","dogpark","market"];
// ---------------- Google Maps photo, asked for only when a card that still shows the map comes on screen ----------------
let gOff=sessionStorage.getItem("oa:gOff")==="1",gBusy=0;const gQ=[];
const gObs="IntersectionObserver" in window?new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){gObs.unobserve(e.target);const i=S.items.find(x=>String(x.id)===e.target.dataset.id);if(i&&!i.gTried){i.gTried=1;gQ.push(i);gNext()}}},{rootMargin:"120px"}):null;
function gWatch(){if(gOff||!gObs||!S.origin||!/^https?:$/.test(location.protocol))return;
 for(const c of document.querySelectorAll("#list .card")){const i=S.items.find(x=>String(x.id)===c.dataset.id);
  if(i&&i.type==="place"&&!i.photo&&i.mapc&&!i.gTried&&PH["g2:"+i.id]===undefined)gObs.observe(c)}}
async function gNext(){
 while(gQ.length&&gBusy<2&&!gOff){const i=gQ.shift();gBusy++;
  try{const j=await getJSON(apiUrl(`google-photo?name=${encodeURIComponent(i.name)}&lat=${(+i.lat).toFixed(5)}&lon=${(+i.lon).toFixed(5)}`));
   if(j.off||j.limit){gOff=true;if(j.limit)sessionStorage.setItem("oa:gOff","1")} // switched off, or today's photos used up: the map stays
   else if(/^https:\/\/[^\s"'<>]+$/.test(j.image||"")){if(!i.photo){i.photo={s:j.image,a:String(j.credit||"Google Maps").slice(0,70),p:/^https:\/\//.test(j.page||"")?j.page:"",goo:1};clearTimeout(pvDraw);pvDraw=setTimeout(render,300)}}
   else if(!j.error)PH["g2:"+i.id]=0,phSave(); // Google has no photo of it: don't ask again
  }catch(x){if(x.status===404||x.status===405)gOff=true}
  finally{gBusy--}}
}
async function loadStreet(){
 if(stOff&&S.origin){let n=0;for(const i of visible().slice(0,S.shown+12))if(i.type==="place"&&!i.photo&&!i.mapc&&(!i.site||i.pv)&&(!i.pic||PH["f:"+i.pic]===0)){i.mapc=1;n++}if(n){clearTimeout(pvDraw);pvDraw=setTimeout(render,400)}setTimeout(gWatch,n?700:0)}
 if(stBusy||stOff||!S.origin||!/^https?:$/.test(location.protocol))return;stBusy=true;let found=0;
 try{
  const v=visible().slice(0,S.shown+12);
  // wait for the other ways to finish for a place: its website picture, then Wikimedia
  const want=v.filter(i=>{if(i.type!=="place"||i.photo||i.st)return false;
   if((!i.site||i.pv)&&(!i.pic||PH["f:"+i.pic]===0))return true;
   return (i.stWait=(i.stWait||0)+1)>2}); // still waiting on the other ways after a few rounds: go ahead
  for(const i of want){const c=PH["s2:"+i.id];if(c!==undefined){i.st=1;if(c&&c.s){i.photo=c;found++}else if(!i.mapc){i.mapc=1;found++}}}
  const todo=want.filter(i=>!i.st).slice(0,30);let k=0;
  const worker=async()=>{while(k<todo.length&&!stOff){const i=todo[k++];i.st=1;
   try{const j=await getJSON(apiUrl(`street-photo?lat=${(+i.lat).toFixed(5)}&lon=${(+i.lon).toFixed(5)}&r=${BIG_AREA.includes(i.kind)?250:100}`));
    const ok=/^https:\/\/[^\s"'<>]+$/.test(j.image||"");
    const ph=ok?{s:j.image,a:String(j.credit||"").slice(0,60),l:String(j.license||"").slice(0,30),p:/^https:\/\//.test(j.page||"")?j.page:"",st:1}:null;
    if(!j.expires)PH["s2:"+i.id]=ph||0; // Mapillary's picture addresses expire, so those are asked again next time
    if(ph&&!i.photo){i.photo=ph;found++}else if(!ph){i.mapc=1;found++}}
   catch(x){i.mapc=1;found++;if(x.status===404||x.status===405)stOff=true;else if(x.status===429)break}}};
  const k0=todo.length;todo.length=Math.min(todo.length,1);await worker(); // one first: an older server without street photos answers "not found" once
  if(!stOff&&k0>1){todo.length=0;todo.push(...want.filter(i=>!i.st).slice(0,29));k=0;await Promise.all([worker(),worker(),worker(),worker(),worker()])}
 }finally{stBusy=false;if(found){phSave();clearTimeout(pvDraw);pvDraw=setTimeout(render,400)}
  // more places still waiting on screen: carry on
  if(!stOff&&S.origin&&visible().slice(0,S.shown+12).some(i=>i.type==="place"&&!i.photo&&!i.st&&!i.mapc))setTimeout(loadStreet,found?600:2500)}
}
let phBusy=false;
let fpShown=0;
async function loadPhotos(){
 if(phBusy||!/^https?:$/.test(location.protocol))return;phBusy=true;
 try{
  const want=S.items.filter(i=>i.type==="place"&&(!i.photo||i.photo.st||i.photo.fp)&&(i.pic||i.qid));applyPhotos(want);
  const qids=[...new Set(want.filter(i=>!i.pic&&i.qid&&PH["q:"+i.qid]===undefined).map(i=>i.qid))].slice(0,300);
  for(let n=0;n<qids.length;n+=100){const chunk=qids.slice(n,n+100);
   try{const q=`SELECT ?i ?img WHERE{VALUES ?i{${chunk.map(x=>"wd:"+x).join(" ")}} ?i wdt:P18 ?img}`;
    const j=await getJSON("https://query.wikidata.org/sparql?format=json&query="+encodeURIComponent(q));const got={};
    for(const b of j.results?.bindings||[]){const id=String(b.i?.value||"").split("/").pop();if(!got[id])try{got[id]=decodeURIComponent(String(b.img?.value||"").split("/").pop()).replace(/_/g," ")}catch{}}
    for(const id of chunk)PH["q:"+id]=got[id]||""}catch{}}
  applyPhotos(want);
  const files=[...new Set(want.filter(i=>i.pic&&PH["f:"+i.pic]===undefined).map(i=>i.pic))].slice(0,300);
  for(let n=0;n<files.length;n+=50){const chunk=files.slice(n,n+50);
   try{const j=await getJSON("https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=480&iiextmetadatafilter=Artist|LicenseShortName&titles="+encodeURIComponent(chunk.map(f=>"File:"+f).join("|")));
    const from={};for(const x of j.query?.normalized||[])from[x.to]=x.from;const got={};
    for(const p of Object.values(j.query?.pages||{})){const ii=p.imageinfo?.[0],name=String(from[p.title]||p.title||"").replace(/^File:/,"");
     if(ii&&/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(ii.thumburl||"")&&/\.(jpe?g|png|webp|gif|tiff?)$/i.test(p.title||""))
      got[name]={s:ii.thumburl,a:plain(ii.extmetadata?.Artist?.value),l:plain(ii.extmetadata?.LicenseShortName?.value),p:/^https:\/\/commons\.wikimedia\.org\//.test(ii.descriptionurl||"")?ii.descriptionurl:""}}
    for(const f of chunk)PH["f:"+f]=got[f]||0}
   catch{ // Wikimedia busy: show the file anyway through its plain address, and ask for the details another time
    for(const i of want)if(i.pic&&chunk.includes(i.pic)&&!i.fpBad&&(!i.photo||i.photo.st)&&/\.(jpe?g|png|webp)$/i.test(i.pic)){
     const f=encodeURIComponent(i.pic.replace(/ /g,"_"));i.photo={s:"https://commons.wikimedia.org/wiki/Special:FilePath/"+f+"?width=480",a:"Wikimedia Commons",p:"https://commons.wikimedia.org/wiki/File:"+f,fp:1};fpShown=1}}}
  phSave();
  if(applyPhotos(want)|fpShown){fpShown=0;try{store.set("items",S.items.slice(0,900))}catch{}render()}
 }finally{phBusy=false}
}
// last resort for a place nobody has photographed: a little map of the spot (OpenStreetMap), with a pin
function mapHtml(i){const lat=+i.lat,lon=+i.lon;if(!isFinite(lat)||!isFinite(lon))return "";
 const z=17,n=2**z,px=(lon+180)/360*n*256,py=(1-Math.log(Math.tan(lat*Math.PI/180)+1/Math.cos(lat*Math.PI/180))/Math.PI)/2*n*256;
 const tx=Math.floor(px/256),ty=Math.floor(py/256);let h="";
 for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const x=((tx+dx)%n+n)%n,y=ty+dy;if(y<0||y>=n)continue;
  h+=`<img src="https://tile.openstreetmap.org/${z}/${x}/${y}.png" alt="" loading="lazy" decoding="async" style="left:calc(50% + ${Math.round((tx+dx)*256-px)}px);top:calc(50% + ${Math.round((ty+dy)*256-py)}px)" onerror="this.remove()">`}
 return `<span class="mapc" aria-hidden="true">${h}<svg class="pin" viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg></span><a class="phcred" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>`}
const photoHtml=i=>i.photo?`<img class="ph" src="${esc(i.photo.s)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="phFail(this)">${i.photo.p?`<a class="phcred" href="${esc(i.photo.p)}" target="_blank" rel="noopener">© ${esc(i.photo.a||"Wikimedia Commons")}${i.photo.l?" · "+esc(i.photo.l):""}</a>`:""}`:"";
document.addEventListener("error",e=>{const x=e.target;if(x&&x.classList&&x.classList.contains("ph")){x.nextElementSibling?.classList.contains("phcred")&&x.nextElementSibling.remove();x.remove()}},true);

// ---------------- weather: on rainy, snowy, very hot or freezing days indoor ideas come first ----------------
async function loadWeather(o){
 S.wx="";S.wxOff=false;const k="oa:wx:"+o.lat.toFixed(2)+","+o.lon.toFixed(2);
 try{const c=JSON.parse(sessionStorage.getItem(k)||"null");if(c&&Date.now()-c.t<30*60e3){S.wx=c.w;return}}catch{}
 try{const j=await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${o.lat.toFixed(3)}&longitude=${o.lon.toFixed(3)}&current=temperature_2m,weather_code&timezone=auto`);
  const w=+j.current?.weather_code,c=+j.current?.temperature_2m;
  S.wx=w>=95?"wxStorm":(w>=71&&w<=77)||w===85||w===86?"wxSnow":(w>=51&&w<=67)||(w>=80&&w<=82)?"wxRain":c>=35?"wxHot":c<=0?"wxCold":"";
  try{sessionStorage.setItem(k,JSON.stringify({t:Date.now(),w:S.wx}))}catch{}}catch{}
}
const wxOn=()=>!!S.wx&&!S.wxOff&&!S.indoor&&S.when!=="weekend";
const noteUrl=(p,z=19)=>`https://www.openstreetmap.org/note/new?lat=${(+p.lat).toFixed(5)}&lon=${(+p.lon).toFixed(5)}#map=${z}/${(+p.lat).toFixed(5)}/${(+p.lon).toFixed(5)}`;

// ---------------- town events (needs the small helper server) ----------------
const PRICE_CAP=[0,15,40,100,Infinity];
async function townEvents(o,radiusKm,srcs){
 const qs=new URLSearchParams({lat:o.lat.toFixed(4),lon:o.lon.toFixed(4),km:Math.max(3,Math.min(radiusKm,40)).toFixed(1),days:30});
 if(srcs&&srcs.length)qs.set("src",JSON.stringify(srcs));else if(srcs)return [];
 let j;try{j=await getJSON(apiUrl("city-events?"+qs))}catch{return []}
 const got=(j.sites||[]).map(s=>({town:String(s.town||""),site:safeUrl(s.site),found:+s.found||0}));
 S.sites=[...(srcs?S.sites||[]:[]),...got].filter((s,n,a)=>a.findIndex(x=>x.site===s.site)===n);store.set("sites",S.sites);
 return (j.events||[]).map((e,n)=>{
  const exact=isFinite(e.lat)&&isFinite(e.lon);
  const tier=e.free?0:e.price!=null?PRICE_CAP.findIndex(c=>e.price<=c):null;
  return {id:"ev"+n+"_"+e.start,type:"event",name:String(e.title||""),kind:"town",town:String(e.town||""),group:"town",min:+e.min||0,max:+e.max||120,
   price:tier??2,unknownPrice:tier==null,priceTxt:e.free?"":e.price?`${e.currency||""} ${e.price}`.trim():"",indoor:false,stay:90,
   lat:exact?+e.lat:+e.townLat,lon:exact?+e.lon:+e.townLon,approx:!exact,site:safeUrl(e.url),venue:String(e.where||""),desc:String(e.desc||""),
   date:e.start,end:e.end,allDay:!!e.allDay,limited:!!e.limited,source:String(e.source||""),photo:webPhoto(e.image,safeUrl(e.url)||"")};
 }).filter(i=>i.name&&isFinite(i.lat));
}

// ---------------- search ----------------
let busy=false,searchNo=0;
async function search(origin){
 const my=++searchNo;editing=false;busy=true;$("go").disabled=true;$("errors").innerHTML="";$("loading").hidden=false;$("list").innerHTML=SKEL;$("spot").innerHTML="";$("rails").innerHTML="";$("moreRow").hidden=true;$("title").textContent=t("looking");$("meta").textContent="";
 try{
  const o=origin,rk=reachKm();
  const evP=/^https?:$/.test(location.protocol)?townEvents(o,rk):Promise.resolve([]);
  const wxP=loadWeather(o);
  let failed=false,stale=false,fewer=false,towns=[],later=null;
  let [pl,ev0]=await Promise.all([
   getPlaces(o,rk).then(r=>{stale=!!r.stale;fewer=!!r.fewer;towns=r.towns||[];later=r.later;return r.items}).catch(()=>{failed=true;return null}),
   Promise.race([evP,sleep(4000).then(()=>null)])]); // a sleeping free server can take a minute: don't make people wait for it
  const merge=ev=>{const seen=new Set();return [...(pl||[]),...(ev||[])].filter(i=>{const k=i.name+"|"+i.kind+"|"+(i.date||"");if(seen.has(k))return false;seen.add(k);i.km=km(o,i);i.mins=travelMin(i.km);return i.mins<=S.minutes})};
  let counted=false;
  const commit=items=>{if(!counted){hit("search",{country:o.cc||S.country});counted=true}S.origin=o;S.items=items;store.set("origin",o);try{store.set("items",items.slice(0,900))}catch{}};
  if(pl||(ev0&&ev0.length))commit(merge(ev0));
  if(pl)findPhotos(o,rk,my);
  if(failed)err(t("e_busy"),()=>search(o));else if(fewer)err(t("e_fewer"),()=>search(o),true);else if(stale)err(t("savedCopy"),()=>{localStorage.removeItem(PC_KEY);search(o)},true);
  // events arriving later (the town's own site, then nearby towns, libraries, museums...) join the list as they come
  let evAll=ev0||[];
  const more=ev=>{if(my!==searchNo||!ev.length)return;evAll=[...evAll,...ev];commit(merge(evAll));render();loadPhotos()};
  if(ev0===null)evP.then(more);
  const asked=new Set(),askSources=()=>{
   if(!pl||!/^https?:$/.test(location.protocol))return;
   const srcs=[...towns,...venueSources(pl.map(i=>({...i,km:km(o,i)})))].filter(x=>{const h=hostName(x.u);if(asked.has(h))return false;asked.add(h);return true});
   if(srcs.length)townEvents(o,rk,srcs).then(more);
  };
  askSources();
  // the full map list, when a slow map server answers after the quick list was shown
  if(later)later.then(r=>{if(my!==searchNo)return;const wd=pl;
   const same=(i,w)=>(i.qid&&i.qid===w.qid)||(km(i,w)<=(["park","nature","garden","beach","zoo","themepark"].includes(i.kind)?1.5:.5)&&sameName(i.name,w.name));
   const extra=wd.filter(w=>{const i=r.items.find(i=>same(i,w));if(!i)return true;i.qid||=w.qid;if(!i.pic&&!i.photo&&w.pic)i.pic=w.pic;if(!i.photo&&w.photo)i.photo=w.photo;if(!i.site&&w.site)i.site=w.site;return false});
   pl=[...r.items,...extra];towns=r.towns;
   $("errors").innerHTML="";commit(merge(evAll));render();loadPhotos();askSources();findPhotos(o,rk,my)}).catch(()=>{});
  wxP.then(()=>{if(my===searchNo&&S.wx)render()});
  S.shown=24;S.sel=null;S.plan=null;
 }finally{busy=false;$("go").disabled=false;$("loading").hidden=true;drawAll();render(true);
  if(innerWidth<700)document.querySelector("nav.tabs").scrollIntoView({behavior:"smooth"});loadPhotos()}
}
$("search").addEventListener("submit",async e=>{
 e.preventDefault();if(busy)return;
 S.zip=$("zip").value.trim();S.country=$("country").value;S.mode=$("mode").value;S.minutes=+$("minutes").value;
 ["zip","country","mode","minutes"].forEach(k=>store.set(k,S[k]));
 if(!S.zip)return;
 S.recent=[{zip:S.zip,country:S.country},...S.recent.filter(x=>x.zip!==S.zip||x.country!==S.country)].slice(0,6);store.set("recent",S.recent);drawRecent();
 show("ideas");$("errors").innerHTML="";
 let o;
 try{busy=true;$("loading").hidden=false;$("title").textContent=t("looking");o=await geocode(S.zip,S.country)}
 catch{busy=false;$("loading").hidden=true;render();return err(t("e_net"))}
 busy=false;
 if(!o){$("loading").hidden=true;render();return err(t("e_notFound",{q:S.zip}))}
 search(o);
});
$("locate").addEventListener("click",()=>{
 if(!navigator.geolocation)return err(t("e_loc"));
 $("loading").hidden=false;
 navigator.geolocation.getCurrentPosition(async p=>{
  S.mode=$("mode").value;S.minutes=+$("minutes").value;
  const o={lat:p.coords.latitude,lon:p.coords.longitude};Object.assign(o,await reverse(o.lat,o.lon));
  if(o.cc&&COUNTRIES.some(c=>c[0]===o.cc)){S.country=o.cc;$("country").value=o.cc;store.set("country",o.cc)}
  show("ideas");search(o);
 },()=>{$("loading").hidden=true;err(t("e_loc"))},{timeout:15000,maximumAge:300000});
});
["mode","minutes"].forEach(id=>$(id).addEventListener("change",()=>{S.mode=$("mode").value;S.minutes=+$("minutes").value;store.set("mode",S.mode);store.set("minutes",S.minutes);if(S.origin&&!busy)search(S.origin)}));
function err(m,retry,soft){
 const icon=soft?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>':"";
 const btn=retry?` <button type="button" class="link" id="retry">${esc(t("tryAgain"))}</button>`:"";
 $("errors").innerHTML=`<div class="${soft?"note":"err"}" role="${soft?"status":"alert"}">${icon}<span>${esc(m)}${btn}</span></div>`;
 if(retry)$("retry").onclick=()=>{if(!busy)retry()};
}

// ---------------- filtering ----------------
function ageRange(){if(S.exact!==""&&!isNaN(+S.exact)){const a=+S.exact;return [a,a]}return AGES.find(a=>a.id===S.age).r}
function range(){
 const now=new Date(),s=new Date(now),e=new Date(now);
 if(S.when==="today")e.setHours(23,59,59);
 else if(S.when==="weekend"){const d=now.getDay();if(d!==6&&d!==0){s.setDate(now.getDate()+6-d);s.setHours(0,0,0)}e.setTime(s.getTime());if(s.getDay()===6)e.setDate(s.getDate()+1);e.setHours(23,59,59)}
 else e.setDate(now.getDate()+(S.when==="week"?7:30));
 return [s,e];
}
function inRange(i){if(!i.date)return true;const [a,b]=range(),st=parseLocal(i.date),en=i.end?parseLocal(i.end):new Date(st.getTime()+3*36e5);return st<=b&&en>=a}
function isToday(i){if(!i.date)return false;const n=new Date(),a=new Date(n.getFullYear(),n.getMonth(),n.getDate()),b=new Date(a.getTime()+864e5),st=parseLocal(i.date),en=i.end?parseLocal(i.end):st;return st<b&&en>=a}
const ikey=i=>(i.name+"|"+i.kind).toLowerCase();
function visible(anyGroup){
 const [lo,hi]=ageRange(),q=$("q").value.trim().toLowerCase(),hid=new Set(S.hidden);
 let v=S.items.filter(i=>!hid.has(ikey(i))&&(anyGroup||S.groups.includes(i.group))&&inRange(i)&&i.min<=hi&&i.max>=lo&&(S.price===4||(!i.unknownPrice&&i.price<=S.price))&&(!S.limited||i.limited)&&(!S.indoor||i.indoor)&&(!q||(i.name+" "+t("k_"+i.kind)).toLowerCase().includes(q)));
 // repeating town events: keep the next one and count the rest
 const once=new Map();
 v=v.sort((a,b)=>(a.date||"")<(b.date||"")?-1:1).filter(i=>{if(i.type!=="event"){return true}const k=i.name.toLowerCase(),f=once.get(k);if(f){f.more++;return false}i.more=0;once.set(k,i);return true});
 const s=$("sort").value;
 const by={near:(a,b)=>a.km-b.km,cheap:(a,b)=>a.price-b.price||a.km-b.km,soon:(a,b)=>(a.date||"~")<(b.date||"~")?-1:(a.date||"~")>(b.date||"~")?1:a.km-b.km,az:(a,b)=>a.name.localeCompare(b.name,locale())}[s];
 v.sort(by);
 return wxOn()?[...v.filter(i=>i.indoor),...v.filter(i=>!i.indoor)]:v;
}
function pickOfDay(v){
 const day=new Date().toDateString();let best=null,bs=-1e9;
 for(const i of v){
  let h=0;for(const c of i.name+day)h=(h*31+c.charCodeAt(0))>>>0;
  const s=(i.limited?3:0)+(isToday(i)?2:0)+(["zoo","aquarium","museum","themepark","planetarium","beach","nature","waterpark"].includes(i.kind)?1.5:0)+(i.site?0.5:0)-i.mins/25+(h%100)/60;
  if(s>bs){bs=s;best=i}
 }
 return best;
}

// ---------------- rendering ----------------
const ageTxt=i=>i.min>=16?t("ageOnly",{n:i.min}):i.max<=17?t("ageRange",{a:i.min,b:i.max}):i.min>0?t("agePlus",{n:i.min}):t("allAges");
const kindLabel=i=>i.kind==="town"?t("townEvent",{town:i.town||""}).trim():t("k_"+i.kind);
const isSaved=i=>S.saved.some(s=>ikey(s)===ikey(i));
function priceTxt(i){
 if(i.type==="event")return i.price===0&&!i.unknownPrice?t("free"):i.priceTxt||t("priceOnSite");
 return i.price===0?t("free"):t("typical",{p:"$".repeat(i.price)});
}
function dateTxt(i){
 if(!i.date)return "";
 const st=parseLocal(i.date),en=i.end?parseLocal(i.end):null,now=new Date();
 const day=d=>d.toLocaleDateString(locale(),{weekday:"short",month:"short",day:"numeric"});
 const time=d=>d.toLocaleTimeString(locale(),{hour:"numeric",minute:"2-digit"});
 if(en&&en.toDateString()!==st.toDateString())return st<=now?t("onNow",{d:en.toLocaleDateString(locale(),{month:"short",day:"numeric"})}):`${day(st)} – ${en.toLocaleDateString(locale(),{month:"short",day:"numeric"})}`;
 return i.allDay?`${day(st)}, ${t("allDay")}`:`${day(st)}, ${time(st)}`;
}
const ll=p=>`${(+p.lat).toFixed(5)},${(+p.lon).toFixed(5)}`;
function mapUrl(i){const q=ll(i);return APPLE?`https://maps.apple.com/?ll=${q}&q=${encodeURIComponent(i.name)}`:`https://www.google.com/maps/search/?api=1&query=${q}`}
function dirUrl(i){const o=S.origin,m={drive:"driving",transit:"transit",bike:"bicycling",walk:"walking"}[S.mode],am={drive:"d",transit:"r",bike:"c",walk:"w"}[S.mode];
 return APPLE?`https://maps.apple.com/?saddr=${ll(o)}&daddr=${ll(i)}&dirflg=${am}`:`https://www.google.com/maps/dir/?api=1&origin=${ll(o)}&destination=${ll(i)}&travelmode=${m}`}
const kmTxt=i=>i.km<10?i.km.toFixed(1):Math.round(i.km);
const CLOCK='<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
function pills(i,badges){
 const today=isToday(i),o=i.type==="place"?openNow(i.hours):null;
 return `${badges&&today?`<span class="pill today">${esc(t("today"))}</span>`:""}${badges&&i.limited?`<span class="pill hot">${esc(t("limited"))}</span>`:""}${badges&&o!=null?`<span class="pill ${o?"open":""}">${esc(t(o?"openNow":"closedNow"))}</span>`:""}<span class="pill">${ICON(CLOCK)}${esc(t("min",{n:i.mins}))} ${esc(t("m_"+S.mode))} · ${kmTxt(i)} km</span><span class="pill${i.price===0&&!i.unknownPrice?" free":""}">${esc(priceTxt(i))}</span><span class="pill">${esc(ageTxt(i))}</span>`;
}
const EV_ART=["#0e9aa7,#2563eb","#e0457b,#f59e0b","#7b4ddb,#e0457b","#059669,#0e9aa7","#d83a1f,#f59e0b","#2563eb,#7b4ddb"];
const hashOf=x=>[...String(x)].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7);
function cover(i,small){
 const g=gOf(i.group),o=i.type==="place"?openNow(i.hours):null,st=i.date&&parseLocal(i.date);
 const running=st&&i.end&&parseLocal(i.end).toDateString()!==st.toDateString()&&st<=new Date();
 const tile=st&&!running?`<span class="dtile"><small>${esc(st.toLocaleDateString(locale(),{month:"short"}))}</small><b>${st.getDate()}</b></span>`:"";
 const ev=i.type==="event"&&st;
 const art=ev?`<span class="evart" style="--a:${EV_ART[Math.abs(hashOf(i.town||i.source))%EV_ART.length]}"><span class="evday">${running?`<span class="evnow">${esc(t("onNow",{d:parseLocal(i.end).toLocaleDateString(locale(),{month:"short",day:"numeric"})}))}</span>`:`<small>${esc(st.toLocaleDateString(locale(),{weekday:"short"}))}</small><b>${st.getDate()}</b><small>${esc(st.toLocaleDateString(locale(),{month:"long"}))}</small>`}</span>${!small&&(i.venue||i.town)?`<span class="evwhere">${esc(String(i.venue||i.town).split(",")[0].slice(0,60))}</span>`:""}</span>`:"";
 const mp=!i.photo&&i.mapc&&i.type==="place";
 return `<div class="cover${i.photo||mp?" hasph":""}${mp?" ismap":""}${ev?" ev":""}" style="--c:${g.c}"><svg class="big" viewBox="0 0 24 24" aria-hidden="true">${g.ic}</svg>${art}${mp?mapHtml(i):photoHtml(i)}${tile}<span class="badges">${isToday(i)?`<span class="badge today">${esc(t("today"))}</span>`:""}${i.limited?`<span class="badge hot">${esc(t("limited"))}</span>`:""}${o!=null&&!small?`<span class="badge ${o?"open":"shut"}">${esc(t(o?"openNow":"closedNow"))}</span>`:""}</span></div>`;
}
function links(i){
 return `${S.origin?`<a href="${esc(dirUrl(i))}" target="_blank" rel="noopener">${esc(t("directions"))}</a>`:`<a href="${esc(mapUrl(i))}" target="_blank" rel="noopener">${esc(t("map"))}</a>`}${i.site?`<a href="${esc(i.site)}" target="_blank" rel="noopener">${esc(t(i.type==="event"?"eventPage":"website"))}</a>`:""}`;
}
function card(i,ctx="ideas"){
 const g=gOf(i.group),sv=isSaved(i),dt=dateTxt(i);
 return `<article class="card${i.id===S.sel?" on":""}" data-id="${esc(i.id)}">
  ${cover(i)}<button type="button" class="heart" data-act="save" aria-pressed="${sv}" aria-label="${esc(t(sv?"unsave":"save"))}: ${esc(i.name)}">${HEART}</button>
  <div class="cbody"><span class="kind" style="color:${g.c}">${ICON(g.ic)}${esc(kindLabel(i))}</span>
  <h3>${esc(i.name)}</h3>
  ${dt?`<span class="when">${esc(dt)}${i.more?` (${esc(t("moreDates",{n:i.more}))})`:""}${i.venue?" · "+esc(i.venue):""}</span>`:""}
  ${i.desc?`<p class="desc">${esc(i.desc)}</p>`:""}
  <div class="facts">${pills(i)}</div>
  ${i.hours?`<span class="meta">${esc(t("hours",{h:i.hours}))}</span>`:""}
  ${i.source?`<span class="meta">${esc(t("from",{site:i.source}))}</span>`:""}
  <div class="acts">${links(i)}${ctx==="ideas"?`<button type="button" class="link" data-act="hide">${esc(t("hide"))}</button>`:""}${i.id===S.sel&&i.type==="place"?`<a href="${esc(noteUrl(i))}" target="_blank" rel="noopener">${esc(t("report"))}</a>`:""}</div></div>
 </article>`;
}
function spotlight(i){
 const g=gOf(i.group),dt=dateTxt(i);
 return `<article class="spot" data-id="${esc(i.id)}">
  <div class="art${i.photo?" hasph":""}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g.ic}</svg>${photoHtml(i)}</div>
  <div class="body"><span class="eyebrow">${esc(t("pick"))} · ${esc(kindLabel(i))}</span><h3>${esc(i.name)}</h3>
   ${dt?`<span class="when">${esc(dt)}</span>`:""}${i.desc?`<p class="desc" style="color:#e5e4de">${esc(i.desc)}</p>`:""}
   <div class="facts">${pills(i,1)}</div>${i.hours?`<span class="meta">${esc(t("hours",{h:i.hours}))}</span>`:""}
   <div class="acts">${links(i)}<button type="button" class="link" data-act="save">${esc(t(isSaved(i)?"saved":"save"))}</button></div></div>
 </article>`;
}
function mini(i){
 return `<article class="mini" data-id="${esc(i.id)}">${cover(i,1)}<div class="cbody"><h3>${esc(i.name)}</h3><span class="meta">${esc(dateTxt(i)||kindLabel(i))}</span><span class="meta">${esc(t("min",{n:i.mins}))} · ${esc(priceTxt(i))}</span></div></article>`;
}
const SKEL=`<div class="card skel" aria-hidden="true"><div class="cover"></div><div class="cbody"><i></i><i></i><i class="s"></i></div></div>`.repeat(6);
let map,layer;
function drawMap(v,fit){
 if(!window.L||!S.origin){$("map").hidden=true;return}
 $("map").hidden=false;
 if(!map){map=L.map("map",{scrollWheelZoom:false});L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);layer=L.layerGroup().addTo(map)}
 layer.clearLayers();
 L.circleMarker([S.origin.lat,S.origin.lon],{radius:9,color:"#1b1b1f",weight:3,fillColor:"#ffd23f",fillOpacity:1}).addTo(layer);
 const pts=[[S.origin.lat,S.origin.lon]];
 for(const i of v){const m=L.circleMarker([i.lat,i.lon],{radius:i.id===S.sel?10:7,color:"#fff",weight:2,fillColor:gOf(i.group).c,fillOpacity:.95});m.bindTooltip(i.name);m.on("click",()=>select(i.id));m.addTo(layer);pts.push([i.lat,i.lon])}
 if(fit)pts.length>1?map.fitBounds(pts,{padding:[30,30],maxZoom:14}):map.setView(pts[0],12);
 setTimeout(()=>map.invalidateSize(),0);
}
function select(id){S.sel=id;if($("main").classList.contains("mapOpen")&&innerWidth<700)$("mapFab").click();render();const el=document.querySelector(`[data-id="${CSS.escape(id)}"]`);if(el)el.scrollIntoView({behavior:"smooth",block:"nearest"})}
function render(fit){
 $("c-saved").textContent=S.saved.length;eventPhotos();
 compact();$("mapFab").hidden=!S.origin||S.view!=="ideas";
 if(!S.origin){$("c-ideas").textContent=0;$("rails").innerHTML="";$("cats").innerHTML="";$("list").innerHTML=`<div class="empty"><strong>${esc(t("welcome"))}</strong>${esc(t("welcomeHint"))}</div>`;$("spot").innerHTML="";$("moreRow").hidden=true;$("map").hidden=true;$("sitesBox").hidden=true;if(!busy){$("title").textContent=t("whereTo");$("meta").textContent=t("startHint")}return}
 const v=visible(),pick=(wxOn()&&pickOfDay(v.filter(i=>i.indoor)))||pickOfDay(v),rest=v.filter(i=>i!==pick),page=rest.slice(0,S.shown);
 drawCats();
 const q=$("q").value.trim(),rails=[];
 if(!q&&S.groups.length>1&&v.length>8){
  const now=v.filter(i=>i!==pick&&i.type==="event"&&(isToday(i)||i.limited)).slice(0,10);
  const free=v.filter(i=>i!==pick&&i.price===0&&!i.unknownPrice&&i.type!=="event").slice(0,10);
  if(now.length>=2)rails.push(["railNow",now]);if(free.length>=3)rails.push(["railFree",free]);
 }
 $("rails").innerHTML=rails.map(([k,list])=>`<section class="rail"><h2>${esc(t(k))}</h2><div class="track">${list.map(mini).join("")}</div></section>`).join("");
 $("c-ideas").textContent=v.length;
 if(!busy){$("title").textContent=v.length?(v.length===1?t("count1"):t("countN",{n:v.length})):t("none");
  $("meta").textContent=t("metaLine",{m:S.minutes,mode:t("m_"+S.mode),place:S.origin.name||t("myLocation")})}
 $("wx").hidden=!wxOn();if(wxOn())$("wx").innerHTML=`<span>${esc(t(S.wx))}</span> <button type="button" class="link" id="wxUndo">${esc(t("wxUndo"))}</button>`;
 $("addPlace").href=noteUrl(S.origin,15);
 $("spot").innerHTML=pick?spotlight(pick):"";
 $("list").innerHTML=v.length?page.map(i=>card(i)).join(""):`<div class="empty"><strong>${esc(t("noMatch"))}</strong>${esc(t("noMatchHint"))}</div>`;
 $("moreRow").hidden=false;$("more").hidden=rest.length<=S.shown;
 const nh=S.items.filter(i=>S.hidden.includes(ikey(i))).length;$("unhide").hidden=!nh;$("unhide").textContent=t("showHidden",{n:nh});
 $("sitesBox").hidden=!S.sites.length;
 $("sites").innerHTML=S.sites.map(s=>`<li>${s.site?`<a href="${esc(s.site)}" target="_blank" rel="noopener">${esc(s.town||s.site)}</a>`:esc(s.town)}<span>${esc(s.found?t("nEvents",{n:s.found}):t("noCal"))}</span></li>`).join("");
 drawMap(pick?[pick,...page]:page,fit);
 schedulePreviews();setTimeout(gWatch,50);
}
// category row: one tap shows just that kind, like the icon rows in big travel apps
function nightOK(){return S.age==="adult"||S.age==="senior"||(S.exact!==""&&+S.exact>=drinkAge())}
function drawCats(){
 const base=visible(true),gs=GROUPS.filter(g=>g.id!=="night"||nightOK()||S.groups.includes("night"));
 const one=S.groups.length===1?S.groups[0]:"";
 $("cats").innerHTML=`<button type="button" class="cat" data-g="" aria-pressed="${!one}"><span class="ci">${ICON('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>')}</span><span>${esc(t("catAll"))}</span></button>`+
  gs.map(g=>{const n=base.filter(i=>i.group===g.id).length;return `<button type="button" class="cat" data-g="${g.id}" aria-pressed="${one===g.id}" style="--c:${g.c}"${n?"":" disabled"}><span class="ci">${ICON(g.ic)}</span><span>${esc(t("g_"+g.id,{n:drinkAge()}).replace(/\s*\(.*\)$/,""))}</span><small>${n}</small></button>`}).join("");
}
$("cats").addEventListener("click",e=>{const b=e.target.closest(".cat");if(!b)return;const g=b.dataset.g;
 S.groups=g?[g]:[...DEF_GROUPS,...(nightOK()&&(S.age==="adult"||S.exact!=="")?["night"]:[])];store.set("groups",S.groups);clearVibe();S.shown=24;drawAll();render(true)});
$("rails").addEventListener("click",onCardClick);
$("wx").addEventListener("click",e=>{if(e.target.id==="wxUndo"){S.wxOff=true;render()}});
// phones: map on demand
$("mapFab").addEventListener("click",()=>{const o=$("main").classList.toggle("mapOpen");$("mapFab").querySelector("span").textContent=t(o?"showList":"showMap");
 if(o)setTimeout(()=>{map&&map.invalidateSize();$("map").scrollIntoView({behavior:"smooth",block:"center"})},30);else $("list").scrollIntoView({behavior:"smooth"})});
// after a search the big header folds into one line; tap it to change the search
let editing=false;
function compact(){
 const c=!!S.origin&&!editing;document.querySelector("header").classList.toggle("compact",c);
 if(S.origin)$("sumText").innerHTML=`<b>${esc(S.origin.name||t("myLocation"))}</b> · ${esc(t("min",{n:S.minutes}))} ${esc(t("m_"+S.mode))}`;
}
$("summary").addEventListener("click",()=>{editing=true;compact();$("zip").focus()});
function findItem(id){return S.items.find(i=>i.id===id)||S.saved.find(i=>i.id===id)}
function onCardClick(e){
 const b=e.target.closest("[data-act]"),el=e.target.closest("[data-id]");if(!el)return;
 const i=findItem(el.dataset.id);if(!i)return;
 if(!b){if(!e.target.closest("a")&&S.view==="ideas"){S.sel=i.id;render();if(map)map.panTo([i.lat,i.lon])}return}
 if(b.dataset.act==="save"){
  if(isSaved(i)){S.saved=S.saved.filter(s=>ikey(s)!==ikey(i));toast(t("toastRemoved"))}
  else{hit("save");S.saved=[{...i,place:S.origin?.name||""},...S.saved];toast(t("toastSaved"))}
  store.set("saved",S.saved);render();if(S.view==="saved")renderSaved();
 }else if(b.dataset.act==="hide"){S.hidden=[...S.hidden,ikey(i)];store.set("hidden",S.hidden);render();toast(t("toastHidden"))}
}
for(const id of ["list","spot","savedList"])$(id).addEventListener("click",onCardClick);
$("unhide").addEventListener("click",()=>{const ks=new Set(S.items.map(ikey));S.hidden=S.hidden.filter(k=>!ks.has(k));store.set("hidden",S.hidden);render()});
function asText(items){return items.map(i=>`• ${i.name} (${kindLabel(i)})${dateTxt(i)?` — ${dateTxt(i)}`:""}\n  ${mapUrl(i)}`).join("\n")}
$("share").addEventListener("click",()=>{const v=visible().slice(0,30);if(v.length)share(t("listHead",{place:S.origin.name}),t("listHead",{place:S.origin.name})+"\n\n"+asText(v)+"\n\n"+t("foundWith")+" "+location.origin+location.pathname)});
$("shareSaved").addEventListener("click",()=>{if(S.saved.length)share(t("savedHead"),t("savedHead")+"\n\n"+asText(S.saved)+"\n\n"+t("foundWith"))});
function renderSaved(){
 $("c-saved").textContent=S.saved.length;
 $("savedList").innerHTML=S.saved.length?S.saved.map(i=>card({...i,mins:i.mins||0,km:i.km||0},"saved")).join(""):`<div class="empty"><strong>${esc(t("noSaved"))}</strong>${esc(t("noSavedHint"))}</div>`;
}

// ---------------- plan my day (no AI: nearby stops, in a sensible order) ----------------
const TEMPLATES={
 morning:{start:9*60,steps:[["out","fun"],["cul","fun","out"],["food"]]},
 afternoon:{start:12*60+30,steps:[["cul","fun","town"],["out","fun"],["food"],["fun","cul","out"]]},
 evening:{start:17*60,steps:[["food","town"],["fun","cul","town"],["night","fun"]]},
 full:{start:9*60+30,steps:[["out","fun"],["cul","town"],["food"],["fun","out"],["cul","fun"],["food","night"]]}};
// a timed event that starts today joins the plan only if we'd get there around its start time
function startMin(i){if(i.type!=="event"||i.allDay)return null;const st=parseLocal(i.date);if(!isToday({date:i.date})||st.toDateString()!==new Date().toDateString())return null;return st.getHours()*60+st.getMinutes()}
function fitsTime(i,clock,here){
 if(i.type!=="event")return true;
 const st=parseLocal(i.date),en=i.end?parseLocal(i.end):null,today=new Date().toDateString();
 if(i.allDay)return true;
 if(st.toDateString()!==today){if(!en)return false;const h=st.getHours()*60+st.getMinutes();return Math.abs(h-clock)<=90} // runs several days: at its usual time
 const at=clock+travelMin(km(here,i)),h=startMin(i);return h>=at-15&&h<=at+90;
}
function makePlan(){
 const pool=visible().filter(i=>i.type!=="event"||isToday(i));
 const used=new Set(),stops=[];let here=S.origin,clock=TEMPLATES[S.slot].start,usedKinds=new Set();
 const rnd=S.planSeed||0;
 for(const groups of TEMPLATES[S.slot].steps){
  const cands=pool.filter(i=>groups.includes(i.group)&&!used.has(i.id)&&!(i.group==="night"&&S.slot==="morning")&&fitsTime(i,clock,here));
  if(!cands.length)continue;
  const score=i=>km(here,i)+(usedKinds.has(i.kind)?3:0)-(i.limited?1.5:0)-(isToday(i)?1:0)+(((i.name.length*7+rnd*13)%10)/10)*(rnd?2.5:0);
  const best=cands.sort((a,b)=>score(a)-score(b))[0];
  const leg=stops.length?travelMin(km(here,best)):travelMin(km(S.origin,best));
  clock=Math.max(clock+leg,startMin(best)??0);stops.push({...best,at:clock,leg});clock+=best.stay;used.add(best.id);usedKinds.add(best.kind);here=best;
 }
 return stops.length>=2?{slot:S.slot,stops,end:clock,place:S.origin.name||"",mode:S.mode}:null;
}
const hhmm=m=>{const d=new Date();d.setHours(Math.floor(m/60),Math.round(m%60/5)*5,0,0);return d.toLocaleTimeString(locale(),{hour:"numeric",minute:"2-digit"})};
function renderPlan(){
 $("makePlan").textContent=t(S.plan?"newPlan":"makePlan");$("sharePlan").hidden=!S.plan;
 if(!S.plan){$("planOut").innerHTML=`<div class="empty"><strong>${esc(t("noPlan"))}</strong>${esc(t(S.origin?"noPlanHint":"noPlanFirst"))}</div>`;return}
 const p=S.plan;
 $("planOut").innerHTML=`<h2 style="font-size:clamp(24px,3vw,32px);margin-bottom:12px">${esc(t("planTitle",{slot:t("s_"+p.slot),place:p.place||S.origin?.name||""}))}</h2>
 <ol class="steps">${p.stops.map((s,n)=>`${n?`<li class="travelLeg">${esc(t("legTo",{n:s.leg,mode:t("m_"+(p.mode||S.mode))}))}</li>`:""}<li class="step"><time>${esc(hhmm(s.at))}</time><span class="knob"></span><div class="box"><span class="kind" style="color:${gOf(s.group).c}">${ICON(gOf(s.group).ic)}${esc(kindLabel(s))}</span><h3>${esc(s.name)}</h3><div class="facts"><span class="pill">${esc(t("stayFor",{n:s.stay}))}</span><span class="pill${s.price===0&&!s.unknownPrice?" free":""}">${esc(priceTxt(s))}</span></div>${s.hours?`<span class="meta">${esc(t("hours",{h:s.hours}))}</span>`:""}<div class="acts">${links(s)}${S.origin&&!p.shared?`<button type="button" class="link" data-swap="${n}">${esc(t("swapStop"))}</button><button type="button" class="link" data-rm="${n}">${esc(t("removeStop"))}</button>`:""}</div></div></li>`).join("")}</ol>`;
}
$("makePlan").addEventListener("click",()=>{
 if(!S.origin){renderPlan();return}
 S.planSeed=S.plan?(S.planSeed||0)+1:0;
 S.plan=makePlan();
 if(S.plan)hit("plan");
 if(!S.plan)$("planOut").innerHTML=`<div class="empty"><strong>${esc(t("noPlan"))}</strong>${esc(t("planFail"))}</div>`;else renderPlan();
 $("makePlan").textContent=t(S.plan?"newPlan":"makePlan");$("sharePlan").hidden=!S.plan;
});
// swap or remove one stop, then redo the times for the stops after it
function retime(p){
 let here=S.origin,clock=TEMPLATES[p.slot].start;
 for(const s of p.stops){s.leg=travelMin(km(here,s));clock=Math.max(clock+s.leg,startMin(s)??0);s.at=clock;clock+=s.stay;here=s}
 p.end=clock;
}
$("planOut").addEventListener("click",e=>{
 const p=S.plan;if(!p||p.shared||!S.origin)return;
 const sw=e.target.closest("[data-swap]"),rm=e.target.closest("[data-rm]");
 if(rm){if(p.stops.length<=2){toast(t("planTooShort"));return}p.stops.splice(+rm.dataset.rm,1);retime(p);renderPlan();return}
 if(!sw)return;
 const n=+sw.dataset.swap,cur=p.stops[n],prev=n?p.stops[n-1]:S.origin;
 p.tried=p.tried||{};(p.tried[n]=p.tried[n]||[]).push(cur.id);
 const used=new Set(p.stops.map(x=>x.id));
 const clock=cur.at-cur.leg;
 const cands=visible().filter(i=>(i.type!=="event"||isToday(i))&&i.group===cur.group&&!used.has(i.id)&&!p.tried[n].includes(i.id)&&fitsTime(i,clock,prev));
 if(!cands.length){p.tried[n]=[cur.id];toast(t("noSwap"));return}
 const score=i=>km(prev,i)+(i.kind===cur.kind?3:0)-(i.limited?1.5:0);
 p.stops[n]={...cands.sort((a,b)=>score(a)-score(b))[0]};
 retime(p);renderPlan();
});
// shareable link: the whole plan is packed into the web address, so no server or account is needed
const b64=j=>btoa(String.fromCharCode(...new TextEncoder().encode(j))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const unb64=x=>new TextDecoder().decode(Uint8Array.from(atob(x.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)));
function planLink(p){
 const o={s:p.slot,p:String(p.place||"").slice(0,80),m:p.mode,t:p.stops.map(x=>[String(x.name).slice(0,100),+(+x.lat).toFixed(5),+(+x.lon).toFixed(5),x.group,x.kind,x.at,x.leg,x.stay,x.price,x.unknownPrice?1:0,x.site||"",String(x.hours||"").slice(0,60),x.type==="event"?1:0,String(x.priceTxt||"").slice(0,30),String(x.town||"").slice(0,40)])};
 return location.origin+location.pathname+"?plan="+b64(JSON.stringify(o))+"#plan";
}
function readPlanLink(){
 try{
  const q=new URLSearchParams(location.search).get("plan");if(!q||q.length>6000)return null;
  const o=JSON.parse(unb64(q)),num=(v,d=0)=>Number.isFinite(+v)?+v:d;
  if(!Array.isArray(o.t)||!o.t.length||o.t.length>8||!TEMPLATES[o.s])return null;
  const stops=o.t.map(r=>({name:String(r[0]||"").slice(0,100),lat:num(r[1]),lon:num(r[2]),group:GROUPS.some(g=>g.id===r[3])?r[3]:"fun",kind:String(r[4]||"attraction").replace(/[^a-z_]/g,"").slice(0,24),
   at:num(r[5]),leg:num(r[6]),stay:num(r[7],60),price:Math.max(0,Math.min(4,num(r[8],2))),unknownPrice:!!r[9],site:safeUrl(String(r[10]||"")),hours:String(r[11]||"").slice(0,60),type:r[12]?"event":"place",priceTxt:String(r[13]||"").slice(0,30),town:String(r[14]||"").slice(0,40)}));
  if(stops.some(x=>!x.name||(!x.lat&&!x.lon)))return null;
  return{slot:o.s,place:String(o.p||"").slice(0,80),mode:SPEED[o.m]?o.m:"drive",stops,end:0};
 }catch{return null}
}
$("sharePlan").addEventListener("click",()=>{const p=S.plan;if(!p)return;const head=t("planTitle",{slot:t("s_"+p.slot),place:p.place||S.origin?.name||""});
 share(head,head+"\n\n"+p.stops.map(s=>`${hhmm(s.at)} — ${s.name} (${kindLabel(s)})\n  ${mapUrl(s)}`).join("\n")+"\n\n"+planLink(p)+"\n"+t("foundWith"))});

// ---------------- install & offline ----------------
let deferred=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;$("install").hidden=false});
$("install").addEventListener("click",async()=>{if(!deferred)return;deferred.prompt();const ch=await deferred.userChoice.catch(()=>null);if(ch&&ch.outcome==="accepted")hit("install");deferred=null;$("install").hidden=true});
const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
if(/iPhone|iPad|iPod/.test(navigator.userAgent)&&!standalone&&!store.get("iosTipSeen",false)){$("iosTip").hidden=false}
$("iosX").addEventListener("click",()=>{$("iosTip").hidden=true;store.set("iosTipSeen",true)});
const net=()=>{$("offline").hidden=navigator.onLine};addEventListener("online",net);addEventListener("offline",net);net();
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));

// ---------------- language ----------------
$("lang").addEventListener("change",async()=>{S.lang=$("lang").value;store.set("lang",S.lang);await loadLang(S.lang);applyText()});

// ---------------- start ----------------
(async()=>{
 await loadLang(S.lang);applyText();
 hit("visit",{app:!!standalone,lang:S.lang});
 const sp=readPlanLink();
 if(sp){sp.shared=true;S.plan=sp;show("plan")}
 else{const h=location.hash.slice(1);show(["ideas","plan","saved"].includes(h)?h:"ideas")}
 // map library loads after this script; draw once it's ready
 if(!window.L){const s=document.querySelector('script[src*="leaflet"]');s&&s.addEventListener("load",()=>render(true))}else render(true);
 if(S.items.length){if(applyPhotos(S.items))render();loadPhotos()}
})();
}
