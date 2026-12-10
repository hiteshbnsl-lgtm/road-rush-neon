// ===== Road Rush NEON — config & data =====
const ENV={tex:null};
const CARS=[
{id:0,name:'Zippy S',cls:'D',body:'hatch',color:0xffc21a,top:150,acc:9,grip:6,cost:0,rep:0},
{id:1,name:'Orbit R',cls:'D',body:'hatch',color:0x2fa3ff,top:172,acc:11,grip:6.5,cost:8000,rep:0},
{id:2,name:'Kestrel GT',cls:'C',body:'coupe',color:0xe23b3b,top:192,acc:13,grip:7,cost:18000,rep:40},
{id:3,name:'Bison V8',cls:'C',body:'muscle',color:0x3b4a60,top:208,acc:15,grip:5.5,cost:30000,rep:80},
{id:4,name:'Tundra X',cls:'C',body:'suv',color:0x2e8b57,top:200,acc:13,grip:6.2,cost:45000,rep:130},
{id:5,name:'Falcon RS',cls:'B',body:'coupe',color:0xdfe6ee,top:225,acc:16,grip:7.6,cost:65000,rep:200},
{id:6,name:'Mirage S',cls:'B',body:'super',color:0x8a3ffc,top:252,acc:18,grip:7.8,cost:95000,rep:280},
{id:7,name:'Phantom GTR',cls:'A',body:'super',color:0x15181d,top:274,acc:19,grip:8,cost:140000,rep:370},
{id:8,name:'Apex One',cls:'A',body:'super',color:0xff6a1a,top:298,acc:21,grip:8.2,cost:200000,rep:460},
{id:9,name:'Solaris Hyper',cls:'S',body:'super',color:0x19d3c5,top:325,acc:23,grip:8.5,cost:280000,rep:540},
{id:10,name:'Comet Zero',cls:'S',body:'super',color:0xf4f7ff,top:352,acc:25,grip:8.8,cost:400000,rep:620}
];
// profile (z along length, y height) per body type
const BODY={
hatch:{L:3.9,W:1.74,lift:.24,hood:.8,deck:.95,H:1.45,ws:.55,rf:-.05,rr:-1.2,rg:-1.55,r:.34},
coupe:{L:4.4,W:1.85,lift:.2,hood:.72,deck:.95,H:1.28,ws:.7,rf:0,rr:-.85,rg:-1.55,r:.35},
muscle:{L:4.8,W:1.95,lift:.25,hood:.85,deck:1.0,H:1.35,ws:.55,rf:-.1,rr:-1.0,rg:-1.5,r:.38},
suv:{L:4.5,W:1.95,lift:.38,hood:1.05,deck:1.3,H:1.75,ws:.9,rf:.45,rr:-1.75,rg:-1.95,r:.43},
super:{L:4.5,W:2.0,lift:.16,hood:.62,deck:.9,H:1.15,ws:.5,rf:-.25,rr:-.9,rg:-1.4,r:.35}
};
// upgrades: eng / tire / nit, level 0..3
const PARTS={eng:'इंजन',tire:'टायर',nit:'नाइट्रो'};
const PART_COST=[0,6000,15000,35000];
function partPrice(carId,lv){return Math.round(PART_COST[lv]*(1+carId*.3)/500)*500;}
function effStats(c,up){up=up||{};
 return{top:c.top*(1+(up.eng||0)*.045),acc:c.acc*(1+(up.eng||0)*.09),grip:c.grip+(up.tire||0)*.55,nitDrain:.22/(1+(up.nit||0)*.4)};}
// ----- map -----
const HZ=-1300;           // highway centre z
const DT=120,DTN=5;       // downtown grid spacing / half count (±600)
const ZONE_NAMES={dt:'DOWNTOWN',ind:'INDUSTRIAL',sub:'SUBURBS',hw:'HIGHWAY',av:'AVENUE'};
function zoneAt(x,z){
 if(z<HZ+160)return'hw';
 if(Math.abs(x)<670&&Math.abs(z)<670)return'dt';
 if(x>=670)return'ind';if(x<=-670)return'sub';return'av';
}
const DRIFT_PLAZA={x:1300,z:-200,r:125};
const LINES={};
// ----- career events -----
// type: street | drag | drift
const EVENTS=[
{n:'Downtown Dash',t:'street',zone:'dt',rep:0,cash:3000,gain:20,ai:140,legs:6,seed:3},
{n:'Quarter Mile Rookie',t:'drag',rep:0,cash:3000,gain:20,ai:150},
{n:'Warehouse Slide',t:'drift',rep:20,cash:4000,gain:30,target:2500,time:70},
{n:'Suburb Sprint',t:'street',zone:'sub',rep:40,cash:6000,gain:30,ai:165,legs:6,seed:11},
{n:'Highway Heat',t:'drag',rep:60,cash:7000,gain:40,ai:190},
{n:'Neon Drifters',t:'drift',rep:90,cash:9000,gain:50,target:6500,time:70},
{n:'Industrial Rush',t:'street',zone:'ind',rep:120,cash:14000,gain:50,ai:215,legs:7,seed:5},
{n:'Midnight Mile',t:'drag',rep:160,cash:16000,gain:60,ai:240},
{n:'Downtown Grand Prix',t:'street',zone:'dt',rep:220,cash:24000,gain:70,ai:265,legs:9,seed:21},
{n:'King of Drift',t:'drift',rep:300,cash:30000,gain:80,target:16000,time:80},
{n:'Top Speed Duel',t:'drag',rep:380,cash:40000,gain:90,ai:300},
{n:'City Legend',t:'highway',rep:480,cash:60000,gain:120,ai:330}
];
const TYPE_ICON={street:'🏙️',drag:'⚡',drift:'🌀',highway:'🛣️'};
