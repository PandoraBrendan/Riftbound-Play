/* Experimental, standalone WebGL2 instancing proof. NOT imported by game.js.
 * Uses actual procedural faces from fpScenery9101, shared local-space meshes,
 * per-instance translation, forward projection matching Canvas camera. No
 * production actor/wall/material compatibility or physical-device claim. */
function fpGpuPrototype9152(canvas,groups,view){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,preserveDrawingBuffer:true});if(!gl) return null;
 const W=canvas.width,H=canvas.height,screen=[W,H],resources=[];let draws=0,instances=0,triangles=0;
 function shader(type,s){const x=gl.createShader(type);resources.push(['deleteShader',x]);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x}
 function program(v,f){const p=gl.createProgram();resources.push(['deleteProgram',p]);gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
 function target(depth){const tex=gl.createTexture();resources.push(['deleteTexture',tex]);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);const f=gl.createFramebuffer();resources.push(['deleteFramebuffer',f]);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);if(depth){const r=gl.createRenderbuffer();resources.push(['deleteRenderbuffer',r]);gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)}if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('GPU target unavailable');return {tex,f}}
 let scene=target(true),reflect=target(true),blur1=target(false),blur2=target(false);
 const vertex=`#version 300 es
 layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNorm;layout(location=2) in vec3 aColor;layout(location=3) in vec3 iOffset;layout(location=4) in float aEmit;
 uniform vec3 eye;uniform vec2 heading;uniform vec2 size;uniform float proj;uniform float horizon;uniform float mirror;out vec3 rgb;out float emit;out float dist;
 void main(){ vec3 p=aPos+iOffset; p.z=mix(p.z,-p.z,mirror);vec3 rel=p-eye;float d=dot(rel.xy,heading),l=dot(rel.xy,vec2(-heading.y,heading.x));float n=.19,f=40.;vec3 N=vec3(aNorm.xy,mix(aNorm.z,-aNorm.z,mirror));float shade=.55+.45*max(0.,dot(N,normalize(vec3(-.4,.4,.82))));rgb=aColor*shade;emit=aEmit;dist=d;gl_Position=vec4(l*2.*proj/size.x,rel.z*2.*proj/size.y+(1.-2.*horizon/size.y)*d,((f+n)/(f-n))*d-2.*f*n/(f-n),d);}`;
 const fragment=`#version 300 es
 precision highp float;in vec3 rgb;in float emit;in float dist;uniform bool water;uniform sampler2D reflection;uniform vec2 size;out vec4 outColor;void main(){vec3 fog=vec3(.36,.48,.58);vec3 col=mix(rgb,fog,clamp((dist-4.)/34.,0.,.67));col=mix(col,vec3(1.,.87,.59),emit);if(water){vec2 uv=gl_FragCoord.xy/size;vec3 r=texture(reflection,uv).rgb;col=mix(vec3(.10,.30,.45),r,.43);}outColor=vec4(col,1.);}`;
 const passVS=`#version 300 es
 void main(){vec2 p=vec2((gl_VertexID==1)?3.:-1.,(gl_VertexID==2)?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
 const blurFS=`#version 300 es
 precision highp float;uniform sampler2D source;uniform vec2 size;uniform vec2 axis;uniform bool bright;out vec4 outColor;vec3 get(vec2 p){vec3 v=texture(source,p).rgb;return bright?v*max(0.,(max(v.r,max(v.g,v.b))-.72)/.28):v;}void main(){vec2 uv=gl_FragCoord.xy/size,d=axis/size;vec3 b=get(uv)*.227+get(uv+1.385*d)*.316+get(uv-1.385*d)*.316+get(uv+3.231*d)*.070+get(uv-3.231*d)*.070;outColor=vec4(b,1.);}`;
 const finalFS=`#version 300 es
 precision highp float;uniform sampler2D source;uniform sampler2D bloom;uniform vec2 size;out vec4 outColor;void main(){vec2 uv=gl_FragCoord.xy/size;outColor=vec4(texture(source,uv).rgb+texture(bloom,uv).rgb*.42,1.);}`;
 const mesh=program(vertex,fragment),blur=program(passVS,blurFS),composite=program(passVS,finalFS);
 function buffer(data){const b=gl.createBuffer();resources.push(['deleteBuffer',b]);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return b}
 function model(g){const data=[];for(const f of g.faces){for(let j=1;j<f.v.length-1;j++)for(const v of [f.v[0],f.v[j],f.v[j+1]])data.push(...v,...f.norm,...f.rgb.map(v=>v/255),g.emissive?.(f)?1:0)}const vao=gl.createVertexArray();resources.push(['deleteVertexArray',vao]);gl.bindVertexArray(vao);buffer(data);for(const [i,n,off] of [[0,3,0],[1,3,12],[2,3,24],[4,1,36]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,off)}buffer(g.offsets.flat());gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,3,gl.FLOAT,false,12,0);gl.vertexAttribDivisor(3,1);gl.bindVertexArray(null);return {vao,n:data.length/10,count:g.offsets.length,water:!!g.water}}
 const batches=groups.map(model),quad=gl.createVertexArray();resources.push(['deleteVertexArray',quad]);
 function uni(p,k){return gl.getUniformLocation(p,k)}function sampler(p,k,i,t){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(uni(p,k),i)}
 function render(target,mirrored){gl.bindFramebuffer(gl.FRAMEBUFFER,target.f);gl.viewport(0,0,W,H);gl.enable(gl.DEPTH_TEST);gl.clearColor(.22,.34,.47,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(mesh);gl.uniform3fv(uni(mesh,'eye'),[view.x,view.y,view.eye]);gl.uniform2fv(uni(mesh,'heading'),[Math.cos(view.yaw),Math.sin(view.yaw)]);gl.uniform2fv(uni(mesh,'size'),screen);gl.uniform1f(uni(mesh,'proj'),view.proj);gl.uniform1f(uni(mesh,'horizon'),view.hor);gl.uniform1f(uni(mesh,'mirror'),mirrored?1:0);sampler(mesh,'reflection',0,mirrored?scene.tex:reflect.tex);for(const b of batches){if(mirrored&&b.water)continue;gl.uniform1i(uni(mesh,'water'),b.water?1:0);gl.bindVertexArray(b.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,b.n,b.count);draws++;instances+=b.count;triangles+=b.n*b.count/3}gl.bindVertexArray(null)}
 function post(target,p){gl.bindFramebuffer(gl.FRAMEBUFFER,target?.f||null);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.useProgram(p);gl.uniform2fv(uni(p,'size'),screen);gl.bindVertexArray(quad)}
 render(reflect,true);render(scene,false);
 post(blur1,blur);sampler(blur,'source',0,scene.tex);gl.uniform2fv(uni(blur,'axis'),[1,0]);gl.uniform1i(uni(blur,'bright'),1);gl.drawArrays(gl.TRIANGLES,0,3);
 post(blur2,blur);sampler(blur,'source',0,blur1.tex);gl.uniform2fv(uni(blur,'axis'),[0,1]);gl.uniform1i(uni(blur,'bright'),0);gl.drawArrays(gl.TRIANGLES,0,3);
 post(null,composite);sampler(composite,'source',0,scene.tex);sampler(composite,'bloom',1,blur2.tex);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);
 const error=gl.getError(),pixels=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels);let hash=2166136261;for(const v of pixels)hash=Math.imul(hash^v,16777619);
 // readPixels/test-only; production would present without readback. Release
 // never instantiates this prototype; explicit caller must dispose resources.
 return {draws,instances,triangles,postPasses:3,error,hash:hash>>>0,renderer:gl.getParameter(gl.RENDERER),dispose:()=>{for(const [fn,v] of resources.reverse())gl[fn](v)}};
}
