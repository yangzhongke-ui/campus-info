from model import *
G=dict(asset={'version':'2.0','generator':'BUU floor study 0.1'},scene=0,scenes=[dict(name='工体北路 · 教学楼分层草模',nodes=[])],nodes=[],meshes=[],accessors=[],bufferViews=[],materials=[]);data=bytearray();materials={}
def view(b):
    while len(data)%4:data.append(0)
    G['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=len(b)));data.extend(b);return len(G['bufferViews'])-1
def array(arr,typ='VEC3',pos=False):
    a=np.array(arr,dtype='<u4' if typ=='SCALAR' else '<f4');s=dict(bufferView=view(a.tobytes()),componentType=5125 if typ=='SCALAR' else 5126,count=len(a),type=typ)
    if pos:s.update(min=a.min(0).tolist(),max=a.max(0).tolist())
    G['accessors'].append(s);return len(G['accessors'])-1
def material(c):
    if c not in materials:
        col=[((v/255+.055)/1.055)**2.4 for v in rgb(c)]+[1];materials[c]=len(G['materials']);G['materials'].append(dict(name='#'+c,pbrMetallicRoughness=dict(baseColorFactor=col,metallicFactor=0,roughnessFactor=.83)))
    return materials[c]
def node(obj):G['nodes'].append(obj);return len(G['nodes'])-1
def mesh(name,prims):G['meshes'].append(dict(name=name,primitives=prims));return len(G['meshes'])-1
cube=[];normals=[];idx=[]
for axis in range(3):
    for s in [1,-1]:
        start=len(cube);n=np.eye(3)[axis]*s;u=np.eye(3)[(axis+1)%3];v=np.eye(3)[(axis+2)%3]*s
        cube.extend([(n-u-v)/2,(n+u-v)/2,(n+u+v)/2,(n-u+v)/2]);normals.extend([n]*4);idx.extend([start+i for i in (0,1,2,0,2,3)])
def geometry(name,items):
    prims=[];colors=defaultdict(list)
    for *b,col in items:colors[col].append(b)
    for col,bb in colors.items():
        t=np.asarray(bb);pts=(t[:,None,:3]+t[:,None,3:]*np.array(cube)).reshape(-1,3);faces=(np.arange(len(bb))[:,None]*24+idx).ravel();ns=np.tile(normals,(len(bb),1))
        # 对扶手作沿 Z 方向的剪切，按逆转置同步法线。
        for i,b in enumerate(bb):
            k=slopes.get((*b,col),0)
            if not k:continue
            p=pts[i*24:i*24+24];p[:,1]+=k*(p[:,2]-b[2])
            normal=ns[i*24:i*24+24];normal[:,2]-=k*normal[:,1];normal/=np.linalg.norm(normal,axis=1,keepdims=True)
        prims.append(dict(attributes=dict(POSITION=array(pts,pos=True),NORMAL=array(ns)),indices=array(faces,'SCALAR'),material=material(col)))
    return mesh(name,prims)
ids=list(dict.fromkeys(r['id'] for p in plans for r in p['rooms']));atlas=Image.new('RGB',(1024,1024),'#EEEAE2');draw=ImageDraw.Draw(atlas)
for i,key in enumerate(ids):
    r=next(r for p in plans for r in p['rooms'] if r['id']==key);x=i%8*128;y=i//8*80
    draw.rounded_rectangle((x+2,y+2,x+125,y+77),radius=12,fill='#'+inks[r['k']]);draw.text((x+64,y+38),key,font=font(min(49,202//len(key)) if key.isascii() else 34),fill='white',anchor='mm')
buf=io.BytesIO();atlas.save(buf,format='PNG');G['images']=[dict(bufferView=view(buf.getvalue()),mimeType='image/png')];G['textures']=[dict(source=0)];G['materials'].append(dict(name='门牌 · 地贴',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.92)))
for f,(_,groups) in enumerate(model,1):
    parent=dict(name=f'{f}F · 教学楼',translation=[0,(f-1)*3.08*.65,0],scale=[.65,.65,.65],children=[],extras={'note':'按实拍疏散图估算，楼梯贯通，非测绘尺寸'})
    G['scenes'][0]['nodes'].append(node(parent))
    for name,items in groups.items():parent['children'].append(node(dict(name=name,mesh=geometry(name,items))))
    pts=[];uv=[];ii=[]
    for r in plans[f-1]['rooms']:
        if 'door' not in r:r['door']=dict(h=True,b=r['cz'],v=r['cx'])
        d=r['door'];x,z=(d['v'],d['b']) if d['h'] else (d['b'],d['v']);s=r['side'];x+=(s=='E')*1.48-(s=='W')*1.48;z+=(s=='S')*.87-(s=='N')*.87
        if f==1 and r['id'] in ('122','123','124','125','浴室','杂物间'):x,z=r['cx'],r['cz']
        j=ids.index(r['id']);a=j%8*128;b=j//8*80;n=len(pts);ii.extend([n,n+2,n+1,n,n+3,n+2]);
        for u,v in [(0,0),(1,0),(1,1),(0,1)]:pts.append((x-50+(u-.5)*2.14,.121,z-13.5+(v-.5)*1.25));uv.append(((a+u*127+.5)/1024,(b+v*79+.5)/1024))
    parent['children'].append(node(dict(name='门牌标记',mesh=mesh('房号',[dict(attributes=dict(POSITION=array(pts,pos=True),NORMAL=array([[0,1,0]]*len(pts)),TEXCOORD_0=array(uv,'VEC2')),indices=array(ii,'SCALAR'),material=0)]))))
while len(data)%4:data.append(0)
G['buffers']=[dict(byteLength=len(data))];desc=json.dumps(G,ensure_ascii=False,separators=(',',':')).encode();desc+=b' '*(-len(desc)%4)
raw=struct.pack('<4sIII4s',b'glTF',2,28+len(desc)+len(data),len(desc),b'JSON')
(out/'教学楼_楼梯贯通_v02.glb').write_bytes(raw+desc+struct.pack('<I4s',len(data),b'BIN\0')+data)
print('GLB',len(G['nodes']),'nodes;',sum(len(m[0]) for m in model),'parts;',len(data),'bytes')
