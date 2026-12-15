import numpy as np
def rle_channel(c):
    out=bytearray();n=len(c);i=0
    while i<n:
        # run length
        j=i+1
        while j<n and j-i<127 and c[j]==c[i]:j+=1
        if j-i>=4:
            out+=bytes([128+(j-i),c[i]]);i=j
        else:
            # literal run until a run of >=4 starts (max 128)
            k=i;
            while k<n and k-i<128:
                if k+3<n and c[k]==c[k+1]==c[k+2]==c[k+3]:break
                k+=1
            if k==i:k=i+1
            out+=bytes([k-i])+bytes(c[i:k]);i=k
    return bytes(out)
def write_hdr(path,rgb):
    rgb=np.asarray(rgb,np.float32);H,W,_=rgb.shape
    m=rgb.max(2);mant,ex=np.frexp(m);ok=m>1e-32
    scale=np.where(ok,mant*256.0/np.where(ok,m,1),0)
    e=np.zeros((H,W,4),np.uint8);e[...,:3]=np.clip(rgb*scale[...,None],0,255).astype(np.uint8);e[...,3]=np.where(ok,ex+128,0).astype(np.uint8)
    with open(path,'wb') as f:
        f.write(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n'%(H,W))
        for y in range(H):
            f.write(bytes([2,2,W>>8,W&255]))
            for ch in range(4):f.write(rle_channel(e[y,:,ch].tolist()))
def read_hdr(path):
    b=open(path,'rb').read();i=b.find(b'\n\n')+2;j=b.find(b'\n',i)+1;hd=b[i:j].split();H=int(hd[1]);W=int(hd[3]);p=j
    out=np.zeros((H,W,4),np.uint8)
    for y in range(H):
        assert b[p]==2 and b[p+1]==2;p+=4
        for ch in range(4):
            x=0
            while x<W:
                c=b[p];p+=1
                if c>128:
                    n=c-128;out[y,x:x+n,ch]=b[p];p+=1;x+=n
                else:
                    out[y,x:x+c,ch]=np.frombuffer(b[p:p+c],np.uint8);p+=c;x+=c
    e=out[...,3].astype(np.int32);f=np.where(e>0,2.0**(e-136),0).astype(np.float32);return out[...,:3].astype(np.float32)*f[...,None]
