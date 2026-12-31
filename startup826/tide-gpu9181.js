/* Taurewild — experimental GPU terrain stage.
 * One full-viewport WebGL draw samples actual authored ground art, four-frame
 * water atlas, geographic water mask and northern ground tiles. Sprite/lighting
 * compositing is left to the existing engine. No simulation or game state. */
(function(global){
 'use strict';
 const base=[16/255,84/255,123/255];
 function shaderText(webgl2,fragment){
  const header=webgl2?'#version 300 es\n':'';
  if(!fragment)return header+(webgl2?'in':'attribute')+' vec2 p;\nvoid main(){gl_Position=vec4(p,0.,1.);}';
  const sample=webgl2?'texture':'texture2D';
  return header+`precision highp float;
 ${webgl2?'out vec4 color;':''}
 uniform vec2 sizePx,scalePx,offsetPx,cellPx,groundPx;
 uniform float phase;
 uniform sampler2D groundLeft,groundRight,waterAtlas,landMask,grass,cobbles;
 vec4 over(vec4 fg,vec4 bg){return fg+bg*(1.-fg.a);}
 vec4 getWater(vec2 tile){
   vec2 rep=fract(tile*.25);
   return ${sample}(waterAtlas,vec2((phase+rep.x)*.25,rep.y));
 }
 void main(){
   vec2 screen=vec2(gl_FragCoord.x,sizePx.y-gl_FragCoord.y);
   vec2 world=(screen-offsetPx)/scalePx;
   vec2 tile=(world+cellPx*.5)/cellPx;
   vec2 grid=floor(tile);
   vec4 bg=vec4(${base.join(',')},1.);
   bool inside=grid.x>=0.&&grid.x<48.&&grid.y>=0.&&grid.y<46.;
   if(inside){
     vec2 uv=(world+cellPx*.5)/groundPx;
     vec4 ground;
     if(uv.x<.5)ground=${sample}(groundLeft,vec2(uv.x*2.,uv.y));
     else ground=${sample}(groundRight,vec2((uv.x-.5)*2.,uv.y));
     bg=over(ground,bg);
     if(${sample}(landMask,(grid+vec2(.5))/vec2(48.,46.)).r>.5)bg=over(getWater(tile),bg);
   }else{
     bool north=grid.y<0.||((grid.x<0.||grid.x>=48.)&&grid.y<=3.);
     if(north){
       bool path=grid.y<0.&&grid.y>=-4.&&grid.x>=23.&&grid.x<=25.;
       bg=over(path?${sample}(cobbles,fract(tile)):${sample}(grass,fract(tile)),bg);
     }else bg=over(getWater(tile),bg);
   }
   ${webgl2?'color':'gl_FragColor'}=vec4(bg.rgb,1.);
 }`;
 }
 function compile(gl,type,source){
  const s=gl.createShader(type);if(!s)throw Error('Unable to allocate GPU shader');
  gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const msg=gl.getShaderInfoLog(s)||'shader compile failed';gl.deleteShader(s);throw Error(msg)}
  return s
 }
 function create({allowSoftware=false}={}){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
  const opts={alpha:false,depth:false,stencil:false,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:false,failIfMajorPerformanceCaveat:!allowSoftware,powerPreference:'high-performance'};
  let gl=null,webgl2=false;
  try{gl=canvas.getContext('webgl2',opts);webgl2=!!gl}catch(_){}
  if(!gl)try{gl=canvas.getContext('webgl',opts)||canvas.getContext('experimental-webgl',opts)}catch(_){}
  if(!gl)throw Error('Hardware WebGL unavailable');
  const debug=gl.getExtension('WEBGL_debug_renderer_info');
  const renderer=String(debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)||'WebGL');
  if(!allowSoftware&&/swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render/i.test(renderer)){
   gl.getExtension('WEBGL_lose_context')?.loseContext();throw Error('Software renderer only')
  }
  if(gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)<6||gl.getParameter(gl.MAX_TEXTURE_SIZE)<1840){
   gl.getExtension('WEBGL_lose_context')?.loseContext();throw Error('Insufficient GPU texture capacity')
  }
  let vertex=null,fragment=null,program=null,vbo=null,disposed=false,lost=false;
  const textures=[],uniforms={},refs={};
  const metrics={frames:0,drawCalls:0,uploads:0,lastMs:0,width:0,height:0,renderer,webgl:webgl2?2:1};
  const onLost=e=>{e.preventDefault();lost=true};canvas.addEventListener('webglcontextlost',onLost);
  try{
   vertex=compile(gl,gl.VERTEX_SHADER,shaderText(webgl2,false));fragment=compile(gl,gl.FRAGMENT_SHADER,shaderText(webgl2,true));
   program=gl.createProgram();gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.bindAttribLocation(program,0,'p');gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'GPU terrain program link failed');
   gl.deleteShader(vertex);vertex=null;gl.deleteShader(fragment);fragment=null;
   gl.useProgram(program);vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
   gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
   for(const name of ['sizePx','scalePx','offsetPx','cellPx','groundPx','phase'])uniforms[name]=gl.getUniformLocation(program,name);
   ['groundLeft','groundRight','waterAtlas','landMask','grass','cobbles'].forEach((name,i)=>{
    const t=gl.createTexture();if(!t)throw Error('GPU texture allocation failed');
    textures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program,name),i);
   });
   gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  }catch(err){
   if(vertex)gl.deleteShader(vertex);if(fragment)gl.deleteShader(fragment);
   if(vbo)gl.deleteBuffer(vbo);if(program)gl.deleteProgram(program);
   textures.forEach(t=>gl.deleteTexture(t));canvas.removeEventListener('webglcontextlost',onLost);
   gl.getExtension('WEBGL_lose_context')?.loseContext();throw err
  }
  function assertLive(){if(disposed||lost||gl.isContextLost())throw Error('GPU context lost')}
  function bind(i){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i])}
  function upload(i,source){
   assertLive();bind(i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);metrics.uploads++;
   if(gl.getError()!==gl.NO_ERROR)throw Error('GPU texture upload failed')
  }
  function prepare({ground,water,mask,grass,cobbles}){
   assertLive();if(!ground||ground.width%2!==0)throw Error('Terrain raster not ready');
   if(refs.ground!==ground){
    const half=ground.width/2;if(ground.height>gl.getParameter(gl.MAX_TEXTURE_SIZE)||half>gl.getParameter(gl.MAX_TEXTURE_SIZE))throw Error('Terrain exceeds GPU texture limit');
    // Two texture strips keep even old 2048px texture-limit devices eligible.
    const tmp=document.createElement('canvas');tmp.width=half;tmp.height=ground.height;
    const q=tmp.getContext('2d');q.imageSmoothingEnabled=false;
    try{for(let i=0;i<2;i++){q.clearRect(0,0,half,ground.height);q.drawImage(ground,i*half,0,half,ground.height,0,0,half,ground.height);upload(i,tmp)}}finally{tmp.width=tmp.height=1}
    refs.ground=ground;refs.groundWidth=ground.width;refs.groundHeight=ground.height
   }
   if(refs.water!==water){if(water.naturalWidth!==768||water.naturalHeight!==192)throw Error('Unexpected water atlas dimensions');upload(2,water);refs.water=water}
   if(refs.mask!==mask){
    assertLive();bind(3);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,48,46,0,gl.RGBA,gl.UNSIGNED_BYTE,mask);metrics.uploads++;
    if(gl.getError()!==gl.NO_ERROR)throw Error('GPU terrain mask upload failed');refs.mask=mask
   }
   if(refs.grass!==grass){upload(4,grass);refs.grass=grass}
   if(refs.cobbles!==cobbles){upload(5,cobbles);refs.cobbles=cobbles}
  }
  function draw({width,height,scaleX,scaleY,offsetX,offsetY,cellX,cellY,phase}){
   assertLive();if(!refs.ground||![width,height,scaleX,scaleY,offsetX,offsetY,cellX,cellY,phase].every(Number.isFinite)||width<1||height<1||scaleX<=0||scaleY<=0)throw Error('GPU draw dimensions unavailable');
   const t=performance.now();
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height)}
   gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(0);
   gl.uniform2f(uniforms.sizePx,width,height);gl.uniform2f(uniforms.scalePx,scaleX,scaleY);gl.uniform2f(uniforms.offsetPx,offsetX,offsetY);
   gl.uniform2f(uniforms.cellPx,cellX,cellY);gl.uniform2f(uniforms.groundPx,refs.groundWidth,refs.groundHeight);gl.uniform1f(uniforms.phase,phase);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4);metrics.frames++;metrics.drawCalls++;metrics.lastMs=performance.now()-t;metrics.width=width;metrics.height=height;return canvas
  }
  function dispose(){
   if(disposed)return;disposed=true;canvas.removeEventListener('webglcontextlost',onLost);
   if(!gl.isContextLost()){textures.forEach(t=>gl.deleteTexture(t));gl.deleteBuffer(vbo);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}
   for(const k of Object.keys(refs))delete refs[k];canvas.width=canvas.height=1
  }
  return {canvas,prepare,draw,dispose,metrics,get lost(){return lost||gl.isContextLost()},get supported(){return !disposed&&!lost&&!gl.isContextLost()}}
 }
 global.TideGPU9181=Object.freeze({create});
})(window);
