import numpy as np,struct,json
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4,"MAT4":16}
def load(path):
    b=open(path,'rb').read()
    assert b[:4]==b'glTF'
    jl=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+jl]);o=20+jl
    bl=struct.unpack('<I',b[o:o+4])[0];bin_=b[o+8:o+8+bl]
    return j,bin_
def acc(j,bin_,i):
    a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']]
    dt=np.dtype(CT[a['componentType']]);n=NC[a['type']]
    off=bv.get('byteOffset',0)+a.get('byteOffset',0);stride=bv.get('byteStride',0) or dt.itemsize*n
    cnt=a['count']
    if stride==dt.itemsize*n:
        arr=np.frombuffer(bin_,dtype=dt,count=cnt*n,offset=off).reshape(cnt,n)
    else:
        raw=np.frombuffer(bin_,dtype=np.uint8,count=stride*(cnt-1)+dt.itemsize*n,offset=off)
        arr=np.lib.stride_tricks.as_strided(raw,shape=(cnt,dt.itemsize*n),strides=(stride,1)).copy().view(dt).reshape(cnt,n)
    if a.get('normalized'):
        info=np.iinfo(dt);arr=np.maximum(arr/float(info.max),-1.0) if dt.kind=='i' else arr/float(info.max)
    return arr
def qmat(q):
    x,y,z,w=q
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def node_matrix(n):
    if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
    M=np.eye(4);R=qmat(n.get('rotation',[0,0,0,1]));S=np.array(n.get('scale',[1,1,1]))
    M[:3,:3]=R*S[None,:];M[:3,3]=n.get('translation',[0,0,0]);return M
def world_nodes(j):
    out={}
    def rec(i,P):
        M=P@node_matrix(j['nodes'][i]);out[i]=M
        for c in j['nodes'][i].get('children',[]):rec(c,M)
    for r in j['scenes'][j.get('scene',0)]['nodes']:rec(r,np.eye(4))
    return out
def meshes(path):
    """returns list of dicts: name,pos(world),nor(world),idx,material,uv"""
    j,b=load(path);W=world_nodes(j);res=[]
    for ni,M in W.items():
        n=j['nodes'][ni]
        if 'mesh' not in n:continue
        for pi,pr in enumerate(j['meshes'][n['mesh']]['primitives']):
            P=acc(j,b,pr['attributes']['POSITION']).astype(np.float64)
            N=acc(j,b,pr['attributes']['NORMAL']).astype(np.float64) if 'NORMAL' in pr['attributes'] else None
            I=acc(j,b,pr['indices']).reshape(-1).astype(np.int64) if 'indices' in pr else np.arange(len(P))
            Pw=P@M[:3,:3].T+M[:3,3]
            Nw=None
            if N is not None:
                Nw=N@np.linalg.inv(M[:3,:3])  # inverse transpose
                Nw/=np.linalg.norm(Nw,axis=1,keepdims=True)+1e-20
            res.append(dict(name=n.get('name',str(ni)),prim=pi,pos=Pw,nor=Nw,idx=I.reshape(-1,3),mat=pr.get('material'),attrs=list(pr['attributes'].keys()),mode=pr.get('mode',4)))
    return res,j
