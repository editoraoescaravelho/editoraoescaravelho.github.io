"""Gera o movimento, confere as poses e desenha.
  python3 exemplo.py conferir            -> calcula o movimento e lista as poses que o limitador recusa
  python3 exemplo.py quadro 2.5 9.8      -> PNG com fundo transparente nesses segundos
  python3 exemplo.py sequencia 0 120     -> PNGs transparentes dos quadros 0 a 119 (24 por segundo), prontos para o Remotion
"""
import sys,os,pickle,numpy as np
from movimento import *; from corpo import *
from contato import contato
import limites_corpo as L
FPS=24; AQ='movimento.pkl'
def calcula():
    S=humano(); of,oc=contato(S,8); st=F//FPS
    Q=esqueleto(S[::st],{l:of[l][::st] for l in 'LR'},{l:oc[l][::st] for l in 'LR'},st); pickle.dump(Q,open(AQ,'wb')); return Q
def ossos(q):
    p=dict(pelve=q['h'],coluna=q['m'],pescoco=q['nk'],olhar=q['Rk']@np.array([0,0,1.]),topo=q['Rk']@np.array([0,1.,0]))
    for l,s in(('L','_e'),('R','_d')): p['ombro'+s],p['cotovelo'+s],p['punho'+s]=q[l]['o'],q[l]['e'],q[l]['k']; p['quadril'+s],p['joelho'+s],p['tornozelo'+s]=q['p'+l]['j'],q['p'+l]['jo'],q['p'+l]['f']
    return p
def png(q,nome):
    from PIL import Image
    o,ID,Z=desenha(q,0,2); A=(ID>=0).astype(np.float32); h,w=A.shape; d=lambda X:X.reshape(h//2,2,w//2,2,-1).mean((1,3)); a=d(A); rgb=d(o*A[...,None])/np.maximum(a,1e-3)
    Image.fromarray((np.concatenate([rgb.clip(0,1),a],2)*255+.5).astype(np.uint8),'RGBA').save(nome)
if __name__=='__main__':
    if len(sys.argv)<2: sys.exit(__doc__)
    Q=pickle.load(open(AQ,'rb')) if os.path.exists(AQ) and sys.argv[1]!='conferir' else calcula()
    if sys.argv[1]=='conferir':
        n=0
        for i,q in enumerate(Q):
            r=L.avaliar(ossos(q))
            if r: n+=1; print('%.2f s:'%(i/FPS),r)
        print(len(Q),'quadros,',n,'com aviso')
    elif sys.argv[1]=='quadro':
        for t in sys.argv[2:]: png(Q[int(float(t)*FPS)],f'quadro-{t}.png')
    else:
        os.makedirs('quadros',exist_ok=True)
        for i in range(int(sys.argv[2]),min(int(sys.argv[3]),len(Q))): png(Q[i],f'quadros/{i:04d}.png')
