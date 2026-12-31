const fs=require('fs'),vm=require('vm'),assert=require('assert'),{performance}=require('perf_hooks');
let lines=0,patterns=0;
function fake(tag='div'){
 const obj={firstChild:null,firstElementChild:null,parentElement:null,tagName:tag.toUpperCase(),dataset:{},children:[],className:'',style:{setProperty(){},removeProperty(){}},width:360,height:580,clientWidth:360,clientHeight:580,complete:false,naturalWidth:0,hidden:true,value:'',textContent:'',isConnected:true,length:0,
 append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},querySelector(){return fake()},querySelectorAll(){return []},contains:()=>false,getContext(){return this},getAttribute(){return null},measureText:()=>({width:52}),getBoundingClientRect:()=>({left:0,top:0,width:360,height:580}),createPattern(){patterns++;return {}},lineTo(){lines++},getImageData:()=>({data:new Uint8ClampedArray(1024*1024)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})};
 const o=new Proxy(obj,{get:(t,k)=>k in t?t[k]:k==='classList'?o:k===Symbol.iterator?[].values.bind([]):()=>{if(++calls>1000000)throw Error('loop '+String(k));return o}});
 return o
}
let calls=0;const els={},db={};
const ctx={console,assert,performance,Image:function(){const im=fake('img');Object.defineProperty(im,'src',{get(){return im._src||''},set(v){im._src=v;for(const base of ['.']){let path=base+'/'+v;if(!fs.existsSync(path))continue;const b=fs.readFileSync(path);if(b[0]===137&&b.length>24){im.naturalWidth=b.readUInt32BE(16);im.naturalHeight=b.readUInt32BE(20);im.complete=true;}break}}});return im},Audio:function(){return fake()},CanvasRenderingContext2D:function(){},document:Object.assign(fake(),{fullscreenElement:null,body:fake(),documentElement:fake(),head:fake(),getElementById:id=>{if(++calls>1000000)throw Error('id '+id);return els[id]??=fake()},createElement:fake}),addEventListener(){},removeEventListener(){},screen:{},location:{origin:'https://pandorabrendan.github.io',protocol:'https:',search:'',hostname:'pandorabrendan.github.io'},localStorage:{getItem:k=>db[k]||null,setItem:(k,v)=>db[k]=v,removeItem:k=>delete db[k]},navigator:{userAgent:'test'},matchMedia:()=>({matches:false,addEventListener(){}}),innerWidth:390,innerHeight:844,devicePixelRatio:1,setInterval(){},setTimeout(){},clearTimeout(){},clearInterval(){},requestAnimationFrame(){},cancelAnimationFrame(){},URLSearchParams,boot826:{step(){},fail:console.error},performance,fetch:()=>new Promise(()=>{}),getComputedStyle:()=>fake(),ResizeObserver:function(){return fake()},getCounts:()=>[lines,patterns]};
ctx.TWCloudTransport={status:()=>({enabled:false}),subscribeAuth:()=>()=>{}};ctx.RiftBoot826=fake();ctx.MutationObserver=ctx.ResizeObserver;ctx.window=ctx;vm.createContext(ctx);

const engine=fs.readFileSync('startup826/game.js','utf8');
const patch='';
const test=`
let rows=0,draws=0,battles=0;
const ids=[...rareSpecies9176.keys(),...oreIceSpecies9177,...roster300Species9178];
assert.equal(ids.length,49);
const recorded=[],q={save(){},restore(){},drawImage(...args){recorded.push(args)},translate(){},scale(){},beginPath(){},ellipse(){},fill(){},stroke(){},moveTo(){},lineTo(){},closePath(){}};
for(const id of ids){
 const key=testArtData[byId[id].name.toLowerCase()].walk,im=testArt(id,'walk');
 assert.equal(im.naturalWidth,192,id);assert.equal(im.naturalHeight,384,id);
 for(let dir=8;dir<16;dir++){
  let [cols,nrows,row]=owLayout8653(id,dir);assert.equal(cols,4);assert.equal(nrows,8);assert.equal(row,dir-8);rows++;
  for(let frame=0;frame<4;frame++){
   recorded.length=0;assert(owDraw8653(q,im,key,240,200,owCreatureSize918(id),cols,nrows,row,frame,owWing8653(id),id));
   assert(recorded.length>=1);let call=recorded.at(-1),b=owAtlasMeta8653[key][4][row][3][frame];assert.equal(call[1],frame*48+b[0]);assert.equal(call[2],row*48+b[1]);assert.equal(call[3],b[2]);assert.equal(call[4],b[3]);if(!owWing8653(id))assert.equal(call[6]+call[8],200);
   draws++;
  }
 }
}
for(const n of ['ripplekit','rivermask','tiderogue']){
 let a=dexRoster831.find(v=>v.name.toLowerCase()===n);assert(a,n);
 const a1=testArt(a.id,'front'),a2=testArt(a.id,'back');
 assert(a1.naturalWidth&&a2.naturalWidth,n);assert(a2.src.includes('remaster8569/'+n+'/back.png'),a2.src);
 for(const ally of [false,true]){
  recorded.length=0;mode='battle';battle={w:{},enemy:create(a.id,20),anim:null};party=[create(a.id,20)];lead=0;
  drawBattleCreature(q,a.id,240,200,1,ally?1:-1,0,ally);assert(recorded.some(v=>v[0]===(ally?a2:a1)),n+' draw '+ally);battles++;
 }
}
console.log('PASS',rows,'direction mappings,',draws,'properly cropped and grounded actual engine renders,',battles,'battle assets selected through final draw entry point');
`;
try{delete global.navigator;Object.assign(global,ctx);const at=engine.lastIndexOf('})();');eval(engine.slice(0,at)+patch+test+engine.slice(at),ctx,{timeout:90000})}catch(e){console.log(e.stack.split('\n').map(l=>l.slice(0,180)).slice(0,10).join('\n'));process.exitCode=1}
