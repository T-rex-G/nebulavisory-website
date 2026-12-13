"""Draw the two static halftone plates. Geometry only, no access to live data.
Pass the path to Natural Earth's 1:50m land GeoJSON. See docs/Provenance.md.
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

data = Path(sys.argv[1]).read_bytes()
if hashlib.sha256(data).hexdigest() != 'e874b27a51d146452be360cafb3cc50c86001074a67d534113e6534682f9826b':
    raise ValueError('Unrecognized source. See provenance for the pinned data.')

# Equirectangular sampling mask. Never shipped to the browser.
scale = 22
mask = Image.new('L', (360 * scale, 180 * scale))
pen = ImageDraw.Draw(mask)
for feature in json.loads(data)['features']:
    geometry = feature['geometry']
    groups = geometry['coordinates']
    for group in ([groups] if geometry['type'] == 'Polygon' else groups):
        for i, ring in enumerate(group):
            pen.polygon([((x + 180)*scale, (90 - y)*scale) for x,y in ring], 0 if i else 1)
land = np.asarray(mask)

# A tilted orthographic camera, with the Mediterranean near the centre of the print.
cx, cy, radius = 1090, 1010, 836
W, H = 1160, 1080
tilt = np.deg2rad(-21)
lat0 = np.deg2rad(7)

def project(lon, lat):
    p = np.deg2rad(lat)
    q = np.deg2rad(lon - 36)
    a = np.cos(p)*np.sin(q)
    b = -np.sin(p)*np.cos(lat0) + np.cos(p)*np.cos(q)*np.sin(lat0)
    c = np.sin(p)*np.sin(lat0) + np.cos(p)*np.cos(q)*np.cos(lat0)
    return (cx + radius*(a*np.cos(tilt)-b*np.sin(tilt)),
            cy + radius*(a*np.sin(tilt)+b*np.cos(tilt)), c)

def profile(x,y):
    return np.exp(-(((x-633)/390)**2 + ((y-309)/290)**2))

def render(phone):
    random = np.random.default_rng(5413)
    s = 2
    h, w = H*s, W*s
    y,x = np.ogrid[:h,:w]
    y,x = y.astype('f')/s, x.astype('f')/s
    d = np.hypot(x-cx,y-cy)-radius
    key = profile(x,y)
    radiance = (4+key*44)*np.exp(-abs(d)/68) + (4+key*100)*np.exp(-abs(d)/9)
    radiance += (48+key*230)*np.exp(-abs(d)/1.6)
    radiance += (d<=0)*(4+34*key)*np.exp(-abs(d)/240)
    light = np.zeros((h,w), dtype='f')

    def deposit(xp,yp,amplitude):
        u,v = np.rint(xp*s).astype('i'),np.rint(yp*s).astype('i')
        take=(u>=0)&(u<w)&(v>=0)&(v<h)
        np.add.at(light, (v[take],u[take]), amplitude[take])

    # Variable-rank pointillism. Dial down the highlights as a meridian turns away.
    pitch = 4.05 if phone else 3.15
    step = np.degrees(pitch/radius)
    for i,lat in enumerate(np.arange(-12,89.95,step)):
        parallel = max(.001,np.cos(np.deg2rad(lat)))
        lon = np.arange(-150,158,step/parallel)
        xp,yp,z=project(lon,lat)
        inside=(z>0)&(xp<w/s)&(yp<h/s)
        xp,yp,z,lon=xp[inside],yp[inside],z[inside],lon[inside]
        ink = land[int((90-lat)*scale),((lon+180)*scale).astype('i')]
        spec = random.random(z.size)
        k = profile(xp,yp)
        power = (0.56+1.2*k) * np.sqrt(z) * (0.38+0.96*spec)
        power *= 1+0.22*np.sin(0.021*xp+np.cos(yp*.04)) + 0.21*np.cos(yp*.025-xp*.008)
        power *= np.where(ink,164,15)
        deposit(xp,yp,power)
    # Stippled highlights at multiple spatial scales, independent of any observations.
    for spread,n in [(39,540),(10,540),(2,260)]:
        q=random.uniform(-23,59,n)
        p=random.uniform(17,75,n)
        count=70
        ln=np.repeat(q,count)+random.normal(size=n*count)*spread*.10
        lt=np.repeat(p,count)+random.normal(size=n*count)*spread*.055
        xp,yp,z=project(ln,lt)
        intensity = random.exponential(30,n*count)
        ink=land[np.clip(((90-lt)*scale).astype('i'),0,179*scale),((ln+180)*scale).astype('i')]
        deposit(xp,yp,(z>0)*ink*intensity*(0.66+0.33*profile(xp,yp)))
    sigma = 1.43 if phone else 1.04
    ink = gaussian_filter(light, sigma)*(6.3*sigma*sigma)
    radiance+=ink+gaussian_filter(ink,5.5)*0.26
    # Hairline graticule as a secondary layer of the engraving.
    grid = Image.new('L',(w,h))
    doc = ImageDraw.Draw(grid)
    def line(lon,lat):
        u,v,z=project(lon,lat)
        visible = (z>.01)
        points=list(zip(u[visible]*s,v[visible]*s))
        if len(points)>1:
            doc.line(points,fill=29,width=1 if not phone else 2)
    for longitude in range(-45,61,10):
        line(longitude,np.arange(0,90,.4))
    for latitude in range(10,81,10):
        line(np.arange(-65,100,.4),latitude)
    radiance+=np.asarray(grid)
    # Feather into near black at the left rail and below the fold.
    exposure = np.clip((x-115)/490,0,1)**1.3 * np.clip((1070-y)/340,0,1)**1.2
    tone = np.minimum(255,radiance * exposure + random.normal(0,.7,d.shape)+5)
    image = Image.fromarray(np.uint8(tone.clip(0,255)))
    image = image.resize((W,H) if phone else (W*7//4,H*7//4), Image.Resampling.LANCZOS)
    image.save('public/art/'+('atlas-small' if phone else 'atlas')+'.webp',quality=86,method=6)
if __name__ == '__main__':
    for phone in [False,True]:
        render(phone)
