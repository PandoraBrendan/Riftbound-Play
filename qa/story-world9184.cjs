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
const failures=[];
const caseTest=(label,fn)=>{try{fn();console.log('PASS',label)}catch(e){failures.push(label+': '+e.message);console.log('FAIL',label,e.stack.split('\\n').slice(0,4).join('\\n'))}};
const panelText=(el)=>[el.textContent,...el.children.flatMap(o=>panelText(o))].filter(x=>typeof x==='string').join(' ');
const buttons=(el)=>[...(el.tagName==='BUTTON'?[el]:[]),...el.children.flatMap(o=>buttons(o))];
const resetPanel=()=>{els.overlayBody.children=[];els.overlayBody.textContent='';modal=''};
const d=id=>guidePlaces972.get(id);
caseTest('Harbour info before quest',()=>{resetPanel();openBoat();const copy=panelText(els.overlayBody);assert.match(copy,/Daniel the Courier/);assert.match(copy,/Skyreach Landing/);assert(!/rebuilt|development/.test(copy));});
caseTest('Harbour info with active and completed expedition',()=>{for(const state of ['active','done']){questState.courier={state,n:state==='done'?5:0};resetPanel();openBoat();assert.match(panelText(els.overlayBody),/Sail to Eastwatch/);assert(ewAllowed8660());}delete questState.courier;});
caseTest('Guardian expeditions directory',()=>{resetPanel();dungeonDirectory91();const copy=panelText(els.overlayBody);console.log(copy.slice(0,400));for(const name of ['Rootbound Ruins','Tidal Sanctuary','Crystalheart Caverns','Skyreach Temple','Flame Sanctuary','Stormlands Inner Sanctum','Eclipse Catacombs'])assert(copy.includes(name));assert(!copy.includes('inaccessible'));assert.equal(buttons(els.overlayBody).filter(b=>b.textContent==='View route').length,7);});
caseTest('Postgame guardian and champion guide',()=>{const old=questState;try{questState={...questState,__alison24:true,__pier27:5,__dusk28:dsSteps.length,__finale8629:finSteps.length,__mainStoryComplete8629:true,__postgame8630:{started:true}};resetPanel();dungeonDirectory91();const copy=panelText(els.overlayBody);for(const v of pgGuardians){assert(copy.includes(v.sanctuary),v.sanctuary);assert(copy.includes(v.type+' Crystal Patch'));}assert(copy.includes('Hall of Ascendants'));assert.equal(buttons(els.overlayBody).filter(b=>b.textContent==='View route').length,15);}finally{questState=old;}});
caseTest('New-game directory locked states',()=>{for(const id of ['root','crossroads','briarfen','river','temple','archive','tidal','ember','sky','meadow','outpost','lab','hc','fallen','windward','skytemple','ash','mines','caldera','flame','wastes','crimson','ascendant','stormwatch','moor','conductor','stormhold','pilgrim','celestial','inner','eastwatch','dusk','final0','sanctuary9127-0','ascendant-hall9127'])assert(dirLocked979(d(id),null),id);});
caseTest('Every directory site has an existing parent, root-connected route, accessible guidance and state',()=>{let n=0;for(const site of guidePlaces972.values()){assert(site.id==='tide'||guidePlaces972.has(site.parent),site.id);const path=guidePath972('tide',site.id);assert.equal(path[0],'tide',site.id);assert.equal(path.at(-1),site.id,site.id);assert(dirAccess979(site).length>0,site.id);assert(['Locked','Unvisited','Discovered','Current'].includes(dirStatus979(site,null)),site.id);n++;}console.log(n+' directory sites');});
caseTest('Wyrmfall gate guidance is combat, not field ability',()=>{const site=d('trail:trail894_9');assert(site);assert.match(dirAccess979(site),/Defeat or capture Pyravane/);assert(!/Requires.*Dragon/.test(dirAccess979(site)));questState.__wyrmGate9136={cleared:true};assert.match(dirAccess979(site),/Walk east into Wyrmfall Vale/);assert(!dirLocked979(site,null));delete questState.__wyrmGate9136;});
caseTest('Stage-gated atlas status matches travel authorisation',()=>{const stageFns=[['sky',skyStage8536,'sky'],['lab',labStage8556,'lab'],['hc',hcStage8560,'hc'],['fallen',fiStage8566,'fi'],['windward',wsStage8572,'ws'],['skytemple',tpStage8574,'tp'],['ash',ashStage8586,'ash'],['mines',edStage8587,'ed'],['caldera',caStage8588,'ca'],['flame',hvStage8590,'hv'],['wastes',awStage8592,'aw'],['crimson',cdStage8596,'cd'],['ascendant',eaStage8601,'ea'],['stormwatch',stStage8608,'st']];let count=0;
const set=(tag,fn)=>{switch(tag){case 'sky':skyStage8536=fn;break;case 'lab':labStage8556=fn;break;case 'hc':hcStage8560=fn;break;case 'fi':fiStage8566=fn;break;case 'ws':wsStage8572=fn;break;case 'tp':tpStage8574=fn;break;case 'ash':ashStage8586=fn;break;case 'ed':edStage8587=fn;break;case 'ca':caStage8588=fn;break;case 'hv':hvStage8590=fn;break;case 'aw':awStage8592=fn;break;case 'cd':cdStage8596=fn;break;case 'ea':eaStage8601=fn;break;case 'st':stStage8608=fn;break;}};
for(const [id,fn,tag] of stageFns){try{for(const n of [-1,0,1,10]){set(tag,()=>n);assert.equal(dirLocked979(d(id),null),n<1,id+' '+n);count++;}}finally{set(tag,fn);}}console.log(count+' gate stage assertions');
});
caseTest('Cloud Meadow walkable without flight',()=>{const old=skyStage8536;try{skyStage8536=()=>2;assert(!flightReady8537());assert(!dirLocked979(d('meadow'),null));assert.match(dirAccess979(d('meadow')),/Flight is not required/);}finally{skyStage8536=old;}});
caseTest('Rootbound state independent of current location',()=>{const old=mainStory811;try{mainStory811=()=>({step:'riftready',rift812:{trace:true,root813:{}}});assert(!vfActive806());assert(!dirLocked979(d('root'),null));mainStory811=()=>({step:'done',rift812:{trace:true,root813:{seal:true}}});assert(!dirLocked979(d('root'),null));}finally{mainStory811=old;}});
caseTest('Eastwatch access becomes available once accepted',()=>{for(const state of ['active','done']){questState.courier={state,n:0};assert(!dirLocked979(d('eastwatch'),null));}delete questState.courier;assert(dirLocked979(d('eastwatch'),null));});

caseTest('Authored story map interaction access',()=>{
 const groups=[['Riftwater Cavern',caveCells843,caveEvents843],['Tideway Hall',templeCells844,templeEvents844],['Submerged Archive',deepCells851,deepEvents851],['Tidal Sanctuary',sanctuaryCells854,sanctuaryEvents854],['Hollow Ridge',ridgeCells8523,ridgeEvents8523],['Cairnstone Ascent',ascentCells8525,ascentEvents8525],['Crystalheart Caverns',crystalCells8535,crystalEvents8535],['Skyreach and Cloud Meadow',skyCells8536,skyEvents8536]];
 const unreachable=[];let total=0;
 // Test adjacency in authored walkable cells. Gates divide sections at different
 // story stages, so this is not a full playthrough or an assertion that every
 // event can be reached from a blank save.
 for(const [name,cells,events,blockFn] of groups){
  for(const e of events){if(!Number.isFinite(e.x)||!Number.isFinite(e.y))continue;
   total++;const ok=[...cells].some(k=>{const [x,y]=k.split(',').map(Number);return Math.hypot(x-e.x,y-e.y)<=1.65;});if(!ok)unreachable.push(name+': '+e.id+' '+e.x+','+e.y);
  }
 }
 console.log(total+' event anchors across '+groups.length+' authored areas. Unreachable: '+JSON.stringify(unreachable));assert.equal(unreachable.length,0);
});
caseTest('Finale chapter step access',()=>{
 const old=questState;questState={...questState,__alison24:true,__pier27:5,__dusk28:dsSteps.length,__finale8629:0};try{finInit();let failures=[],total=0;
 for(let n=0;n<finSteps.length;n++){const st=finSteps[n];if(st.a>=3)continue;questState.__finale8629=n;const a=st.a,m=finAreas[a],queue=[m.entry],visited=new Set([m.entry.join(',')]);for(let i=0;i<queue.length;i++){const [x,y]=queue[i];for(const [u,v] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(finWalk(a,u,v)&&!visited.has(u+','+v)){visited.add(u+','+v);queue.push([u,v]);}}
 total++;if(!queue.some(([x,y])=>Math.hypot(x-st.x,y-st.y)<(st.kind==='guardian'?2.15:1.65)))failures.push({n,goal:st.goal,a,x:st.x,y:st.y});}
 console.log(total+' finale step reachability checks; failures: '+JSON.stringify(failures));assert.equal(failures.length,0);}finally{questState=old;}
});
console.log('FAILURES',failures);assert.equal(failures.length,0);
`;
try{vm.runInContext(s.replace(/\}\)\(\);\s*$/,()=>test+'})();'),ctx)}catch(e){console.log(e.stack.split('\n').map(l=>l.slice(0,220)).slice(0,10).join('\n'));process.exitCode=1}
