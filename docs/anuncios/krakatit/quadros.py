import cairocffi as C, numpy as np, cv2, math, random
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
R='/home/claude/editora-o-escaravelho/'
for n in('CormorantGaramond-normal-latin','EBGaramond-italic-latin','EBGaramond-normal-latin'):
    f=TTFont(R+f'videos/public/fontes/{n}.woff2');f.flavor=None;f.save(n+'.ttf')
W,H=1080,1920
h=lambda s:tuple(int(s[i:i+2],16)/255 for i in(0,2,4))
CR,NV,OR,BL,BD,CB,PU,BK=map(h,('F8EEE3','0F212B','EE8A58','B8C6E6','9DB0D4','5F6B8A','433F55','150F0C'))
cap=C.ImageSurface.create_from_png if 0 else None
def new(bg):
    s=C.ImageSurface(C.FORMAT_ARGB32,W,H);c=C.Context(s);c.set_source_rgb(*bg);c.paint();return s,c
def poly(c,p,col,a=1):
    c.move_to(*p[0]);[c.line_to(*q) for q in p[1:]];c.close_path();c.set_source_rgba(*col,a);c.fill()
def circ(c,x,y,r,col,a=1):
    c.arc(x,y,r,0,7);c.set_source_rgba(*col,a);c.fill()
def grain(c,path,col,n,dens,seed=1,a=.55):
    """pontilhado da capa: dens(x,y)->0..1"""
    rnd=random.Random(seed);c.save();path(c);c.clip();c.set_source_rgba(*col,a);x0,y0,x1,y1=c.clip_extents()
    for _ in range(n):
        x,y=rnd.uniform(x0,x1),rnd.uniform(y0,y1)
        if rnd.random()<dens(x,y): c.arc(x,y,rnd.choice((.9,1.2,1.7,2.3)),0,7);c.fill()
    c.restore()
def pth(p):
    def f(c):
        c.move_to(*p[0]);[c.line_to(*q) for q in p[1:]];c.close_path()
    return f
def plinth(c,y,w=300,t=0):
    x=540
    for a,b,hh in((w,w,56),(w+62,w+62,66),(w+14,w+14,46),(w-10,w-10,900)):
        k=34*a/400
        poly(c,[(x-a,y+k),(x,y),(x,y+hh+0),(x-a,y+hh+k)],BK);poly(c,[(x+a,y+k),(x,y),(x,y+hh),(x+a,y+hh+k)],PU)
        q=[(x+a,y+k),(x,y),(x,y+hh),(x+a,y+hh+k)]
        grain(c,pth(q),CB,int(a*hh/30),lambda X,Y:.7,int(y),.5)
        q=[(x-a,y+k),(x,y),(x,y+hh),(x-a,y+hh+k)]
        grain(c,pth(q),PU,int(a*hh/40),lambda X,Y:.7,int(y)+1,.8)
        c.set_source_rgba(*BD,.55);c.set_line_width(2.5);c.move_to(x-a,y+k);c.line_to(x,y);c.line_to(x+a,y+k);c.stroke()
        y+=hh
def pile(c,x,y,s=1):
    P=[(-150,14),(-96,-18),(-52,-52),(-14,-92),(20,-78),(58,-40),(104,-14),(150,14),(0,30)]
    P=[(x+a*s,y+b*s) for a,b in P];poly(c,P,BL)
    poly(c,[P[3],P[4],P[5],P[6],P[7],P[8]],CR);poly(c,[P[2],P[3],P[8]],BD);poly(c,[P[4],P[5],(x+30*s,y+4*s)],BL)
    r=random.Random(4)
    for _ in range(38):
        a=r.uniform(-230,230)*s;circ(c,x+a,y+(16+abs(a)*.075/s*1+r.uniform(-4,8))*1,r.uniform(1.5,4.5),CR)
def clock(c,x,y,r,crack=False):
    circ(c,x,y,r,NV);grain(c,lambda c:c.arc(x,y,r,0,7),CB,9000,lambda X,Y:max(0,(math.hypot(X-x,Y-y)/r-.62))*1.1,3,.5)
    c.set_source_rgb(*CR);c.set_line_width(3);c.arc(x,y,r-26,0,7);c.stroke()
    for i in range(60):
        a=i*math.pi/30;l=58 if i%5==0 else 18
        c.set_line_width(11 if i%5==0 else 3);c.set_source_rgb(*(CR if i%5==0 else BD))
        c.move_to(x+math.sin(a)*(r-44),y-math.cos(a)*(r-44));c.line_to(x+math.sin(a)*(r-44-l),y-math.cos(a)*(r-44-l));c.stroke()
def hand(c,x,y,ang,L,w,col,tail=60):
    c.save();c.translate(x,y);c.rotate(ang);poly(c,[(0,-L),(w,-L*.18),(w*.6,tail),(-w*.6,tail),(-w,-L*.18)],col)
    poly(c,[(0,-L),(w,-L*.18),(w*.6,tail),(0,tail)],tuple(v*.82 for v in col));c.restore()
SKY=[(0,120),(0,60),(60,18),(120,60),(120,86),(170,86),(170,40),(196,40),(196,-10),(214,-88),(232,-10),(232,30),(268,30),(268,-20),(290,-110),(312,-20),(312,44),(380,44),(380,20),(430,-24),(480,20),(480,52),(530,52),(530,-30),(520,-40),(548,-60),(548,-128),(560,-214),(572,-128),(572,-60),(600,-40),(590,-30),(590,46),(640,46),(640,-46),(652,-56),(664,-150),(676,-56),(688,-46),(688,40),(760,40),(800,2),(840,40),(840,64),(900,64),(900,0),(930,-40),(960,0),(960,70),(1020,70),(1050,40),(1080,66),(1080,120)]
def flask_img():
    im=Image.open(R+'capas/10-krakatit.jpg').convert('RGB');k=im.width/1568
    o=[(784,510),(845,582),(880,750),(832,798),(832,820),(920,832),(918,850),(890,868),(878,868),(878,1076),(1103,1405),(1025,1866),(784,1836),(546,1868),(466,1405),(691,1076),(691,868),(676,868),(650,850),(650,832),(738,820),(738,798),(690,750),(725,582)]
    m=Image.new('L',im.size);ImageDraw.Draw(m).polygon([(a*k,b*k) for a,b in o],fill=255)
    im.putalpha(m);return im.crop((int(462*k),int(508*k),int(1107*k),int(1870*k)))
def pil(s):
    a=np.ndarray((H,W,4),np.uint8,bytes(s.get_data()));return Image.fromarray(a[...,[2,1,0]].copy())
def F(n,sz,wt=None):
    f=ImageFont.truetype(n+'.ttf',sz)
    if wt:
        try:f.set_variation_by_axes([wt])
        except Exception as e:print(e)
    return f
def legenda(im,linhas,y,cor,dest,sz=104):
    d=ImageDraw.Draw(im);f=F('CormorantGaramond-normal-latin',sz,700);t=lambda c:tuple(int(v*255) for v in c)
    for l in linhas:
        ps=l.split(' ');sp=d.textlength(' ',f);w=sum(d.textlength(p.strip('*'),f) for p in ps)+sp*(len(ps)-1);x=540-w/2
        for p in ps:
            d.text((x,y),p.strip('*'),font=f,fill=t(dest if '*' in p else cor));x+=d.textlength(p.strip('*'),f)+sp
        y+=int(sz*1.0)
    return im
def shards(c,seed,x,y,r0,r1,n,smin,smax,cols):
    r=random.Random(seed)
    for _ in range(n):
        a=r.uniform(0,6.283);d=r.uniform(r0,r1);X,Y=x+math.cos(a)*d,y+math.sin(a)*d*1.12;s=r.uniform(smin,smax)*(0.5+d/r1)
        b=a+r.uniform(-.35,.35)
        if 90<Y<790 and 60<X<1010: continue
        u=(math.cos(b),math.sin(b));v=(-u[1],u[0]);w=r.uniform(.22,.5)
        A,B=(X+u[0]*s,Y+u[1]*s),(X-u[0]*s*.7,Y-u[1]*s*.7);M1=(X+v[0]*s*w,Y+v[1]*s*w);M2=(X-v[0]*s*w*.7,Y-v[1]*s*w*.7)
        c1,c2=r.sample(cols,2);poly(c,[A,M1,B],c1);poly(c,[A,M2,B],c2)
# 1 -------- relógio aponta para o pó
s,c=new(CR);clock(c,540,860,430);plinth(c,1492,330)
pile(c,540,1500,1.15)
hand(c,540,860,math.radians(315),250,24,CR);hand(c,540,860,math.radians(180),520,17,OR,90);circ(c,540,860,26,OR);circ(c,540,860,10,NV)
legenda(pil(s),['Toda *terça* e toda *sexta,*'],262,NV,h('D2602F'),100).save('q1.png')
# 2 -------- explode sozinho
s,c=new(NV)
for i,(aa,w,col) in enumerate([(-150,13,OR),(-121,7,h('D2602F')),(-90,22,OR),(-57,6,h('F3A67C')),(-36,12,OR),(-172,5,h('F3A67C')),(-10,5,h('D2602F'))]):
    a1,a2=math.radians(aa-w),math.radians(aa+w);p=[(540,1470),(540+2600*math.cos(a1),1470+2600*math.sin(a1)),(540+2600*math.cos(a2),1470+2600*math.sin(a2))]
    poly(c,p,col);grain(c,pth(p),h('C9602F'),26000,lambda X,Y:max(0,min(.8,(math.hypot(X-540,Y-1470)-250)/1500)),i,.5)
shards(c,7,540,1180,260,1050,64,46,120,[CR,BL,BD,CB,CR])
c.save();c.translate(690,1010);c.rotate(.33);hand(c,0,0,math.radians(195),300,17,CR,70);c.restore()
circ(c,540,1470,120,CR);poly(c,[(540,1180),(600,1420),(850,1400),(630,1500),(540,1560),(450,1500),(230,1390),(480,1420)],CR)
plinth(c,1492,330)
legenda(pil(s),['*explode*','*sozinho.*'],300,CR,NV,168).save('q2.png')
# 3 -------- pote sobre Praga
s,c=new(CR);circ(c,540,960,400,NV);grain(c,lambda c:c.arc(540,960,400,0,7),CB,8000,lambda X,Y:max(0,(math.hypot(X-540,Y-960)/400-.62))*1.1,3,.5)
def pote(c,x,y,k,shift=0):
    q=lambda L:[(x+a*k,y+b*k) for a,b in L]
    poly(c,q([(-120,-170),(-205,-20),(-150,190),(0,206),(0,-160)]),CR);poly(c,q([(120,-170),(205,-20),(150,190),(0,206),(0,-160)]),BL)
    poly(c,q([(-205,-20),(-60,10),(-40,200),(-150,190)]),h('E3E4EE'));poly(c,q([(205,-20),(70,14),(48,200),(150,190)]),BD);poly(c,q([(120,-170),(205,-20),(70,14),(52,-164)]),h('CCD6EE'))
    poly(c,q([(-142,-198),(142,-198),(130,-164),(0,-154),(-130,-164)]),h('E3E4EE'));poly(c,q([(0,-198),(142,-198),(130,-164),(0,-154)]),CB)
    poly(c,q([(-118,-206),(-66,-256),(0,-268),(0,-196),(-126,-198)]),CR);poly(c,q([(118,-206),(66,-256),(0,-268),(0,-196),(126,-198)]),BD);poly(c,q([(-24,-268),(0,-316),(24,-268),(0,-262)]),CR);poly(c,q([(0,-316),(24,-268),(0,-262)]),CB)
pote(c,540,910,.98)
# cidade em camadas, partida pela luz
def cidade(c):
    c.set_source_rgb(*NV)
    def casa(x,w,y,rh,col,col2):
        poly(c,[(x,2000),(x,y),(x+w*.5,y-rh),(x+w*.5,2000)],col);poly(c,[(x+w*.5,2000),(x+w*.5,y-rh),(x+w,y),(x+w,2000)],col2)
        if w>60:
            for j in range(3):
                for k in (.2,.66): c.rectangle(x+w*k,y+34+j*74,w*.13,34);c.set_source_rgb(*OR);c.fill()
    def torre(x,w,y,top,col,col2):
        c.rectangle(x,y,w/2,900);c.set_source_rgb(*col);c.fill();c.rectangle(x+w/2,y,w/2,900);c.set_source_rgb(*col2);c.fill()
        poly(c,[(x-6,y),(x+w/2,top),(x+w/2,y)],col);poly(c,[(x+w/2,y),(x+w/2,top),(x+w+6,y)],col2)
        for dx in(-4,w+4): poly(c,[(x+dx-9,y+2),(x+dx,top+(y-top)*.45),(x+dx+9,y+2)],col if dx<0 else col2)
        c.rectangle(x+w*.36,y+36,w*.28,54);c.set_source_rgb(*OR);c.fill()
    A,B=NV,h('2A3247')
    for t in((96,64,1460,1300),(300,58,1420,1240),(376,58,1420,1240),(500,84,1400,1150),(706,60,1440,1265),(880,64,1450,1285)): torre(*t,A,B)
    for q in((-30,150,1560,80),(150,130,1530,90),(262,190,1520,70),(440,210,1500,60),(640,120,1545,90),(770,130,1535,84),(930,170,1560,90)): casa(*q,PU,h('5A5670'))
    for q in((40,170,1690,90),(230,150,1660,80),(400,190,1700,96),(610,170,1665,84),(800,180,1700,90),(-60,110,1720,60),(975,140,1680,70)): casa(*q,A,B)
    grain(c,lambda c:c.rectangle(0,1500,1080,420),CB,7000,lambda X,Y:.45,5,.35)
rach=[(270,1240),(318,1430),(262,1560),(330,1700),(290,1920)];rac2=[(700,1230),(640,1440),(722,1590),(650,1730),(700,1920)]
def esq(p,d): return [(x+d,y) for x,y in p]
pecas=[([(-200,900),(270,900)]+rach+[(-200,1920)],-26,14,-.045),([(270,900),(700,900)]+rac2+rach[::-1],0,44,0.0),([(700,900),(1300,900),(1300,1920)]+rac2[::-1],26,8,.05)]
for p in(rach,rac2):
    q=[(x-44-(i%2)*10,y) for i,(x,y) in enumerate(p)]+[(x+44+(i%2)*10,y) for i,(x,y) in enumerate(p)][::-1];q[0]=(p[0][0],1330);q[-1]=(p[0][0],1330)
    poly(c,q,OR);grain(c,pth(q),h('C9602F'),3000,lambda X,Y:.6,9,.6)
for P,dx,dy,rot in pecas:
    c.save();c.translate(540+dx,1600+dy);c.rotate(rot);c.translate(-540,-1600);pth(P)(c);c.clip();cidade(c);c.restore()
legenda(pil(s),['“Isso *arrebenta*','*Praga* *inteira.”*'],262,NV,h('D2602F'),112).save('q3.png')
# 4 -------- dois rostos, pote no vazio
s,c=new(CR)
prof=[(0,250),(190,262),(300,350),(338,470),(326,560),(338,606),(408,700),(424,736),(402,758),(378,764),(388,788),(406,808),(390,826),(380,834),(398,854),(402,878),(380,900),(376,928),(384,970),(366,1016),(306,1040),(246,1058),(236,1130),(258,1230),(330,1300),(420,1350),(462,1440),(474,1560),(478,1930)]
def face(c,m):
    X=(lambda x:x) if not m else (lambda x:1080-x)
    p=[(X(x),y+250) for x,y in prof];c.move_to(X(0),1920);c.line_to(*p[0])
    for i in range(1,len(p)-1):
        q=((p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);x0,y0=c.get_current_point();b=p[i]
        c.curve_to(x0+(b[0]-x0)*.8,y0+(b[1]-y0)*.8,q[0]+(b[0]-q[0])*.8,q[1]+(b[1]-q[1])*.8,*q)
    c.line_to(X(478),1920);c.close_path()
c.save();c.translate(0,44)
# o pote e' o vazio entre os dois: facetas desenhadas antes dos rostos
poly(c,[(200,820),(540,850),(540,1920),(200,1920)],h('FFFBF5'));poly(c,[(540,850),(880,820),(880,1920),(540,1920)],BL)
poly(c,[(200,820),(540,850),(880,820),(880,770),(200,770)],h('E3E4EE'));poly(c,[(540,850),(880,820),(880,770),(540,770)],CB)
poly(c,[(200,1290),(470,1320),(440,1620),(200,1600)],h('E3E4EE'));poly(c,[(880,1290),(620,1320),(640,1620),(880,1600)],BD)
poly(c,[(400,770),(470,716),(540,700),(540,770)],h('FFFBF5'));poly(c,[(680,770),(610,716),(540,700),(540,770)],BD)
poly(c,[(512,704),(540,640),(568,704),(540,700)],h('E3E4EE'));poly(c,[(540,640),(568,704),(540,700)],CB)
for m,col,g in((0,h('D2602F'),OR),(1,NV,CB)):
    face(c,m);c.set_source_rgb(*col);c.fill();grain(c,lambda c:face(c,m),g,26000,(lambda X,Y:max(0,1-X/420)) if not m else (lambda X,Y:max(0,(X-700)/420)),m+5,.7)
c.restore();legenda(pil(s),['contou para','o *colega* *errado.*'],262,NV,h('D2602F'),112).save('q4.png')
# 5 -------- só ele sabe
s,c=new(NV)
grain(c,lambda c:c.rectangle(0,0,W,H),CB,16000,lambda X,Y:max(0,(Y-300)/2400),2,.45)
p=[(1080,0),(1080,330),(800,905),(280,905),(840,0)];poly(c,[(1010,-20),(1100,-20),(860,900),(220,900)],OR,1);grain(c,pth([(1010,-20),(1100,-20),(860,900),(220,900)]),h('C9602F'),14000,lambda X,Y:max(0,1-Y/900),8,.6)
c.save();c.translate(540,905);c.scale(1,.3);circ(c,0,0,330,CR);c.restore()
poly(c,[(520,905),(556,905),(380,985),(330,975)],NV)
# homenzinho
poly(c,[(512,905),(516,800),(502,740),(516,712),(560,712),(574,742),(562,800),(566,905),(544,905),(539,820),(532,905)],NV);circ(c,538,688,23,NV);poly(c,[(515,690),(516,672),(526,662),(542,659),(556,661),(568,656),(562,672),(562,690)],NV)
def vulto(c,x,y,k,tipo,col,lit):
    q=lambda L:[(x+a*k,y+b*k) for a,b in L]
    body=q([(-190,600),(-176,190),(-110,120),(-50,96),(-48,40),(48,40),(50,96),(110,120),(176,190),(190,600)]);poly(c,body,col);poly(c,q([(-48,40),(-50,96),(-110,120),(-176,190),(-190,600),(-170,600),(-158,200),(-100,136),(-38,108)]),lit)
    c.save();c.translate(x,y);c.scale(k,k*1.18);circ(c,0,0,64,col);c.restore()
    if tipo=='coco': c.save();c.translate(x,y-26*k);c.scale(k,k);c.arc(0,-10,70,math.pi,0);c.close_path();c.set_source_rgb(*col);c.fill();c.restore();poly(c,q([(-108,-34),(108,-34),(96,-20),(-96,-20)]),col);poly(c,q([(-108,-34),(108,-34),(107,-30),(-107,-30)]),lit)
    if tipo=='quepe': poly(c,q([(-96,-92),(0,-122),(96,-92),(74,-44),(-74,-44)]),col);poly(c,q([(-96,-92),(0,-122),(96,-92),(0,-114)]),lit);poly(c,q([(-74,-44),(74,-44),(72,-28),(-72,-28)]),h('B9683F'))
    if tipo=='coroa': poly(c,q([(-66,-40),(-80,-120),(-40,-84),(0,-136),(40,-84),(80,-120),(66,-40)]),OR);poly(c,q([(0,-136),(40,-84),(80,-120),(66,-40),(0,-40)]),h('C9602F'))
vulto(c,170,1450,1.2,'coco',BK,CB);vulto(c,910,1440,1.2,'quepe',BK,CB);vulto(c,540,1580,1.35,'coroa',h('1C1826'),CB)
legenda(pil(s),['Mas só *ele* sabe','como se faz.'],1035,CR,h('F3A67C'),112).save('q5.png')
# 6 -------- livro em 3D
s,c=new(CR);circ(c,540,770,430,NV);grain(c,lambda c:c.arc(540,770,430,0,7),CB,10000,lambda X,Y:max(0,(math.hypot(X-540,Y-770)/430-.62))*1.1,3,.5)
bm=[(-20,1290),(-20,980),(560,690),(700,930)];poly(c,bm,OR);grain(c,pth(bm),h('C9602F'),16000,lambda X,Y:.55,6,.5)
im=np.array(pil(s));cov=cv2.imread(R+'capas/10-krakatit.jpg')[...,::-1];ch,cw=cov.shape[:2]
def warp(img,dst,sh=1.0):
    global im
    hh,ww=img.shape[:2];K=3;M=cv2.getPerspectiveTransform(np.float32([[0,0],[ww,0],[ww,hh],[0,hh]]),np.float32(dst)*K)
    o=cv2.resize(cv2.warpPerspective(img,M,(W*K,H*K),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE),(W,H),interpolation=cv2.INTER_AREA)
    m=np.zeros((H*K,W*K),np.uint8);cv2.fillPoly(m,[np.int32(np.float32(dst)*K)],255);m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA)[...,None]/255.
    im=(im*(1-m)+np.clip(o*sh,0,255)*m).astype(np.uint8)
A,B,D,E_=(330,330),(800,284),(800,1100),(330,1046)
sh=np.zeros((H,W),np.uint8);cv2.fillPoly(sh,[np.int32([(300,1036),(800,1100),(980,1160),(500,1160)])],255);sh=cv2.GaussianBlur(sh,(0,0),26)[...,None]/255*.6;im=(im*(1-sh)+np.array([10,14,18])*sh).astype(np.uint8)
sp=np.zeros((900,80,3),np.uint8);sp[:]=(15,33,43);sp[:,68:]=(28,50,62);warp(sp,[(272,352),(330,330),(330,1046),(272,1020)])
small=cv2.GaussianBlur(cov,(0,0),.9);warp(small,[A,B,D,E_])
g=np.ones((H,W),np.float32);g=np.tile(np.interp(np.arange(W),[330,342,800],[.8,1,1.0]),(H,1))[...,None];mk=np.zeros((H,W),np.uint8);cv2.fillPoly(mk,[np.int32([A,B,D,E_])],255);mk=mk[...,None]/255;im=np.clip(im*(1-mk)+im*g*mk,0,255).astype(np.uint8)
im=Image.fromarray(im);d=ImageDraw.Draw(im)
f=F('EBGaramond-italic-latin',50,500)
for i,l in enumerate(['Tradução direta do tcheco','20 ilustrações']): d.text((540,1390+i*62),l,font=f,fill=(15,33,43),anchor='ma')
legenda(im,['Amostra grátis no *link* *da* *bio*'],1270,NV,h('C4531F'),84)
im.save('q6.png')
fs=[Image.open(f'q{i}.png').resize((540,960),Image.LANCZOS) for i in range(1,7)]
S=Image.new('RGB',(3*540+4*24,2*960+3*24),(40,40,44))
for i,m in enumerate(fs): S.paste(m,(24+i%3*564,24+i//3*984))
S.save('quadros.jpg',quality=92)
