import sys,os,time,struct,json,gc;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,glbio,isonorm
def weld_with_normals(P0,N0,I0):
    """weld vertices that share a position (0.1 micron), keep one normal per triangle corner, drop degenerate triangles"""
    key=np.round(P0/1e-4).astype(np.int64);u,idx,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1)
    P=P0[idx];F=inv[I0];Nc=N0[I0]
    ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);F=F[ok];Nc=Nc[ok]
    a=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);ar=np.linalg.norm(a,axis=1);k=ar>1e-14
    return P,F[k],Nc[k]
def dedupe(vid,nrm_c):
    q=np.clip(np.round((nrm_c+1)/2*4095),0,4095).astype(np.int64)
    key=(vid.astype(np.int64)<<36)|(q[:,0]<<24)|(q[:,1]<<12)|q[:,2]
    u,first,inv=np.unique(key,return_index=True,return_inverse=True);return first,inv.reshape(-1)
def process(src,fix=True,sharp_tray=False):
    ms,j=glbio.meshes(src);Ps=[];Ns=[];Is=[];off=0
    for m in ms:
        print('--',m['name'],len(m['pos']),'verts',len(m['idx']),'tris')
        P,F,Nc=weld_with_normals(m['pos'],m['nor'],m['idx'])
        if fix:
            pos_c,nrm_c,chg=isonorm.fix_big_facets(P,F,Nc,verbose=True)
            if sharp_tray:nrm_c,_=isonorm.sharp_underside(P,F,nrm_c)
        else:
            nrm_c=Nc
        nf=len(F);vid=F.reshape(-1)
        first,inv=dedupe(vid,nrm_c.reshape(-1,3))
        pos=P[vid[first]];nrm=nrm_c.reshape(-1,3)[first]
        Ps.append(pos);Ns.append(nrm);Is.append(inv.reshape(-1,3)+off);off+=len(pos)
        print('   -> out vertices',len(pos),'tris',nf);del P,F,Nc;gc.collect()
    return np.concatenate(Ps),np.concatenate(Ns),np.concatenate(Is)
def orient(pos,nrm):
    # source glTF (+Z faces the camera, +X right) -> viewer convention (camera on +X, screen-right = -Z): X'=z, Z'=-x
    R=np.array([[0,0,1],[0,1,0],[-1,0,0.]])
    p=pos@R.T;n=nrm@R.T;p=p-(p.min(0)+p.max(0))/2;return p,n
def write_glb(path,pos,nrm,idx,base=0.8,rough=0.2,metal=1.0,name='Model',col=None):
    """float32 GLB with one silver primitive; col (optional, one value per vertex in 0..1) is written as COLOR_0 (white x col), which multiplies the base colour"""
    pos=pos.astype(np.float32);nrm=nrm.astype(np.float32);ib=idx.astype(np.uint32).reshape(-1)
    if col is None:
        bin_=pos.tobytes()+nrm.tobytes()+ib.tobytes();attrs={"POSITION":0,"NORMAL":1};ii=2
        bv=[{"buffer":0,"byteOffset":0,"byteLength":pos.nbytes,"target":34962},{"buffer":0,"byteOffset":pos.nbytes,"byteLength":nrm.nbytes,"target":34962},{"buffer":0,"byteOffset":pos.nbytes+nrm.nbytes,"byteLength":ib.nbytes,"target":34963}]
        acc=[{"bufferView":0,"componentType":5126,"count":len(pos),"type":"VEC3","min":pos.min(0).tolist(),"max":pos.max(0).tolist()},{"bufferView":1,"componentType":5126,"count":len(pos),"type":"VEC3"},{"bufferView":2,"componentType":5125,"count":len(ib),"type":"SCALAR"}]
    else:
        cc=np.repeat(np.asarray(col,np.float32).reshape(-1,1),3,1);assert len(cc)==len(pos)
        bin_=pos.tobytes()+nrm.tobytes()+cc.tobytes()+ib.tobytes();attrs={"POSITION":0,"NORMAL":1,"COLOR_0":2};ii=3
        bv=[{"buffer":0,"byteOffset":0,"byteLength":pos.nbytes,"target":34962},{"buffer":0,"byteOffset":pos.nbytes,"byteLength":nrm.nbytes,"target":34962},{"buffer":0,"byteOffset":pos.nbytes+nrm.nbytes,"byteLength":cc.nbytes,"target":34962},{"buffer":0,"byteOffset":pos.nbytes+nrm.nbytes+cc.nbytes,"byteLength":ib.nbytes,"target":34963}]
        acc=[{"bufferView":0,"componentType":5126,"count":len(pos),"type":"VEC3","min":pos.min(0).tolist(),"max":pos.max(0).tolist()},{"bufferView":1,"componentType":5126,"count":len(pos),"type":"VEC3"},{"bufferView":2,"componentType":5126,"count":len(pos),"type":"VEC3"},{"bufferView":3,"componentType":5125,"count":len(ib),"type":"SCALAR"}]
    j={"asset":{"version":"2.0","generator":"isidore build"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0,"name":name}],
       "meshes":[{"name":name,"primitives":[{"attributes":attrs,"indices":ii,"material":0}]}],
       "materials":[{"name":"Silver","doubleSided":True,"pbrMetallicRoughness":{"baseColorFactor":[base,base,base,1],"metallicFactor":metal,"roughnessFactor":rough}}],
       "buffers":[{"byteLength":len(bin_)}],"bufferViews":bv,"accessors":acc}
    js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4);bin_+=b'\0'*((4-len(bin_)%4)%4)
    g=b'glTF'+struct.pack('<II',2,12+8+len(js)+8+len(bin_))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(bin_))+b'BIN\0'+bin_
    open(path,'wb').write(g);print('wrote',path,len(g)/1e6,'MB')
if __name__=='__main__':
    # python3 build_iso.py NAME SOURCE.glb [nofix]
    name,src=sys.argv[1],sys.argv[2];t=time.time()
    pos,nrm,idx=process(src,fix=(len(sys.argv)<4 or sys.argv[3]!='nofix'),sharp_tray=(name=='tea'))
    np.savez(f'cache_{name}.npz',pos=pos,nrm=nrm,idx=idx);print('time',time.time()-t,'verts',len(pos),'tris',len(idx))
    p,n=orient(pos,nrm);import os;os.makedirs('out',exist_ok=True)
    write_glb(f'out/{name}_A_f32.glb',p,n,idx)
