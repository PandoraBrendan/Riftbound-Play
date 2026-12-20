const fs=require('fs'),vm=require('vm'),assert=require('assert'),{performance}=require('perf_hooks');
let lines=0,patterns=0;
function fake(tag='div'){
 const obj={firstChild:null,firstElementChild:null,parentElement:null,tagName:tag.toUpperCase(),dataset:{},children:[],className:'',style:{setProperty(){},removeProperty(){}},width:360,height:580,clientWidth:360,clientHeight:580,complete:false,naturalWidth:0,hidden:true,value:'',textContent:'',isConnected:true,length:0,
 append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},querySelector(){return fake()},querySelectorAll(){return []},contains:()=>false,getContext(){return this},getAttribute(){return null},measureText:()=>({width:52}),getBoundingClientRect:()=>({left:0,top:0,width:360,height:580}),createPattern(){patterns++;return {}},lineTo(){lines++},getImageData:()=>({data:new Uint8ClampedArray(1024*1024)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})};
 const o=new Proxy(obj,{get:(t,k)=>k in t?t[k]:k==='classList'?o:k===Symbol.iterator?[].values.bind([]):()=>{if(++calls>1000000)throw Error('loop '+String(k));return o}});
 return o
}
let calls=0;const els={},db={};
const ctx={console,assert,performance,Image:function(){return fake('img')},Audio:function(){return fake()},CanvasRenderingContext2D:function(){},document:Object.assign(fake(),{fullscreenElement:null,body:fake(),documentElement:fake(),head:fake(),getElementById:id=>{if(++calls>1000000)throw Error('id '+id);return els[id]??=fake()},createElement:fake}),addEventListener(){},removeEventListener(){},screen:{},location:{origin:'https://pandorabrendan.github.io',protocol:'https:',search:'',hostname:'pandorabrendan.github.io'},localStorage:{getItem:k=>db[k]||null,setItem:(k,v)=>db[k]=v,removeItem:k=>delete db[k]},navigator:{userAgent:'test'},matchMedia:()=>({matches:false,addEventListener(){}}),innerWidth:390,innerHeight:844,devicePixelRatio:1,setInterval(){},setTimeout(){},clearTimeout(){},clearInterval(){},requestAnimationFrame(){},URLSearchParams,boot826:{step(){},fail:console.error},performance,fetch:()=>new Promise(()=>{}),getComputedStyle:()=>fake(),ResizeObserver:function(){return fake()},getCounts:()=>[lines,patterns]};
ctx.RiftBoot826=fake();ctx.MutationObserver=ctx.ResizeObserver;ctx.window=ctx;vm.createContext(ctx);
const s=fs.readFileSync('startup826/game.js','utf8');
const test=`
mode='world';profile={name:'Test',gender:'male'};questState={};caught=new Set();party=[create('0-0',20)];lead=0;storage=[];
for(let id of twSprites.keys()){let c=create(id,20);assert(c.hp>0&&moveDefs(c).length>0);console.log(id,mpFighter8615(c).name,c.hp)}
const sent=[];mp8614.network='cloud';mp8614.joined=true;mp8614.twin=8666;mpSend8614=m=>{sent.push(m);return true};
console.log("Fighter",JSON.stringify(mpFighter8615(party[lead])));console.log("Guardian",byId.m5.name);
twStart();assert(sent[0].op==='join');let st={event:'state',seat:0,trip:'run',positions:[[79,128],[81,128]],stage:0,stones:[[[75,119],[83,119]]],nests:[[80,110]],wins:[],enemies:[],names:['Test','Test2'],genders:['male','female'],crystals:6};
twReceive(st);twMap();twMap();twReceive({...st,turn:1,fighters:[0,1].map(()=>({...sent[0].fighter,maxhp:86})),enemies:['301-0','302-0'].map(id=>({id,hp:10,maxhp:90}))});
twRun.bar.children.at(-1).onclick();assert(sent.at(-1).move===-1);
const rew={...st,reward:{id:'301-0',key:'run1',lv:20}};twReceive(rew);twReceive(rew);assert(party.length===2);twExit();party=[];load();assert(party[1].id==='301-0');console.log('Capture, duplicate reward, save and reload passed');

for(const [id,name,num,type] of [['304-0','Cragsnap',194,'Stone'],['305-0','Veilfin',195,'Air'],['306-0','Sparklope',196,'Storm']]){
 const a=byId[id];console.log('New art',id,a.name,dexNumbers831[id],a.type);
 assert.equal(a.name,name);assert.equal(dexNumbers831[id],num);assert.equal(a.type,type);assert(hasRemaster8569(id));assert.equal(dexRoster831.filter(x=>x.id===id).length,1);assert(testArtData[name.toLowerCase()].front.endsWith('/front.png'));
}
console.log('Dex roster',dexRoster831.length);
for(const a of dexRoster831){assert(byId[a.id],a.id);const c=create(a.id,20);assert(Number.isFinite(c.hp)&&c.hp>0,a.name);assert(moveDefs(c).length>0,a.name)}
questState.__begin810={stage:'complete',rival:'2-0',beyond811:{step:'riftready',rift812:{seals:{},fragments:[],root813:{plates:{plate_west:true,plate_east:true},guardian:true,boss:true,seal:false,checkpoint:3}}}};
rbFloor813=3;Object.assign(p,{x:rbOffset813+15,y:rbOffset813+9});assert(rbEvents813().some(o=>o.id==='rowan'));
const qaPath870=rbRowanPath870();assert(qaPath870.length>4);assert.deepEqual(qaPath870[0],[12,15]);assert.deepEqual(qaPath870.at(-1),[15,23]);for(const [x,y] of qaPath870)assert.equal(rbFloors813[2].collision[y][x],0);
rbSeal813();assert(rbState813().seal);assert(rbEvents813().some(o=>o.id==='rowan'&&o.departing870));
modal=null;for(let i=0;i<250;i++)rbRowanTick870(.1);assert(!rbRowan870);assert(!rbEvents813().some(o=>o.id==='rowan'));assert(rbEvents813().some(o=>o.id==='nature_memory870'));assert(rbEvents813().some(o=>o.id==='return'));
rbFloor813=0;save(true);load();rbFloor813=3;assert(!rbEvents813().some(o=>o.id==='rowan'));rbFloor813=0;console.log('Rowan path length',qaPath870.length,'persistent departure and replay access passed');


// Static map topology: all cells open, ignores dynamic gates / props. Flags interactions beyond 1.65 units from any walkable cell.
const mapAudit870=[];
function gridAudit870(name,grid,events=[]){const cells=new Set();grid.forEach((r,y)=>Array.from(r).forEach((v,x)=>{if(v===0||typeof v==='string'&&v!=='.'&&v!=='#')cells.add(x+','+y)}));setAudit870(name,cells,events)}
function setAudit870(name,cells,events=[]){let rest=new Set(cells),components=[];while(rest.size){let start=rest.values().next().value;let q=[start];rest.delete(start);for(let i=0;i<q.length;i++){let [x,y]=q[i].split(',').map(Number);for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){let k=a+','+b;if(rest.delete(k))q.push(k)}}components.push(q.length)}
 const bad=events.filter(e=>Number.isFinite(e.x)&&Number.isFinite(e.y)&&![...cells].some(k=>{let [x,y]=k.split(',').map(Number);return Math.hypot(x-e.x,y-e.y)<=1.65})).map(e=>e.id||e.name);mapAudit870.push({name,cells:cells.size,components:components.length,unreachable:bad});}
for(const f of rbFloors813)gridAudit870(f.name,f.collision,f.events);
gridAudit870('Verdant Fields',vfData806.collision);gridAudit870('Crossroads Rest',crData816.collision);gridAudit870('Riverlands Road',rlData820.collision);
for(const [n,c,e] of [['River cave',caveCells843,caveEvents843],['Tideway Hall',templeCells844,templeEvents844],['Submerged Archive',deepCells851,deepEvents851],['Tide sanctuary',sanctuaryCells854,sanctuaryEvents854],['Hollow Ridge',ridgeCells8523,ridgeEvents8523],['Cairnstone Ascent',ascentCells8525,ascentEvents8525],['Crystalheart',crystalCells8535,crystalEvents8535],['Skyreach',skyCells8536,skyEvents8536]])setAudit870(n,c,e);
for(const [n,r] of [['Ashfall',ashRows8586],['Ember descent',edRows8587],['Caldera',caRows8588],['Heartstone',hvRows8590],['Ashen Wastes',awRows8592],['Crimson depths',cdRows8596],['Extraction Array',eaRows8601],['Stormlands',stRows8608],['Storm coast',moRows8613],['Inner Sanctum',sfRows8620]])gridAudit870(n,r);
console.log(JSON.stringify(mapAudit870));

const qaQuest870=questState;
questState={...questState,__alison24:true,__pier27:5,__dusk28:dsSteps.length,__finale8629:0};
finInit();let finaleFailures870=[];
for(let n=0;n<finSteps.length;n++){const st=finSteps[n];if(st.a>=3)continue;questState.__finale8629=n;
 const a=st.a,m=finAreas[a],queue=[m.entry],visited=new Set([m.entry.join(',')]);for(let i=0;i<queue.length;i++){const [x,y]=queue[i];for(let [u,v] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(finWalk(a,u,v)&&!visited.has(u+','+v)){visited.add(u+','+v);queue.push([u,v]);}}
 if(!queue.some(([x,y])=>Math.hypot(x-st.x,y-st.y)<(st.kind==='guardian'?2.15:1.65)))finaleFailures870.push({n,goal:st.goal,a,x:st.x,y:st.y});
}
console.log('Finale quest-stage reachability',JSON.stringify(finaleFailures870));assert.equal(finaleFailures870.length,0);
questState.__mainStoryComplete8629=true;questState.__finale8629=finSteps.length;
assert(!skyRowanVisible870(flightRowan8537));assert(!roadObjectVisible843(rowan844()));
const sfOldStage870=sfStage8619,sfOldGuardian870=sfStage8620;sfStage8619=()=>sfSteps8619.length;sfStage8620=()=>3;
Object.assign(sfState8620(),{release:true,restored:true,victory:true,report:false});
assert.equal(sfList8620().filter(o=>o.name.startsWith('Rowan')).length,1);
sfState8620().report=true;assert.equal(sfList8620().filter(o=>o.name.startsWith('Rowan')).length,0);sfStage8619=sfOldStage870;sfStage8620=sfOldGuardian870;
console.log('Postgame and Storm Rowan retirement passed');questState=qaQuest870;


weatherLayer829(g,12,"Storm",1,false);ewStormGround8661();assert(ewStormGround8661()===ewStormGround8661());let counts=getCounts();for(let i=0;i<100;i++)ewRain8661(g,i/60);
console.log('100 frames',getCounts().map((n,i)=>n-counts[i]));assert(getCounts()[1]-counts[1]===2);
`;
try{delete global.navigator;Object.assign(global,ctx);eval(s.replace('boot826.coreReady=true;',test+'boot826.coreReady=true;'),ctx,{timeout:90000})}catch(e){console.log(e.stack.split('\n').map(l=>l.slice(0,180)).slice(0,10).join('\n'));process.exitCode=1}
