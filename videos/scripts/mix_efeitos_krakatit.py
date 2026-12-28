"""Receita dos efeitos do anuncio de Krakatit, sobre o corte da musica (corte.wav, saida de montar_trilha_krakatit.py na pasta atual). Uso: mix_efeitos_krakatit.py 1.3 1.7 -> previa.wav, musica.wav e efeitos.wav (as duas partes separadas, para scripts/mixar_anuncio_krakatit.py somar a voz). T = segundo real da palavra explode (voz + respiro)."""
import numpy as np,soundfile as sf,librosa,sys
from scipy.signal import butter,sosfilt
import os
SR=48000;A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','audio','sfx','');T=4.97
mu,_=sf.read('corte.wav');mu=mu.T.copy()*.8
fx=np.zeros_like(mu)
def carrega(f,at=0,ate=None):
    y,_=librosa.load(A+f,sr=SR);y=y[int(at*SR):int(ate*SR) if ate else None].copy();k=int(.003*SR);y[:k]*=np.linspace(0,1,k);l=min(len(y),int(.03*SR));y[-l:]*=np.linspace(1,0,l);return y
def poe(y,t,pico):
    y=y/np.abs(y).max()*10**(pico/20);i=int(t*SR);n=min(len(y),fx.shape[1]-i);fx[:,i:i+n]+=y[:n]
r,_=librosa.load(A+'doc/relogio.ogg',sr=SR);on=librosa.onset.onset_detect(y=r,sr=SR,units='time',backtrack=True);print('relogio',round(len(r)/SR,2),np.round(on,2)[:24])
if len(sys.argv)>1:
    a,b=map(float,sys.argv[1:3]);V=.58  # relogio de bolso tocado mais devagar = relogio de parede
    len_=lambda y:np.interp(np.arange(0,len(y)-1,V),np.arange(len(y)),y)
    corpo=carrega('anuncio/tique-corpo.ogg');corpo=corpo/np.abs(corpo).max()
    def bat(i,gr):
        y=len_(carrega('doc/relogio.ogg',i-.012,i+.15));y=y/np.abs(y).max();y[:len(corpo)]+=.45*corpo*gr;return y
    tique,taque=bat(a,1),bat(b,.7)
    B=.7885;t=.17-.17+.0
    # um tique por compasso da valsa e o taque no meio; apertam antes do golpe
    ts=[.405+k*B/2 for k in range(-1,11)]
    for k,t in enumerate(ts):
        if t<T-.42: poe(tique if k%2==0 else taque,t,-7.5+min(4,k*.4))
    # explosao: abre 40 ms antes da orquestra, com cauda grave
    lp=butter(2,160,'low',fs=SR,output='sos')
    c=carrega('sfx/x'.replace('sfx/x','anuncio/cannon_02.ogg'));poe(c,T-.04,-1.5);poe(carrega('anuncio/bang_06.ogg'),T-.03,-4)
    tr=carrega('anuncio/sfx100v2_thunder_01.ogg',.85,4.6);poe(tr,T,-2.5);g=sosfilt(lp,tr);poe(g,T+.02,-6)
    poe(carrega('anuncio/bfh1_glass_breaking_06.ogg'),T+.02,-5);poe(carrega('anuncio/bfh1_glass_falling_02.ogg'),T+.6,-10);poe(carrega('anuncio/bfh1_glass_falling_04.ogg'),T+1.1,-13)  # o pote pousa no tempo da imagem: ver mixar_anuncio_krakatit.py
    # a orquestra cede espaco por um instante
    n=mu.shape[1];tt=np.arange(n)/SR;d=np.interp(tt,[T-.06,T-.02,T+.25,T+.8],[0,-5,-3,0]);mu*=10**(d/20)
    sf.write('musica.wav',mu.T,SR,subtype='FLOAT');sf.write('efeitos.wav',fx.T,SR,subtype='FLOAT')
    x=mu+fx;lim=.89;e=np.abs(x).max(0);w=int(.004*SR);e=np.maximum.reduceat(e,np.arange(0,n,w)).repeat(w)[:n];gan=np.minimum(1,lim/np.maximum(e,1e-6));k=np.hanning(2*w+1);k/=k.sum();gan=np.minimum(gan,np.convolve(gan,k,'same'));x*=gan;x=np.clip(x,-lim,lim)
    sf.write('previa.wav',x.T,SR)
    h=int(.1*SR);db=lambda z,t:20*np.log10(np.sqrt((z[:,int(t*SR):int(t*SR)+h]**2).mean())+1e-5)
    print('t   musica efeitos');[print(f'{t:4.1f} {db(mu,t):6.1f} {db(fx,t):6.1f}') for t in (0,.4,.8,1.2,2,2.8,3.6,3.9,4.66,4.8,5,5.3,5.8,6.5,7.8)]
