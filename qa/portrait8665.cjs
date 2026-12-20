const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../startup826/game.js','utf8'),html=fs.readFileSync(__dirname+'/../index.html','utf8');
const patch=src.slice(src.indexOf('// V8.6.65 — portrait panels'),src.lastIndexOf("update();\nboot826.engineVersion='8.6.65';"));
assert(src.includes("boot826.engineVersion='8.6.65'"));assert(html.includes("engineVersion!=='8.6.65'"));assert(html.includes('walk8664/hero-sheets.js'));assert(src.includes('drawRowan8664'));assert(src.includes('Defer an off-map or stale selection'));
function part(a,b){let i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i,a);return src.slice(i,j);}
const map=JSON.parse(part('const skyData8536=',';\n').slice('const skyData8536='.length));
class Node {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.dataset={};this.style={setProperty(){}};this.className='';this.value='';this.disabled=false;this.hidden=false;this._text='';this.classList={contains:k=>this.className.split(/\s+/).includes(k),add:(...ks)=>{this.className=[...new Set([...this.className.split(/\s+/).filter(Boolean),...ks])].join(' ')},remove:(...ks)=>{this.className=this.className.split(/\s+/).filter(k=>!ks.includes(k)).join(' ')},toggle:(k,on)=>{if(on??!this.classList.contains(k))this.classList.add(k);else this.classList.remove(k)}};}
 get textContent(){return this._text+this.children.map(n=>n.textContent).join('');}set textContent(x){this._text=String(x);this.children=[];}
 get isConnected(){return true;}
 set innerHTML(x){this.children=[];this._text='';}get firstElementChild(){return this.children[0]}
 append(...nodes){for(const n of nodes){if(n.parentElement)n.parentElement.children=n.parentElement.children.filter(x=>x!==n);n.parentElement=this;this.children.push(n)}}
 appendChild(n){this.append(n);return n}replaceChildren(...n){this.children=[];this._text='';this.append(...n)}
 remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(n=>n!==this)}
 setAttribute(k,v){this.attrs[k]=v}addEventListener(){}blur(){}scrollIntoView(){}click(){if(!this.disabled)this.onclick?.()}
 querySelectorAll(sel){let out=[];const match=n=>sel.startsWith('.')?n.classList.contains(sel.slice(1)):n.tagName===sel.toUpperCase();function visit(n){for(const c of n.children){if(match(c))out.push(c);visit(c)}}visit(this);return out}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
}
const nodes={};const $=id=>nodes[id]??=new Node();$('overlay').append($('overlayBody'));
let portrait=true;
const ctx=vm.createContext({
 console,Math,Number,Set,Map,innerHeight:844,matchMedia:()=>({matches:portrait,addEventListener(){}}),document:{createElement:t=>new Node(t)},$,
 root:new Node(),tvNative:false,mode:'world',modal:'',unbonded810:()=>false,types836:['Flame','Air','Water'],
 dexQuery854:'',dexFilter831:'All',dexStatus831:'All',dexSelected854:null,dexDetail831:null,dexRows854:[],dexPreview854:null,
 dexRoster831:Array.from({length:190},(_,i)=>({id:String(i+1),name:'Creature '+(i+1),type:i%2?'Flame':'Air',s:0,lv:[],names:['Creature'],lore:'Field description.'})),
 caught:new Set(['1','2','3']),dexState831:id=>+id<20?(+id<4?'Registered':'Seen'):'Unseen',dexNumber831:id=>'#'+String(id).padStart(3,'0'),typeText836:a=>a.type,
 dexRecords831:()=>({}),creatureNotes:{},party:[],storage:[],learnDB852:{'1':Array.from({length:15},(_,i)=>[i+1,'move'])},moveDB852:{move:{name:'Test Move'}},guardianSeal815:()=>false,riftState812:()=>({seals:{}}),tiActive809:()=>false,
 dexPicture831:(n,a)=>{const c=new Node('canvas');n.append(c);return c},cryRequest8636:()=>{},typeGuide836:()=>{},
 dexList831:()=>{},dexProfile831:()=>{},openPedia84:()=>{},dexMatches854:null,
 journalFilter8593:'active',journalSelected8593:'order',journalView8593:null,journalFilters8593:[['active','In progress'],['available','Available'],['completed','Completed'],['failed','Failed'],['all','All quests']],
 journalData8593:()=>Array.from({length:17},(_,i)=>({id:i?'q'+i:'order',title:i?'Quest '+i:'Shadows Above the Clouds',category:i?'Side quests':'Main story',status:'active',n:3,total:5,description:'Intercept the Order handler at the bridge exit',location:'Skyreach',from:'Cairn',rewards:['Gold'],objectives:Array.from({length:5},(_,j)=>({text:'Objective '+j,done:j<3})),track:'main'})),
 journalMatches8593:(r,id)=>id==='all'||r.status===id,journalStatus8593:r=>r.status,journalTrack8593:()=>{},journalRender8593:()=>{},openQuests:()=>{},
 tvEnsure:()=>{},tvFocus:()=>{},questPanel:(title,sub)=>{$('overlayTitle').textContent=title;$('overlaySub').textContent=sub;$('overlayBody').replaceChildren();$('overlay').hidden=false;return $('overlayBody')},close:()=>{},partyPanel853:()=>{},bagRows8522:()=>{},bagPanel8522:null,
 caveO843:400,skyData8536:map,skyCells8536:new Set(map.rows.flatMap((r,y)=>Array.from(r,(c,x)=>c==='.'?null:x+','+y)).filter(Boolean)),p:{x:411,y:423},cam:{x:411,y:423},skyActive8536:()=>true,flight8537:null,safe:()=>false,flightRemoteCell8537:()=>false,flightPads8537:[],trackedQuestId:null,stage:3,orderStage8540:()=>3,
 skyEvents8536:[],orderActors8540:[],orderHandler8540:null,orderScout8540:null,orderCase8540:null,orderTitle8540:'Shadows Above the Clouds',
 skyNear8536:()=>null,orderSync8540:()=>{},orderTalk8540:()=>{ctx.modal='order';ctx.talks++;return true;},talks:0,
 questNavTarget:()=>null,interact:()=>{},wildSanctuary8623:()=>false,skyTick8536:()=>{ctx.wildTicks++},wildTicks:0,
 questMarkerCandidates8513:()=>[],drawQuestBeacon:()=>{},renderLabels:()=>{},questCompassUpdate:()=>{},skyBridgeLift8562:()=>0,
 keys:new Set(),touch:[0,0],area840:null,tvPaused:false,worldHandoff8519:false,transport84:false, W:390,H:650,Z:.6,
 lg:{save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},ellipse(){},stroke(){},arc(){},fillText(){}},
});
vm.runInContext(`
function dexEl831(parent,tag,cls,text){let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;parent.append(e);return e;}
function dexButton831(parent,text,fn,active=false){let b=dexEl831(parent,'button','dexButton831',text);b.onclick=fn;return b;}
function dexMatch831(a){return (dexFilter831==='All'||dexFilter831===a.type)&&(dexStatus831==='All'||dexState831(a.id)===dexStatus831);}
dexMatches854=function(){let q=dexQuery854.trim().toLowerCase();return dexRoster831.filter(a=>dexMatch831(a)&&(!q||dexNumber831(a.id).includes(q)||(dexState831(a.id)!=='Unseen'&&a.name.toLowerCase().includes(q))));};
`,ctx);
vm.runInContext(part('function dexHeader831(){','function dexList831(){'),ctx);
vm.runInContext(part('function dexProfile831(a){','openPedia84=function(){'),ctx);
vm.runInContext('openPedia84=function(){dexFilter831="All";dexStatus831="All";dexQuery854="";dexList831()};openQuests=function(){questPanel("Quest Journal","");modal="questJournal8593";journalRender8593()};close=function(){modal="";$("overlay").hidden=true;};',ctx);
vm.runInContext(part('const orderScout8540=','const orderTeams8540=').replaceAll('const ','var '),ctx);
vm.runInContext('skyEvents8536=[{id:"cairn",x:11,y:13,npc:true}];orderSync8540=function(){orderHandler8540.x=29;orderHandler8540.y=14.5;if(!skyEvents8536.includes(orderHandler8540))skyEvents8536.push(orderHandler8540)};',ctx);
vm.runInContext(part('function skyBlocked8536','const skyArt8536='),ctx);ctx.blocked=(x,y)=>ctx.skyBlocked8536(x,y);
vm.runInContext(part('function doorReach8658','// Half-tile navigation'),ctx);
vm.runInContext(part('function orderExterior8662(){','// V8.6.64'),ctx);
vm.runInContext(patch,ctx);
const ev=s=>vm.runInContext(s,ctx);
const body=$('overlayBody'),button=(s)=>body.querySelectorAll('button').find(b=>b.textContent===s);
ev('openPedia84()');assert.equal(body.querySelectorAll('.pDexRow8663').length,8);assert(body.textContent.includes('Page 1 / 24'));button('Next ›').click();assert(body.textContent.includes('Page 2 / 24'));button('‹ Previous').click();body.querySelector('.pDexRow8663').click();assert(body.textContent.includes('Overview'));button('Next ›').click();assert(body.textContent.includes('Level-up moves'));button('Index').click();assert.equal(body.querySelectorAll('.pDexRow8663')[0].dataset.dexId,'1');
body.querySelector('input').value='002';button('Search').click();assert.equal(body.querySelectorAll('.pDexRow8663').length,1);
button('Clear filters').click();const t=body.querySelectorAll('select')[0];t.value='Flame';t.onchange();assert(body.querySelectorAll('.pDexRow8663').every(b=>Number(b.dataset.dexId)%2===0));
ctx.innerHeight=568;ev('openPedia84()');assert.equal(body.querySelectorAll('.pDexRow8663').length,5);console.log('PASS: paged Dex index, details and move pages, next/previous, search and type filter, narrow viewport page size.');
ev('close();openQuests()');assert.equal(body.querySelectorAll('.pQuestRow8663').length,5);button('Next ›').click();assert(body.textContent.includes('Page 2 / 4'));button('‹ Previous').click();body.querySelector('.pQuestRow8663').click();assert(body.textContent.includes('Current objective'));button('Next ›').click();assert.equal(body.querySelectorAll('.pObjective8663').length,4);button('Next ›').click();assert.equal(body.querySelectorAll('.pObjective8663').length,1);button('‹ Quest list').click();assert.equal(body.querySelectorAll('.pQuestRow8663').length,5);console.log('PASS: quest categories, paginated list, summary, all five objectives and back navigation.');
ev('close();orderSync8540()');assert.equal(ev('orderTarget8662().y'),14.5);assert.equal(ev('questNavTarget().orderWaypoint8662'),true);
ctx.p.x=428;ctx.p.y=414.5;assert.equal(ev('skyBlocked8536(p.x,p.y)'),false);assert.equal(ev('orderReach8662(orderTarget8662())'),true);assert.equal(ev('questNavTarget().orderReady8662'),true);assert.equal(ev('wildSanctuary8623(p.x,p.y)'),true);ev('skyTick8536(.016)');assert.equal(ctx.talks,1);assert.equal(ctx.wildTicks,0);ctx.modal='';ev('skyTick8536(.016)');assert.equal(ctx.talks,1);ctx.p.x=424;ev('skyTick8536(.016)');ctx.p.x=428;ev('skyTick8536(.016)');assert.equal(ctx.talks,2);console.log('PASS: actual Skyreach tiles and collision; west waypoint; safe valid bridge-exit approach; auto-dialogue latch, retry after walking away.');
// Breadth-first route from west landing to the interaction ring, respecting map/prop/NPC collision.
const q=[[11,23]],seen=new Set(['11,23']);let found=false;while(q.length){const [x,y]=q.shift();if(x===28&&y===14.5){found=true;break}for(const [dx,dy] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){const a=x+dx,b=y+dy,k=a+','+b;if(seen.has(k)||ctx.skyBlocked8536(400+a,400+b))continue;seen.add(k);q.push([a,b]);}}assert(found);console.log('PASS: half-tile route from actual Skyreach Landing spawn to safe interaction point.');
portrait=false;ctx.modal='';let result=ev('portrait8663()');assert.equal(result,false);console.log('PASS: landscape bypass remains in place; 8-direction modules retained.');
// Exercise the authored dialogue and battle entry (render/audio calls and creature factory stubbed).
ctx.mode='world';ctx.modal='';ctx.p.x=428;ctx.p.y=414.5;ctx.party=[{id:'0-1',hp:100}];ctx.lead=0;ctx.qButton=(n,t,f)=>{const b=new Node('button');b.textContent=t;b.onclick=f;n.append(b);return b};ctx.orderPortrait8541=()=>{};ctx.fixParty86=()=>{};ctx.unlock=()=>{};ctx.testArt=()=>{};ctx.suppliedArenaImage=()=>{};ctx.setMusicScene=()=>{};ctx.sfx=()=>{};ctx.say=()=>{};ctx.create=(id,lv)=>({id,lv,hp:100});ctx.battle=null;ctx.transition=0;ctx.all=['Redcrest','Cragmantle','Tiderune'].map((name,i)=>({id:String(i),name}));ctx.byId=Object.fromEntries(ctx.all.map(a=>[a.id,a]));ctx.questPanel=(title,sub)=>{ctx.modal='quests';body.replaceChildren();return body;};
vm.runInContext(part('const orderTeams8540=','function orderState8540'),ctx);
vm.runInContext(part('function rosterTeam844','function rivalTeam844'),ctx);
vm.runInContext(part('function orderBattle8540','const orderInteractBase8540'),ctx);
assert(ev('orderTalk8540()'));assert(button('Stand against the handler'));button('Stand against the handler').click();assert.equal(ctx.mode,'enter');assert.equal(ctx.battle.w.trainer.id,'order_handler8540');assert.equal(ctx.battle.w.team.length,3);console.log('PASS: original quest dialogue and action create the Order handler trainer battle with all three enemies.');
