"""Procedural paper normal map for VIRTUAL BOOK LAB (tex/paper_n.jpg).
Made from seeded random noise only — no photographs or third-party textures.
Usage: python3 tools/gen_paper_normal.py  (writes tex/paper_n.jpg, 1024x1024, tileable)"""
import numpy as np
from PIL import Image
N=1024
rng=np.random.default_rng(20261216)
fx=np.fft.fftfreq(N)[:,None];fy=np.fft.fftfreq(N)[None,:]
def band(lo,hi,ax=1.0,ay=1.0):
    r=np.sqrt((fx*ax)**2+(fy*ay)**2)
    return np.exp(-((np.log(r+1e-6)-np.log((lo*hi)**.5))**2)/(2*np.log(hi/lo)**2/4))
def field(filt):
    w=rng.standard_normal((N,N))
    f=np.real(np.fft.ifft2(np.fft.fft2(w)*filt))
    return (f-f.mean())/f.std()
h=(0.35*field(band(.004,.03))            # cloudy formation of the sheet
  +0.30*field(band(.05,.2))               # felt / tooth
  +0.22*field(band(.04,.35,ax=.2,ay=1)) # fibres running with the grain
  +0.30*field(band(.2,.5)))            # fine grit
gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2
s=1.35
n=np.stack([-gx*s,-gy*s,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
img=((n*.5+.5)*255).clip(0,255).astype(np.uint8)
Image.fromarray(img).save('tex/paper_n.jpg',quality=90)
print('mean',img.reshape(-1,3).mean(0),'std',img.reshape(-1,3).std(0))
