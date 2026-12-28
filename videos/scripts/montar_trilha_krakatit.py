#!/usr/bin/env python3
"""Corta a gemini-25 (valsa de espionagem) no tempo do anúncio de Krakatit.
Uso: montar_trilha.py musica.mp3 saida.wav --explode 4.7 --fim 28.0 [--acorde 1.6]
--explode: segundo em que a voz diz "explode" (o golpe da orquestra cai aqui)
--fim: duração do vídeo; --acorde: quantos segundos antes do fim cai o acorde final."""
import argparse,numpy as np,librosa,soundfile as sf
a=argparse.ArgumentParser();a.add_argument('mus');a.add_argument('sai');a.add_argument('--explode',type=float,default=4.7);a.add_argument('--fim',type=float,default=28.0);a.add_argument('--acorde',type=float,default=1.6);A=a.parse_args()
SR=48000;y,_=librosa.load(A.mus,sr=SR,mono=False);m=librosa.resample(y.mean(0),orig_sr=SR,target_sr=22050)
GOLPE,ACORDE,FIM_TIQUE,B=27.02,59.78,24.45,.7885          # medidos na faixa
C=librosa.feature.chroma_cqt(y=m,sr=22050,hop_length=512);R=librosa.feature.rms(y=m,hop_length=512)[0];f=lambda t:int(t*22050/512)
falta=(ACORDE-GOLPE)-(A.fim-A.acorde-A.explode)           # quanto tirar do meio
n=round(falta/B);resto=falta-n*B
def custo(p,q):
    s=0
    for u,v,w in((-B,0,1.),(0,B,1.)):
        X,Y=C[:,f(p+u):f(p+v)],C[:,f(q+u):f(q+v)];k=min(X.shape[1],Y.shape[1]);s+=w*np.mean(1-(X[:,:k]*Y[:,:k]).sum(0)/(np.linalg.norm(X[:,:k],axis=0)*np.linalg.norm(Y[:,:k],axis=0)+1e-6))
    return s+.02*abs(20*np.log10((R[f(q):f(q+B)].mean()+1e-6)/(R[f(p-B):f(p)].mean()+1e-6)))
c=[(custo(30.24+i*B,30.24+i*B+n*B),30.24+i*B) for i in range(1,32) if 30.24+i*B+n*B<56.5] if n>0 else []
o=np.zeros((2,int(A.fim*SR)))
def poe(s,e,t,fi=.008,fo=.03,g=1):
    i=int(t*SR);x=y[:,int(s*SR):int(e*SR)].copy()*g
    if i<0:x=x[:,-i:];i=0
    k,l=int(fi*SR),int(fo*SR);x[:,:k]*=np.sin(np.linspace(0,np.pi/2,k));x[:,-l:]*=np.cos(np.linspace(0,np.pi/2,l));j=min(x.shape[1],o.shape[1]-i);o[:,i:i+j]+=x[:,:j]
sil=.42;ini=FIM_TIQUE-(A.explode-sil);ini=.17+round((ini-.17)/B)*B;poe(ini,FIM_TIQUE+.12,max(0,A.explode-sil-(FIM_TIQUE-ini)),fo=.18)
if c:
    _,p=min(c);q=p+n*B;x=.02;poe(GOLPE-.03,p+x,A.explode-.03,.004,2*x);poe(q-x,62.5,A.explode+(p-GOLPE)-x,2*x,.4)
    print(f'tique {ini:.2f}s | golpe em {A.explode:.2f}s | emenda em {A.explode+p-GOLPE:.2f}s ({p:.2f} -> {q:.2f}, {n} compassos, custo {min(c)[0]:.2f}) | acorde final em {A.explode+(p-GOLPE)+(ACORDE-q):.2f}s (sobra {resto:+.2f}s)')
else: poe(GOLPE-.03,62.5,A.explode-.03,.004,.4)
k=int(.25*SR);o[:,-k:]*=np.linspace(1,0,k);sf.write(A.sai,(o*.9/max(.9,np.abs(o).max())).T,SR,subtype='PCM_24')
