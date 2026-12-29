// Taurewild 9.1.0: a self-contained, bounded-canvas new-game storybook.
// Uses the game's own art and animation sheets. No world/saves are touched.
(() => {
  'use strict';
  const W=960,H=540, root=()=>document.getElementById('storyIntro810');
  const A={
    actorAtlas:'story/intro-actors9121.png',gate:'story/Cinematic_Opening_01_Grand_Gate.png',sunset:'story/Cinematic_Opening_03_Tidewake_Sunset.png',dawn:'story/Cinematic_Opening_02_Dawn_Harbor.png',
    grassAtlas:'tide993grass/grass-light-atlas.png',grass:'verdant/terrain/grass.png',grass2:'verdant/terrain/grass_mixed.png',deep:'verdant/terrain/grass_deep.png',
    oak:'verdant/props/trees/oak_green.png',pine:'verdant/props/trees/pine.png',willow:'verdant/props/trees/willow.png',blossom:'verdant/props/trees/blossom.png',
    bush:'verdant/props/bushes/leafy.png',flowers:'verdant/props/bushes/yellow_flowers.png',rock:'verdant/props/rocks/moss_boulder.png',circle:'verdant/props/ruins/stone_circle.png',
    town:'crossroads849/ground.png',blue:'crossroads849/cr18_house_blue.png',red:'crossroads849/cr18_house_red.png',guild:'crossroads849/cr18_guild.png',
    fountain:'detailed825/animated_wells_fountains/round_fountain_f00.png',fountain1:'detailed825/animated_wells_fountains/round_fountain_f01.png',fountain2:'detailed825/animated_wells_fountains/round_fountain_f02.png',fountain3:'detailed825/animated_wells_fountains/round_fountain_f03.png',
    labRoom:'otherlab953/ws.png',floor:'sky8536/lab_floor8553.png',wall:'sky8536/lab_wall8553.png',desk:'quest8512/Research_Desk.png',chart:'quest855/Research_Chart.png',book:'quest8512/Ancient_Book_Stand.png',tank:'sky8536/blackwind8557/04_Research_Equipment/crystal_analyser_powered.png',labdesk:'sky8536/lab_desk8553.png',
    egg:'hatching8559/egg.png',gem:'quest858/Blue_Resonance_Crystal_Active.png',rift:'quest856/Cracked_Purple_Rift_Crystal_Activated.png',
    male:'walk8664/male_8dir.png',female:'walk8664/female_8dir.png',rowan:'walk8664/rowan_8dir.png',lewis:'walk8664/lewis_8dir.png',
    researcher:'endgame8632/characters/rare_creature_researcher/walking_atlas_8dir.png',
    verdantle:'remaster8569/verdantle/walk.png',budwhisk:'remaster8569/budwhisk/walk.png',brookip:'remaster8569/brookip/walk.png',
    acornip:'remaster8569/acornip/walk.png',cloudskip:'remaster8569/cloudskip/walk.png',bramblehop:'remaster8569/bramblehop/walk.png',
    sylvarion:'remaster8569/sylvarion/walk.png',briarhart:'remaster8569/briarhart/walk.png'
  };
  const sceneNames=['A living world','The bonds of New Taured','A crystal and a promise','The art of discovery','A balance broken','A new beginning'];
  const actorMeta9121={"male":{"maxH":156,"cells":[null,null,null,null,null,null,null,null,[556,278,86,146],[374,278,87,146],[2,428,87,142],[465,278,87,146],null,null,null,null,null,null,null,null,null,null,null,null,[184,428,85,142],[273,428,85,142],[93,428,87,142],[362,428,85,142],null,null,null,null]},"female":{"maxH":161,"cells":[null,null,null,null,null,null,null,null,[472,2,96,153],[270,2,97,153],[168,2,98,154],[371,2,97,153],null,null,null,null,null,null,null,null,null,null,null,null,[675,2,98,148],[777,2,97,148],[572,2,99,148],[878,2,97,148],null,null,null,null]},"rowan":{"maxH":275,"cells":[[2,2,162,272],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]},"lewis":{"maxH":93,"cells":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]},"researcher":{"maxH":148,"cells":[null,null,null,null,null,null,null,null,[646,278,90,144],[2,278,90,146],[740,278,90,144],[96,278,90,146],null,null,null,null,null,null,null,null,null,null,null,null,[834,278,88,144],[190,278,88,146],[926,278,88,144],[282,278,88,146],null,null,null,null]},"verdantle":{"maxH":32,"cells":[[799,736,21,32],[824,736,21,32],[849,736,21,32],[874,736,20,32],[187,772,20,31],[211,772,20,31],[898,736,20,32],[235,772,20,31],[511,772,30,29],[545,772,30,29],[579,772,29,29],[441,772,31,29],[612,772,29,29],[645,772,29,29],[760,772,29,28],[476,772,31,29],[683,736,25,32],[712,736,25,32],[741,736,25,32],[770,736,25,32],[41,772,26,31],[101,772,25,31],[130,772,25,31],[159,772,24,31],[652,736,27,32],[371,772,26,30],[340,772,27,30],[71,772,26,31],[793,772,24,28],[821,772,24,28],[849,772,24,28],[877,772,24,28]]},"budwhisk":{"maxH":40,"cells":[[451,428,38,40],[493,428,38,40],[535,428,38,40],[577,428,38,40],[619,428,38,40],[661,428,38,40],[703,428,38,40],[829,428,37,40],[187,574,42,38],[279,574,41,38],[233,574,42,38],[324,574,41,38],[140,617,41,37],[2,617,42,37],[185,617,41,37],[369,574,41,38],[2,574,36,39],[42,574,36,39],[82,574,36,39],[952,428,37,39],[870,428,37,40],[745,428,38,40],[911,428,37,40],[787,428,38,40],[676,574,38,38],[547,574,39,38],[459,574,40,38],[590,574,39,38],[230,617,39,37],[273,617,39,37],[316,617,39,37],[359,617,39,37]]},"brookip":{"maxH":35,"cells":[[655,658,27,35],[686,658,27,35],[717,658,27,35],[623,658,28,35],[444,736,31,32],[952,698,31,33],[584,736,30,32],[479,736,31,32],[117,698,39,33],[160,698,39,33],[90,736,39,32],[2,736,40,32],[819,658,36,34],[859,658,36,34],[899,658,36,34],[371,698,36,33],[133,736,36,32],[878,698,33,33],[330,736,34,32],[213,736,35,32],[531,698,35,33],[570,698,35,33],[609,698,35,33],[648,698,35,33],[939,658,36,34],[979,658,36,34],[411,698,36,33],[289,698,37,33],[726,698,34,33],[915,698,33,33],[368,736,34,32],[406,736,34,32]]},"acornip":{"maxH":39,"cells":[[887,574,26,38],[917,574,26,38],[617,617,26,37],[947,574,26,38],[555,617,27,37],[647,617,26,37],[977,574,26,38],[856,574,27,38],[687,698,35,33],[451,698,36,33],[330,698,37,33],[778,658,37,34],[953,617,36,36],[871,617,37,36],[912,617,37,36],[829,617,38,36],[514,658,33,35],[362,658,34,35],[764,698,34,33],[802,698,34,33],[41,658,33,36],[78,658,33,36],[115,658,33,36],[400,658,34,35],[226,658,30,36],[588,658,31,35],[484,617,33,37],[551,658,33,35],[122,574,29,39],[756,574,30,38],[521,617,30,37],[790,574,30,38]]},"cloudskip":{"maxH":32,"cells":[null,null,null,null,null,null,null,null,null,null,null,null,[300,772,36,30],[905,772,37,27],[678,772,37,28],[259,772,37,30],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]},"bramblehop":{"maxH":39,"cells":[[677,617,26,37],[292,658,27,36],[748,658,26,35],[707,617,26,37],[155,574,28,39],[824,574,28,38],[260,658,28,36],[586,617,27,37],[203,698,39,33],[46,736,40,32],[922,736,40,31],[246,698,39,33],[173,736,36,32],[401,772,36,29],[719,772,37,28],[966,736,37,31],[152,658,33,36],[80,698,33,34],[438,658,34,35],[189,658,33,36],[476,658,34,35],[840,698,34,33],[252,736,35,32],[42,698,34,34],[2,658,35,36],[2,698,36,34],[2,772,35,31],[323,658,35,35],[718,574,34,38],[491,698,36,33],[291,736,35,32],[445,617,35,37]]},"sylvarion":{"maxH":42,"cells":[null,null,null,null,null,null,null,null,null,null,null,null,[633,574,39,38],[402,617,39,37],[503,574,40,38],[414,574,41,38],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]},"briarhart":{"maxH":38,"cells":[null,null,null,null,null,null,null,null,[48,617,42,37],[94,617,42,37],[737,617,42,36],[783,617,42,36],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]},"brookip:prismatic":{"maxH":35,"cells":[null,null,null,null,[514,736,31,32],[987,698,31,33],[618,736,30,32],[549,736,31,32],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]}};
  const img=new Map(), bounds=new Map(), backs=new Map();let canvas=null,q=null,raf=0,active=false,scene=0,elapsed=0,last=0,lastPaint=-100,copy='',next=null,auto=true,revealed=0,duration=14000,lastPercent=-1,failed=false,textSkip=false;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const ready=(id)=>{let a=img.get(id);return a?.complete&&a.naturalWidth?a:null};
  function loadRaw9121(id){if(img.has(id))return img.get(id);const im=new Image();img.set(id,im);im.decoding='async';im.onload=()=>{backs.clear();lastPaint=-100};im.onerror=()=>{lastPaint=-100};im.src=A[id];return im}
  function load(id){return loadRaw9121(actorMeta9121[id]?'actorAtlas':id)}
  const assetsByScene=[
    ['gate','grassAtlas','grass','grass2','deep','oak','pine','willow','bush','flowers','rock','verdantle','budwhisk','brookip','cloudskip','acornip'],
    ['town','guild','blue','red','oak','blossom','bush','flowers','fountain','fountain1','fountain2','fountain3','male','female','rowan','verdantle','budwhisk','brookip','bramblehop'],
    ['grassAtlas','grass','grass2','deep','oak','pine','willow','bush','flowers','rock','male','acornip','gem','budwhisk'],
    ['labRoom','floor','wall','desk','chart','book','tank','labdesk','egg','researcher','female','brookip','budwhisk','gem'],
    ['grassAtlas','grass','grass2','deep','oak','pine','rock','bush','circle','sylvarion','briarhart','rift','sunset'],
    ['dawn','gate','cloudskip']
  ];
  function init(){if(canvas)return true;const stage=document.getElementById('storyScene810');if(!stage)return false;canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.id='storyCanvas9100';canvas.setAttribute('aria-hidden','true');stage.append(canvas);q=canvas.getContext('2d',{alpha:false});if(!q){canvas.remove();canvas=null;return false}q.imageSmoothingEnabled=false;return true}
  const ease=v=>v*v*(3-2*v),clamp=v=>Math.max(0,Math.min(1,v));
  function cover(g,id,x=0,y=0,w=W,h=H,zoom=1,pan=0){const im=ready(id);if(!im)return false;const k=Math.max(w/im.width,h/im.height)*zoom,dw=im.width*k,dh=im.height*k;g.drawImage(im,Math.round(x+(w-dw)/2+pan),Math.round(y+(h-dh)/2),Math.round(dw),Math.round(dh));return true}
  function prop(g,id,x,y,w,h=null){const im=ready(id);if(!im)return;h=h||w*im.height/im.width;g.drawImage(im,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h))}
  function tile(g,id,x,y,w,h,step=48){const im=ready(id);g.fillStyle=id==='floor'?'#383541':'#648541';g.fillRect(x,y,w,h);if(!im)return;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();for(let yy=y;yy<y+h;yy+=step)for(let xx=x;xx<x+w;xx+=step)g.drawImage(im,xx,yy,step,step);g.restore()}
  function shade(g,c1,c2,y=0,h=H){const grad=g.createLinearGradient(0,y,0,y+h);grad.addColorStop(0,c1);grad.addColorStop(1,c2);g.fillStyle=grad;g.fillRect(0,y,W,h)}
  function vignette(g){const rad=g.createRadialGradient(W/2,220,90,W/2,220,600);rad.addColorStop(0,'#0000');rad.addColorStop(1,'#0a142d77');g.fillStyle=rad;g.fillRect(0,0,W,H)}
  function meadow(g,darker=false){const im=ready('grassAtlas');if(im){g.fillStyle='#7ca94f';g.fillRect(0,0,W,H);for(let yy=0;yy<H;yy+=320)for(let xx=0;xx<W;xx+=384){g.save();g.translate(xx+384*((xx/384)%2),yy+320*((yy/320)%2));g.scale((xx/384)%2?-1:1,(yy/320)%2?-1:1);g.drawImage(im,0,0,384,320);g.restore()}g.fillStyle='rgba(25,95,39,.20)';g.fillRect(0,0,W,H)}else tile(g,'grass',0,0,W,H,64);
    // Layered trees, rocks and flowers are actual world props; keep the middle open for the actors.
    for(const [id,x,y,w] of [['pine',28,176,130],['oak',134,162,188],['willow',290,130,172],['pine',457,116,114],['oak',649,144,187],['pine',833,158,143],['oak',950,192,172],['bush',80,230,84],['bush',878,243,83],['rock',222,217,68],['rock',743,234,70],['flowers',318,186,58],['flowers',614,181,60],['bush',140,380,78],['rock',854,377,75],['flowers',390,381,66],['flowers',587,368,55]])prop(g,id,x,y,w);
    shade(g,darker?'#20244766':'#a6e48319','#10172542');vignette(g)
  }
  function town(g){g.fillStyle='#8b9e56';g.fillRect(0,0,W,H);const im=ready('town');if(im)g.drawImage(im,610,465,800,450,0,0,W,H);
    // Architecture is drawn as scenery instead of arbitrary sprites floating over a painting.
    for(const [id,x,y,w] of [['oak',45,170,151],['blue',205,157,135],['guild',485,145,175],['red',754,157,137],['blossom',921,186,160],['flowers',80,337,80],['bush',850,350,92]])prop(g,id,x,y,w);
    shade(g,'#ffdfa926','#192f2d4a');vignette(g)
  }
  function lab(g){const rm=ready('labRoom');if(rm)g.drawImage(rm,690,24,684,385,0,0,W,H);else {tile(g,'floor',0,0,W,H,48);tile(g,'wall',0,0,W,144,48)}
    for(let [x,y] of [[90,170],[870,170]])prop(g,'tank',x,y,95);
    for(let [x,y] of [[170,250],[479,184],[786,250]])prop(g,'desk',x,y,126);
    prop(g,'chart',480,108,70);prop(g,'labdesk',500,157,126);prop(g,'book',307,190,68);
    shade(g,'#31385528','#10142c66');vignette(g)
  }
  function background(i){if(backs.has(i))return backs.get(i);const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    if(i===0||i===2)meadow(g);else if(i===1)town(g);else if(i===3)lab(g);else if(i===4){meadow(g,true);prop(g,'circle',480,255,250);shade(g,'#24183e60','#100c2290');vignette(g)}else {g.fillStyle='#12324b';g.fillRect(0,0,W,H);cover(g,'dawn');}
    backs.set(i,c);return c
  }
  // The sprite alpha bounds and Prismatic pixels are baked offline. File-origin
  // WebViews can draw sprites but forbid canvas readback (getImageData).
  // Keep this path draw-only; never make character visibility depend on readback.
  function frameData(id,prism=false,index=0){
    const key=prism?id+':prismatic':id,spec=actorMeta9121[key]||actorMeta9121[id],atlas=ready('actorAtlas');
    if(atlas&&spec?.cells[index]){if(!bounds.has(key))bounds.set(key,{im:atlas,cells:spec.cells,maxH:spec.maxH});return bounds.get(key)}
    const pending=img.get('actorAtlas');if(pending&&!pending.complete)return null;
    // If a damaged/missing atlas ever occurs, source sheets can still be drawn
    // without pixel inspection. A full cell is preferable to an invisible actor.
    const source=loadRaw9121(id);if(!source.complete||!source.naturalWidth)return null;
    const fallback='fallback:'+id;if(bounds.has(fallback))return bounds.get(fallback);
    const cw=Math.floor(source.width/4),ch=Math.floor(source.height/8);if(!cw||!ch)return null;
    const cells=[];for(let r=0;r<8;r++)for(let f=0;f<4;f++)cells.push([f*cw,r*ch,cw,ch]);
    const value={im:source,cells,maxH:ch};bounds.set(fallback,value);return value
  }
  function actor(id,x,y,height,dir=0,frame=0,bob=0,alpha=1,prism=false){if(alpha<=0)return;const facing=(dir%8+8)%8,row=id==='researcher'?[4,3,2,1,0,7,6,5][facing]:['male','female','rowan','lewis'].includes(id)?facing:[1,7,3,5,0,4,2,6][facing],index=row*4+(Math.floor(frame)%4+4)%4,d=frameData(id,prism,index);if(!d)return;let [sx,sy,sw,sh]=d.cells[index],scale=height/d.maxH,dw=Math.max(1,Math.round(sw*scale)),dh=Math.max(1,Math.round(sh*scale));
    q.save();q.globalAlpha=alpha;q.fillStyle='#1e2c2460';q.beginPath();q.ellipse(Math.round(x),Math.round(y+1),Math.max(8,dw*.36),Math.max(3,dw*.12),0,0,Math.PI*2);q.fill();
    q.drawImage(d.im,sx,sy,sw,sh,Math.round(x-dw/2),Math.round(y-dh-bob),dw,dh);q.restore();
  }
  const wob=(t,f=1,off=0)=>Math.sin((t*f+off)*Math.PI*2),walk=(t,f=5)=>Math.floor(t*f)%4;
  function orbit(id,t,cx,cy,rx,ry,period,height,phase=0){const a=(t/period+phase)*Math.PI*2,dx=-rx*Math.sin(a),dy=ry*Math.cos(a);const d=(Math.round(Math.atan2(dx,dy)/(Math.PI/4))+8)%8;return {id,x:cx+rx*Math.cos(a),y:cy+ry*Math.sin(a),height,dir:d,frame:walk(t,6),bob:Math.abs(wob(t,3,phase))*3}}
  function drawActors(arr){arr.sort((a,b)=>a.y-b.y).forEach(a=>actor(a.id,a.x,a.y,a.height,a.dir,a.frame,a.bob,a.alpha??1,a.prism))}
  function sparkle(x,y,r,opacity=1,color='#fff0a5'){q.save();q.globalAlpha=opacity;q.fillStyle=color;q.fillRect(Math.round(x-r),Math.round(y-1),Math.round(r*2+1),2);q.fillRect(Math.round(x-1),Math.round(y-r),2,Math.round(r*2+1));q.restore()}
  function motes(t,kind=0,count=12){for(let i=0;i<count;i++){let x=((i*83+29+t*(kind===1?11:5))%W+W)%W,y=44+(i*59+Math.sin(t*.7+i)*16)%310;let a=.12+.16*(.5+.5*wob(t,.24,i*.37));sparkle(x,y,1+(i%3===0?1:0),a,kind===1?'#d8b8ff':'#fff6cf')}}
  function halo(x,y,r,color,alpha=.6){q.save();q.globalAlpha=alpha;const grad=q.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,'#0000');q.fillStyle=grad;q.fillRect(x-r,y-r,r*2,r*2);q.restore()}
  function ring(x,y,r,alpha,color){q.save();q.globalAlpha=alpha;q.strokeStyle=color;q.lineWidth=2.5;q.beginPath();q.ellipse(x,y,r,r*.52,0,0,Math.PI*2);q.stroke();q.restore()}
  function crystal(x,y,size,alpha=1){q.save();q.globalAlpha=alpha;halo(x,y,size*1.8,'#80d9ff',.55);q.fillStyle='#275b90';q.beginPath();q.moveTo(x,y-size);q.lineTo(x+size*.54,y-size*.12);q.lineTo(x+size*.24,y+size*.68);q.lineTo(x-size*.24,y+size*.68);q.lineTo(x-size*.54,y-size*.12);q.closePath();q.fill();q.strokeStyle='#c6f7ff';q.lineWidth=1.4;q.stroke();q.fillStyle='#6fd3ff';q.beginPath();q.moveTo(x,y-size);q.lineTo(x+size*.1,y+size*.52);q.lineTo(x-size*.48,y-size*.1);q.closePath();q.fill();q.restore()}
  function screenLine(text,x,y,color='#e9d5a3'){q.save();q.font='bold 13px sans-serif';q.letterSpacing='1px';q.textAlign='center';q.fillStyle='#102331d0';const w=Math.min(260,q.measureText(text).width+28);q.fillRect(Math.round(x-w/2),Math.round(y-19),w,25);q.fillStyle=color;q.fillText(text,Math.round(x),Math.round(y-2));q.restore()}
  function sceneDraw(t){q.imageSmoothingEnabled=false;q.drawImage(background(scene),0,0);const a=[];
    if(scene===0){a.push(orbit('verdantle',t,338,260,100,45,7,51,.08),orbit('budwhisk',t,577,301,121,56,8.5,41,.55),orbit('brookip',t,493,242,74,37,6.8,43,.2),orbit('acornip',t,732,278,36,18,6.5,34,.67));a.push({id:'cloudskip',x:140+(t*53)%680,y:218+9*wob(t,.22),height:38,dir:2,frame:walk(t,6),bob:22});drawActors(a);motes(t)}
    else if(scene===1){const f=['fountain','fountain1','fountain2','fountain3'][walk(t,5)];prop(q,f,480,215,104);
      a.push(orbit('bramblehop',t,280,282,72,34,6.5,35,.32),orbit('budwhisk',t,681,282,70,37,7.2,40,.18),orbit('brookip',t,465,287,68,27,7.8,37,.52));a.push({id:'female',x:281+32*wob(t,.12),y:282+5*wob(t,.22),height:79,dir:Math.cos(t*.12*Math.PI*2)>0?2:6,frame:walk(t,4)},{id:'male',x:664+19*wob(t,.14),y:294,height:80,dir:Math.cos(t*.14*Math.PI*2)>0?2:6,frame:walk(t,4)},{id:'rowan',x:482,y:268,height:83,dir:0,frame:0});drawActors(a);
      sparkle(280,197+Math.sin(t*3)*3,5,.6+.35*wob(t,.6),'#fff0b8');sparkle(664,210,4,.8,'#f6b7b4');motes(t,0,8)}
    else if(scene===2){const u=t%10,heroX=267+36*ease(clamp(u/2));let cx=655-45*ease(clamp(u/2)),cy=281;let cap=u>4&&u<7.6,alpha=cap?1-ease(clamp((u-4)/.8)):1;
      a.push({id:'male',x:heroX,y:286,height:92,dir:2,frame:u<2?walk(t,5):u<3.3?3:1},{id:'acornip',x:u>7.6?cx-257*ease(clamp((u-7.6)/1.65)):cx,y:cy,height:52,dir:u>7.6?6:6,frame:u<2||u>7.6?walk(t,5):0,alpha:u>7.6?ease(clamp((u-7.6)/.4)):alpha});drawActors(a);
      if(u>=2.6&&u<=4.3){let v=clamp((u-2.6)/1.7),x=heroX+25+(cx-heroX-25)*v,y=238-125*Math.sin(v*Math.PI);for(let i=0;i<5;i++){let vv=clamp(v-i*.04);sparkle(heroX+25+(cx-heroX-25)*vv,238-125*Math.sin(vv*Math.PI),2,1-i*.16,'#aef9ff')}crystal(x,y,15)}
      if(u>3.9&&u<5.8){let v=clamp((u-3.9)/1.9);halo(cx,cy-30,90*(.7+.4*v),'#a0edff',.8*(1-v));ring(cx,cy,14+v*80,1-v,'#dbfbff');for(let i=0;i<10;i++){const k=i*Math.PI/5+t*2;sparkle(cx+Math.cos(k)*v*66,cy-28+Math.sin(k)*v*52,3,1-v,'#c0ffff')}}
      if(cap)crystal(cx,cy-26,18,.8+.2*wob(t,2));if(u>=6.2&&u<7.6){halo(cx,cy-33,52,'#dcf7b8',.48);sparkle(cx,cy-52,7,.9,'#e7f9b6')}
      if(u>8.5)ring(heroX+30,cy,35,.2,'#f6e9b3');motes(t,0,8)}
    else if(scene===3){prop(q,'egg',172,217+Math.abs(wob(t,.7))*2,57);halo(172,190,60,'#bda7ff',.22+.12*wob(t,.8));prop(q,'gem',786,219,54);
      a.push({id:'researcher',x:340+22*wob(t,.12),y:281,height:88,dir:Math.cos(t*.12*Math.PI*2)>0?2:6,frame:walk(t,3)},{id:'female',x:651,y:282,height:80,dir:2,frame:1},{id:'brookip',x:496+21*wob(t,.24),y:275,height:54,dir:0,frame:walk(t,3),prism:true},{id:'budwhisk',x:237,y:305,height:41,dir:2,frame:walk(t,3)});drawActors(a);
      let sc=(t%3)/3; q.save();q.globalAlpha=.35;q.strokeStyle='#70f4dc';q.lineWidth=1.5;q.beginPath();q.ellipse(496,244-27*sc,37,12,0,0,Math.PI*2);q.stroke();q.restore();for(let i=0;i<4;i++)sparkle(476+i*13,224+Math.sin(t+i)*12,3,.5+.4*wob(t,.6,i*.2),'#e8f9af');screenLine('EGG STUDY',172,317);screenLine('PRISMATIC VARIATION',496,326);screenLine('ELEMENTAL CRYSTALS',786,317);motes(t,1,8)}
    else if(scene===4){let p=.5+.5*wob(t,.28);actor('sylvarion',338,291,148,2,walk(t,2),0);actor('briarhart',645,282,98,6,walk(t,2),0);prop(q,'rift',480,261,105);halo(480,185,145,'#ad6dff',.48+.22*p);ring(480,256,75+16*p,.57,'#d8a5ff');
      q.save();q.strokeStyle='#d5a1ff';q.globalAlpha=.5+.15*p;q.lineWidth=2;q.beginPath();q.moveTo(480,68);q.lineTo(459,108);q.lineTo(495,136);q.lineTo(468,180);q.lineTo(491,215);q.lineTo(480,248);q.stroke();q.restore();for(let i=0;i<14;i++){const ph=i*Math.PI/7+t*.3;let r=77+20*wob(t,.3,i*.14);sparkle(480+Math.cos(ph)*r,194+Math.sin(ph)*r*.68,2+(i%3),.42+.27*p,'#d9b5ff')}motes(t,1,15)}
    else {cover(q,'dawn',0,0,W,H,1.035+.025*ease(clamp(t/15)),-5+10*ease(clamp(t/15)));shade(q,'#ffdfa90a','#14263620');for(let i=0;i<7;i++){let x=35+(i*112+t*24)%890,y=64+(i%3)*21+4*wob(t,.25,i*.4);q.save();q.strokeStyle='#eaf3e9c9';q.lineWidth=1.6;let flap=2+3*wob(t,2,i*.25);q.beginPath();q.moveTo(x-8,y+flap);q.quadraticCurveTo(x-3,y-5,x,y);q.quadraticCurveTo(x+3,y-5,x+8,y+flap);q.stroke();q.restore()}motes(t,0,9)}
    if((scene===0||scene===4)&&t<2.7&&!reduce.matches){let fade=1-ease(clamp((t-1.35)/1.35));q.save();q.globalAlpha=fade;cover(q,scene===0?'gate':'sunset',0,0,W,H,1.02+.02*ease(clamp(t/2.7)),2*t);if(scene===4)shade(q,'#32154229','#170c3c44');q.restore()}
    // A short fade between chapters without full-screen flashes.
    if(t<.55&&!reduce.matches){q.fillStyle='rgba(6,15,22,'+(1-t/.55)*.64+')';q.fillRect(0,0,W,H)}
  }
  function textTick(){const el=document.getElementById('storyText810');const n=reduce.matches||textSkip?copy.length:Math.min(copy.length,Math.floor(elapsed/23));if(n!==revealed){revealed=n;el.textContent=copy.slice(0,n)}
    let v=Math.min(100,Math.floor(elapsed/duration*100));if(v!==lastPercent){lastPercent=v;document.getElementById('storyProgressFill9100').style.width=v+'%'}
  }
  function showToggle(){const b=document.getElementById('storyAuto9100');if(b){b.textContent=auto?'Auto: On':'Auto: Off';b.setAttribute('aria-pressed',String(auto))}}
  function tick(now){if(!active)return;if(document.hidden){last=0;raf=requestAnimationFrame(tick);return}if(last)elapsed+=Math.min(150,now-last);last=now;textTick();
    // 20 fps, one cached background and a handful of existing sprites; no game-world simulation.
    if(now-lastPaint>=50){lastPaint=now;try{sceneDraw(reduce.matches?5:elapsed/1000)}catch(e){failed=true;active=false;canvas.hidden=true;root().classList.remove('storybook9100');document.getElementById('storyText810').textContent=copy;document.getElementById('storyAuto9100').hidden=true;document.getElementById('storyProgress9100').hidden=true;return}}
    if(auto&&elapsed>=duration){active=false;next?.();return}raf=requestAnimationFrame(tick)
  }
  function stop(){active=false;cancelAnimationFrame(raf);raf=0;last=0;if(canvas)canvas.hidden=true;root()?.classList.remove('storybook9100')}
  function begin(i,txt,seconds,onNext){if(failed||!init())return false;cancelAnimationFrame(raf);scene=i;copy=txt;duration=seconds*1000;next=onNext;elapsed=0;last=0;textSkip=false;revealed=-1;lastPercent=-1;lastPaint=-100;canvas.hidden=false;root().classList.add('storybook9100');
    document.getElementById('storyChapter9100').textContent='CHAPTER '+String(i+1).padStart(2,'0')+' / 06';
    showToggle();document.getElementById('storyProgressFill9100').style.width='0%';document.getElementById('storyText810').textContent=reduce.matches?copy:'';
    // Prioritize the Brookip sheet from the start so rapid chapter advances do not hide the study subject.
    load('brookip');for(const k of assetsByScene[i]||[])load(k);for(const k of assetsByScene[i+1]||[])load(k);active=true;raf=requestAnimationFrame(tick);return true
  }
  function advance(){if(active&&revealed<copy.length){textSkip=true;revealed=copy.length;document.getElementById('storyText810').textContent=copy;return true}return false}
  function toggle(){auto=!auto;showToggle()}
  function reset(){stop();auto=!reduce.matches;showToggle()}
  document.addEventListener('visibilitychange',()=>{last=0});
  window.TaureStory9100={begin,stop,advance,toggle,reset,sceneNames};
})();
