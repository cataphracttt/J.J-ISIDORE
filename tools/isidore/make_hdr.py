"""Builds assets/studio-isidore.hdr (the lighting of the Isidore pages) from the Blender HDRI.

  python3 make_hdr.py HDRI.exr studio-isidore.hdr

 1. the 2000x1000 EXR is area-downsampled to 1024x512 and divided by 32 (the viewer is run at exposure 24, and half floats
    need the headroom: the softbox in the EXR is 1.4 million times brighter than the floor); the warm tint of your HDRI is kept
 2. the picture is rolled 768 columns (270 degrees) so the softbox sits where it does in the Blender render, relative to the
    models (the models are stored turned 90 degrees so they load front on without changing the camera)
 3. a very dim floor (0.0005, smoothly blended in around the horizon) stands in for the light bounced up from the ground in
    Cycles, which the viewer cannot compute. It lifts the undersides of the vessels a little and nothing else.
"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('OPENCV_IO_ENABLE_OPENEXR','1')
import numpy as np,cv2,hdrio
src,dst=sys.argv[1],sys.argv[2]
a=cv2.imread(src,cv2.IMREAD_UNCHANGED)
if a is not None:a=np.ascontiguousarray(a[...,2::-1]).astype(np.float32)   # BGR -> RGB
else:                                                                     # OpenCV without OpenEXR: read it with Blender's bpy (pip install bpy)
    import bpy
    im=bpy.data.images.load(src);w,h=im.size
    a=np.array(im.pixels[:],dtype=np.float32).reshape(h,w,4)[...,:3][::-1]   # bpy stores the bottom row first
b=cv2.resize(a,(1024,512),interpolation=cv2.INTER_AREA)/32.0
tmp=dst+'.tmp';hdrio.write_hdr(tmp,b);h=hdrio.read_hdr(tmp);os.remove(tmp)   # through the 8 bit mantissa once, like the shipped file
h=np.roll(h,768,axis=1).astype(np.float32)
H=h.shape[0];y=(np.arange(H)+0.5)/H;t=np.clip((y-0.45)/0.10,0,1);s=t*t*(3-2*t)
out=np.maximum(h,(s*0.0005)[:,None,None]).astype(np.float32)
hdrio.write_hdr(dst,out);print('wrote',dst,os.path.getsize(dst)/1e6,'MB, max',out.max())
