/* Taurewild — optional shared GPU sprite compositor. Authored image draws
 * are batched, in original painter order, for every 2D region and battle.
 * Canvas paths, clips, effects, mutable rasters and UI retain their original
 * code. No draw is discarded; unsupported operations flush the batch first. */
(function(global){
 'use strict';
 const immutable=new WeakSet();
 function mark(im){if(im instanceof HTMLCanvasElement&&im.width>0&&im.height>0)immutable.add(im);return im}
 function dimensions(im){return [im.naturalWidth||im.width,im.naturalHeight||im.height]}
 function create(opts={}){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
  const flags={alpha:true,depth:false,stencil:false,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:false,failIfMajorPerformanceCaveat:!opts.allowSoftware,powerPreference:'high-performance'};
  let gl=null,v2=false;
  try{gl=canvas.getContext('webgl2',flags);v2=!!gl}catch(_){}
  if(!gl)try{gl=canvas.getContext('webgl',flags)}catch(_){}
  if(!gl)throw Error('Hardware WebGL unavailable');
  const ext=gl.getExtension('WEBGL_debug_renderer_info'),renderer=String(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER));
  if(!opts.allowSoftware&&/swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render/i.test(renderer)){gl.getExtension('WEBGL_lose_context')?.loseContext();throw Error('Software renderer only')}
  const max=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE)),slots=Math.min(4,gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS));
  if(max<1024||slots<4){gl.getExtension('WEBGL_lose_context')?.loseContext();throw Error('Insufficient GPU capacity')}
  const prefix=v2?'#version 300 es\n':'', io=v2?'in':'attribute', out=v2?'out':'varying', fi=v2?'in':'varying', sample=v2?'texture':'texture2D';
  const vs=prefix+`${io} vec2 p; ${io} vec2 uv; ${io} float opacity; ${io} float tex; uniform vec2 screen; ${out} vec2 tuv; ${out} float a; ${out} float ti;
  void main(){gl_Position=vec4(p.x/screen.x*2.-1.,1.-p.y/screen.y*2.,0.,1.);tuv=uv;a=opacity;ti=tex;}`;
  const fs=prefix+`precision highp float; ${fi} vec2 tuv; ${fi} float a; ${fi} float ti; uniform sampler2D t0,t1,t2,t3; ${v2?'out vec4 color;':''}
  void main(){vec4 c;if(ti<.5)c=${sample}(t0,tuv);else if(ti<1.5)c=${sample}(t1,tuv);else if(ti<2.5)c=${sample}(t2,tuv);else c=${sample}(t3,tuv); ${v2?'color':'gl_FragColor'}=c*a;}`;
  let program,vbo,disposed=false,lost=false,cache=new WeakMap(),pages=[],bytes=0,frame=0;
  const budget=24*1024*1024,vertices=new Float32Array(1024*6*6);
  const metrics={renderer,webgl:v2?2:1,frames:0,batches:0,sprites:0,drawCalls:0,uploads:0,replayed:0,memory:0,frameSprites:0,frameBatches:0,frameMs:0};
  function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(e)}return s}
  const onLost=e=>{e.preventDefault();lost=true};canvas.addEventListener('webglcontextlost',onLost);
  try{
   const a=compile(gl.VERTEX_SHADER,vs),b=compile(gl.FRAGMENT_SHADER,fs);program=gl.createProgram();gl.attachShader(program,a);gl.attachShader(program,b);
   ['p','uv','opacity','tex'].forEach((n,i)=>gl.bindAttribLocation(program,i,n));gl.linkProgram(program);gl.deleteShader(a);gl.deleteShader(b);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   gl.useProgram(program);vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
   [2,2,1,1].forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,24,[0,8,16,20][i])});
   for(let i=0;i<4;i++)gl.uniform1i(gl.getUniformLocation(program,'t'+i),i);
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  }catch(e){dispose();throw e}
  const viewport=gl.getUniformLocation(program,'screen');
  function live(){if(disposed||lost||gl.isContextLost())throw Error('GPU context lost')}
  function release(p){gl.deleteTexture(p.tex);p.dead=true;bytes-=p.w*p.h*4;metrics.memory=bytes}
  function page(w,h,packed){
   if(bytes+w*h*4>budget)return null;
   const tex=gl.createTexture();if(!tex)return null;
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   if(gl.getError()!==gl.NO_ERROR){gl.deleteTexture(tex);return null}
   const p={tex,w,h,packed,x:0,y:0,row:0,last:frame,dead:false};pages.push(p);bytes+=w*h*4;metrics.memory=bytes;return p
  }
  function locate(im){
   const [w,h]=dimensions(im),key=im.currentSrc||im.src||im;
   if(!w||!h||w>max||h>max)return null;
   let entry=cache.get(im);if(entry&&!entry.p.dead&&entry.key===key&&entry.w===w&&entry.h===h){entry.p.last=frame;return entry}
   // Images are immutable for their current source; canvas/video sources never cached.
   let p,x=0,y=0;
   if(w<=1024&&h<=1024){
    for(const candidate of pages){
     if(!candidate.packed||candidate.dead)continue;
     if(candidate.x+w>candidate.w&&candidate.y+candidate.row+h<=candidate.h){candidate.y+=candidate.row;candidate.x=0;candidate.row=0}
     if(candidate.x+w<=candidate.w&&candidate.y+h<=candidate.h){p=candidate;break}
    }
    if(!p)p=page(1024,1024,true);if(!p)return null;
    x=p.x;y=p.y;p.x+=w;p.row=Math.max(p.row,h)
   }else{p=page(w,h,false);if(!p)return null}
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,p.tex);
   try{gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,gl.RGBA,gl.UNSIGNED_BYTE,im)}
   catch(_){return null}
   if(gl.getError()!==gl.NO_ERROR)return null;
   metrics.uploads++;p.last=frame;entry={p,x,y,w,h,key};cache.set(im,entry);return entry
  }
  function begin(w,h){
   live();frame++;metrics.frames++;metrics.frameSprites=metrics.frameBatches=0;metrics.frameMs=0;
   // Reclaim only between frames; no queued references can be invalidated.
   pages=pages.filter(p=>{if(frame-p.last>240){release(p);return false}return true});
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
  }
  function render(commands){
   live();const width=canvas.width,height=canvas.height;let count=0,bound=[],packed=0;
   gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.uniform2f(viewport,width,height);
   gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   function draw(){
    if(!count)return;
    for(let i=0;i<bound.length;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,bound[i].tex)}
    gl.bufferData(gl.ARRAY_BUFFER,vertices.subarray(0,count*6),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,count);metrics.drawCalls++;count=0;bound=[]
   }
   for(const c of commands){
    const e=locate(c.im);if(!e)return false;
    let i=bound.indexOf(e.p);if(i<0){if(bound.length===4||count+6>vertices.length/6)draw();i=bound.length;bound.push(e.p)}
    if(count+6>vertices.length/6){draw();i=0;bound.push(e.p)}
    const {sx,sy,sw,sh,dx,dy,dw,dh,m,a}=c;
    const u=(e.x+sx)/e.p.w,v=(e.y+sy)/e.p.h,U=(e.x+sx+sw)/e.p.w,V=(e.y+sy+sh)/e.p.h;
    function emit(x,y,s,t){const k=count++*6;vertices[k]=m.a*x+m.c*y+m.e;vertices[k+1]=m.b*x+m.d*y+m.f;vertices[k+2]=s+.0000003;vertices[k+3]=t+.0000003;vertices[k+4]=a;vertices[k+5]=i}
    emit(dx,dy,u,v);emit(dx+dw,dy,U,v);emit(dx,dy+dh,u,V);emit(dx,dy+dh,u,V);emit(dx+dw,dy,U,v);emit(dx+dw,dy+dh,U,V);packed++
   }
   draw();if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('GPU sprite draw failed');
   metrics.batches++;metrics.frameBatches++;metrics.sprites+=packed;metrics.frameSprites+=packed;return true
  }
  function dispose(){
   if(disposed)return;disposed=true;canvas.removeEventListener('webglcontextlost',onLost);
   if(!gl.isContextLost()){pages.forEach(p=>gl.deleteTexture(p.tex));if(vbo)gl.deleteBuffer(vbo);if(program)gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}
   cache=new WeakMap();pages=[];bytes=0;metrics.memory=0;canvas.width=canvas.height=1
  }
  return {canvas,begin,render,dispose,metrics,get lost(){return lost||gl.isContextLost()}}
 }
 function attach(q,renderer,{minimum=8,onFailure=()=>{}}={}){
  const native={},stack=[],pending=[];let clipped=false,active=false,broken=false;
  const originalDraw=q.drawImage.bind(q),save=q.save.bind(q),restore=q.restore.bind(q),set=q.setTransform.bind(q);
  function direct(list){
   renderer.metrics.replayed+=list.length;const t=q.getTransform();const same=c=>c.m.a===t.a&&c.m.b===t.b&&c.m.c===t.c&&c.m.d===t.d&&c.m.e===t.e&&c.m.f===t.f&&c.a===q.globalAlpha;
   if(q.globalCompositeOperation==='source-over'&&!q.imageSmoothingEnabled&&(!q.filter||q.filter==='none')&&q.shadowBlur===0&&q.shadowOffsetX===0&&q.shadowOffsetY===0&&(/rgba\(0,\s*0,\s*0,\s*0\)|transparent/.test(q.shadowColor))&&list.every(same)){for(const c of list)originalDraw(...c.args);return}
   save();try{
    q.globalCompositeOperation='source-over';if('filter'in q)q.filter='none';q.shadowColor='transparent';q.shadowBlur=0;q.shadowOffsetX=q.shadowOffsetY=0;
    for(const c of list){set(c.m.a,c.m.b,c.m.c,c.m.d,c.m.e,c.m.f);q.globalAlpha=c.a;q.imageSmoothingEnabled=false;originalDraw(...c.args)}
   }finally{restore()}
  }
  function flush(){
   if(!pending.length)return;
   const list=pending.splice(0),start=performance.now();
   if(broken||list.length<minimum||renderer.metrics.frameBatches>=4&&list.length<48){direct(list);return}
   // Nothing touches the authoritative Canvas until the whole GPU batch succeeds.
   try{
    if(!renderer.render(list)){direct(list);return}
    save();try{set(1,0,0,1,0,0);q.globalAlpha=1;q.imageSmoothingEnabled=false;q.globalCompositeOperation='source-over';if('filter'in q)q.filter='none';q.shadowColor='transparent';q.shadowBlur=0;q.shadowOffsetX=q.shadowOffsetY=0;originalDraw(renderer.canvas,0,0)}finally{restore()}
    renderer.metrics.frameMs+=performance.now()-start
   }catch(e){broken=true;direct(list);onFailure(e)}
  }
  function wrap(name,fn){if(typeof q[name]!=='function')return;native[name]=q[name];q[name]=fn(native[name].bind(q))}
  wrap('drawImage',fn=>function(...args){
   if(!active||broken){flush();return fn(...args)}
   const im=args[0];
   const eligible=(im instanceof HTMLImageElement&&im.complete&&im.naturalWidth>0&&!/\.(?:gif|svg|webp|avif)(?:[?#]|$)/i.test(im.currentSrc||im.src)||im instanceof HTMLCanvasElement&&immutable.has(im)&&im.width>0&&im.height>0)&&
    !clipped&&q.globalCompositeOperation==='source-over'&&!q.imageSmoothingEnabled&&(!q.filter||q.filter==='none')&&q.shadowBlur===0&&q.shadowOffsetX===0&&q.shadowOffsetY===0&&(/rgba\(0,\s*0,\s*0,\s*0\)|transparent/.test(q.shadowColor));
   if(!eligible){flush();return fn(...args)}
   const [iw,ih]=dimensions(im);let sx=0,sy=0,sw=iw,sh=ih,dx,dy,dw=sw,dh=sh;
   if(args.length===3){[,dx,dy]=args}
   else if(args.length===5){[,dx,dy,dw,dh]=args}
   else if(args.length===9){[,sx,sy,sw,sh,dx,dy,dw,dh]=args}
   else{flush();return fn(...args)}
   const m=q.getTransform(),a=q.globalAlpha;
   if(![sx,sy,sw,sh,dx,dy,dw,dh,m.a,m.b,m.c,m.d,m.e,m.f,a].every(Number.isFinite)||sx<0||sy<0||sw<=0||sh<=0||sx+sw>iw||sy+sh>ih||dw<=0||dh<=0||m.b!==0||m.c!==0){flush();return fn(...args)}
   pending.push({im,args,sx,sy,sw,sh,dx,dy,dw,dh,m,a});if(pending.length>=1024)flush()
  });
  wrap('save',fn=>function(){if(active)stack.push(clipped);return fn()});
  wrap('restore',fn=>function(){if(active){const prev=stack.length?stack.pop():false;if(clipped!==prev)flush();clipped=prev}return fn()});
  wrap('clip',fn=>function(...args){flush();if(active)clipped=true;return fn(...args)});
  for(const name of ['fillRect','strokeRect','clearRect','fill','stroke','fillText','strokeText','putImageData','getImageData','drawFocusIfNeeded','reset','scrollPathIntoView']){
   wrap(name,fn=>function(...args){flush();return fn(...args)})
  }
  return {begin(){if(broken)return false;try{renderer.begin(q.canvas.width,q.canvas.height);active=true;clipped=false;stack.length=0;return true}catch(e){broken=true;onFailure(e);return false}},end(){flush();active=false;stack.length=0;clipped=false},detach(){flush();active=false;for(const k of Object.keys(native))q[k]=native[k]}}
 }
 global.SpriteGPU9182=Object.freeze({create,attach,mark});
})(window);
