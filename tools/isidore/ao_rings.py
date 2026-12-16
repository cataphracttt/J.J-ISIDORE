"""Per-vertex ambient occlusion for John's ring models (assets/brain.glb, bone.glb, orchid-big.glb, orchid-small.glb), added to the file as COLOR_0.

    python3 ao_rings.py assets/brain.glb out/brain.glb                 # same defaults as the Isidore rings: 8 mm, strength .6

The file is patched, not rewritten: the JSON gets one more accessor and buffer view, the binary chunk gets one more block at its end,
and everything else (geometry, normals, tangents, the normal map, the 3-vertex anchor primitive, materials) stays byte for byte as it was.
The rings are dense meshes (edges of 0.1-0.3 mm), so unlike the Isidore models nothing has to be split before baking.
The colour is stored as 8-bit RGBA (4 bytes per vertex, R=G=B=1-S+S*AO, A=1)."""
import sys,os,json,struct,argparse,time,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import glbio,ao_bake

def read_glb(path):
    b=open(path,'rb').read();assert b[:4]==b'glTF'
    jl=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+jl]);o=20+jl
    bl=struct.unpack('<I',b[o:o+4])[0];assert b[o+4:o+8]==b'BIN\0';return j,b[o+8:o+8+bl]

def write_glb(path,j,bin_):
    js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4);bin_+=b'\0'*((4-len(bin_)%4)%4)
    open(path,'wb').write(b'glTF'+struct.pack('<II',2,12+8+len(js)+8+len(bin_))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(bin_))+b'BIN\0'+bin_)

def add_color0(src,dst,col,prim=0):
    """append col (one 0..1 value per vertex of primitive `prim` of mesh 0) as COLOR_0 (normalized unsigned byte VEC4)"""
    j,bin_=read_glb(src);pr=j['meshes'][0]['primitives'][prim];n=j['accessors'][pr['attributes']['POSITION']]['count'];assert len(col)==n
    assert 'COLOR_0' not in pr['attributes']
    q=np.clip(np.round(np.asarray(col)*255),0,255).astype(np.uint8);data=np.stack([q,q,q,np.full(n,255,np.uint8)],1).tobytes()
    bin_=bin_+b'\0'*((4-len(bin_)%4)%4);off=len(bin_)
    j['bufferViews'].append({"buffer":0,"byteOffset":off,"byteLength":len(data),"byteStride":4,"target":34962})
    j['accessors'].append({"bufferView":len(j['bufferViews'])-1,"componentType":5121,"normalized":True,"count":n,"type":"VEC4"})
    pr['attributes']['COLOR_0']=len(j['accessors'])-1;bin_+=data;j['buffers'][0]['byteLength']=len(bin_)
    write_glb(dst,j,bin_)

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__.split('\n')[0]);ap.add_argument('src');ap.add_argument('out')
    ap.add_argument('--distance',type=float,default=8.0);ap.add_argument('--strength',type=float,default=0.6);ap.add_argument('--samples',type=int,default=160)
    ap.add_argument('--smooth',type=int,default=2);ap.add_argument('--save-ao');o=ap.parse_args();t=time.time()
    ms,j=glbio.meshes(o.src);m=ms[0];assert m['prim']==0 and 'TEXCOORD_0' in m['attrs']
    P,N,F=m['pos'],m['nor'],m['idx'];print('loaded %s: %d vertices, %d triangles'%(o.src,len(P),len(F)))
    a=ao_bake.bake_ao(P,N,F,o.distance,o.samples)
    if o.save_ao:np.save(o.save_ao,a)
    a=ao_bake.smooth(a,P,N,F,o.smooth);col=(1-o.strength)+o.strength*a
    print('  shading: min %.3f  mean %.3f  (share of vertices darker than .95/.9/.8: %.1f/%.1f/%.1f %%)'%(col.min(),col.mean(),*[100*(col<x).mean() for x in (.95,.9,.8)]))
    add_color0(o.src,o.out,col);print('wrote %s (%.2f MB, was %.2f MB) in %.0f s'%(o.out,os.path.getsize(o.out)/1e6,os.path.getsize(o.src)/1e6,time.time()-t))
