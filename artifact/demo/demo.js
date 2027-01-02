// Preview mode for showing the app inside Claude, where pages can't reach outside map services.
// Answers the app's own requests with built-in sample places and events around zip 91405.
"use strict";
{
const O={lat:34.1897,lon:-118.4517};
const P=[ // tags, km north, km east
 [{leisure:"park",name:"Maple Grove Park"},.8,1.1],[{leisure:"playground",name:"Sunbeam Playground"},1.2,-.6],[{leisure:"nature_reserve",name:"Willow Creek Wildlife Area"},4.5,-3.8],
 [{leisure:"garden",name:"Lantern Japanese-Style Garden"},3.9,-3.2,{fee:"yes"}],[{tourism:"viewpoint",name:"Ridge Top Lookout"},9.5,2.5],[{leisure:"dog_park",name:"Wagging Tails Dog Park"},2.4,1.9],
 [{tourism:"picnic_site",name:"Oak Meadow Picnic Area"},4.1,-2.2],[{tourism:"museum",name:"Valley Heritage Museum",website:"https://example.org"},2.2,2.6],
 [{tourism:"gallery",name:"Studio Row Art Gallery"},1.6,3.4],[{amenity:"library",name:"Valley Branch Library"},.4,-.4],[{amenity:"arts_centre",name:"Sunset Arts Center"},3.1,.9],
 [{amenity:"theatre",name:"Lyric Playhouse"},5.2,4.1],[{amenity:"planetarium",name:"Star Dome Planetarium"},12.5,8],[{historic:"monument",name:"Old Mission Bell"},6.6,-1.4],
 [{tourism:"attraction",attraction:"animal",name:"Little Hooves Petting Farm"},7.2,-5.1],[{amenity:"cinema",name:"Galaxy 12 Cinemas"},-1.5,1.2],[{tourism:"zoo",name:"Hillside Zoo"},11.8,9.6],
 [{tourism:"aquarium",name:"Blue Lagoon Aquarium"},-14,6],[{leisure:"water_park",name:"Splash Canyon Water Park"},10.5,-9],[{leisure:"bowling_alley",name:"Strike Zone Bowling"},-2.8,-1.9],
 [{leisure:"miniature_golf",name:"Pirate Cove Mini Golf"},-3.4,2.2],[{leisure:"trampoline_park",name:"Bounce House Trampoline Park"},-2.1,3.7],[{leisure:"indoor_play",name:"Tiny Town Indoor Play"},1.9,-2.5],
 [{leisure:"escape_game",name:"Locked In Escape Rooms"},-1.1,4.4],[{leisure:"ice_rink",name:"Polar Ice Rink"},-4.2,5.1],[{leisure:"sports_centre",sport:"climbing",name:"Summit Climbing Gym"},2.9,-4.1],
 [{leisure:"swimming_pool",sport:"swimming",name:"Valley Aquatic Center"},.9,2.1],[{leisure:"amusement_arcade",name:"Pixel Palace Arcade"},-1.8,.6],[{leisure:"horse_riding",name:"Canyon Trail Stables"},13,-7.5],
 [{amenity:"ice_cream",name:"Scoop Shop Ice Cream"},.3,.5],[{amenity:"marketplace",name:"Sunday Farmers Market"},.6,1.6,{fee:"no"}],[{amenity:"food_court",name:"Town Square Food Hall"},-1.3,2.4],
 [{amenity:"bar",name:"Corkscrew Wine Bar"},1.7,3.1],[{amenity:"nightclub",name:"Neon Lights Club"},-2.2,4.8],[{amenity:"pub",name:"The Foxhole Pub"},-.9,1.8],
 [{craft:"brewery",name:"Valley Hop Brewing Co."},3.6,4.4],[{craft:"winery",name:"Hilltop Cellars Tasting Room"},8.8,-6.2],[{amenity:"music_venue",name:"Blue Note Lounge"},-3.1,3.3],
 [{leisure:"park",name:"Riverside Park"},-3.9,-2.7],[{leisure:"park",name:"Pine Hill Park"},5.4,1.8],[{leisure:"playground",name:"Rocket Ship Playground"},-2.6,-.9],
 [{natural:"beach",name:"Lakeside Sandy Beach"},4.8,-4.6],[{leisure:"park",name:"Cedar Park"},2.7,-1.1],[{amenity:"library",name:"Northside Library"},6.1,.4]
];
const elements=P.map(([t,n,e,x],i)=>({type:"node",id:1000+i,lat:O.lat+n/111,lon:O.lon+e/92,tags:{...t,...(x||{}),opening_hours:i%3?"Mo-Su 10:00-18:00":""}}));
const day=(d,h,m=0)=>{const t=new Date();t.setDate(t.getDate()+d);const p=n=>String(n).padStart(2,"0");return `${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`+(h==null?"":`T${p(h)}:${p(m)}:00`)};
const town={town:"Van Nuys",townLat:O.lat+.011,townLon:O.lon+.009,source:"city website (sample)"};
const ev=[
 {title:"Winter Lights Festival",start:day(0,17),end:day(12,22),limited:true,free:true,desc:"Light displays, music and hot cocoa in the park.",lat:O.lat+.008,lon:O.lon+.012},
 {title:"Family Movie Night in the Park",start:day(2,18,30),free:true,desc:"Bring a blanket. Free popcorn while it lasts."},
 {title:"Toddler Story Time",start:day(1,10,30),min:0,max:5,free:true,lat:O.lat+.004,lon:O.lon-.004},
 {title:"Toddler Story Time",start:day(8,10,30),min:0,max:5,free:true,lat:O.lat+.004,lon:O.lon-.004},
 {title:"Teen Game Night",start:day(3,17),min:13,max:17,free:true},
 {title:"Pop-up Craft Market",start:day(0,9),end:day(0,15),limited:true,free:true,desc:"Local makers, one day only."},
 {title:"Holiday Concert by the Community Band",start:day(5,19),price:10,currency:"USD"},
 {title:"Senior Walking Club",start:day(1,8),min:55,max:120,free:true},
 {title:"Ice Sculpture Exhibit",start:day(-2),end:day(20),allDay:true,limited:true,price:5,currency:"USD",desc:"On display for a limited time."}
].map(e=>({...town,...e}));
const sites={events:ev,sites:[{town:"Van Nuys",site:"",found:ev.length},{town:"Sherman Oaks",site:"",found:0}]};
const json=o=>new Response(JSON.stringify(o),{headers:{"Content-Type":"application/json"}});
const real=window.fetch.bind(window);
const isDemoZip=s=>/^\s*(91405|van nuys)\s*$/i.test(decodeURIComponent(s||"").replace(/\+/g," "));
window.fetch=(url,opt)=>{
 const u=String(url);
 if(/nominatim.*\/search/.test(u)){const q=(u.match(/[?&](?:postalcode|q)=([^&]*)/)||[])[1];
  return Promise.resolve(json(isDemoZip(q)?[{lat:String(O.lat),lon:String(O.lon),address:{suburb:"Van Nuys",city:"Los Angeles",country_code:"us"}}]:[]))}
 if(/nominatim.*\/reverse/.test(u))return Promise.resolve(json({address:{suburb:"Van Nuys",country_code:"us"}}));
 if(/overpass/.test(u))return new Promise(r=>setTimeout(()=>r(json({elements})),500));
 if(/api\/city-events/.test(u))return Promise.resolve(json(sites));
 if(/api\/config/.test(u))return Promise.resolve(json({}));
 if(/api\/preview/.test(u))return Promise.resolve(json({image:null}));
 if(/api\/hit/.test(u))return Promise.resolve(new Response(null,{status:204}));
 return real(url,opt);
};
// this preview answers only for 91405: say so instead of "not found"
const fix=()=>{const e=document.querySelector("#errors .err");if(e&&!e.dataset.demo&&/“/.test(e.textContent)){e.dataset.demo=1;e.textContent="This preview only has sample places for 91405. The live app searches any zip or postal code in the world."}};
new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});
// open with results already showing
try{if(!localStorage.getItem("oa:origin")){localStorage.setItem("oa:zip",'"91405"');localStorage.setItem("oa:country",'"us"');addEventListener("load",()=>document.getElementById("search").requestSubmit())}}catch{}
}
