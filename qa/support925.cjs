const fs=require('fs'),vm=require('vm'),assert=require('assert'),{performance}=require('perf_hooks');
let lines=0,patterns=0;
function fake(tag='div'){
 const obj={firstChild:null,firstElementChild:null,parentElement:null,tagName:tag.toUpperCase(),dataset:{},children:[],className:'',style:{setProperty(){},removeProperty(){}},width:360,height:580,clientWidth:360,clientHeight:580,complete:false,naturalWidth:0,hidden:true,value:'',textContent:'',isConnected:true,length:0,
 set innerHTML(v){this.children=[];this.textContent=v},get innerHTML(){return this.textContent},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},querySelector(){return fake()},querySelectorAll(){return []},contains:()=>false,getContext(){return this},getAttribute(){return null},measureText:()=>({width:52}),getBoundingClientRect:()=>({left:0,top:0,width:360,height:580}),createPattern(){patterns++;return {}},lineTo(){lines++},getImageData:()=>({data:new Uint8ClampedArray(1024*1024)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})};
 const o=new Proxy(obj,{get:(t,k)=>k in t?t[k]:k==='classList'?o:k===Symbol.iterator?[].values.bind([]):()=>{if(++calls>1000000)throw Error('loop '+String(k));return o}});
 return o
}
let calls=0;const els={},db={};
const ctx={console,assert,performance,Image:function(){return fake('img')},Audio:function(){return fake()},CanvasRenderingContext2D:function(){},document:Object.assign(fake(),{fullscreenElement:null,body:fake(),documentElement:fake(),head:fake(),getElementById:id=>{if(++calls>1000000)throw Error('id '+id);return els[id]??=fake()},createElement:fake}),addEventListener(){},removeEventListener(){},screen:{},location:{origin:'https://pandorabrendan.github.io',protocol:'https:',search:'',hostname:'pandorabrendan.github.io'},localStorage:{getItem:k=>db[k]||null,setItem:(k,v)=>db[k]=v,removeItem:k=>delete db[k]},navigator:{userAgent:'test'},matchMedia:()=>({matches:false,addEventListener(){}}),innerWidth:390,innerHeight:844,devicePixelRatio:1,setInterval(){},setTimeout(){},clearTimeout(){},clearInterval(){},requestAnimationFrame(){},cancelAnimationFrame(){},URLSearchParams,boot826:{step(){},fail:console.error},performance,fetch:()=>new Promise(()=>{}),getComputedStyle:()=>fake(),ResizeObserver:function(){return fake()},getCounts:()=>[lines,patterns]};
ctx.els=els;ctx.RiftBoot826=fake();ctx.MutationObserver=ctx.ResizeObserver;ctx.window=ctx;vm.createContext(ctx);
const s=fs.readFileSync('startup826/game.js','utf8');


const test=`
mode='world';profile={name:'Audit',gender:'male'};questState={};caught=new Set();party=[create('0-0',20)];lead=0;storage=[];
location.pathname='/Riftbound-Play/';RiftBoot826.native=false;tvNative=false;console.log('gate',location.origin,location.pathname,boot826.native,tvNative,navigator.userAgent);assert(supportEnabled925());
for(const [origin,path,ua,native] of [['https://pandorabrendan.github.io','/Riftbound-Play/','test',true],['file://','/Riftbound-Play/','test',false],['https://pandorabrendan.github.io','/else/','test',false],['https://pandorabrendan.github.io','/Riftbound-Play/','Android Version/4.0 Chrome wv',false]]){location.origin=origin;location.pathname=path;navigator.userAgent=ua;RiftBoot826.native=native;assert(!supportEnabled925());}
location.origin='https://pandorabrendan.github.io';location.pathname='/Riftbound-Play/';navigator.userAgent='test';RiftBoot826.native=false;
let reasons=new Set();for(const area of guidePlaces972.values()){let reason=supportReason925(area);assert(reason.length>20);assert(!reasons.has(reason),area.id);reasons.add(reason)}
console.log('Unique reason coverage:',reasons.size);
const tests=[
 ['tide','tidewake',null,24,25],['verdant','verdant',null,8,39],['crossroads','crossroads',null,crOffset816+20,crOffset816+29],['briarfen','crossroads',null,crOffset816-5,crOffset816+19],['river','riverlands',null,rlO820+8,rlO820+21],
 ['temple','riverlands',{def:tideDef844,floor:1},caveO843+14,caveO843+25],
 ['ridge','riverlands',{def:ridgeDef8523,floor:1},caveO843+25,caveO843+40],
 ['ascent','riverlands',{def:ascentDef8525,floor:1},caveO843+20,caveO843+38],
 ['sky','riverlands',{def:skyDef8536,floor:1},caveO843+12,caveO843+18],
 ...[['ash',ashX8586,ashY8586,9,30],['mines',edX8587,edY8587,21,33],['caldera',caX8588,caY8588,24,30],['flame',hvX8590,hvY8590,19,34],['wastes',awX8592,awY8592,25,32],['crimson',cdX8596,cdY8596,23,30],['ascendant',eaX8601,eaY8601,19,27],['stormwatch',stX8608,stY8608,10,29],['moor',moX8613,moY8613,24,33],['conductor',lcX8615,lcY8615,19,30],['stormhold',shX8616,shY8616,27,37],['pilgrim',csX8617,csY8617,24,39],['celestial',trX8618,trY8618,24,39],['inner',sfX8620,sfY8620,22,38]].map(([id,ox,oy,x,y])=>[id,'riverlands',{def:skyDef8536,floor:1},caveO843+ox+x,caveO843+oy+y]),
 ['eastwatch','tidewake',{def:ewDef8660,floor:1},ewO8660+15,ewO8660+21.5],
 ['dusk','tidewake',{def:dsDef,floor:1},dsO+23,dsO+39]
];
ashStage8586=edStage8587=caStage8588=hvStage8590=awStage8592=cdStage8596=eaStage8601=stStage8608=moStage8613=lcStage8615=shStage8616=csStage8617=trStage8618=sfStage8619=()=>2;
let count=0;for(const [id,reg,d,x,y] of tests){
 vfRegion806=reg;dungeonActive91=d;p.x=x;p.y=y;let a=supportArea925();
 try{let site=supportSite925(a);if(!site){for(let i=1;i<=6&&!site;i++){for(const [dx,dy] of [[i,0],[-i,0],[0,i],[0,-i]]){p.x=x+dx;p.y=y+dy;if(supportArea925()?.id===a?.id&&!blocked(p.x,p.y)&&land(p.x,p.y)){site=supportSite925(a);if(site)break}}}}console.log(id,a?.id,site?.x,site?.y,site?'OK':'no immediate site');if(site){assert(unstuckSolid9174(site.x,site.y,waterRegion8534()));assert(supportSite925(a)===site);assert(!exitRoutes8618().some(o=>Math.hypot(site.x-o.x,site.y-o.y)<=2.7));count++;}}catch(e){console.log(id,e.stack.split('\\n').slice(0,3));}
}
console.log('Placed '+count+' of '+tests.length+' sampled zones');assert.equal(count,tests.length);
`;
try{vm.runInContext(s.replace(/\}\)\(\);\s*$/,()=>test+'})();'),ctx)}catch(e){console.log(e.stack.split('\n').map(l=>l.slice(0,220)).slice(0,10).join('\n'));process.exitCode=1}
