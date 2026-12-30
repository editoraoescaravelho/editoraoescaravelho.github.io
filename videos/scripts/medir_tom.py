#!/usr/bin/env python3
"""Confere na gravação duas regras da docs/DIRECAO_DE_VOZ.md: a voz desce no fim da frase? A velocidade varia?

Uso (de dentro de videos/): python3 scripts/medir_tom.py <id> [...]   (lê public/audio/voz/<id>.mp3 e src/narracao/<id>.json; precisa de librosa)
Cada linha: quantos semitons a última palavra fica abaixo (-) ou acima (+) da frase, letras por segundo, a frase.
  narrador e personagem: conclusão entre -2 e -7. Perto de zero ou positivo, a frase fica no ar. Quase todas abaixo de -8, soa locutor.
Medida de tom erra em voz rouca e em palavra curta: um número solto não condena, o conjunto sim. Não mede interpretação.
"""
import sys,json,re,numpy as np; sys.path.insert(0,'scripts')
from voz_natural import ler,passa
SR=48000
import librosa
def f0(x):
    y=librosa.resample(x,orig_sr=SR,target_sr=16000); f,v,_=librosa.pyin(y,fmin=55,fmax=300,sr=16000,frame_length=1024,hop_length=160,switch_prob=.004,no_trough_prob=.02); return f
for n in sys.argv[1:]:
    j=json.load(open(f'src/narracao/{n}.json')); x=ler(f'public/audio/voz/{n}.mp3'); p=f0(x); P=j['palavras']; med=np.nanmedian(p); fr=[];at=[]
    for w in P:
        at.append(w)
        if re.search(r'[.?!…]"?$',w['t']): fr.append(at); at=[]
    if at: fr.append(at)
    st=lambda a:12*np.log2(a/med); desce=0; linhas=[]
    for f in fr:
        a,b=f[0]['inicio'],f[-1]['fim']; s=p[int(a*100):int(b*100)]; ult=p[int(max(a,f[-1]['inicio']-.02)*100):int(b*100)]
        if np.isnan(ult).all() or len(s)<20: continue
        d=st(np.nanmedian(ult))-st(np.nanmedian(s)); v=sum(len(w['t']) for w in f)/(b-a); desce+=d<-.5; linhas.append((round(float(d),1),round(v,1),' '.join(w['t'] for w in f)))
    v=[l[1] for l in linhas]; faixa=st(np.nanpercentile(p,90))-st(np.nanpercentile(p,10))
    print(f"\n{n}: tom médio {med:.0f} Hz, extensão {faixa:.1f} semitons, {desce}/{len(linhas)} frases terminam descendo, velocidade {min(v)} a {max(v)} letras/s")
    for l in linhas: print('  ',l[0],l[1],l[2][:95])
