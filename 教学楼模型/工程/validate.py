from model import *
blob=(out/'教学楼_楼梯贯通_v02.glb').read_bytes()
magic,version,L,n,j=struct.unpack_from('<4sIII4s',blob);assert (magic,version,L,j)==(b'glTF',2,len(blob),b'JSON')
g=json.loads(blob[20:20+n]);count,ty=struct.unpack_from('<I4s',blob,20+n);buf=blob[28+n:];assert count==len(buf)==g['buffers'][0]['byteLength'] and ty==b'BIN\0'
def view(i):
    v=g['bufferViews'][i];s=v['byteOffset'];l=v['byteLength'];assert s%4==0 and s+l<=len(buf);return buf[s:s+l]
def attr(i):
    a=g['accessors'][i];data=np.frombuffer(view(a['bufferView']),dtype='<f4' if a['componentType']==5126 else '<u4').reshape(a['count'],-1);assert np.isfinite(data).all();return data
Image.open(io.BytesIO(view(g['images'][0]['bufferView']))).verify()
tri=0;assert len(g['scenes'][0]['nodes'])==3
for m in g['meshes']:
    for p in m['primitives']:
        pos=attr(p['attributes']['POSITION']);nor=attr(p['attributes']['NORMAL']);idx=attr(p['indices']).reshape(-1,3);tri+=len(idx);assert idx.max()<len(pos)==len(nor);assert p['material']<len(g['materials'])
        a,b,c=pos[idx].transpose(1,0,2);assert (np.sum(np.cross(b-a,c-a)*nor[idx[:,0]],axis=1)>0).all()
        if 'TEXCOORD_0' in p['attributes']:
            uv=attr(p['attributes']['TEXCOORD_0']);assert np.all((0<=uv)&(uv<=1))
            for k,pts in enumerate(pos.reshape(-1,4,3)):
                for other in pos.reshape(-1,4,3)[:k]:assert not (np.abs(pts.mean(0)-other.mean(0))[[0,2]]<[2.14,1.25]).all()
for p in plans:
    assert sum(r['k']=='s' for r in p['rooms'])==3
    for r in p['rooms']:
        for o in p['rooms'][:r['i']]:assert min(r['X'],o['X'])<=max(r['x'],o['x']) or min(r['Z'],o['Z'])<=max(r['z'],o['z'])
assert [sum(r['k']=='c' for r in p['rooms']) for p in plans]==[0,11,13]
# 相邻楼层三处核心筒逐一重合，且每一层楼板实体均不得侵入楼梯净空。
for i in range(1,3):
    for r in (v for v in plans[i]['rooms'] if v['k']=='s'):
        s=r['stair'];assert s==next(v['stair'] for v in plans[i-1]['rooms'] if v['id']==r['id'])
        assert abs(g['nodes'][g['scenes'][0]['nodes'][i]]['translation'][1]-i*.65*s['rise'])<1e-5
        for x,y,z,w,h,d,c in model[i][1]['楼板及走廊']:
            assert x+50+w/2<=s['l']+1e-6 or x+50-w/2>=s['h']-1e-6 or z+13.5+d/2<=.161 or z+13.5-d/2>=s['b']-1e-6
        if r['id']=='中梯':
            assert [t['up'] for t in s['lanes']]==[False,True,False]
            assert np.allclose([t['h']-t['l'] for t in s['lanes']],(s['h']-s['l'])*np.array([.2,.6,.2]))
        for idx,up in [(i-1,True),(i,False)]:
            stairs=next(items for name,items in model[idx][1].items() if ' · '+r['id']+' · ' in name and '平台' not in name)
            for t in s['lanes']:
                if t['up']!=up:continue
                steps=sorted([(z+13.5-d/2,z+13.5+d/2,y+h/2+idx*s['rise']) for x,y,z,w,h,d,c in stairs if c=='F7F4EB' and t['l']<x+50<t['h']])
                assert len(steps)==s['n'] and np.isclose(steps[0][0],s['a']) and np.isclose(steps[-1][1],s['b'])
                assert np.allclose([a[1] for a in steps[:-1]],[a[0] for a in steps[1:]])
                elevations=[(i-.5)*s['rise']+.063]+[a[2] for a in steps]+[idx*s['rise']+.063]
                assert np.max(np.abs(np.diff(elevations)))<=s['rise']/2/s['n']+1e-6
print('PASS: 6 aligned openings and landings, full stair runs, center 1:3:1')
print('PASS',L,'bytes,',tri,'triangles, valid PNG, 3 floors, no room or label collisions')
