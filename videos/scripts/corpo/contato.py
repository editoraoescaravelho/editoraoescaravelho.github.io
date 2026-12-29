import sys,time,pickle,subprocess
from movimento import *; from corpo import *
def contato(S,its=5):
    # mão e braço nunca atravessam o corpo: empurra para a superfície
    of={l:np.zeros((N,3)) for l in 'LR'}; oc={l:np.zeros((N,3)) for l in 'LR'}; st=4
    for it in range(its):
        Q=esqueleto(S[::st],{l:of[l][::st] for l in 'LR'},{l:oc[l][::st] for l in 'LR'},st); pior=0
        A={l:np.zeros((len(Q),3)) for l in 'LR'}; E_={l:np.zeros((len(Q),3)) for l in 'LR'}
        for i,q in enumerate(Q):
            P=monta(q); g=P[:,1]
            for l,gm,gp in(('L',3,4),('R',5,6)):
                LL=np.where(np.isin(g,[0,1,2,7,8,9,12]))[0]; a=q[l]
                for pt,r,w,al in((a['k']+a['d']*1.0,.40,1.,A),(a['k']+a['d']*2.2,.24,.8,A),(a['k'],.52,.9,A),((a['k']+a['e'])/2,.72,.8,A),(a['e'],.62,.35,E_)):
                    d,n=dist(P,LL,*pt)
                    if d<r:
                        if r-d>pior: pior=r-d; onde=(l,i*st/F,r)
                        al[l][i]+=n*(r-d)*w*.6
        t=np.arange(len(Q))*st
        for l in 'LR':
            for k in range(3): of[l][:,k]+=np.interp(np.arange(N),t,A[l][:,k]); oc[l][:,k]+=np.interp(np.arange(N),t,E_[l][:,k])
        if it<its-1:
            for l in 'LR': of[l]=gf(of[l],5,axis=0); oc[l]=gf(oc[l],8,axis=0)
        print('contato',it,'pior invasão %.2f'%pior,onde)
    for l in 'LR': of[l]=gf(of[l],3,axis=0)
    return of,oc
if __name__=='__main__':
    S=humano(); of,oc=contato(S,8); Q=esqueleto(S[::5],{l:of[l][::5] for l in 'LR'},{l:oc[l][::5] for l in 'LR'},5); pickle.dump(Q,open('q.pkl','wb')); print(len(Q),'quadros')
