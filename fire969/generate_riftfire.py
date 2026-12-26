from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
from scipy.ndimage import map_coordinates
out=Path('original_riftfire969');out.mkdir(exist_ok=True)
rng=np.random.default_rng(16969)
# Coherent 3D periodic smooth noise, sampled in advected space. A genuinely
# new procedural elemental effect, not derived from supplied footage.
fields=[rng.random((16,64,64)).astype('float32') for _ in range(7)]
w,h=512,288
Y,X=np.mgrid[0:h,0:w];x=X/w;y=Y/h
def noise(k,u,v,t,f):
 coords=np.stack([np.full_like(u,t*3+k*1.97)%16,(v*f+31)%64,(u*f+21)%64])
 return map_coordinates(fields[k],coords,order=3,mode='wrap',prefilter=True)
def smooth(a,b,v):
 t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
def flow(n):
 z=n/26; t=z*1.65; j=3.8
 # Uneven crossing tongues with an angled rift instead of a copied corner pattern.
 warp1=noise(0,x,y-.38*t,t,5)-.5;warp2=noise(1,x,y-.5*t,t,8)-.5
 u=x+warp1*.21;v=y+warp2*.28
 f0=noise(2,u,v-.28*t,t,7);f1=noise(3,u-.08*t,v-.5*t,t,15);f2=noise(4,u,v-.62*t,t,32)
 ridge=1-np.abs(2*noise(5,u+.1*f1,v-.42*t,t,14)-1)
 turbulence=.43*f0+.29*f1+.18*f2+.10*ridge
 # Core flames rise along an angled central fissure, then peel away.
 progress=smooth(.03,.49,z)
 back=smooth(.5,.98,z)
 edge=.55*(1-progress)-.09*progress+.65*back
 d=np.abs(x-.5+(y-.5)*.20+.05*np.sin(y*8+z*3))
 rag=(f0-.48)*.18+(f1-.5)*.045+warp1*.05
 dist=d-edge+rag
 cover=smooth(-.029,.095,dist)
 # Outer wisps and incandescent front, separate smoke-dark base.
 tip=np.exp(-((dist-.02)/.07)**2)
 density=np.clip(turbulence*1.35+.23*tip-.17,0,1)
 brightness=np.clip(density+.2*tip,0,1)
 # Distinct crimson to copper to golden fire, with rare violet rift sparks.
 stops=np.array([[22,7,16],[95,16,19],[204,43,15],[250,109,23],[255,191,47],[255,244,172]],float)
 xs=np.array([0,.25,.46,.66,.84,1])
 rgb=np.stack([np.interp(brightness,xs,stops[:,c]) for c in range(3)],axis=2)
 violet=np.exp(-((dist+.018)/.012)**2)*np.maximum(0,(f2-.58)*2.0)*.48
 rgb=rgb*(1-violet[:,:,None])+np.array([188,97,244])*violet[:,:,None]
 # Volumetric alpha; no pixelated sampling, nor opaque pure-black background.
 alpha=cover*(.45+.55*smooth(.19,.75,density))
 alpha*=smooth(0,.10,z)*(1-smooth(.89,1,z))
 # Hot embers in front of rift, seeded reproducible movement, finite life.
 r=np.random.default_rng(72969)
 for k in range(62):
  start=r.uniform(.04,.65);life=r.uniform(.18,.38);px=r.uniform(.04,.96);py=r.uniform(.3,1.16);vx=r.uniform(-.11,.11);vy=r.uniform(.6,1.5)
  e=(z-start)/life
  if not 0<e<1:continue
  cx=px+vx*e;cy=py-vy*e*.35
  d2=((x-cx)/(.0028+r.uniform(.001,.004)))**2+((y-cy)/(.006+r.uniform(.001,.01)))**2
  a=np.exp(-d2*1.7)*np.sin(e*np.pi)**0.7*.92
  rgb=rgb*(1-a[:,:,None])+np.array([255,209,76])*a[:,:,None];alpha=np.maximum(alpha,a)
 if n==0 or n==26:alpha*=0
 rgba=np.concatenate([rgb,alpha[:,:,None]*255],2).clip(0,255).astype('uint8')
 return Image.fromarray(rgba,'RGBA')
frames=[flow(n) for n in range(27)]
for prefix,fw,fh in [('',512,288),('native_',384,216)]:
 for i in range(3):
  sheet=Image.new('RGBA',(fw*3,fh*3))
  for j,f in enumerate(frames[i*9:i*9+9]):
   if f.size!=(fw,fh):f=f.resize((fw,fh),Image.Resampling.LANCZOS)
   sheet.paste(f,((j%3)*fw,(j//3)*fh))
  sheet.save(out/f'{prefix}flame_{i}.webp',quality=86,method=5)
 # Warm, original smoke veil backdrop used only at the hidden midpoint.
 Y0,X0=np.mgrid[0:fh,0:fw];xx=X0/fw;yy=Y0/fh
 den=np.sin(xx*7+yy*5)+np.sin(yy*11-xx*9)*.55
 rgb=np.stack([90+den*16,22+den*6,21+den*4],axis=2).clip(0,255).astype('uint8')
 Image.fromarray(rgb,'RGB').save(out/f'{prefix}ember_veil.webp',quality=85)
# Private review against neutral teal, not copied from the source clip.
sheet=Image.new('RGB',(4*320,3*180),'#1a3544')
for j,i in enumerate([0,2,5,8,10,12,13,15,17,20,23,26]):
 bg=Image.new('RGBA',(320,180),'#29464b');bg.alpha_composite(frames[i].resize((320,180),Image.Resampling.LANCZOS));sheet.paste(bg.convert('RGB'),((j%4)*320,(j//4)*180))
sheet.save(out/'contact.jpg',quality=88)
print('Original frames and sizes',[(f.name,f.stat().st_size) for f in sorted(out.glob('*.webp'))])
