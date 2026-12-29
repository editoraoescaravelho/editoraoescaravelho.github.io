import numpy as np, numba as nb, math
from numba import njit, prange
# câmera em perspectiva: perto fica maior
CAM=np.array([0.,17.5,46.]); ALV=np.array([0.,12.,0.])
f_=ALV-CAM; f_/=np.linalg.norm(f_); r0=np.cross(f_,[0,1,0]); r0/=np.linalg.norm(r0); u0=np.cross(r0,f_)
FOC=24.6*np.linalg.norm(ALV-CAM); CX,CY=540.,815.
def proj(p):
    v=np.asarray(p,float)-CAM; z=v@f_; return np.array([CX+FOC*(v@r0)/z, CY-FOC*(v@u0)/z]), z
# materiais
PELE,CAMISA,CALCA,AVENTAL,BONE,ABA,SAPATO,SOLA,ORELHA=range(9)
COR=np.array([[.985,.90,.80],[.97,.72,.31],[.40,.27,.31],[.14,.26,.34],[.93,.36,.22],[.74,.23,.15],[.93,.36,.22],[.97,.93,.85],[.93,.80,.69]])
# primitiva: [tipo, grupo, k, a(3), b(3), ra, rb] cápsula cônica / [1,grupo,k, c(3), raios(3), -, -, R(9)] elipsoide
def cap(g,k,a,b,ra,rb): v=np.zeros(22); v[0]=0;v[1]=g;v[2]=k;v[3:6]=a;v[6:9]=b;v[9]=ra;v[10]=rb; return v
def elp(g,k,c,r,R,tipo=1): v=np.zeros(22); v[0]=tipo;v[1]=g;v[2]=k;v[3:6]=c;v[6:9]=r;v[11:20]=np.asarray(R).T.ravel(); return v
# grupos: 0 tronco 1 calça 2 saia do avental 3 manga E 4 pele E 5 manga D 6 pele D 7 cabeça 8 boné 9 aba 10 sapato E 11 sapato D 12 pescoço
MAT=np.array([CAMISA,CALCA,AVENTAL,CAMISA,PELE,CAMISA,PELE,PELE,BONE,ABA,SAPATO,SAPATO,PELE])
def monta(q):
    P=[]; Rc,Rm,Rh,c,m,h=q['Rc'],q['Rm'],q['Rh'],q['c'],q['m'],q['h']
    P+=[cap(0,1.1,c+Rc@[-2.15,-.78,0],c+Rc@[2.15,-.78,0],1.2,1.2),cap(0,1.1,c+Rc@[0,-1.6,.1],m+Rm@[0,-.6,.1],1.95,1.8),cap(0,1.1,m+Rm@[-.75,-1.2,0],m+Rm@[.75,-1.2,0],1.55,1.55),cap(0,1.1,c+Rc@[0,-.3,0],c+Rc@[0,.35,.05],1.0,.95)]
    P+=[cap(1,.5,h+Rh@[-.95,-.25,0],h+Rh@[.95,-.25,0],1.6,1.6)]
    for l in 'LR':
        p=q['p'+l]; P+=[cap(1,.5,p['j'],p['jo'],1.42,1.06),cap(1,.12,p['jo'],p['f']+[0,.3,0],1.06,.98)]
    kb=(q['pL']['jo']+q['pR']['jo'])/2; cs=m+Rm@[0,-1.55,.25]; cb=h*.45+kb*.55+np.array([0,.5,0]); ex=cb-cs; y=-un(ex); z=un(Rh@np.array([0,0,1.])-(Rh@np.array([0,0,1.])@y)*y); x=np.cross(y,z); v=np.zeros(22); v[0]=2;v[1]=2;v[2]=.01;v[3:6]=cs;v[6]=np.linalg.norm(ex);v[7]=1.98;v[8]=2.85;v[9]=.80;v[11:20]=np.array([x,y,z]).ravel(); P.append(v)
    for l,gm,gp in(('L',3,4),('R',5,6)):
        a=q[l]; o,e,k,d,n,t,cur=a['o'],a['e'],a['k'],a['d'],a['n'],a['t'],a['cur']; sg=1 if l=='L' else -1
        mid=e+(k-e)*.33; P+=[cap(gm,.30,o,e,1.05,.86),cap(gm,.12,e,mid,.86,.84)]
        P+=[cap(gp,.18,e+(k-e)*.2,k,.66,.50),elp(gp,.18,k+d*.85,(.66,.95,.36),np.array([t,d,n]).T)]
        for j in range(4):
            f=(j-1.5)/1.5; a0=k+d*1.45-t*f*.46; dd=un(d-t*f*.13); L=.62-.10*abs(f+.25); a1=a0+dd*L; dc=un(dd*np.cos(cur*1.6)+n*np.sin(cur*1.6)); P+=[cap(gp,.10,a0,a1,.215,.20),cap(gp,.10,a1,a1+dc*L*.85,.20,.175)]
        P+=[cap(gp,.16,k+d*.45+t*.42,k+d*.95+t*.86+n*.1,.27,.23),cap(gp,.12,k+d*.95+t*.86+n*.1,k+d*1.38+t*.98+n*.16,.23,.19)]
    hd,Rk=q['hd'],q['Rk']; P+=[elp(7,.3,hd,(2.32,2.5,2.38),Rk),elp(7,.12,hd+Rk@[2.32,-.1,-.1],(.32,.55,.42),Rk),elp(7,.12,hd+Rk@[-2.32,-.1,-.1],(.32,.55,.42),Rk),elp(7,.25,hd+Rk@[0,-.32,2.38],(.30,.34,.42),Rk)]
    P+=[elp(8,.01,hd+Rk@[0,.12,-.05],(2.52,2.62,2.55),Rk,3)]; Rb=Rk@Rx(np.radians(5)); P+=[elp(9,.01,hd+Rk@[0,1.22,2.2],(1.9,.16,1.75),Rb)]
    P+=[cap(12,.1,q['nk']+(c-q['nk'])*.7,hd+Rk@[0,-1.6,0],.88,.88)]
    for l,g,sg in(('L',10,1),('R',11,-1)):
        f=q['p'+l]['f']; li=q['p'+l]['lift']; R=Ry(np.radians(sg*20))@Rx(np.radians(li*16)); P+=[elp(g,.4,f+R@np.array([0,-.35,.05]),(.92,.85,1.1),R),elp(g,.4,f+R@np.array([0,-.62,1.15]),(.95,.56,1.25),R)]
    P=np.array(P); return P[np.argsort(P[:,1],kind='stable')]
from movimento import un,Rx,Ry
def bola(P):
    B=np.zeros((len(P),4))
    for i,p in enumerate(P):
        if p[0]==0: B[i,:3]=(p[3:6]+p[6:9])/2; B[i,3]=np.linalg.norm(p[3:6]-p[6:9])/2+max(p[9],p[10])+p[2]*.4
        elif p[0]==2: R=p[11:20].reshape(3,3); B[i,:3]=p[3:6]-R[1]*p[6]/2; B[i,3]=p[6]/2+p[8]+.2
        else: B[i,:3]=p[3:6]; B[i,3]=max(p[6:9])+p[2]*.4
    return B
@njit(fastmath=True,inline='always')
def dp(p,x,y,z):
    t=p[0]
    if t==0:
        bx=p[6]-p[3];by=p[7]-p[4];bz=p[8]-p[5];ax=x-p[3];ay=y-p[4];az=z-p[5]; h=(ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz+1e-9); h=min(1.,max(0.,h)); ax-=bx*h;ay-=by*h;az-=bz*h; return math.sqrt(ax*ax+ay*ay+az*az)-(p[9]+(p[10]-p[9])*h)
    ax=x-p[3];ay=y-p[4];az=z-p[5]; lx=p[11]*ax+p[12]*ay+p[13]*az; ly=p[14]*ax+p[15]*ay+p[16]*az; lz=p[17]*ax+p[18]*ay+p[19]*az
    if t==2:
        L=p[6]; h=min(1.,max(0.,-ly/L)); r=p[7]+(p[8]-p[7])*h; q=p[9]; zz=lz/q; d=(math.sqrt(lx*lx+zz*zz)-r)*q; d=abs(d+.10)-.10   # pano fino
        cy=max(ly,-ly-L); cz=-lz+.15+0.55*h*0; return max(max(d,cy),cz)*.85
    a=lx/p[6];b=ly/p[7];c=lz/p[8]; k0=math.sqrt(a*a+b*b+c*c); a/=p[6];b/=p[7];c/=p[8]; k1=math.sqrt(a*a+b*b+c*c)+1e-9; d=k0*(k0-1)/k1
    if t==3: d=max(d,-(ly-.95+.06*lz))
    return d
@njit(fastmath=True)
def cena(P,L,n,x,y,z):
    best=1e9;gb=-1;i=0
    while i<n:
        g=P[L[i],1]; d=dp(P[L[i]],x,y,z); i+=1
        while i<n and P[L[i],1]==g:
            e=dp(P[L[i]],x,y,z); k=P[L[i],2]; h=max(k-abs(d-e),0.)/k; d=min(d,e)-h*h*k*.25; i+=1
        if d<best: best=d;gb=int(g)
    return best,gb
@njit(fastmath=True)
def cor_local(g,x,y,z,MAT,fc,rosto,ps):
    # pintura presa ao corpo: avental no peito, olhos na cabeça
    m=MAT[g]
    if g==0:
        ax=x-fc[0];ay=y-fc[1];az=z-fc[2]; lx=fc[3]*ax+fc[4]*ay+fc[5]*az; ly=fc[6]*ax+fc[7]*ay+fc[8]*az; lz=fc[9]*ax+fc[10]*ay+fc[11]*az
        w=1.32+max(0.,-ly-1.7)*.22
        if lz>0.05 and ly<-1.45 and abs(lx)<w: return 3
        if ly>=-1.6 and abs(abs(lx)-1.08)<.21: return 3
        if ly<-4.25 and lz<=.3 and ly>-4.75: return 3
        return m
    if g==7:
        ax=x-fc[12];ay=y-fc[13];az=z-fc[14]; lx=fc[15]*ax+fc[16]*ay+fc[17]*az; ly=fc[18]*ax+fc[19]*ay+fc[20]*az; lz=fc[21]*ax+fc[22]*ay+fc[23]*az
        if abs(lx)>2.28 and abs(ly+.1)<.75 and abs(lz)<.6: return 8
        if ly>-.55+.9*max(0.,lz+.2) and lz<.55 and not(abs(lx)>2.28 and ly<.5): return 15
        if lz>0:
            th=math.atan2(lx,lz); yy=ly; ab=rosto[0]*(1-rosto[3])
            for s in (-1,1):
                ex=(th-s*.40)/.105; ey=(yy+.12)/max(.05,.36*ab)
                if ex*ex+ey*ey<1: 
                    hx=(th-s*.40+.035)/.032; hy=(yy+.12-.13*ab)/.09
                    return 11 if (hx*hx+hy*hy<1 and ab>.45) else 10
                bx=th-s*.40; so=rosto[2]; by=.52+.13*so+(s*bx*1.6*(-1 if so<0 else .15)*abs(so)*1.0)-bx*bx*5
                if abs(bx)<.17 and abs(yy-by)<.075: return 10
            bo=rosto[1]; yb=-1.08
            if bo>.6:
                w=.27; q=th/w
                if abs(q)<1:
                    top=yb+.12+.05*q*q; bot=yb+.12-.62*bo*math.sqrt(1-q*q)
                    if bot<yy<top: return 12 if yy<bot+.22 and abs(q)<.6 else 10
            else:
                q=th/.20
                if abs(q)<1 and abs(yy-(yb+bo*.32*(q*q-.5)))<.062: return 10
        return m
    if g==2:
        ax=x-ps[0];ay=y-ps[1];az=z-ps[2]; lx=ps[3]*ax+ps[4]*ay+ps[5]*az; ly=ps[6]*ax+ps[7]*ay+ps[8]*az
        w=1.12-.25*max(0.,(-ly-2.6))**2
        if -3.35<ly<-1.75 and abs(lx)<w: return 13 if ly<-1.93 else 14
        return m
    if g==10 or g==11:
        return 7 if y<.33+max(0.,ps[9+g-10]) else m
    return m
@njit(fastmath=True,parallel=True)
def render(P,B,MAT,fc,rosto,ps,w,h,x0,y0,ss,cam,f,r,u,FOC,CX,CY,Lz,PAL,SOMB):
    TS=16; ID=np.full((h,w),-1,np.int16); M=np.full((h,w),-1,np.int16); Z=np.full((h,w),1e6,np.float32); RGB=np.zeros((h,w,3),np.float32); np_=len(P)
    pc=np.zeros((np_,4))
    for i in range(np_):
        a=B[i,0]-cam[0];b=B[i,1]-cam[1];c=B[i,2]-cam[2]; z=a*f[0]+b*f[1]+c*f[2]; pc[i,0]=((CX+FOC*(a*r[0]+b*r[1]+c*r[2])/z)-x0)*ss; pc[i,1]=((CY-FOC*(a*u[0]+b*u[1]+c*u[2])/z)-y0)*ss; pc[i,2]=FOC*B[i,3]/(z-B[i,3])*ss*1.03+2; pc[i,3]=z-B[i,3]
    ALL=np.arange(np_)
    nty=(h+TS-1)//TS; ntx=(w+TS-1)//TS
    for ty in prange(nty):
        L=np.zeros(np_,np.int64)
        for tx in range(ntx):
            n=0; near=1e9; cx=tx*TS+TS/2; cy=ty*TS+TS/2
            for i in range(np_):
                dx=pc[i,0]-cx;dy=pc[i,1]-cy; R=pc[i,2]+TS*.75
                if dx*dx+dy*dy<R*R: L[n]=i;n+=1;near=min(near,pc[i,3])
            if n==0: continue
            for py in range(ty*TS,min(h,ty*TS+TS)):
                for px in range(tx*TS,min(w,tx*TS+TS)):
                    sx=((px+.5)/ss+x0-CX)/FOC; sy=-((py+.5)/ss+y0-CY)/FOC; dx=f[0]+r[0]*sx+u[0]*sy;dy=f[1]+r[1]*sx+u[1]*sy;dz=f[2]+r[2]*sx+u[2]*sy; q=1/math.sqrt(dx*dx+dy*dy+dz*dz); dx*=q;dy*=q;dz*=q
                    t=near-.2; hit=-1; 
                    for _ in range(70):
                        d,g=cena(P,L,n,cam[0]+dx*t,cam[1]+dy*t,cam[2]+dz*t)
                        if d<.004: hit=g;break
                        t+=d*.9
                        if t>near+16: break
                    if hit<0: continue
                    x=cam[0]+dx*t;y=cam[1]+dy*t;z=cam[2]+dz*t; e=.012
                    a1,_=cena(P,L,n,x+e,y-e,z-e);a2,_=cena(P,L,n,x-e,y-e,z+e);a3,_=cena(P,L,n,x-e,y+e,z-e);a4,_=cena(P,L,n,x+e,y+e,z+e)
                    nx=a1-a2-a3+a4;ny=-a1-a2+a3+a4;nz=-a1+a2-a3+a4; q=1/math.sqrt(nx*nx+ny*ny+nz*nz+1e-12); nx*=q;ny*=q;nz*=q
                    m=cor_local(hit,x,y,z,MAT,fc,rosto,ps); ndl=nx*Lz[0]+ny*Lz[1]+nz*Lz[2]; luz=min(1.,max(0.,(ndl+.02)/.13)); 
                    if ndl>-.02:   # sombra que um braço faz no corpo
                        sh=1.; tt=.28
                        for _ in range(40):
                            d,_g=cena(P,ALL,np_,x+nx*.10+Lz[0]*tt,y+ny*.10+Lz[1]*tt,z+nz*.10+Lz[2]*tt)
                            sh=min(sh,7*d/tt)
                            if d<.002: sh=0.;break
                            tt+=max(.05,d*.7)
                            if tt>9: break
                        luz=min(luz,max(0.,min(1.,sh)))
                    ao,_=cena(P,ALL,np_,x+nx*.55,y+ny*.55,z+nz*.55); ao=min(1.,max(0.,ao/.55))
                    k=(.82+.18*ao); fr=1-max(0.,-(nx*dx+ny*dy+nz*dz)); brilho=.10*luz*fr**3
                    for c in range(3):
                        base=PAL[m,c]; tint=1-(1-luz)*SOMB[m,c]*(.62 if hit==7 else 1.); RGB[py,px,c]=min(1.,base*k*tint+brilho)
                    ID[py,px]=hit;Z[py,px]=t;M[py,px]=m
    # linha fina onde uma parte passa na frente de outra
    OUT=RGB.copy(); R=int(round(1.7*ss))
    for py in prange(h):
        for px in range(w):
            if ID[py,px]<0: continue
            z=Z[py,px]; g=ID[py,px]; s=0.;n=0
            for oy in range(-R,R+1):
                for ox in range(-R,R+1):
                    if ox*ox+oy*oy>R*R: continue
                    yy=py+oy;xx=px+ox
                    if 0<=yy<h and 0<=xx<w:
                        n+=1; dz=z-Z[yy,xx]; g2=ID[yy,xx]
                        if g2>=0 and (dz>.55 or (dz>.10 and g2!=g and not((g==0 and g2 in(3,5)) or (g2==0 and g in(3,5))))): s+=1
            k=min(1.,s/n*2.4)*.50
            for c in range(3): OUT[py,px,c]=RGB[py,px,c]*(1-k)
    return OUT,ID,Z
PAL=np.zeros((16,3)); PAL[15]=[.33,.20,.17]; PAL[:9]=COR; PAL[10]=[.12,.10,.15]; PAL[11]=[1,.99,.96]; PAL[12]=[.86,.34,.32]; PAL[13]=[.97,.80,.50]; PAL[14]=[.84,.62,.34]
SOMB=np.tile([.36,.38,.28],(16,1)); SOMB[[0,8]]=[.17,.29,.36]; SOMB[1]=[.20,.30,.34]; SOMB[[4,5,6]]=[.26,.36,.30]; SOMB[13:]=[.2,.28,.32]
LUZ=np.array([-.50,.70,.62]); LUZ/=np.linalg.norm(LUZ)
def desenha(q,pisca,ss=2,box=(140,205,800,950)):
    P=monta(q); B=bola(P); fc=np.concatenate([q['c'],q['Rc'].T.ravel(),q['hd'],q['Rk'].T.ravel()]); sk=P[P[:,0]==2][0]; ps=np.concatenate([sk[3:6],sk[11:20],[0,0]]); ps=np.concatenate([sk[3:6],sk[11:17],[q['pL']['lift'],q['pR']['lift']]])
    x0,y0,w,h=box; return render(P,B,MAT,fc,np.array([*q['rosto'],pisca]),ps,w*ss,h*ss,x0,y0,float(ss),CAM,f_,r0,u0,FOC,CX,CY,LUZ,PAL,SOMB)
# contato: distância da mão e do antebraço até o corpo
@njit(fastmath=True)
def dist(P,L,x,y,z):
    e=.02; d,_=cena(P,L,len(L),x,y,z); a,_=cena(P,L,len(L),x+e,y,z);b,_=cena(P,L,len(L),x,y+e,z);c,_=cena(P,L,len(L),x,y,z+e); g=np.array([a-d,b-d,c-d]); return d,g/(math.sqrt((g*g).sum())+1e-9)
