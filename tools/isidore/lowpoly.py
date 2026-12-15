import sys,os,subprocess,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import glbio
from build_iso import orient,write_glb
G=os.environ.get('GLTFPACK','gltfpack').split()  # e.g. GLTFPACK="node node_modules/gltfpack/cli.js"
def split_parts(idx):
    """faces of consecutive source meshes reference consecutive vertex ranges"""
    mn=idx.min(1);mx=idx.max(1);pre=np.maximum.accumulate(mx);suf=np.minimum.accumulate(mn[::-1])[::-1]
    cuts=[0]+[f for f in range(1,len(idx)) if suf[f]>pre[f-1]]+[len(idx)];return cuts
def load_parts(name):
    z=np.load(f'cache_{name}.npz');pos,nrm,idx=z['pos'],z['nrm'],z['idx']
    p,n=orient(pos,nrm);cuts=split_parts(idx);parts=[]
    for a,b in zip(cuts[:-1],cuts[1:]):
        F=idx[a:b];lo,hi=F.min(),F.max()+1;parts.append((p[lo:hi],n[lo:hi],F-lo))
    return parts
def simplify_part(P,N,F,tag,i,E,ratio,sv=True,sp=False):
    src=f'out/_lp_{tag}_{i}_in.glb';dst=f'out/_lp_{tag}_{i}_out.glb'
    write_glb(src,P,N,F)
    ext=(P.max(0)-P.min(0)).max();se=min(1.0,E/ext)
    cmd=G+['-i',src,'-o',dst,'-vpf','-vnf','-si',str(ratio),'-se','%.7f'%se]+(['-sv'] if sv else [])+(['-sp'] if sp else [])
    subprocess.run(cmd,check=True,capture_output=True)
    res,_=glbio.meshes(dst);Ps=[];Ns=[];Fs=[];o=0
    for m in res:Ps.append(m['pos']);Ns.append(m['nor']);Fs.append(m['idx']+o);o+=len(m['pos'])
    os.remove(src);os.remove(dst);return np.concatenate(Ps),np.concatenate(Ns),np.concatenate(Fs)
def build(name,tag,Es,ratio=0.3,keep=(),SP=()):
    parts=load_parts(name);P=[];N=[];F=[];o=0;t0=0;t1=0
    for i,(p,n,f) in enumerate(parts):
        t0+=len(f)
        if i in keep or Es[i]<=0:q=(p,n,f)
        else:q=simplify_part(p,n,f,tag,i,Es[i],ratio,sp=(i in SP))
        print('  part',i,'tris',len(f),'->',len(q[2]),'(%.0f%%)'%(100*len(q[2])/len(f)),'ext %.1f mm'%(p.max(0)-p.min(0)).max())
        P.append(q[0]);N.append(q[1]);F.append(q[2]+o);o+=len(q[0]);t1+=len(q[2])
    P=np.concatenate(P);N=np.concatenate(N);F=np.concatenate(F)
    out=f'out/{name}_{tag}_f32.glb';write_glb(out,P,N,F);print(name,tag,'total tris',t0,'->',t1,'(%.0f%%)'%(100*t1/t0))
    subprocess.run(G+['-i',out,'-o',f'out/{name}_{tag}_gp.glb','-cc','-vp','16','-vn','12'],check=True,capture_output=True)
    print('  compressed %.2f MB'%(os.path.getsize(f'out/{name}_{tag}_gp.glb')/1e6))
if __name__=='__main__':
    name=sys.argv[1];tag=sys.argv[2];Es=[float(x) for x in sys.argv[3].split(',')];SP=tuple(int(x) for x in sys.argv[4].split(',')) if len(sys.argv)>4 and sys.argv[4] else ();build(name,tag,Es,ratio=0.1,SP=SP)
