# Recorta y empaqueta el arte original en img/. Uso: python3 tools/arte.py [parte ...]
import json, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageFilter, ImageChops
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O=R+'/arte/original/'; D=R+'/img/'; K=.85
ab=lambda n: Image.open(O+n+'.png').convert('RGBA')
def cortes(v,n):  # parte una proyección en n tramos por los huecos más vacíos
    L=len(v); c=[0]
    for i in range(1,n):
        m=L*i/n; r=int(L/n*.32); a=int(m)-r; w=v[a:a+2*r]; k=np.flatnonzero(w<=w.min()+1); c.append(a+int(k[np.argmin(np.abs(k-r))]))
    return c+[L]
def rejilla(im,cols,filas):
    A=np.asarray(im.getchannel('A')).astype(int); A=np.where(A>24,A,0); ys=cortes(A.sum(1),filas); out=[]
    for f in range(filas):
        fila=A[ys[f]:ys[f+1]]; xs=cortes(fila.sum(0),cols)
        for c in range(cols):
            s=fila[:,xs[c]:xs[c+1]]; y=np.flatnonzero(s.sum(1)); x=np.flatnonzero(s.sum(0)); out.append(im.crop((xs[c]+x[0],ys[f]+y[0],xs[c]+x[-1]+1,ys[f]+y[-1]+1)))
    return out
def ancla(im,modo):
    A=np.asarray(im.getchannel('A')).astype(float); h,w=A.shape
    s=A[:int(h*.22)] if modo=='cabeza' else A[int(h*.9):] if modo=='pie' else A; t=s.sum(0)
    return float((t*np.arange(w)).sum()/max(1,t.sum()))
def empaqueta(nombre,piezas,ancho=2040,q=88):  # piezas: (id, imagen, escala, modo de ancla)
    l=[]
    for i,im,e,m in piezas:
        ax=ancla(im,m)*e; t=im.resize((max(1,round(im.width*e)),max(1,round(im.height*e))),Image.LANCZOS) if abs(e-1)>.01 else im; l.append((i,t,ax))
    l.sort(key=lambda p:-p[1].height); x=y=h=0; pos={}
    for i,t,ax in l:
        if x+t.width+2>ancho: x=0; y+=h+2; h=0
        pos[i]=[x,y,t.width,t.height,round(ax,1)]; x+=t.width+2; h=max(h,t.height)
    A=Image.new('RGBA',(ancho,y+h))
    for i,t,_ in l: A.paste(t,tuple(pos[i][:2]))
    A.save(D+nombre+'.webp',quality=q,method=5); json.dump(pos,open(D+nombre+'.json','w')); print(nombre,A.size,os.path.getsize(D+nombre+'.webp')//1024,'KB')
def isla(n,f):
    im=ab(f); s=(round(im.width*K),round(im.height*K)); t=im.resize(s,Image.LANCZOS); t.save(D+n+'.webp',quality=92,method=5)
    m=160; e=4; a=im.getchannel('A').resize((im.width//e,im.height//e)).point(lambda v:255 if v>90 else 0); g=Image.new('L',(a.width+2*m//e,a.height+2*m//e)); g.paste(a,(m//e,m//e))
    def crece(u):
        r=u/e; b=g.filter(ImageFilter.GaussianBlur(r)); return b.point(lambda v:255 if v>14 else 0)
    rng=np.random.default_rng(7); ruido=Image.fromarray((rng.random((g.height//9,g.width//9))*255).astype('uint8')).resize(g.size,Image.BICUBIC)
    a1=crece(16); r1=ImageChops.subtract(a1,g); b1=crece(44); b2=crece(38); r2=ImageChops.multiply(ImageChops.subtract(b1,b2),ruido.point(lambda v:255 if v>112 else 0)); hondo=crece(60).filter(ImageFilter.GaussianBlur(10))
    ol=Image.new('RGBA',g.size,(226,250,246,0)); al=ImageChops.lighter(r1.point(lambda v:v*230//255),r2.point(lambda v:v*170//255)); ol.putalpha(al); ol.save(D+n+'-espuma.webp',quality=80,method=5)
    so=Image.new('RGBA',g.size,(60,190,190,0)); so.putalpha(hondo.point(lambda v:v*120//255)); so=so.resize((g.width//2,g.height//2)); so.save(D+n+'-bajio.webp',quality=70,method=5)
    c=im.crop(im.getbbox()); c.thumbnail((230,300),Image.LANCZOS); c.save(D+n+'-mini.webp',quality=88)
    print(n,s,os.path.getsize(D+n+'.webp')//1024,'KB')
def gente():
    p=[]; g=rejilla(ab('granjero'),4,4); h0=g[0].height; e=250*K/h0
    N='f0 f1 f2 f3 b0 b1 b2 b3 regar cavar coger sembrar triunfo saluda duerme silba'.split()
    for n,im in zip(N,g): p.append(('yo_'+n,im,e,'cabeza' if n[0] in 'fb' and len(n)==2 else 'pie'))
    for q,alto in (('nauzet',250),('naira',246),('ubay',252),('pino',226)):
        g=rejilla(ab(q),4,2); e=alto*K/g[0].height
        for n,im in zip(N,g): p.append((q+'_'+n,im,e,'cabeza'))
    g=rejilla(ab('cabras'),4,3); e=165*K/g[0].height
    for i,im in enumerate(g): p.append((f'cabra{i//4}_{i%4}',im,e,'todo'))
    empaqueta('gente',p)
def campo():
    p=[]
    for f,cs in (('cultivos1',['papa','pimienta','millo','sandia']),('cultivos2',['berros','name','seta','te'])):
        for i,im in enumerate(rejilla(ab(f),4,4)):
            c=cs[i//4]; e={'millo':.5,'sandia':.42,'berros':.38}.get(c,.4)*K; p.append((c+str(i%4),im,e,'pie'))
    g=rejilla(ab('cosas'),3,3)
    for n,im,alto in zip(['cab_naira','cab_ubay','cab_pino','barco1','barco2','puesto','caja','cajon','campana'],g,[500,500,500,470,520,480,150,210,210]):
        p.append((n,im,min(1,alto*K/im.height),'todo'))
    empaqueta('campo',p)
def vida():
    p=[]; g=rejilla(ab('vida'),4,4)
    for n,im,alto in zip('gav0 gav1 gav2 gavq delfin pez cangrejo lagarto piedra0 piedra1 bote tablas mar0 mar1 mar2 mar3'.split(),g,[150,110,130,110,330,130,70,70,95,95,240,90,46,46,46,46]):
        p.append((n,im,min(1,alto*K/im.height),'todo'))
    for i,im in enumerate(rejilla(ab('maleza'),4,2)): p.append((('hierba' if i<4 else 'roca')+str(i%4),im,min(1,(105 if i<4 else 84)*K/im.height),'pie'))
    empaqueta('vida',p,1400)
    im=ab('logo'); im=im.crop(im.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox()); im=im.resize((1080,round(im.height*1080/im.width)),Image.LANCZOS); im.save(D+'logo.webp',quality=92,method=5); print('logo',im.size)
def jasconia():
    p=[]; 
    # cabezas pintadas a 4k; al perfil se le recorta la esquina del cuello siguiendo la nuca, con su contorno
    from PIL import ImageDraw
    for n,im in zip('e e_'.split(),rejilla(ab('cabeza-e'),2,1)):
        im=im.copy(); w,h=im.size; c=[(.115,.50),(.108,.56),(.10,.64),(.093,.74),(.088,.86),(.086,1.01)]; c=[(x*w,y*h) for x,y in c]; m=Image.new('L',im.size,255); d=ImageDraw.Draw(m); d.polygon([(-9,.50*h)]+c+[(-9,h*1.01)],fill=0)
        a=Image.composite(im.getchannel('A'),Image.new('L',im.size,0),m); im.putalpha(a); ImageDraw.Draw(im).line(c,fill=(44,32,34,255),width=round(w*.009),joint='curve'); p.append(('cab_'+n,im,880*K/h,'todo'))
    g=rejilla(ab('cabeza-ns'),3,1)
    for n,im in zip('n s s_'.split(),g): p.append(('cab_'+n,im,(800 if n!='n' else 740)*K/im.height,'todo'))
    for n,im in zip(['puente','aleta','trasera'],rejilla(ab('aletas'),1,3)): p.append((n,im,1,'todo'))
    empaqueta('jasconia',p,1600)
def iconos():
    N='papa pimienta millo sandia berros name seta te madera sal concha platano hierba leche ambar cencerro semilla conserva oro corazon energia regadera catalejo caracola casa sombrero azada caja farol brujula fuego sol lluvia bruma luna mapa'.split()
    g=rejilla(ab('iconos'),6,6); A=Image.new('RGBA',(6*128,6*128))
    for i,im in enumerate(g):
        im=im.copy(); im.thumbnail((120,120),Image.LANCZOS); A.paste(im,((i%6)*128+(128-im.width)//2,(i//6)*128+(128-im.height)//2))
    A.save(D+'iconos.webp',quality=90,method=5); json.dump(N,open(D+'iconos.json','w')); print('iconos',os.path.getsize(D+'iconos.webp')//1024,'KB')
def caras():
    for f,n,c,r,w in (('retratos','retratos',3,4,420),('clientes','clientes',3,4,560)):
        g=rejilla(ab(f),c,r); H=max(i.height for i in g); W=max(i.width for i in g); e=min(1,w/W); W2,H2=round(W*e)+4,round(H*e)+2; A=Image.new('RGBA',(W2*c,H2*r))
        for i,im in enumerate(g): t=im.resize((round(im.width*e),round(im.height*e)),Image.LANCZOS); A.paste(t,((i%c)*W2+(W2-t.width)//2,(i//c)*H2+H2-t.height))
        A.save(D+n+'.webp',quality=86,method=5); print(n,A.size,(W2,H2),os.path.getsize(D+n+'.webp')//1024,'KB')
def fondos():
    for n,s in (('feria','feria'),('noche','noche'),('p2','portada')):
        im=ab(n).convert('RGB'); im=im.resize((round(im.width*2622/im.height),2622),Image.LANCZOS); im.save(D+s+'.webp',quality=78,method=5); print(s,im.size,os.path.getsize(D+s+'.webp')//1024,'KB')
    im=ab('carta').convert('RGB').resize((1206,1206),Image.LANCZOS); im.save(D+'carta.webp',quality=80,method=5)
    m=np.asarray(ab('mar').convert('RGB')).astype(float); b=256; n=2048-b; o=m[:n,:n].copy() # costura fundida
    r=np.linspace(0,1,b)[:,None]; o2=m[:, :n].copy(); o2[:,:b]=m[:,:b]*r[None,:,:]+m[:,n:]*(1-r[None,:,:]); o=o2[:n].copy(); rr=r[:,:,None]; o[:b]=o2[:b]*rr+o2[n:]*(1-rr)
    Image.fromarray(o.clip(0,255).astype('uint8')).resize((1280,1280),Image.LANCZOS).save(D+'mar.webp',quality=80,method=5); print('mar',os.path.getsize(D+'mar.webp')//1024,'KB')
def interfaz():
    im=ab('ui'); A=np.asarray(im.getchannel('A'))>24
    def pieza(x0,y0,x1,y1,n,w):
        x0,y0,x1,y1=[round(v*2048/496) for v in (x0,y0,x1,y1)]; s=im.crop((x0,y0,x1,y1)); s=s.crop(s.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox()); s=s.resize((w,round(s.height*w/s.width)),Image.LANCZOS); s.save(D+n+'.webp',quality=90,method=5); print(n,s.size)
    for a in ((25,25,285,290,'marco',720),(290,80,432,230,'esfera',330),(436,95,470,215,'aguja',44),(25,300,285,380,'tabla',660),(25,390,285,470,'tablaverde',660),(322,258,440,376,'boton',300),(305,376,455,466,'cartel',420)): pieza(*a)
    ic=Image.open(O+'icono.png').convert('RGB')
    for s in (180,192,512): ic.resize((s,s),Image.LANCZOS).save(f'{R}/icon-{s}.png',optimize=True)
P={'casa':(isla,'casa','casa1'),'roque':(isla,'roque','roque1'),'niebla':(isla,'niebla','niebla1'),'mediodia':(isla,'mediodia','mediodia1'),'gente':(gente,),'campo':(campo,),'jasconia':(jasconia,),'vida':(vida,),'iconos':(iconos,),'caras':(caras,),'fondos':(fondos,),'interfaz':(interfaz,)}
def corre(k): f,*a=P[k]; f(*a)
if __name__=='__main__':
    with Pool(6) as p: p.map(corre,sys.argv[1:] or list(P),chunksize=1)
