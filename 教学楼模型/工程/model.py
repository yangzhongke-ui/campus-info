from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from collections import defaultdict
import numpy as np, json, struct, math, io, sys
src=Path(__file__).resolve().parent; out=src.parent
plans=json.loads((src/'layout.json').read_text(encoding='utf8'))
def font(n,bold=True):return ImageFont.truetype('C:/Windows/Fonts/msyh'+('bd' if bold else '')+'.ttc',n)
def rgb(h):return tuple(bytes.fromhex(h))
cream='F1EDE3';wall='FAF9F2';trim='637A80';wood='D8A46A';desk='FFD492';glass='99CBD3';teal='187974';dark='25494D'
tones=dict(c='B3E1D4',m='C0D1EF',o='F0DBB9',u='DFE1DE',s='C4D3D4',t='B6DBE7')
inks=dict(c='126A63',m='405C92',o='87542C',u='626C74',s='314C55',t='206080')
boxes=[];groups=defaultdict(list)
def box(x,z,y,w,d,h,color):
    assert min(w,d,h)>0,(group,w,d,h)
    item=(x-50,y,z-13.5,w,h,d,color);boxes.append(item);groups[group].append(item)
def line(horiz,b,a,e,y,width,H,col):
    c=(a+e)/2; length=e-a
    if horiz:box(c,b,y,length,width,H,col)
    else:box(b,c,y,width,length,H,col)
def slabs(f,p):
    # 楼板基层、饰边及走廊地面在相同位置留洞，不用贴片遮挡。
    holes=sorted((r['stair'] for r in p['rooms'] if r['k']=='s'),key=lambda s:s['l']) if f>1 else []
    for margin,y,H,color in [(.32,-.38,.66,'526D75'),(.36,-.053,.18,'E6E4DC'),(0,.046,.034,cream)]:
        def tile(l,h,z,Z):box((l+h)/2,(z+Z)/2,y,h-l,Z-z,H,color)
        last=-margin
        for s in holes:
            l,h=s['l'],s['h'];tile(last,l,-margin,27+margin)
            tile(l,h,-margin,.16);tile(l,h,s['b'],27+margin);last=h
        tile(last,100+margin,-margin,27+margin)

slopes={}
def rail(x,a,b,ya,yb):
    for y,t,c in [(.87,.072,dark),(.46,.032,trim)]:
        box(x,(a+b)/2,(ya+yb)/2+y,.063,b-a,t,c)
        slopes[boxes[-1]]=(yb-ya)/(b-a)
    for u in np.linspace(.012,.988,6):
        box(x,a+(b-a)*u,ya+(yb-ya)*u+.38,.043,.043,.98,trim)

def flight(r):
    global group
    s=r['stair'];f=r['f'];l,h,a,b,n=[s[k] for k in ('l','h','a','b','n')]
    level=.063;half=s['rise']/2;dz=(b-a)/n;main=group
    if f<3:
        group=main+' · 半层平台'
        box((l+h)/2,(.16+a)/2,level+half-.11,h-l,a-.16,.22,'EBE7DC')
        box((l+h)/2,.29,level+half+.87,h-l,.065,.075,dark)
        for x in np.linspace(l+.1,h-.1,6):box(x,.29,level+half+.42,.048,.048,.88,trim)
        # 在楼梯洞口补齐两层墙体之间原先被楼板遮住的墙带。
        group='墙体及外窗'
        box((l+h)/2,0,2.686,h-l,.32,.81,wall)
        for x in (r['x'],r['X']):box(x,b/2,2.71,.219,b,.76,wall)
    group=main
    for lane in s['lanes']:
        left,right,up=lane['l'],lane['h'],lane['up'];cx=(left+right)/2;w=right-left
        if (up and f==3) or (not up and f==1):
            # 不通往未建的四楼或地下一层，封住空井边缘。
            for y,t in [(.87,.075),(.44,.04)]:box(cx,b+.035,level+y,w,.082,t,dark)
            for x in np.linspace(left+.05,right-.05,max(2,math.ceil(w/.5))):box(x,b+.035,level+.43,.05,.05,.86,trim)
            continue
        sign=1 if up else -1;step=half/n
        for j in range(n):
            top=level+sign*(j+(1 if up else 0))*step;z=b-(j+.5)*dz
            box(cx,z,top-.12,w,dz,.24,'F7F4EB')
            nose=z+sign*(dz/2-.044)
            box(cx,nose,top+.004,w-.09,.052,.008,'A88A60' if up else '608685')
        for x in (left+.055,right-.055):rail(x,a,b,level+sign*half,level)
    group=main
    if r['Z']>b+.15:box((l+h)/2,(r['Z']+b-.1)/2,.077,h-l,r['Z']-b-.1,.028,tones['s'])

def furnish(r):
    x,z,X,Z,cx,cz,k=[r[a] for a in ('x','z','X','Z','cx','cz','k')];w=X-x;d=Z-z
    if k=='s':flight(r);return
    if k=='t':
        for a in range(4):
            zz=z+1.2+a*1.82;box(x+.94,zz,.34,1.15,.72,.48,wall);box(x+1.38,zz+.86,.82,2.52,.12,1.54,cream)
        box(X-.68,Z-2.3,.54,1,3.6,.92,wall);return
    if k not in ['m','c']:return
    # Furniture is only an approximate scale cue, not the timetable or the real seat count.
    rev=1 if r['side']=='N' else -1
    if r['side'] in ['W','E']:rev=1 if r['side']=='E' else -1
    b=cx-rev*(w/2-.21);box(b,cz,1.47,.13,min(5,d*.64),1.58,dark);box(b+rev*.12,cz,.72,.25,min(5,d*.64),.09,wood)
    box(b+rev*1.17,cz,.53,.93,2.6,.96,wood);box(b+rev*1.17,cz,1.05,1.09,2.72,.13,desk)
    rows=max(2,int((w-2.55)/1.85));cols=3 if d>=10 else 2; spacing=(d-1.85)/cols
    for i in range(rows):
        for j in range(cols):
            px=b+rev*(2.62+(i+.22)*(w-3.15)/rows);pz=cz+(j-(cols-1)/2)*spacing;size=min(2.13,spacing-.5)
            box(px,pz,.47,.5,size-.32,.78,'A6A59A');box(px,pz,.91,.82,size,.145,desk)
            for offset in [-.49,.49]:
                box(px+rev*.645,pz+offset,.352,.56,.63,.52,'4B8986' if k=='c' else '5A7794');box(px+rev*.925,pz+offset,.698,.113,.63,.59,teal if k=='c' else '465978')
                if k=='m':box(px-rev*.23,pz+offset,1.29,.138,.82,.62,'274455')
def make(f):
    global group,boxes,groups;boxes=[];groups=defaultdict(list);p=plans[f-1]
    group='楼板及走廊';slabs(f,p)
    for a in (11.73,15.28):box(50.75,a,.073,80.5,.084,.016,'B7C3BA')
    for a in np.arange(12,91,2.55):box(a,13.5,.071,.024,4.85,.013,'D8D9D0')
    if f==1:
        for i in range(3):box(51.75,27.45+i*.56,-.13-i*.2,4.6,.62,.28,'DADBD6')
    group='墙体及外窗';
    for seg in p['walls']:
        h,b,a,e=[seg[t] for t in ('h','b','a','e')];ext=b in ((0,27) if h else (0,100))
        if ext and e-a>=2.7:
            n=max(1,round((e-a)/3.38));step=(e-a)/n
            line(h,b,a-.08,e+.08,.55,.34,1.08,wall);line(h,b,a,e,1.66,.12,1.12,glass)
            for j in range(n+1):line(h,b,a+step*j-.16,a+step*j+.16,1.65,.33,1.15,wall)
            line(h,b,a,e,2.25,.345,.112,wall)
        else:
            line(h,b,a-.09,e+.09,1.16,.285 if ext else .224,2.25,wall);line(h,b,a-.09,e+.09,2.31,.31 if ext else .252,.068,'FFFDF9')
    for r in p['rooms']:
        k=r['k'];group='%02d · %s · %s'%(r['i']+1,r['id'],r['name'])
        if k=='s':flight(r);continue
        box(r['cx'],r['cz'],.076,r['X']-r['x']-.15,r['Z']-r['z']-.15,.042,tones[k]);furnish(r)
        if 'door' not in r:continue
        h,b,v,w=[r['door'][t] for t in ('h','b','v','w')];line(h,b,v-w/2,v+w/2,.089,.32,.064,wood)
        for j in [-1,1]:line(h,b,v+j*w/2-.07,v+j*w/2+.07,1.21,.288,2.3,wood)
    return boxes,groups
model=[make(f) for f in (1,2,3)]
