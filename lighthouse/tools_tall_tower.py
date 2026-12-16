import numpy as np, cv2
from PIL import Image
src='/home/claude/bg_wide_before_tall.jpg'
bg=np.asarray(Image.open(src).convert('RGB')).copy()
sky=np.asarray(Image.open('/home/claude/lh3/sprites/sky_mask.png')).copy()
H,W=sky.shape
CUT=326; D=44; X0,X1=540,792
reg=np.zeros((H,W),bool); reg[:CUT, X0:X1]=True
obj=(sky<128)&reg            # tower+bracket pixels above the cut
obj[CUT-3:CUT,X0:X1]=False
# pulley bracket + wheel (scene 186..284 x 80..152): take every non-blue pixel there
bx0,bx1,by0,by1=545,626,246,306
B=bg[by0:by1,bx0:bx1].astype(int); nb=~(B[...,2]>B[...,0]+18)
obj[by0:by1,bx0:bx1]|=nb
obj=cv2.morphologyEx(obj.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,3),np.uint8)).astype(bool)&reg
# tower span at cut row (from obj row just above cut)
r=np.where(sky[CUT-4,X0:X1]<128)[0]; L,R=X0+r.min(),X0+r.max()
print('span',L,R)
new=bg.copy()
# 1) erase old object (inpaint sky)
er=obj.copy(); er[CUT-6:CUT, :]=False
m=cv2.dilate(er.astype(np.uint8)*255,np.ones((5,5),np.uint8))
m[CUT-8:,:]=0
new=cv2.inpaint(new,m,7,cv2.INPAINT_TELEA)
# 2) paste shifted object (eroded so no sky halo travels with it)
objm=cv2.erode(obj.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)
ys,xs=np.where(objm)
newobj=np.zeros((H,W),bool)
ok=ys-D>=0
new[ys[ok]-D,xs[ok]]=bg[ys[ok],xs[ok]]; newobj[ys[ok]-D,xs[ok]]=True
# 3) fill the gap by stretching the plain white rows between the sill and the sign (orig 318..326) to D+9 rows
A0=318
band=bg[A0:CUT, X0:X1]
st=cv2.resize(band,(X1-X0,CUT-(A0-D)),interpolation=cv2.INTER_CUBIC)
# add stone texture back: high-pass of the white band above the window, tiled
tex=bg[221:237,616:752].astype(float); tex=tex-cv2.GaussianBlur(tex,(0,0),3)
y0=A0-D
for i in range(st.shape[0]):
    y=y0+i
    row=st[i].astype(float)
    sk=sky[CUT-1,X0:X1]<128
    t=cv2.resize(tex[i%tex.shape[0]][None],(int(sk.sum()),1))[0] if sk.sum()>0 else None
    if t is not None:
        idx=np.where(sk)[0]; row[idx]+=t*0.8
    m=np.zeros(X1-X0,bool); m[594-X0:765-X0+1]=True
    new[y,X0:X1][m]=np.clip(row,0,255).astype(np.uint8)[m]
    new[y,592:600]=bg[CUT,592:600]; new[y,760:768]=bg[CUT,760:768]
    newobj[y,X0:X1]|=m
# re-inpaint the thin ring around the moved object
ring=cv2.dilate(newobj.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)&~newobj&reg
ring[CUT-D-12:,:]=False
new=cv2.inpaint(new,ring.astype(np.uint8)*255,3,cv2.INPAINT_TELEA)
Image.fromarray(new).save('/home/claude/lh3/sprites/bg_wide.jpg',quality=92)
# sky mask: region -> sky except new object
S2=sky.copy(); S2[:CUT,X0:X1]=255
S2[newobj]=0
S2[CUT-8:CUT,X0:X1]=sky[CUT-8:CUT,X0:X1]&S2[CUT-8:CUT,X0:X1]
Image.fromarray(S2).save('/home/claude/lh3/sprites/sky_mask.png')
Image.fromarray(new).crop((500,0,840,470)).resize((680,940)).save('/tmp/tw2.png')
