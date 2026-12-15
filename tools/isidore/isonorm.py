"""Tessellation-aware smooth normals.
 1. weld, Blender-style smooth groups (edges sharper than ANGLE split), angle-weighted vertex normals ("n_ref")
 2. long edges are split conformingly into a *sampling surface* (never output) so every big flat polygon is sampled densely
 3. vertices that sit on big triangles get a Gaussian + angle weighted average of the sampling surface's face normals
    (sigma follows the local triangle size), so a big flat facet no longer shows up as a patch in the reflections.
    Fine detail (small triangles) keeps the plain Blender-style normal."""
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from itertools import chain

def weld(P,F,tol=1e-4):
    key=np.round(P/tol).astype(np.int64);u,idx,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1)
    P2=P[idx];F2=inv[F]
    ok=(F2[:,0]!=F2[:,1])&(F2[:,1]!=F2[:,2])&(F2[:,0]!=F2[:,2])
    F2=F2[ok];a=np.cross(P2[F2[:,1]]-P2[F2[:,0]],P2[F2[:,2]]-P2[F2[:,0]]);ar=np.linalg.norm(a,axis=1);F2=F2[ar>1e-14]
    return P2,F2

def face_attrs(P,F):
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);a=np.linalg.norm(fn,axis=1);fn/=a[:,None];return fn,a/2

def smooth_groups(P,F,angle=30.0):
    fn,fa=face_attrs(P,F);nf=len(F)
    def ang(a,b,c):
        u1=P[b]-P[a];u2=P[c]-P[a];u1=u1/(np.linalg.norm(u1,axis=1,keepdims=True)+1e-20);u2=u2/(np.linalg.norm(u2,axis=1,keepdims=True)+1e-20)
        return np.arccos(np.clip((u1*u2).sum(1),-1,1))
    W=np.stack([ang(F[:,0],F[:,1],F[:,2]),ang(F[:,1],F[:,2],F[:,0]),ang(F[:,2],F[:,0],F[:,1])],1)
    f_idx=np.repeat(np.arange(nf),3);k_idx=np.tile(np.arange(3),nf)
    e0=F[f_idx,k_idx];e1=F[f_idx,(k_idx+1)%3]
    lo_=np.minimum(e0,e1);hi_=np.maximum(e0,e1);ek=lo_.astype(np.int64)*len(P)+hi_
    order=np.argsort(ek,kind='stable');eks=ek[order]
    starts=np.r_[True,eks[1:]!=eks[:-1]];grp=np.cumsum(starts)-1;cnt=np.bincount(grp)
    two=np.where(cnt[grp]==2)[0];pos0=two[starts[two]];pos1=pos0+1
    A=order[pos0];B=order[pos1]
    # edges traversed in the same direction by both faces = inconsistent winding -> treat as not smooth
    same=(e0[A]==e0[B])
    smooth=((fn[f_idx[A]]*fn[f_idx[B]]).sum(1)>np.cos(np.radians(angle)))&(~same)
    A=A[smooth];B=B[smooth]
    def corner_of(face,vert):
        c=np.where(F[face,0]==vert,0,np.where(F[face,1]==vert,1,2));return face*3+c
    cA0=corner_of(f_idx[A],e0[A]);cA1=corner_of(f_idx[A],e1[A]);cB0=corner_of(f_idx[B],e0[A]);cB1=corner_of(f_idx[B],e1[A])
    G=coo_matrix((np.ones(2*len(A)),(np.r_[cA0,cA1],np.r_[cB0,cB1])),shape=(nf*3,nf*3))
    nc,lab=connected_components(G,directed=False)
    return lab,nc,fn,fa,W

def refine_sampling(P,F,S,h,maxit=12):
    """conforming midpoint splitting of every edge longer than h. returns centroids, areas, normals of the refined faces"""
    P=P.copy();F=F.copy();S=S.copy()
    for it in range(maxit):
        m=len(F);n=len(P)
        e0=F;e1=np.roll(F,-1,axis=1)
        L=np.linalg.norm(P[e0]-P[e1],axis=2);mark=L>h
        if not mark.any():break
        key=np.minimum(e0,e1).astype(np.int64)*n+np.maximum(e0,e1)
        uk,inv=np.unique(key[mark],return_inverse=True)
        a=(uk//n).astype(np.int64);b=(uk%n).astype(np.int64)
        P=np.concatenate([P,(P[a]+P[b])/2]);mid=-np.ones((m,3),np.int64);mid[mark]=n+inv
        cnt=mark.sum(1);out=[];outS=[]
        keep=cnt==0;out.append(F[keep]);outS.append(S[keep])
        sel=np.where(cnt==3)[0]
        if len(sel):
            a_,b_,c_=F[sel,0],F[sel,1],F[sel,2];mab,mbc,mca=mid[sel,0],mid[sel,1],mid[sel,2]
            out+= [np.stack([a_,mab,mca],1),np.stack([mab,b_,mbc],1),np.stack([mca,mbc,c_],1),np.stack([mab,mbc,mca],1)];outS+=[S[sel]]*4
        sel=np.where(cnt==1)[0]
        if len(sel):
            k=np.argmax(mark[sel],axis=1);r=np.arange(len(sel));a_=F[sel][r,k];b_=F[sel][r,(k+1)%3];c_=F[sel][r,(k+2)%3];m_=mid[sel][r,k]
            out+=[np.stack([a_,m_,c_],1),np.stack([m_,b_,c_],1)];outS+=[S[sel]]*2
        sel=np.where(cnt==2)[0]
        if len(sel):
            k0=np.argmin(mark[sel],axis=1);r=np.arange(len(sel))
            a_=F[sel][r,k0];b_=F[sel][r,(k0+1)%3];c_=F[sel][r,(k0+2)%3];m1=mid[sel][r,(k0+1)%3];m2=mid[sel][r,(k0+2)%3]
            d1=np.linalg.norm(P[a_]-P[m1],axis=1);d2=np.linalg.norm(P[b_]-P[m2],axis=1);use1=d1<=d2
            t1=np.stack([m1,c_,m2],1)
            q1=np.where(use1[:,None],np.stack([a_,b_,m1],1),np.stack([a_,b_,m2],1));q2=np.where(use1[:,None],np.stack([a_,m1,m2],1),np.stack([b_,m1,m2],1))
            out+=[t1,q1,q2];outS+=[S[sel]]*3
        F=np.concatenate(out);S=np.concatenate(outS)
    fn,fa=face_attrs(P,F);C=P[F].mean(1)
    return C,fa,fn,S

def aggregate_samples(C,A,N,vox=0.8):
    ijk=np.floor(C/vox).astype(np.int64);ijk-=ijk.min(0);M=int(ijk.max())+2
    octn=(N[:,0]>0).astype(np.int64)+2*(N[:,1]>0)+4*(N[:,2]>0)
    key=((ijk[:,0]*M+ijk[:,1])*M+ijk[:,2])*8+octn
    uk,inv=np.unique(key,return_inverse=True);inv=inv.reshape(-1)
    As=np.bincount(inv,weights=A);Cs=np.stack([np.bincount(inv,weights=A*C[:,k]) for k in range(3)],1)/As[:,None]
    Ns=np.stack([np.bincount(inv,weights=A*N[:,k]) for k in range(3)],1);l=np.linalg.norm(Ns,axis=1);Ns=Ns/np.maximum(l,1e-12)[:,None]
    return Cs,As,Ns

def smart_normals(P,F,angle=30.0,h=1.2,s0=1.0,s1=5.0,beta=0.5,sig_max=15.0,theta0=20.0,verbose=True):
    """returns (pos_out, nrm_out, idx_out) : split vertices (one per smooth group), corner-indexed triangles"""
    lab,nc,fn,fa,W=smooth_groups(P,F,angle)
    nf=len(F)
    # blender style angle-weighted normal per group
    wn=(fn[:,None,:]*W[:,:,None]).reshape(-1,3);nr=np.zeros((nc,3));np.add.at(nr,lab,wn)
    nr/=np.maximum(np.linalg.norm(nr,axis=1,keepdims=True),1e-12)
    pos=np.zeros((nc,3));pos[lab]=P[F.reshape(-1)]
    # per face scale = longest edge
    ee=np.stack([np.linalg.norm(P[F[:,0]]-P[F[:,1]],axis=1),np.linalg.norm(P[F[:,1]]-P[F[:,2]],axis=1),np.linalg.norm(P[F[:,2]]-P[F[:,0]],axis=1)],1);Sf=ee.max(1)
    # per group scale: area weighted mean of the scale of the faces that touch it
    corner_face=np.repeat(np.arange(nf),3)
    sw=np.bincount(lab,weights=fa[corner_face]*Sf[corner_face],minlength=nc);aw=np.bincount(lab,weights=fa[corner_face],minlength=nc);sg=sw/np.maximum(aw,1e-20)
    lam=np.clip((sg-s0)/(s1-s0),0,1);lam=lam*lam*(3-2*lam)
    need=np.where(lam>0)[0]
    if verbose:print('groups',nc,'of which smoothed',len(need),'(%.2f%%)'%(100*len(need)/nc))
    if len(need)==0:return pos,nr,lab.reshape(-1,3)
    C,A,N,_=refine_sampling(P,F,Sf,h)
    if verbose:print('sampling faces',len(C))
    tree=cKDTree(C);out=nr.copy()
    sig=np.clip(beta*sg,0.3,sig_max)
    th=np.radians(theta0)
    order=need[np.argsort(sig[need])]
    B=400
    for i0 in range(0,len(order),B):
        ch=order[i0:i0+B];R=2.5*sig[ch]
        lists=tree.query_ball_point(pos[ch],R)
        lens=np.fromiter((len(l) for l in lists),dtype=np.int64,count=len(lists))
        idx=np.fromiter(chain.from_iterable(lists),dtype=np.int64,count=int(lens.sum()));rep=np.repeat(np.arange(len(ch)),lens)
        d2=((C[idx]-pos[ch][rep])**2).sum(1)
        cosv=np.clip((N[idx]*nr[ch][rep]).sum(1),-1,1);ang_=np.arccos(cosv)
        w=A[idx]*np.exp(-d2/(2*sig[ch][rep]**2))*np.exp(-(ang_/th)**2)
        sx=np.stack([np.bincount(rep,weights=w*N[idx,k],minlength=len(ch)) for k in range(3)],1)
        ln=np.linalg.norm(sx,axis=1);ok=ln>1e-12;sx[ok]/=ln[ok][:,None]
        sm=np.where(ok[:,None],sx,nr[ch])
        l=lam[ch][:,None];v=(1-l)*nr[ch]+l*sm;v/=np.linalg.norm(v,axis=1,keepdims=True);out[ch]=v
    if verbose:
        dev=np.degrees(np.arccos(np.clip((out*nr).sum(1),-1,1)));print('normal change on smoothed groups: median %.2f deg, p95 %.2f, max %.2f'%(np.median(dev[need]),np.percentile(dev[need],95),dev[need].max()))
    return pos,out,lab.reshape(-1,3)

def fix_big_facets(P,F,Nc,angle=30.0,h=1.2,a_big=2.0,s_big=2.0,beta=0.5,sig_min=0.5,sig_max=10.0,theta0=20.0,verbose=True):
    """P,F : welded mesh. Nc : (nf,3,3) per-corner normals from the source file.
    Corners that touch a big triangle get tessellation-aware normals, every other corner keeps its source normal.
    returns pos_c (nf,3,3), nrm_c (nf,3,3) corner arrays plus a boolean (nf,3) of changed corners."""
    lab,nc,fn,fa,W=smooth_groups(P,F,angle)
    nf=len(F);cf=np.repeat(np.arange(nf),3);cv=F.reshape(-1)
    ee=np.stack([np.linalg.norm(P[F[:,0]]-P[F[:,1]],axis=1),np.linalg.norm(P[F[:,1]]-P[F[:,2]],axis=1),np.linalg.norm(P[F[:,2]]-P[F[:,0]],axis=1)],1);Sf=ee.max(1)
    # vertices touching a big face
    if not (fa>a_big).any():          # no fat flat polygons in this mesh (braids, fruit): leave its normals exactly as authored
        if verbose:print('no triangle larger than %.1f mm2 -> normals untouched'%a_big)
        return P[F],Nc.copy(),np.zeros((nf,3),bool)
    vbig=np.zeros(len(P),bool);vbig[F[Sf>s_big].reshape(-1)]=True
    cbig=vbig[cv]                                   # corners at big vertices
    gbig=np.zeros(nc,bool);gbig[lab[cbig]]=True     # smooth groups containing such corners
    gids=np.where(gbig)[0]
    if verbose:print('fat faces (area>%.1f mm2)'%a_big,int((fa>a_big).sum()),', long-edge faces (>%.1f mm)'%s_big,int((Sf>s_big).sum()),'of',nf,'; corners to fix',int(cbig.sum()),'; groups',len(gids))
    if len(gids)==0:return P[F],Nc.copy(),cbig.reshape(nf,3)
    wn=(fn[:,None,:]*W[:,:,None]).reshape(-1,3);nr=np.zeros((nc,3));np.add.at(nr,lab,wn);ln=np.linalg.norm(nr,axis=1);nr[ln>0]/=ln[ln>0][:,None]
    pos=np.zeros((nc,3));pos[lab]=P[cv]
    sw=np.bincount(lab,weights=fa[cf]*Sf[cf],minlength=nc);aw=np.bincount(lab,weights=fa[cf],minlength=nc);sg=sw/np.maximum(aw,1e-20)
    C,A,N,_=refine_sampling(P,F,Sf,h)
    C,A,N=aggregate_samples(C,A,N,vox=0.8)
    if verbose:print('sampling samples',len(C))
    tree=cKDTree(C);out=nr.copy();sig=np.clip(beta*sg,sig_min,sig_max);th=np.radians(theta0)
    order=gids[np.argsort(sig[gids])];B=200
    for i0 in range(0,len(order),B):
        ch=order[i0:i0+B];R=2.5*sig[ch]
        lists=tree.query_ball_point(pos[ch],R)
        lens=np.fromiter((len(l) for l in lists),dtype=np.int64,count=len(lists))
        idx=np.fromiter(chain.from_iterable(lists),dtype=np.int64,count=int(lens.sum()));rep=np.repeat(np.arange(len(ch)),lens)
        d2=((C[idx]-pos[ch][rep])**2).sum(1)
        cosv=np.clip((N[idx]*nr[ch][rep]).sum(1),-1,1);ang_=np.arccos(cosv)
        w=A[idx]*np.exp(-d2/(2*sig[ch][rep]**2))*np.exp(-(ang_/th)**2)
        sx=np.stack([np.bincount(rep,weights=w*N[idx,k],minlength=len(ch)) for k in range(3)],1)
        l=np.linalg.norm(sx,axis=1);ok=l>1e-12;sx[ok]/=l[ok][:,None]
        out[ch]=np.where(ok[:,None],sx,nr[ch])
    nrm_c=Nc.copy().reshape(-1,3);nrm_c[cbig]=out[lab[cbig]]
    pos_c=P[F].reshape(-1,3)
    # corners whose normal points to the back of their own triangle (inconsistent winding in the source) are flipped to the front
    fnn=np.repeat(fn,3,axis=0);bad=(nrm_c*fnn).sum(1)<-0.2;nrm_c[bad]*=-1
    if verbose:print('flipped back-facing corner normals:',int(bad.sum()))
    if verbose:
        dev=np.degrees(np.arccos(np.clip((nrm_c[cbig]*Nc.reshape(-1,3)[cbig]).sum(1),-1,1)));print('changed corners: median %.2f deg, p90 %.2f, p99 %.2f, max %.1f'%(np.median(dev),np.percentile(dev,90),np.percentile(dev,99),dev.max()))
    return pos_c.reshape(nf,3,3),nrm_c.reshape(nf,3,3),cbig.reshape(nf,3)

def sharp_underside(P,F,nrm_c,angle=12.0,grow=40.0,height=4.0,verbose=True):
    """Hard shading on the bevelled underside of a flat tray.
    Finds the biggest flat face looking down (the underside of the tray), grows over the downward looking faces that follow it
    smoothly (up to `grow` degrees between neighbours, not lower than the plane, at most `height` above it) and gives those faces
    their own smoothing groups at `angle` degrees: flat strips stay flat, the long edges between them stay sharp.
    Returns the corner normals (nf,3,3) and the number of faces changed."""
    fn,fa=face_attrs(P,F);cy=P[F][:,:,1].mean(1)
    down=fn[:,1]<-0.98
    if not down.any():return nrm_c,0
    bins=np.arange(cy.min(),cy.max()+0.1,0.05);h,e=np.histogram(cy[down],bins=bins,weights=fa[down]);y0=e[h.argmax()]+0.025
    seed=down&(np.abs(cy-y0)<0.1)&(fa>0)
    lab,nc,_,_,W=smooth_groups(P,F,grow)
    seedlab=np.unique(lab.reshape(-1,3)[seed].reshape(-1))
    inreg=np.isin(lab.reshape(-1,3),seedlab).any(1)
    R=inreg&(fn[:,1]<0.05)&(cy>y0-0.06)&(cy<y0+height)
    if verbose:print('   sharp underside: plane y=%.2f, %d faces, %.0f mm2'%(y0,R.sum(),fa[R].sum()))
    if not R.any():return nrm_c,0
    idx=np.where(R)[0];lab2,nc2,fn2,fa2,W2=smooth_groups(P,F[idx],angle)
    num=np.zeros((nc2,3));np.add.at(num,lab2,(fn2[:,None,:]*W2.reshape(-1,3,1)).reshape(-1,3) if False else np.repeat(fn2,3,axis=0)*W2.reshape(-1,1))
    num/=np.linalg.norm(num,axis=1,keepdims=True)+1e-20
    out=nrm_c.copy();out[idx]=num[lab2].reshape(-1,3,3)
    return out,len(idx)
