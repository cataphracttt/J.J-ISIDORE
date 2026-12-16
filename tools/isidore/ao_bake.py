"""Ambient occlusion for the Isidore models, baked per vertex with Blender Cycles and stored as vertex colours (glTF COLOR_0).

    python3 ao_bake.py out/tea_T3_f32.glb out/tea_T3_ao_f32.glb               # Ring 1
    python3 ao_bake.py out/fruits_P1_f32.glb out/fruits_P1_ao_f32.glb         # Ring 2
    gltfpack -i out/tea_T3_ao_f32.glb -o ../../assets/isidore-1.glb -cc -vp 16 -vn 12

Options: --distance MM (8)   how far an occluder can be and still shade a point; --strength S (0.6)   shading = (1-S) + S*AO;
         --samples N (160)   Cycles samples per vertex;  --max-edge MM (1.5)   edges longer than this are split first;  --smooth N (2)   noise filter passes.

Why vertex colours: the models have no UV layout and no textures, and the viewer lights them with an environment only, so occlusion has to
darken the reflection of the environment, which is exactly what multiplying the base colour (the reflectance of the metal) does.
Why splitting edges first: much of the surface is in a few big triangles (30% of the tea set and 26% of the fruit tray in triangles with an edge above 3 mm), and a colour per
vertex can only show occlusion that the mesh resolves. The split is conforming (every edge is split at its midpoint on both sides, normals
interpolated), so the shape does not change by a single micron.
Calibration: the same bake on John's ring 1 reproduces the ambient occlusion map of that model (correlation .91 at 8 mm, and the share of
vertices that it darkens by more than 5/10/20% matches with strength .6), so these two numbers give the new models the look of the AO that is already on the site."""
import sys,os,time,argparse,numpy as np,scipy.sparse as sp
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import glbio
from build_iso import write_glb

def load_merged(path):
    ms,_=glbio.meshes(path);P=[];N=[];F=[];o=0
    for m in ms:P.append(m['pos']);N.append(m['nor']);F.append(m['idx']+o);o+=len(m['pos'])
    return np.concatenate(P),np.concatenate(N),np.concatenate(F)

def refine(P,N,F,max_edge,max_rounds=16,log=print):
    """split every triangle edge longer than max_edge at its midpoint (shared by both neighbours, so the mesh stays watertight and unchanged in shape)"""
    P=P.astype(np.float64);N=N.astype(np.float64);F=F.astype(np.int64)
    for rnd in range(max_rounds):
        a,b,c=F[:,0],F[:,1],F[:,2]
        s=np.stack([np.linalg.norm(P[b]-P[a],axis=1)>max_edge,np.linalg.norm(P[c]-P[b],axis=1)>max_edge,np.linalg.norm(P[a]-P[c],axis=1)>max_edge],1)
        if not s.any():break
        ea=F[:,[0,1,2]][s];eb=F[:,[1,2,0]][s];lo=np.minimum(ea,eb);hi=np.maximum(ea,eb)
        uk,first,inv=np.unique(lo*len(P)+hi,return_index=True,return_inverse=True);inv=inv.reshape(-1)
        mid=len(P)+np.arange(len(uk));Pm=(P[lo[first]]+P[hi[first]])/2;Nm=N[lo[first]]+N[hi[first]];Nm/=np.linalg.norm(Nm,axis=1,keepdims=True)+1e-20
        M=np.full(F.shape,-1,np.int64);M[s]=mid[inv];P=np.concatenate([P,Pm]);N=np.concatenate([N,Nm])
        ns=s.sum(1);ar=np.arange(len(F));out=[F[ns==0]]
        t=ar[ns==1]
        if len(t):
            i=np.argmax(s[t],1);A=F[t,i];B=F[t,(i+1)%3];C=F[t,(i+2)%3];m=M[t,i];out+=[np.stack([A,m,C],1),np.stack([m,B,C],1)]
        t=ar[ns==2]
        if len(t):
            k=np.argmin(s[t],1);A=F[t,k];B=F[t,(k+1)%3];C=F[t,(k+2)%3];mBC=M[t,(k+1)%3];mCA=M[t,(k+2)%3]
            u=np.linalg.norm(P[A]-P[mBC],axis=1)<=np.linalg.norm(P[B]-P[mCA],axis=1)
            out+=[np.stack([mBC,C,mCA],1),np.where(u[:,None],np.stack([A,B,mBC],1),np.stack([A,B,mCA],1)),np.where(u[:,None],np.stack([A,mBC,mCA],1),np.stack([B,mBC,mCA],1))]
        t=ar[ns==3]
        if len(t):
            v0,v1,v2=F[t,0],F[t,1],F[t,2];m0,m1,m2=M[t,0],M[t,1],M[t,2]
            out+=[np.stack([v0,m0,m2],1),np.stack([m0,v1,m1],1),np.stack([m2,m1,v2],1),np.stack([m0,m1,m2],1)]
        F=np.concatenate(out);log('  split round %d: %d vertices, %d triangles'%(rnd+1,len(P),len(F)))
    return P,N,F

def bake_ao(P,N,F,distance,samples,log=print):
    """Cycles 'Ambient Occlusion' bake into a per-vertex colour attribute; scene units are millimetres, distance is the ray length"""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
    me=bpy.data.meshes.new('m');me.from_pydata(P.astype(np.float32).tolist(),[],F.astype(np.int64).tolist())
    me.normals_split_custom_set_from_vertices(N.astype(np.float32).tolist())
    ob=bpy.data.objects.new('m',me);sc.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
    ca=me.color_attributes.new(name='ao',type='FLOAT_COLOR',domain='POINT');me.color_attributes.active_color=ca
    sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=int(samples);sc.render.bake.target='VERTEX_COLORS'
    w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=float(distance)
    t=time.time();bpy.ops.object.bake(type='AO')
    a=np.zeros(len(P)*4,np.float32);ca.data.foreach_get('color',a)
    log('  baked %d vertices at %.1f mm, %d samples, in %.0f s'%(len(P),distance,samples,time.time()-t))
    return np.clip(a.reshape(-1,4)[:,0].astype(np.float64),0,1)

def smooth(a,P,N,F,passes):
    """average every vertex with its mesh neighbours (and with copies of itself at the same position whose normal is within 25 degrees:
    the split-normal seams), which removes the Monte Carlo noise of the bake at a scale far below what the eye can see (about 0.5 mm)"""
    if passes<=0:return a
    nv=len(a);e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]])
    key=np.round(P*1e4).astype(np.int64);_,grp=np.unique(key,axis=0,return_inverse=True);grp=grp.reshape(-1)
    order=np.argsort(grp,kind='stable');g=grp[order];head=np.zeros(nv,np.int64);first=np.r_[True,g[1:]!=g[:-1]];head_idx=np.maximum.accumulate(np.where(first,np.arange(nv),0))
    h=order[head_idx];dup=(order!=h)&((N[order]*N[h]).sum(1)>np.cos(np.radians(25)))
    e=np.concatenate([e,np.stack([order[dup],h[dup]],1)])
    e=np.unique(np.sort(e,1),axis=0);A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(nv,nv));A=(A+A.T).tocsr();A.data[:]=1
    d=np.asarray(A.sum(1)).ravel()+1
    for _ in range(passes):a=(a+A@a)/d
    return a

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__.split('\n')[0]);ap.add_argument('src');ap.add_argument('out')
    ap.add_argument('--distance',type=float,default=8.0);ap.add_argument('--strength',type=float,default=0.6);ap.add_argument('--samples',type=int,default=160)
    ap.add_argument('--max-edge',type=float,default=1.5);ap.add_argument('--smooth',type=int,default=2);ap.add_argument('--save-ao',help='also save the raw per-vertex AO as .npy')
    o=ap.parse_args();t=time.time()
    P,N,F=load_merged(o.src);print('loaded %s: %d vertices, %d triangles'%(o.src,len(P),len(F)))
    P,N,F=refine(P,N,F,o.max_edge)
    a=bake_ao(P,N,F,o.distance,o.samples)
    if o.save_ao:np.save(o.save_ao,a)
    a=smooth(a,P,N,F,o.smooth);col=(1-o.strength)+o.strength*a
    print('  shading: min %.3f  mean %.3f  (share of vertices darker than .95/.9/.8: %.1f/%.1f/%.1f %%)'%(col.min(),col.mean(),*[100*(col<x).mean() for x in (.95,.9,.8)]))
    write_glb(o.out,P,N,F,col=col);print('done in %.0f s'%(time.time()-t))
