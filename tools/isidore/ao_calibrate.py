"""Where the AO settings (8 mm, strength .6) come from: bake John's ring 1 (assets/ring.glb) at several distances and compare with the ambient
occlusion map that file already carries (the texture sampled at every vertex).

    python3 ao_calibrate.py ../../assets/ring.glb 2 4 8 12        # distances in mm

For each distance it prints the correlation with your map, the strength S that fits best ((1-S)+S*AO against the map), and the share of vertices
darkened by more than 5 / 10 / 20 % in your map and in the fitted bake. Result on the shipped ring.glb: correlation peaks at 6-8 mm (.90-.91);
at 8 mm the best strength is .60 and the shares are 20.9 / 6.3 / 1.6 % (your map) against 21.1 / 6.3 / 1.6 % (bake)."""
import sys,os,io,json,struct,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import ao_bake,ao_rings
from PIL import Image
import scipy.ndimage as ndi

def occlusion_at_vertices(path):
    j,b=ao_rings.read_glb(path);pr=j['meshes'][0]['primitives'][0];mat=j['materials'][pr['material']]
    img=j['images'][j['textures'][mat['occlusionTexture']['index']]['source']];bv=j['bufferViews'][img['bufferView']]
    tex=np.array(Image.open(io.BytesIO(b[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('L'),np.float64)/255
    a=j['accessors'][pr['attributes']['TEXCOORD_0']];v=j['bufferViews'][a['bufferView']]
    uv=np.frombuffer(b,'<f4',a['count']*2,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,2).astype(np.float64)
    H,W=tex.shape;return ndi.map_coordinates(tex,[uv[:,1]*H-.5,uv[:,0]*W-.5],order=1,mode='nearest')   # glTF: v counted from the top

if __name__=='__main__':
    path=sys.argv[1];dists=[float(x) for x in sys.argv[2:]] or [2,4,8,12]
    T=occlusion_at_vertices(path);m=ao_rings.glbio.meshes(path)[0][0];P,N,F=m['pos'],m['nor'],m['idx']
    sh=lambda x:' / '.join('%.1f'%(100*(x<t).mean()) for t in (.95,.9,.8))
    print('your map at the vertices: mean %.3f, share darker than .95/.9/.8: %s %%'%(T.mean(),sh(T)))
    for D in dists:
        a=ao_bake.bake_ao(P,N,F,D,128,log=lambda *x:None);a=ao_bake.smooth(a,P,N,F,2)
        S=min(np.arange(.2,1.31,.05),key=lambda s:np.abs((1-s)+s*a-T).mean())
        print('%5g mm: correlation %.3f | best strength %.2f | share darker than .95/.9/.8 with it: %s %%'%(D,np.corrcoef(a,T)[0,1],S,sh((1-S)+S*a)))
