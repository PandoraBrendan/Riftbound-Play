// Taurewild 9.1.47: a self-contained, bounded-canvas new-game storybook.
// Uses the game's own art and animation sheets. No world/saves are touched.
(() => {
  'use strict';
  const W=960,H=540, root=()=>document.getElementById('storyIntro810');
  const A={
    actorAtlas:'story/intro-actors9121.png',riftHarbour:'story/opening9147/rift-harbour.webp',verdantBond:'story/opening9147/verdant-bond.webp',researchLab:'story/opening9147/research-lab.webp',moltenSanctuary:'story/opening9147/molten-sanctuary.webp',burrowClose:'story/opening9147/burrowham.png',guardianShade:'story/opening9147/vulkaroth.png',gate:'story/Cinematic_Opening_01_Grand_Gate.png',sunset:'story/Cinematic_Opening_03_Tidewake_Sunset.png',dawn:'story/opening9147/tidewake-dawn.webp',
    grassAtlas:'tide993grass/grass-light-atlas.png',grass:'verdant/terrain/grass.png',grass2:'verdant/terrain/grass_mixed.png',deep:'verdant/terrain/grass_deep.png',
    oak:'verdant/props/trees/oak_green.png',pine:'verdant/props/trees/pine.png',willow:'verdant/props/trees/willow.png',blossom:'verdant/props/trees/blossom.png',
    bush:'verdant/props/bushes/leafy.png',flowers:'verdant/props/bushes/yellow_flowers.png',rock:'verdant/props/rocks/moss_boulder.png',circle:'verdant/props/ruins/stone_circle.png',
    town:'crossroads849/ground.png',blue:'crossroads849/cr18_house_blue.png',red:'crossroads849/cr18_house_red.png',guild:'crossroads849/cr18_guild.png',
    fountain:'detailed825/animated_wells_fountains/round_fountain_f00.png',fountain1:'detailed825/animated_wells_fountains/round_fountain_f01.png',fountain2:'detailed825/animated_wells_fountains/round_fountain_f02.png',fountain3:'detailed825/animated_wells_fountains/round_fountain_f03.png',
    labRoom:'otherlab953/ws.png',floor:'sky8536/lab_floor8553.png',wall:'sky8536/lab_wall8553.png',desk:'quest8512/Research_Desk.png',chart:'quest855/Research_Chart.png',book:'quest8512/Ancient_Book_Stand.png',tank:'sky8536/blackwind8557/04_Research_Equipment/crystal_analyser_powered.png',labdesk:'sky8536/lab_desk8553.png',
    egg:'story/opening9147/research-egg.png',gem:'quest858/Blue_Resonance_Crystal_Active.png',rift:'quest856/Cracked_Purple_Rift_Crystal_Activated.png',
    male:'walk8664/male_8dir.png',female:'walk8664/female_8dir.png',rowan:'walk8664/rowan_8dir.png',lewis:'walk8664/lewis_8dir.png',
    researcher:'endgame8632/characters/rare_creature_researcher/walking_atlas_8dir.png',
    verdantle:'remaster8569/verdantle/walk.png',budwhisk:'remaster8569/budwhisk/walk.png',brookip:'remaster8569/brookip/walk.png',
    acornip:'remaster8569/acornip/walk.png',cloudskip:'remaster8569/cloudskip/walk.png',bramblehop:'remaster8569/bramblehop/walk.png',
    sylvarion:'remaster8569/sylvarion/walk.png',briarhart:'remaster8569/briarhart/walk.png'
  };
  const openingLocale9147={"en":[["The night the sky changed","The old shrines have gone quiet. Above Tidewake, a Rift is opening. No one knows what stirred it, or what waits beyond."],["A world worth protecting","New Taured is alive with Taurelings. They travel beside us, play beside us, and share the power of the elements."],["Every bond begins with trust","A Binding Crystal can bring a wild Taureling into your team. Grow together, and even the smallest companion can become extraordinary."],["Beyond the familiar","Some hatch from eggs. Others evolve or shine in rare Prismatic colours. Researchers are searching for answers to the Rift."],["The Ancients have fallen silent","For generations, the Ancients held New Taured in balance. Now their shrines are stirring, and something is waking beneath the Molten Throne."],["Your story begins in Tidewake","Alison is waiting at the Village Hall. Choose your first companion, find your own path, and discover what lies beyond the Rift."]],"fr":[["La nuit où le ciel a changé","Les anciens sanctuaires se sont tus. Au-dessus de Tidewake, une Faille s’ouvre. Personne ne sait ce qui l’a réveillée, ni ce qui se trouve au-delà."],["Un monde à protéger","New Taured est peuplé de Taurelings. Ils voyagent à nos côtés, jouent avec nous et partagent le pouvoir des éléments."],["Tout lien commence par la confiance","Un Cristal de liaison permet à un Taureling sauvage de rejoindre ton équipe. Grandissez ensemble, et même le plus petit compagnon peut devenir extraordinaire."],["Au-delà du familier","Certains éclosent d’œufs. D’autres évoluent ou brillent de rares couleurs Prismatiques. Les chercheurs cherchent à comprendre la Faille."],["Les Anciens se sont tus","Depuis des générations, les Anciens maintenaient l’équilibre de New Taured. Leurs sanctuaires s’agitent, et quelque chose s’éveille sous le Molten Throne."],["Ton histoire commence à Tidewake","Alison t’attend à la salle du village. Choisis ton premier compagnon, trace ta propre voie et découvre ce qui se trouve au-delà de la Faille."]],"es":[["La noche en que cambió el cielo","Los antiguos santuarios han enmudecido. Sobre Tidewake se abre una Grieta. Nadie sabe qué la despertó ni qué espera al otro lado."],["Un mundo que merece ser protegido","New Taured está lleno de Taurelings. Viajan a nuestro lado, juegan con nosotros y comparten el poder de los elementos."],["Todo vínculo empieza con confianza","Un Cristal de vínculo puede unir un Taureling salvaje a tu equipo. Creced juntos, y hasta el compañero más pequeño podrá ser extraordinario."],["Más allá de lo conocido","Algunos nacen de huevos. Otros evolucionan o brillan con raros colores Prismáticos. Los investigadores buscan respuestas sobre la Grieta."],["Los Antiguos han enmudecido","Durante generaciones, los Antiguos mantuvieron el equilibrio de New Taured. Sus santuarios se agitan y algo despierta bajo el Molten Throne."],["Tu historia empieza en Tidewake","Alison te espera en el salón del pueblo. Elige a tu primer compañero, encuentra tu propio camino y descubre qué hay más allá de la Grieta."]],"de":[["Die Nacht, in der sich der Himmel veränderte","Die alten Schreine sind verstummt. Über Tidewake öffnet sich ein Riss. Niemand weiß, was ihn geweckt hat oder was dahinter wartet."],["Eine Welt, die es zu schützen gilt","New Taured ist voller Taurelings. Sie reisen und spielen an unserer Seite und teilen die Kraft der Elemente mit uns."],["Jede Bindung beginnt mit Vertrauen","Ein Bindungskristall kann ein wildes Taureling in dein Team bringen. Wachst gemeinsam, denn selbst der kleinste Gefährte kann außergewöhnlich werden."],["Jenseits des Vertrauten","Manche schlüpfen aus Eiern. Andere entwickeln sich oder leuchten in seltenen prismatischen Farben. Forschende suchen Antworten auf den Riss."],["Die Alten sind verstummt","Seit Generationen hielten die Alten New Taured im Gleichgewicht. Ihre Schreine regen sich, und unter dem Molten Throne erwacht etwas."],["Deine Geschichte beginnt in Tidewake","Alison wartet im Gemeindehaus. Wähle deinen ersten Gefährten, finde deinen eigenen Weg und entdecke, was jenseits des Risses liegt."]],"it":[["La notte in cui cambiò il cielo","Gli antichi santuari sono caduti nel silenzio. Sopra Tidewake si apre una Fenditura. Nessuno sa cosa l’abbia risvegliata o cosa attenda oltre."],["Un mondo da proteggere","New Taured è piena di Taurelings. Viaggiano al nostro fianco, giocano con noi e condividono il potere degli elementi."],["Ogni legame nasce dalla fiducia","Un Cristallo di legame può far entrare un Taureling selvatico nella tua squadra. Crescete insieme, e anche il più piccolo compagno può diventare straordinario."],["Oltre ciò che conosciamo","Alcuni nascono dalle uova. Altri si evolvono o brillano di rari colori Prismati. I ricercatori cercano risposte sulla Fenditura."],["Gli Antichi sono caduti nel silenzio","Per generazioni gli Antichi hanno mantenuto l’equilibrio di New Taured. I loro santuari si agitano e qualcosa si risveglia sotto il Molten Throne."],["La tua storia inizia a Tidewake","Alison ti aspetta nella sala del villaggio. Scegli il tuo primo compagno, trova la tua strada e scopri cosa si nasconde oltre la Fenditura."]]};
  const sceneNames=openingLocale9147.en.map(x=>x[0]);
  function localize(i){return (openingLocale9147[window.TWLang9128?.language?.()||"en"]||openingLocale9147.en)[i]||openingLocale9147.en[i]}
  const actorMeta9121={"male":{"maxH":156,"cells":[null,null,null,null,null,null,null,null,[556,278,86,146],[374,278,87,146],[2,428,87,142],[465,278,87,146],null,null,null,null,null,null,null,null,null,null,null,null,[184,428,85,142],[273,428,85,142],[93,428,87,142],[362,428,85,142],null,null,null,null]},"female":{"maxH":161,"cells":[null,null,null,null,null,null,null,null,[472,2,96,153],[270,2,97,153],[168,2,98,154],[371,2,97,153],null,null,null,null,null,null,null,null,null,null,null,null,[675,2,98,148],[777,2,97,148],[572,2,99,148],[878,2,97,148],null,null,null,null]},"rowan":{"maxH":275,"cells":[[2,2,162,272],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]},"lewis":{"maxH":93,"cells":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]},"researcher":{"maxH":148,"cells":[null,null,null,null,null,null,null,null,[646,278,90,144],[2,278,90,146],[740,278,90,144],[96,278,90,146],null,null,null,null,null,null,null,null,null,null,null,null,[834,278,88,144],[190,278,88,146],[926,278,88,144],[282,278,88,146],null,null,null,null]},"verdantle":{"maxH":32,"cells":[[799,736,21,32],[824,736,21,32],[849,736,21,32],[874,736,20,32],[187,772,20,31],[211,772,20,31],[898,736,20,32],[235,772,20,31],[511,772,30,29],[545,772,30,29],[579,772,29,29],[441,772,31,29],[612,772,29,29],[645,772,29,29],[760,772,29,28],[476,772,31,29],[683,736,25,32],[712,736,25,32],[741,736,25,32],[770,736,25,32],[41,772,26,31],[101,772,25,31],[130,772,25,31],[159,772,24,31],[652,736,27,32],[371,772,26,30],[340,772,27,30],[71,772,26,31],[793,772,24,28],[821,772,24,28],[849,772,24,28],[877,772,24,28]]},"budwhisk":{"maxH":40,"cells":[[451,428,38,40],[493,428,38,40],[535,428,38,40],[577,428,38,40],[619,428,38,40],[661,428,38,40],[703,428,38,40],[829,428,37,40],[187,574,42,38],[279,574,41,38],[233,574,42,38],[324,574,41,38],[140,617,41,37],[2,617,42,37],[185,617,41,37],[369,574,41,38],[2,574,36,39],[42,574,36,39],[82,574,36,39],[952,428,37,39],[870,428,37,40],[745,428,38,40],[911,428,37,40],[787,428,38,40],[676,574,38,38],[547,574,39,38],[459,574,40,38],[590,574,39,38],[230,617,39,37],[273,617,39,37],[316,617,39,37],[359,617,39,37]]},"brookip":{"maxH":35,"cells":[[655,658,27,35],[686,658,27,35],[717,658,27,35],[623,658,28,35],[444,736,31,32],[952,698,31,33],[584,736,30,32],[479,736,31,32],[117,698,39,33],[160,698,39,33],[90,736,39,32],[2,736,40,32],[819,658,36,34],[859,658,36,34],[899,658,36,34],[371,698,36,33],[133,736,36,32],[878,698,33,33],[330,736,34,32],[213,736,35,32],[531,698,35,33],[570,698,35,33],[609,698,35,33],[648,698,35,33],[939,658,36,34],[979,658,36,34],[411,698,36,33],[289,698,37,33],[726,698,34,33],[915,698,33,33],[368,736,34,32],[406,736,34,32]]},"acornip":{"maxH":39,"cells":[[887,574,26,38],[917,574,26,38],[617,617,26,37],[947,574,26,38],[555,617,27,37],[647,617,26,37],[977,574,26,38],[856,574,27,38],[687,698,35,33],[451,698,36,33],[330,698,37,33],[778,658,37,34],[953,617,36,36],[871,617,37,36],[912,617,37,36],[829,617,38,36],[514,658,33,35],[362,658,34,35],[764,698,34,33],[802,698,34,33],[41,658,33,36],[78,658,33,36],[115,658,33,36],[400,658,34,35],[226,658,30,36],[588,658,31,35],[484,617,33,37],[551,658,33,35],[122,574,29,39],[756,574,30,38],[521,617,30,37],[790,574,30,38]]},"cloudskip":{"maxH":32,"cells":[null,null,null,null,null,null,null,null,null,null,null,null,[300,772,36,30],[905,772,37,27],[678,772,37,28],[259,772,37,30],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]},"bramblehop":{"maxH":39,"cells":[[677,617,26,37],[292,658,27,36],[748,658,26,35],[707,617,26,37],[155,574,28,39],[824,574,28,38],[260,658,28,36],[586,617,27,37],[203,698,39,33],[46,736,40,32],[922,736,40,31],[246,698,39,33],[173,736,36,32],[401,772,36,29],[719,772,37,28],[966,736,37,31],[152,658,33,36],[80,698,33,34],[438,658,34,35],[189,658,33,36],[476,658,34,35],[840,698,34,33],[252,736,35,32],[42,698,34,34],[2,658,35,36],[2,698,36,34],[2,772,35,31],[323,658,35,35],[718,574,34,38],[491,698,36,33],[291,736,35,32],[445,617,35,37]]},"sylvarion":{"maxH":42,"cells":[null,null,null,null,null,null,null,null,null,null,null,null,[633,574,39,38],[402,617,39,37],[503,574,40,38],[414,574,41,38],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]},"briarhart":{"maxH":38,"cells":[null,null,null,null,null,null,null,null,[48,617,42,37],[94,617,42,37],[737,617,42,36],[783,617,42,36],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]},"brookip:prismatic":{"maxH":35,"cells":[null,null,null,null,[514,736,31,32],[987,698,31,33],[618,736,30,32],[549,736,31,32],null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]}};
  const img=new Map(), bounds=new Map(), backs=new Map();let canvas=null,q=null,raf=0,active=false,scene=0,elapsed=0,last=0,lastPaint=-100,copy='',next=null,auto=true,revealed=0,duration=14000,lastPercent=-1,failed=false,textSkip=false,waitStarted=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const ready=(id)=>{let a=img.get(id);return a?.complete&&a.naturalWidth?a:null};
  function loadRaw9121(id){if(img.has(id))return img.get(id);const im=new Image();img.set(id,im);im.decoding='async';im.onload=()=>{backs.clear();lastPaint=-100};im.onerror=()=>{lastPaint=-100};im.src=A[id];return im}
  function load(id){return loadRaw9121(actorMeta9121[id]?'actorAtlas':id)}
  const assetsByScene=[["riftHarbour"],["verdantBond","male","female","verdantle","brookip","acornip","burrowClose"],["verdantBond","male","burrowClose"],["researchLab","egg","researcher","brookip"],["moltenSanctuary","guardianShade"],["dawn"]];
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
  const plates=['riftHarbour','verdantBond','verdantBond','researchLab','moltenSanctuary','dawn'];
  const fallbackPlates=['dawn','riftHarbour','verdantBond','verdantBond','riftHarbour','riftHarbour'];
  function smoothTime(t,a,b){return ease(clamp((t-a)/(b-a)))}
  function closeup(id,x,y,height,alpha=1,squash=1,flip=false){
    const im=ready(id);if(!im||alpha<=0)return;
    const dh=Math.round(height*squash),dw=Math.round(height*im.width/im.height*(1+(1-squash)*.55));
    q.save();q.globalAlpha=alpha;
    q.fillStyle='#0d182950';q.beginPath();q.ellipse(x,y+1,dw*.30,Math.max(3,dw*.055),0,0,Math.PI*2);q.fill();
    if(flip){q.translate(Math.round(x),0);q.scale(-1,1);q.drawImage(im,Math.round(-dw/2),Math.round(y-dh),dw,dh)}
    else q.drawImage(im,Math.round(x-dw/2),Math.round(y-dh),dw,dh);
    q.restore()
  }
  function widePlate(i,t){
    q.fillStyle='#101a28';q.fillRect(0,0,W,H);
    const u=reduce.matches?0.45:clamp(t/(duration/1000));
    const zoom=[1.02+.055*u,1.025+.045*u,1.09+.025*u,1.02+.045*u,1.025+.065*u,1.015+.04*u][i];
    const pan=[-5+12*u,-10+20*u,3-5*u,-7+14*u,-3+6*u,8-14*u][i];
    if(!cover(q,plates[i],0,0,W,H,zoom,pan))cover(q,fallbackPlates[i],0,0,W,H,1.02,0);
    vignette(q)
  }
  function airyDust(t,kind,count=18){
    for(let i=0;i<count;i++){
      const x=(i*149+83+t*(kind===1?15:9))%W,y=40+(i*73+14*Math.sin(t*.55+i))%350;
      const a=.15+.3*(.5+.5*wob(t,.28,i*.23));
      sparkle(x,y,i%5===0?2:1,a,kind===1?'#d9acff':kind===2?'#ffba69':'#fff1bc')
    }
  }
  function crystalBurst(t,x,y){
    const f=clamp(t/.86);if(f>=1)return;halo(x,y,85+92*f,'#8feafa',.44*(1-f));ring(x,y,15+112*f,(1-f)*.65,'#dbfbff');
    for(let i=0;i<14;i++){let angle=i*Math.PI/7+.9*f;let r=18+75*f;sparkle(x+Math.cos(angle)*r,y+Math.sin(angle)*r*.72,2+i%2,(1-f)*.92,'#dffaff')}
  }
  function sceneDraw(t){
    q.imageSmoothingEnabled=false;
    widePlate(scene,t);
    if(scene===0){
      // A cold open: the sea and lanterns stay real; the rift is the subject.
      const v=.5+.5*wob(t,.21);
      halo(602,96,120+25*v,'#b068e4',.24+.14*v);
      if(!reduce.matches){q.save();q.globalAlpha=.25;q.strokeStyle='#cad3e7';q.lineWidth=1;
       for(let i=0;i<29;i++){let x=(i*113.5-t*73+W*12)%W,y=(i*71+t*130)%445;q.beginPath();q.moveTo(x,y);q.lineTo(x-11,y+21);q.stroke()}q.restore()}
      airyDust(t,1,20);
      // Violet energy crawls out of the real rift, never full-screen flashing.
      q.save();q.strokeStyle='#e0b3ff';q.globalAlpha=.28+.32*v;q.lineWidth=1.8;q.beginPath();q.moveTo(601,31);q.lineTo(597,69);q.lineTo(607,83);q.lineTo(588,104);q.lineTo(605,141);q.stroke();q.restore();
      if(t>1.2&&t<3.9){let f=clamp((t-1.2)/2.7);halo(601,103,80+62*f,'#dca2ff',.20*Math.sin(Math.PI*f))}
    }else if(scene===1){
      // A hopeful contrast. Companions approach their people, rather than
      // orbiting in endless circles; natural walk frames remain grounded.
      const e=smoothTime(t,.25,2.5),hello=smoothTime(t,2.2,3.1);
      const actors=[
       {id:'female',x:260+54*e,y:345,height:116,dir:2,frame:t<2.5?walk(t,6):0},
       {id:'male',x:675-43*e,y:319,height:105,dir:6,frame:t<2.5?walk(t,5):0},
       {id:'verdantle',x:476-104*e,y:346,height:77,dir:6,frame:t<2.5?walk(t,6):2,bob:Math.abs(wob(t,2.4))*(1-e)*4},
       {id:'brookip',x:475+82*e,y:327,height:63,dir:2,frame:t<2.5?walk(t,6):0},
       {id:'acornip',x:777+19*wob(t,.17),y:364,height:48,dir:6,frame:walk(t,5)}];
      drawActors(actors);
      if(t>2.5){let hop=64*Math.max(0,Math.sin(Math.PI*clamp((t-2.6)/.68)));closeup('burrowClose',480,390-hop,83,hello,1+.05*Math.sin(t*4));}
      if(t>3){let n=.5+.5*wob(t,.5);halo(367,268,48,'#fff0a5',.19*n);sparkle(367,255,4,.76*n,'#fff0b8')}
      airyDust(t,0,17);
    }else if(scene===2){
      // A miniature narrative: the hero offers a crystal, it arcs to
      // Burrowham, and the creature reappears closer as a new companion.
      const approach=smoothTime(t,0,1.3),heroX=210+46*approach;
      const dissolve=smoothTime(t,3.15,3.76),returning=smoothTime(t,4.08,4.75);
      const bx=660-(660-350)*returning,by=364;
      actor('male',heroX,362,138,2,t<1.4?walk(t,6):1,0);
      const alpha=t<4.08?1-dissolve:returning;
      closeup('burrowClose',bx,by-28*Math.sin(Math.PI*returning),130,alpha,1+.025*wob(t,1.1),true);
      if(t>=1.65&&t<=3.35){
        const f=clamp((t-1.65)/1.7),x=heroX+29+(660-heroX-29)*f,y=244-103*Math.sin(f*Math.PI);
        for(let i=0;i<7;i++){const a=clamp(f-i*.034);sparkle(heroX+29+(660-heroX-29)*a,244-103*Math.sin(a*Math.PI),2,1-i*.12,'#aef9ff')}
        crystal(x,y,16+5*Math.sin(Math.PI*f));
      }
      if(t>3.14&&t<4.0)crystalBurst(t-3.14,660,281);
      if(t>=3.75&&t<=4.18)crystal(660,292,20,.92);
      if(t>4.25){halo(350,270,52,'#ffe6a0',.18);sparkle(350,257,6,.4+.35*wob(t,1.1),'#f8e9b7')}
      airyDust(t,0,9);
    }else if(scene===3){
      // The research plate contains an actual lab. The normal/prismatic
      // Brookip pair is real game artwork baked into the native-safe atlas.
      prop(q,'egg',218,287+2*Math.abs(wob(t,1.2)),64);
      halo(218,246,68,'#d5acff',.19+.08*wob(t,.8));actor('researcher',338,365,121,2,t<1.5?walk(t,4):0,0);
      actor('brookip',490,351,96,0,walk(t,4),0,1,false);
      // use row 1's pre-baked prism cells; facing 0 maps to row 1.
      actor('brookip',646,351,96,0,walk(t,4),0,1,true);
      const sweep=(t%2.8)/2.8;ring(646,342-63*sweep,46,.44*(1-sweep),'#d5f5ff');
      for(let i=0;i<6;i++)sparkle(610+i*14,258+Math.sin(t+i)*10,2,.45+.3*wob(t,.75,i*.2),'#d7fffc');
      halo(735,170,95,'#75e9ff',.19+.08*wob(t,.4));airyDust(t,1,13)
    }else if(scene===4){
      // Imply the menace through the original guardian silhouette only.
      const v=.5+.5*wob(t,.24);
      halo(480,125,170,'#b35bf5',.26+.11*v);
      if(t>1.4){const e=smoothTime(t,1.4,3.5),im=ready('guardianShade');
       if(im){q.save();q.globalAlpha=.68*e;q.drawImage(im,480-88,253-132,176,132);q.restore();halo(480,176,72,'#9e5ce9',.15*e)}
      }
      for(let i=0;i<24;i++){const x=(i*163+t*(i%3+7))%W,y=370-((i*59+t*(12+i%4*7))%300);sparkle(x,y,1+(i%7===0?2:0),.3+.25*wob(t,.45,i*.17),i%3?'#ffc080':'#c8a4ff')}
      ring(480,253,66+15*v,.26,'#dac0ff');
    }else{
      // Match the iconic Tidewake dawn. The path forward is a real location
      // from the game; no invented promises or story spoilers.
      for(let i=0;i<5;i++){
       const x=(i*181+30+t*25)%W,y=70+(i%2)*27+5*wob(t,.18,i*.3);
       q.save();q.strokeStyle='#f3ecd7c5';q.lineWidth=1.7;q.beginPath();const flap=2+4*wob(t,2.2,i*.2);q.moveTo(x-8,y+flap);q.quadraticCurveTo(x-3,y-4,x,y);q.quadraticCurveTo(x+3,y-4,x+8,y+flap);q.stroke();q.restore();
      }
      airyDust(t,0,14);
      if(t>1.5){const f=smoothTime(t,1.5,3);halo(480,273,100,'#fce4a6',.12*f)}
    }
    // Restrained editorial fade; no high-contrast flashes.
    if(t<.42&&!reduce.matches){q.fillStyle='rgba(6,12,22,'+(.62*(1-t/.42))+')';q.fillRect(0,0,W,H)}
  }
  function textTick(){const el=document.getElementById('storyText810');const n=reduce.matches||textSkip?copy.length:Math.min(copy.length,Math.floor(elapsed/17));if(n!==revealed){revealed=n;el.textContent=copy.slice(0,n)}
    let v=Math.min(100,Math.floor(elapsed/duration*100));if(v!==lastPercent){lastPercent=v;document.getElementById('storyProgressFill9100').style.width=v+'%'}
  }
  function showToggle(){const b=document.getElementById('storyAuto9100');if(b){b.textContent=auto?'Auto: On':'Auto: Off';b.setAttribute('aria-pressed',String(auto))}}
  function tick(now){if(!active)return;if(document.hidden){last=0;raf=requestAnimationFrame(tick);return}if(!waitStarted)waitStarted=now;
    if(!ready(plates[scene])&&now-waitStarted<2500){last=0;canvas.hidden=true;raf=requestAnimationFrame(tick);return}
    if(canvas.hidden)canvas.hidden=false;
    if(last)elapsed+=Math.min(150,now-last);last=now;textTick();
    // 24 fps, one cached background and a handful of existing sprites; no game-world simulation.
    if(now-lastPaint>=42){lastPaint=now;try{sceneDraw(reduce.matches?5:elapsed/1000)}catch(e){failed=true;active=false;canvas.hidden=true;root().classList.remove('storybook9100');document.getElementById('storyText810').textContent=copy;document.getElementById('storyAuto9100').hidden=true;document.getElementById('storyProgress9100').hidden=true;return}}
    if(auto&&elapsed>=duration){active=false;next?.();return}raf=requestAnimationFrame(tick)
  }
  function stop(){active=false;cancelAnimationFrame(raf);raf=0;last=0;if(canvas){canvas.hidden=true;canvas.remove();canvas.width=1;canvas.height=1;canvas=null;q=null} img.clear();bounds.clear();backs.clear();root()?.classList.remove('storybook9100')}
  function begin(i,txt,seconds,onNext){if(failed||!init())return false;cancelAnimationFrame(raf);scene=i;copy=txt;duration=seconds*1000;next=onNext;elapsed=0;last=0;textSkip=false;revealed=-1;lastPercent=-1;lastPaint=-100;canvas.hidden=false;waitStarted=0;root().classList.add('storybook9100');
    document.getElementById('storyChapter9100').textContent='CHAPTER '+String(i+1).padStart(2,'0')+' / 06';
    showToggle();document.getElementById('storyProgressFill9100').style.width='0%';document.getElementById('storyText810').textContent=reduce.matches?copy:'';
    // Prioritize the Brookip sheet from the start so rapid chapter advances do not hide the study subject.
    load('brookip');load('dawn');load(plates[i]);for(const k of assetsByScene[i]||[])load(k);for(const k of assetsByScene[i+1]||[])load(k);active=true;raf=requestAnimationFrame(tick);return true
  }
  function advance(){if(active&&revealed<copy.length){textSkip=true;revealed=copy.length;document.getElementById('storyText810').textContent=copy;return true}return false}
  function toggle(){auto=!auto;showToggle()}
  function reset(){stop();auto=!reduce.matches;showToggle()}
  document.addEventListener('visibilitychange',()=>{last=0});
  window.TaureStory9100={begin,stop,advance,toggle,reset,sceneNames,localize};
})();
