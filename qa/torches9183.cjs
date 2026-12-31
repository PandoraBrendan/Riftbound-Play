const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const engine=fs.readFileSync(require('node:path').join(__dirname,'../startup826/game.js'),'utf8');
const start=engine.indexOf('const buriedFrames977='), end=engine.indexOf('let quarterAtlas973=',start);
const haloStart=engine.indexOf('const buriedPaintBase9163=buriedPaint977;'),haloEnd=engine.indexOf('\n };',haloStart);
assert(start>=0&&end>start&&haloStart>=0&&haloEnd>haloStart);
const context=vm.createContext({weatherReduced829:{matches:false},tvPerf:false,reduced9163:()=>false,dryRockWidth914:(a,w)=>w,lampGlow87:()=>({glow:true})});
vm.runInContext(engine.slice(start,end)+'\nburiedAtlas977={naturalWidth:692};',context);
vm.runInContext(engine.slice(haloStart,haloEnd+4),context);
const run=(s)=>vm.runInContext(s,context),calls=[];
context.q={drawImage(...a){calls.push(a)},save(){},restore(){}};
context.r={d:{i:4}};context.s={solved:false};
let count=0;
for(const tv of [false,true])for(const reduced of [false,true]){
 context.tvPerf=tv;context.weatherReduced829.matches=reduced;context.reduced9163=()=>reduced||tv;
 for(const o of [{asset:'wall_pillar',w:74,x:13,y:14},{asset:'wall_pillar',w:86,x:16,y:8},{j:5,asset:'lantern_post',w:36,x:19,y:25},{asset:'ore_stack',w:62,x:16,y:34}]){
  context.o=o;const {w,h}=run('buriedTorchSize977(o)');let frameSet=new Set(),base=null,halo=null;
  for(let i=0;i<120;i++){
   context.t=i*.073;calls.length=0;
   assert(run('buriedPaint977(q,r,o,s,200.25,300.5,t)'));
   assert.equal(calls.length,reduced||tv?2:3);
   const [flame,body]=calls;
   assert.deepEqual(flame.slice(3,5),[42,40]);assert.deepEqual(body.slice(1,5),[226,358,42,44]);
   assert.equal(flame[5],200.25-w/2);assert.equal(flame[6],300.5-h);
   assert.equal(flame[7],w);assert.equal(body[7],w);
   assert(Math.abs(body[6]+body[8]-300.5)<1e-9);
   if(base)assert.deepEqual(body,base);else base=body;
   if(calls.length===3){if(halo)assert.deepEqual(calls[2].slice(1),halo);else halo=calls[2].slice(1);}
   frameSet.add(flame[1]);count++;
  }
  assert.equal(frameSet.size,reduced?1:4);
 }
}
context.o={asset:'ore_stack',w:75,x:30,y:20};calls.length=0;assert(run('buriedPaint977(q,r,o,s,100,100,0)'));assert.equal(calls.length,1);assert.equal(calls[0][1],530);
context.r={d:{i:8}};assert(!run('buriedPaint977(q,r,o,s,100,100,0)'));
console.log('PASS: '+count+' torch renders, constant pedestal image and size/ground anchor; independent flame and stable light position; normal, TV and reduced motion; non-torch sprites unchanged.');
