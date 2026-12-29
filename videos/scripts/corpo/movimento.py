# Poses inventadas + regras. Braço agora é: alvo da mão + para onde aponta o cotovelo + orientação da palma.
import numpy as np
from scipy.special import betainc
from scipy.ndimage import gaussian_filter1d as gf, maximum_filter1d as mx
F=120; r_=np.radians
def Rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def Ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
BR1,BR2,CO,PE=4.6,4.1,7.0,7.0; TR=5.6; OM=2.95
ANG=['hyaw','hroll','hpit','lean','side','twist','cyaw','cpit','crol']
CH=['hx','hy','hz']+ANG[:6]+['shL','shR']+ANG[6:]+[a+l+x for l in 'LR' for a in('m','c','n','d') for x in 'xyz']+['curL','curR','aberto','boca','sobr','pLx','pLz','pRx','pRz']
IX={c:i for i,c in enumerate(CH)}
def un(v): return v/(np.linalg.norm(v)+1e-9)
# (mão no referencial do peito, cotovelo aponta p/, normal da palma, direção dos dedos, dedos dobrados)
SOL=((3.7,-8.3,.9),(.45,-.1,-1),(-1,0,.1),(-.05,-1,.18),.35)
CAIDO=((3.3,-8.4,1.5),(.5,0,-1),(-.8,0,-.5),(.0,-1,.15),.45)
QUA=((2.85,-5.0,.35),(1,0,-.6),(-.85,0,-.45),(-.42,-.35,.75),.3)
TESTA=((1.75,3.9,2.55),(1,-.55,.25),(0,-1,-.15),(-.95,.25,.25),.08)
NUCA=((2.35,3.7,-1.5),(1,.25,.25),(-.55,-.25,.75),(-.75,.62,-.1),.4)
LADO=((3.75,2.2,2.3),(.9,-.9,-.1),(-.9,-.1,-.3),(-.25,.95,.05),.3)
PEITO=((1.75,-2.0,2.55),(1,-.75,-.25),(0,.1,-1),(-.95,.28,.1),.15)
SUSTO=((4.3,-5.0,3.0),(.75,-.35,-.8),(-.4,-.9,0),(.35,-.15,.95),.1)
ACE1=((5.2,2.9,1.9),(.75,-1,-.15),(.25,0,1),(-.22,1,.02),.05); ACE2=((7.0,2.3,1.9),(.75,-1,-.15),(.25,0,1),(.45,.9,.02),.05)
ABERTO=((6.0,-3.3,4.0),(.55,-1,-.5),(-.1,1,.35),(.62,.1,.78),.18); CONV=((5.6,-4.6,3.2),(.5,-.7,-.7),(-.1,.9,.45),(.6,-.15,.78),.2)
def pose(L=SOL,R=SOL,**k):
    p=np.zeros(len(CH)); p[IX['hy']]=16.3; p[IX['aberto']]=1; p[IX['pLx']],p[IX['pLz']],p[IX['pRx']],p[IX['pRz']]=2.0,.2,-2.0,-.1
    for a,v in k.items(): p[IX[a]]=r_(v) if a in ANG else v
    for l,b,s in(('L',L,1),('R',R,-1)):
        for a,v in zip('mcnd',b[:4]):
            v=np.array(v,float)*[s,1,1]; p[IX[a+l+'x']:IX[a+l+'x']+3]=v if a=='m' else un(v)
        p[IX['cur'+l]]=b[4]
    return p
NC=lambda dy,dz:((NUCA[0][0]-.15*dz,NUCA[0][1]+dy,NUCA[0][2]),)+NUCA[1:]
b0=dict(hx=.35,hy=16.1,lean=5,cyaw=-14,cpit=12,crol=9,side=4,boca=-.4,sobr=-.5,aberto=.75)
fim=dict(pLx=3.6,pLz=1.4)
K=[(0,0,pose(QUA,QUA,hx=-.5,hroll=3,side=-3,cyaw=-6,boca=.15)),
(1.5,.42,pose(QUA,QUA,hx=-.2,hyaw=8,twist=14,cyaw=46,cpit=2,hroll=2,side=-2,boca=0)),
(2.4,.8,pose(QUA,TESTA,hx=.7,hyaw=12,twist=14,lean=8,cyaw=44,cpit=4,hz=.3,boca=0,sobr=.4)),
(3.75,.9,pose(QUA,TESTA,hx=-.7,hyaw=-12,twist=-16,lean=8,cyaw=-44,cpit=3,hz=.3,boca=0,sobr=.4)),
(5.05,.85,pose(CAIDO,CAIDO,hx=-.4,hy=15.95,lean=12,cyaw=-4,cpit=19,shL=-.45,shR=-.45,hroll=2,side=-2,boca=-.7,sobr=-.8,aberto=.55)),
(6.3,.62,pose(CAIDO,LADO,**{**b0,'cpit':14,'crol':5})),(6.72,.55,pose(CAIDO,NC(0,0),**b0))]
for i in range(4): K.append((7.42+.15*i,.13,pose(CAIDO,NC(.55 if i%2==0 else 0,1 if i%2==0 else 0),**b0)))
K+=[(8.25,.42,pose(CAIDO,LADO,**{**b0,'cyaw':10,'cpit':4,'sobr':.4,'aberto':1.1,'boca':0})),(8.5,.55,pose(SUSTO,PEITO,hx=-.1,hy=16.35,hyaw=8,twist=10,lean=-5,cyaw=46,cpit=-4,shL=.35,shR=.3,boca=.05,sobr=1,aberto=1.25)),
(9.15,.65,pose(ACE1,QUA,hx=1.5,hy=16.2,hyaw=12,twist=6,lean=2,side=5,cyaw=42,cpit=-4,shL=.3,boca=1,sobr=.7,**fim))]
t=9.8
for i in range(5):
    K.append((t,.26,pose(ACE2 if i%2==0 else ACE1,QUA,hx=1.5+(-.18 if i%2 else .05),hy=16.2+(.1 if i%2 else 0),hyaw=12,twist=6,lean=2,side=5-(3 if i%2==0 else 0),cyaw=42,cpit=-4,crol=(-4 if i%2==0 else 3),shL=.3,boca=1,sobr=.7,**fim))); t+=.28
K+=[(11.4,.7,pose(ABERTO,ABERTO,hx=.9,hy=15.95,hyaw=8,twist=8,lean=7,cyaw=34,cpit=4,boca=1,sobr=.5,**fim)),
(12.5,.65,pose(CONV,PEITO,hx=.8,hy=15.7,hyaw=6,twist=4,lean=16,cyaw=28,cpit=13,boca=1,sobr=.4,aberto=.6,**fim)),
(13.5,.75,pose(SOL,QUA,hx=1.1,hy=16.1,hyaw=8,twist=6,lean=0,side=2,cyaw=32,cpit=-1,boca=.9,sobr=.4,**fim))]
DUR=15.0; N=int(DUR*F); T=np.arange(N)/F
v3=lambda a,l:[a+l+x for x in 'xyz']
GR={'pelve':['hx','hy','hz','hyaw','hroll','hpit'],'tronco':['lean','side','twist'],'ombro':['shL','shR'],'cabeca':['cyaw','cpit','crol'],'mao':v3('m','L')+v3('m','R'),'cotov':v3('c','L')+v3('c','R'),'palma':v3('n','L')+v3('n','R')+v3('d','L')+v3('d','R')+['curL','curR'],'rosto':['aberto','boca','sobr'],'pe':['pLx','pLz','pRx','pRz']}
def via(p,a,s,cs):
    # troca longa de lugar: a mão contorna o corpo por fora e pela frente
    B=np.zeros((len(s),len(cs)))
    for l,sg in(('L',1),('R',-1)):
        if 'm'+l+'x' in cs:
            i=IX['m'+l+'x']; d=np.linalg.norm(p[i:i+3]-a[i:i+3]); k=cs.index('m'+l+'x'); q=np.clip((d-4)/6,0,1); B[:,k:k+3]=np.sin(np.pi*s)[:,None]*np.array([sg*1.1,-.3,2.7])*q
        if 'c'+l+'x' in cs:   # no caminho o cotovelo cai: dobra primeiro, sobe depois
            i=IX['m'+l+'x']; d=np.linalg.norm(p[i:i+3]-a[i:i+3]); k=cs.index('c'+l+'x'); q=np.clip((d-4)/6,0,1); B[:,k:k+3]=np.sin(np.pi*s)[:,None]*np.array([sg*.1,-1.5,-.5])*q
    return B
def mola(x,f,z):
    w=2*np.pi*f; y=np.zeros_like(x); y[0]=x[0]; v=np.zeros(x.shape[1]); dt=1/F
    for i in range(1,len(x)): v+=dt*(w*w*(x[i]-y[i-1])-2*z*w*v); y[i]=y[i-1]+dt*v
    return y
ruido=lambda fs,am,fa:sum(a*np.sin(2*np.pi*f*T+p) for f,a,p in zip(fs,am,fa))
atraso=lambda x,d:np.interp(T-d,T,x)
def humano():
    S=np.zeros((N,len(CH)))
    atr=dict(pelve=-.10,tronco=-.07,ombro=-.05,cabeca=-.14,mao=-.02,cotov=-.07,palma=.03,rosto=-.10,pe=0); mol=dict(pelve=(2.6,.95),tronco=(3.0,.85),ombro=(3.2,.8),cabeca=(4.0,.82),mao=(3.9,.72),cotov=(3.6,.85),palma=(3.2,.7),rosto=(6,.9)); ant=dict(pelve=.16,tronco=.13,ombro=.1,cabeca=.05,mao=.06,cotov=0,palma=0,rosto=0,pe=0)
    for g,cs in GR.items():
        ix=[IX[c] for c in cs]; X=np.repeat(K[0][2][None,ix],N,0)
        for (t0,d,p),(_,_,a) in zip(K[1:],K):
            D=(p-a)[ix]; rap=d<.3; dd=d*(1 if rap else 1.12); u=np.clip((T-t0-atr[g]*(.45 if rap else 1))/dd,0,1); s=betainc(2.3,3.3,u); X=X+s[:,None]*D+via(p,a,s,cs)
            if not rap and ant[g]: w=.26; q=np.clip((T-(t0+atr[g]-w*.8))/w,0,1); X=X-(np.sin(np.pi*q)**2)[:,None]*D*ant[g]
            if not rap and g in('pelve','tronco','cabeca'): q=np.maximum(0,T-t0-dd); X=X+(.055*(1-np.exp(-q/.9))*np.exp(-q/3.5))[:,None]*D
        S[:,ix]=mola(X,*mol[g]) if g in mol else X
    c=lambda n:S[:,IX[n]]
    ch=[IX[x] for g in('pelve','tronco','cabeca') for x in GR[g]]+[IX[x] for x in GR['mao']]; sc=np.array([1]*(len(ch)-6)+[.2]*6); v=np.linalg.norm(np.gradient(S[:,ch]*sc,1/F,axis=0),axis=1); k=np.ones(F//2)/(F//2); rep=1/(1+(np.convolve(v,k,'same')/2.)**2)
    fr=.27+.05*np.sin(2*np.pi*.05*T); ph=2*np.pi*np.cumsum(fr)/F; ph=ph+.35*np.sin(ph); br=.5-.5*np.cos(ph); sus=np.exp(-((T-5.0)/.32)**2)-.7*np.exp(-((T-5.75)/.45)**2)
    S[:,IX['lean']]+=r_(-1.5)*(br-.5)+r_(-6)*sus
    for l in 'LR': S[:,IX['sh'+l]]+=.20*(br-.5)+.5*sus
    w=ruido((.105,.17,.27),(1,.55,.22),(.4,2.1,1.2)); S[:,IX['hx']]+=.42*w*(.35+.65*rep); S[:,IX['hroll']]+=r_(2.3)*w*rep; S[:,IX['side']]-=r_(2.9)*atraso(w,.12)*rep; S[:,IX['hy']]-=.10*np.abs(w)*rep; S[:,IX['hyaw']]+=r_(1.8)*atraso(w,.2)*rep
    n1=ruido((.21,.34,.57),(1,.6,.28),(0,1.7,3.9)); n2=ruido((.18,.41,.63),(1,.5,.25),(2.2,.6,5)); S[:,IX['cyaw']]+=r_(2.4)*n1*rep; S[:,IX['cpit']]+=r_(1.5)*n2*rep; S[:,IX['twist']]+=r_(1.)*atraso(n1,.18)*rep
    ax=np.gradient(np.gradient(c('hx')+4*c('twist'),1/F),1/F)
    for l,s in(('L',1),('R',-1)):
        pend=np.clip((-c('m'+l+'y')-5)/3,0,1); b=mola((-ax[:,None]*.03),1.05,.28)[:,0]; S[:,IX['m'+l+'x']]+=np.clip(b,-.8,.8)*pend; S[:,IX['m'+l+'z']]+=.2*n2*pend*rep
        for a in 'xyz': S[:,IX['d'+l+a]]-=np.clip(np.gradient(gf(c('m'+l+a),4),1/F)*.012,-.35,.35)   # dedos arrastam
        e=np.clip((c('m'+l+'y')+2)/6,0,1.2); S[:,IX['sh'+l]]+=.42*e; S[:,IX['side']]+=s*r_(3)*e
    S[:,IX['hz']]-=5.2*.42*np.sin(c('lean')); S[:,IX['hx']]-=.05*((c('mLx')+c('mRx'))-(K[0][2][IX['mLx']]+K[0][2][IX['mRx']]))
    return S
def ik(alvo,om,polo,l1,l2,dmin=3.1):
    v=alvo-om; n=np.linalg.norm(v); d=np.clip(n,dmin,(l1+l2)*.985); u=v/(n+1e-9); p=polo-(polo@u)*u; p=un(p); x=(l1*l1-l2*l2+d*d)/(2*d); h=np.sqrt(max(0,l1*l1-x*x)); return om+u*x+p*h, om+u*d
U=lambda X:X/(np.linalg.norm(X,axis=1,keepdims=True)+1e-9)
def esqueleto(S,off=None,offc=None,st=1):
    Q=[]; lift={}; fr=F/st
    for l in 'LR':
        vv=np.hypot(np.gradient(S[:,IX['p'+l+'x']]),np.gradient(S[:,IX['p'+l+'z']]))*fr; tot=max(1e-6,vv.max()); lift[l]=1.1*(vv/tot)**1.4 if tot>.5 else 0*vv
    for i,s in enumerate(S):
        g=lambda c:s[IX[c]]
        h=np.array([g('hx'),g('hy'),g('hz')]); Rh=Ry(g('hyaw'))@Rz(g('hroll'))@Rx(g('hpit')); Rm=Ry(g('hyaw')+g('twist')*.5)@Rz(g('hroll')*.5+g('side')*.5)@Rx(g('lean')*.5); Rc=Ry(g('hyaw')+g('twist'))@Rz(g('hroll')*.3+g('side'))@Rx(g('lean'))
        m=h+Rm@[0,TR*.5,0]; c=m+Rc@[0,TR*.5,0]; nk=c+Rc@[0,1.0,.1]; Rk=Ry(g('cyaw'))@Rz(g('crol')+g('side')*.3)@Rx(g('cpit')); hd=nk+Rk@[0,2.75,.3]
        q=dict(h=h,Rh=Rh,m=m,Rm=Rm,c=c,Rc=Rc,nk=nk,hd=hd,Rk=Rk,rosto=(g('aberto'),g('boca'),g('sobr')))
        for l,sg in(('L',1),('R',-1)):
            j=h+Rh@[sg*1.3,-1.2,0]; ft=np.array([g('p'+l+'x'),1.2+lift[l][i],g('p'+l+'z')]); jo,ft=ik(ft,j,Rh@np.array([sg*.35,0,1.]),CO,PE); q['p'+l]=dict(j=j,jo=jo,f=ft,lift=lift[l][i])
        Q.append(q)
    c_=np.array([q['c'] for q in Q]); RC=np.array([q['Rc'] for q in Q]); w=lambda V:np.einsum('nij,nj->ni',RC,V); g3=lambda a,l:S[:,IX[a+l+'x']:IX[a+l+'x']+3]
    for l,sg in(('L',1),('R',-1)):
        z=np.zeros(len(S)); O=c_+w(np.stack([z+sg*OM,S[:,IX['sh'+l]]-.72,z],1)); A=c_+w(g3('m',l)); PO=U(w(g3('c',l)))
        if off is not None: A=A+off[l]
        if offc is not None: PO=U(PO+offc[l])
        u=U(A-O); per=PO-(PO*u).sum(1,keepdims=True)*u; per=U(gf(U(per)*np.minimum(1,np.linalg.norm(per,axis=1,keepdims=True)/.35),.085*fr,axis=0))  # o cotovelo gira em volta do eixo, sem pular
        D=U(gf(U(w(g3('d',l))),.03*fr,axis=0)); NN=U(w(g3('n',l))); NN=NN-(NN*D).sum(1,keepdims=True)*D; NN=U(gf(U(NN)*np.minimum(1,np.linalg.norm(NN,axis=1,keepdims=True)/.35),.075*fr,axis=0))
        for i,q in enumerate(Q):
            e,k=ik(A[i],O[i],per[i],BR1,BR2); fo=un(k-e); d=D[i]; a=np.arccos(np.clip(d@fo,-1,1))
            if a>1.15: d=un(fo+un(d-(d@fo)*fo)*np.tan(1.15))   # punho dobra no máximo 65 graus
            n=un(NN[i]-(NN[i]@d)*d); q[l]=dict(o=O[i],e=e,k=k,d=d,n=n,t=-sg*np.cross(d,n),cur=S[i,IX['cur'+l]])
    return Q
