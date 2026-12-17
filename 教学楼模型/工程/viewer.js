'use strict';
const $=id=>document.getElementById(id), canvas=$('scene'),gl=canvas.getContext('webgl2',{antialias:true,alpha:true});
const vs=`#version 300 es
layout(location=0) in vec3 position; layout(location=1) in vec3 normal;
layout(location=2) in vec3 color; layout(location=3) in vec2 uv;
uniform vec3 eye,right,up,dir; uniform vec2 scale; uniform float lift; uniform vec2 depthRange;
out vec3 local,n,c; out vec2 tex;
void main(){local=position; n=normal;c=color;tex=uv;
 vec3 p=position+vec3(0,lift,0)-eye;float d=dot(p,dir);
 gl_Position=vec4(dot(p,right)*scale.x,dot(p,up)*scale.y,depthRange.x*d-depthRange.y,d);}`;
const fs=`#version 300 es
precision highp float; precision highp sampler2DArray;
in vec3 local,n,c;in vec2 tex;out vec4 frag;
uniform sampler2D atlas; uniform sampler2DArray heights; uniform float layer; uniform bool walking,wall; uniform vec3 eye;
float h(vec2 p){vec2 q=(p+1.)/vec2(102.,29.);return texture(heights,vec3(q,layer)).r*2.55;}
void main(){
 if(tex.x>=0.){frag=texture(atlas,tex);return;}
 vec2 p=local.xz+n.xz*.085;float y=local.y+.047;
 float ao=0.;float shadow=0.;
 for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 v=vec2(cos(a),sin(a));
  ao+=smoothstep(.0,.28,h(p+.19*v)-y)*.023+smoothstep(.0,1.,h(p+.71*v)-y)*.013;
  float t=(float(i)+1.)*.17;shadow=max(shadow,smoothstep(-.12,.14,h(p-vec2(.57,.72)*t)-y-1.46*t));}
 float light=.926+.106*n.y-.06*n.x-.038*n.z;
 vec3 col=c*(light-ao*(n.y>.9?1.:.64)-.088*shadow);
 if(walking)col=mix(col,vec3(.82,.90,.91),smoothstep(14.,112.,gl_FragCoord.w>0.?1./gl_FragCoord.w:0.)*.39);
 if(wall){
  col=mix(col,vec3(.43,.72,.74),n.y>.9?.43:.19);
  // tex.y 仅在无贴图的墙体顶点上记录外立面方向。视线前方的外墙最透。
  float side=tex.y,opacity=n.y>.9?.84:.46;
  if(side>.5){
   float outside=side<1.5?-eye.x:side<2.5?eye.x-100.:side<3.5?-eye.z:eye.z-27.;
   float front=smoothstep(-.5,2.0,outside);
   opacity=n.y>.9?mix(.65,.36,front):mix(.30,.13,front);
  }
  frag=vec4(col,opacity);
 }else frag=vec4(col,1.);}`;
const meshes=[],ink={c:'#11685e',m:'#415e93',o:'#895932',s:'#36565e',t:'#236382',u:'#677474'};
const loc={};
async function load(){
 if(!gl)throw Error('当前浏览器未启用 WebGL 2。请用开启图形加速的 Edge 或 Chrome 打开。');
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 for(const id of ['eye','dir','up','right','lift','scale','atlas','heights','layer','walking','depthRange','wall'])loc[id]=gl.getUniformLocation(program,id);
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(0,0,0,0);
 const bytes=Uint8Array.from(atob(packed),c=>c.charCodeAt(0));
 const raw=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const size=new DataView(raw).getUint32(12,true), doc=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,size)));
 const view=(i,T)=>{const v=doc.bufferViews[i];return new T(raw,28+size+v.byteOffset,v.byteLength/T.BYTES_PER_ELEMENT)};
 const data=(i,T=Float32Array)=>view(doc.accessors[i].bufferView,T);
 const img=await createImageBitmap(new Blob([view(doc.images[0].bufferView,Uint8Array)],{type:'image/png'}));
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);img.close();
 const R=16,W=102*R,H=29*R,heights=new Uint8Array(W*H*3);
 for(const [f,node] of doc.scenes[0].nodes.entries()) {
  const parent=doc.nodes[node],vertices=[],indices=[],walls=[],panels=[],landings=[];let plain=0;const blocks=[];
  for(const child of parent.children){const obj=doc.nodes[child];
   for(const prim of doc.meshes[obj.mesh].primitives){
    const att=prim.attributes,P=data(att.POSITION),N=data(att.NORMAL),uv=att.TEXCOORD_0==null?null:data(att.TEXCOORD_0);
    const color=uv?[1,1,1]:doc.materials[prim.material].name.slice(1).match(/../g).map(a=>parseInt(a,16)/255);
    const base=vertices.length/11, list=obj.name==='墙体及外窗'?walls:indices;
    if(obj.name.endsWith('半层平台'))landings.push([indices.length,doc.accessors[prim.indices].count]);
    for(const i of data(prim.indices,Uint32Array))list.push(base+i);
    for(let i=0,j=0;i<P.length;i+=3,j+=2)vertices.push(P[i]+50,P[i+1],P[i+2]+13.5,N[i],N[i+1],N[i+2],...color,uv?uv[j]:-1,uv?uv[j+1]:-1);
    if(uv)continue;plain=indices.length;
    // 原模型每个长方体含六面、24 顶点，烘焙遮光高度图，同时取实际碰撞边界。
    for(let i=0;i<P.length;i+=72){let x=200,X=-1,z=200,Z=-1,y=10,Y=-10;
     for(let j=i;j<i+72;j+=3){x=Math.min(x,P[j]+50);X=Math.max(X,P[j]+50);z=Math.min(z,P[j+2]+13.5);Z=Math.max(Z,P[j+2]+13.5);y=Math.min(y,P[j+1]);Y=Math.max(Y,P[j+1])}
     if(list===walls){
      const cx=(x+X)/2,cz=(z+Z)/2,edge=cx<.01?1:cx>99.99?2:cz<.01?3:cz>26.99?4:0;
      const first=base+i/3;for(let j=first;j<first+24;j++)vertices[j*11+10]=edge;
      const start=panels.length*36;
      panels.push({x,X,y,Y,z,Z,edge,faces:new Uint32Array(walls.slice(start,start+36))});
     }
     if(Y<.14)continue;
     if(Y>.45&&y<1.58&&!obj.name.includes('楼梯'))blocks.push([x-.19,X+.19,z-.19,Z+.19]);
     const m=min(255,Math.round(Y*100));for(let k=Math.round((z+1)*R);k<Math.round((Z+1)*R);k++)for(let a=Math.round((x+1)*R);a<Math.round((X+1)*R);a++){const idx=(H*f+k)*W+a;heights[idx]=Math.max(heights[idx],m)}
    }
   }
  }
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  for(const [i,k] of [3,3,3,2].entries()){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,44,12*i)}
  const opaque=indices.length;indices.push(...walls);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(indices),gl.DYNAMIC_DRAW);
  meshes.push({vao,landings,opaque,plain,walls:walls.length,blocks,panels,order:new Uint32Array(walls.length)});
 }
 gl.activeTexture(gl.TEXTURE1);const type=gl.TEXTURE_2D_ARRAY;gl.bindTexture(type,gl.createTexture());gl.texImage3D(type,0,gl.R8,W,H,3,0,gl.RED,gl.UNSIGNED_BYTE,heights);
 for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(type,p,gl.LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(type,p,gl.CLAMP_TO_EDGE);gl.uniform1i(loc.heights,1);
}
let f=0,joined=false,transparent=true,walk=false,labels=true,sel=null,x,z,yaw,pitch,dist,fit,cam,ready=false,dirty=false;
const PI=Math.PI,{sin,cos,min,max}=Math,clamp=(a,l,h)=>max(l,min(h,a)),keys=new Set();
function refresh(){if(ready&&!dirty){dirty=true;requestAnimationFrame(draw)}}
// 走完梯段到达走廊时切层。lo 记录折返梯连接的较低一层。
const shafts=plans[0].rooms.filter(r=>r.stair),rise=shafts[0].stair.rise;let route=null;
function footHeight(){
 if(!route)return (f-1)*rise;
 const {s,lo,lane}=route,t=clamp((s.b-z)/(s.b-s.a),0,1);
 return rise*(lo-1+(lane.up?t/2:1-t/2));
}
function stride(u,v){
 if(!route){
  if(!free(u,v))return;
  const shaft=shafts.find(r=>v<r.stair.b&&u>=r.stair.l&&u<=r.stair.h);
  if(!shaft){x=u;z=v;return}
  const s=shaft.stair,lane=s.lanes.find(t=>u>t.l+.17&&u<t.h-.17);
  if(z<s.b||!lane||(lane.up?f===3:f===1))return;
  route={s,lo:lane.up?f:f-1,lane,id:shaft.id};
 }
 const {s,lo}=route;if(u<s.l+.2||u>s.h-.2||v<.5)return;
 if(v>s.a-.13){
  const lane=s.lanes.find(t=>u>t.l+.17&&u<t.h-.17);
  if(!lane||(z>s.a-.13&&lane!==route.lane))return;
  route.lane=lane;
  if(v>=s.b){const dest=lo+(lane.up?0:1);route=null;if(f!==dest)floor(dest,true)}
 }
 x=u;z=v;
}
function stairHint(){
 if(route){const {s,lo}=route;return z<s.a?'半层平台 · 横移到另一梯段，转身或按 S 折返':lo+'F ↔ '+(lo+1)+'F · '+route.id+'　沿梯段走到平台换向'}
 const r=shafts.find(r=>x>r.x-.1&&x<r.X+.1&&z>=r.stair.b&&z<15);if(!r)return '';
 if(r.id==='中梯')return ['','中间宽梯 ↑ 二楼','中间宽梯 ↑ 三楼　两侧窄梯 ↓ 一楼','两侧窄梯 ↓ 二楼'][f];
 return ['','左梯 ↑ 二楼','左梯 ↑ 三楼　右梯 ↓ 一楼','右梯 ↓ 二楼'][f];
}
const gap=()=>walk?rise:f?0:joined?rise:24;
// 普通视角按水平约 60° 的镜头取景，窄屏限制垂直视野；用包围盒算相机后退量。
function lens(){return walk?innerHeight*.5/Math.tan(.63):clamp(innerWidth*.87,innerHeight*.80,innerHeight*1.96)}
function reset(){
 x=50;z=13.5;yaw=f?0:joined?.12:.045;pitch=f?.96:joined?.225:.56;
 const focal=lens(),halfW=max(innerWidth*.35,innerWidth*.5-88),halfH=max(innerHeight*.30,innerHeight*.5-108);
 fit=0;
 for(const a of [-51,51])for(const b of [-gap()-1,gap()+2.4])for(const c of [-14,15]){
  const lateral=a*cos(yaw)+c*sin(yaw),away=a*sin(yaw)-c*cos(yaw);
  const vertical=b*cos(pitch)+away*sin(pitch),depth=away*cos(pitch)-b*sin(pitch);
  fit=max(fit,focal*max(Math.abs(lateral)/halfW,Math.abs(vertical)/halfH)-depth);
 }
 dist=fit;sel=null;ui();refresh();
}
function camera(){const s=sin(yaw),c=cos(yaw),a=sin(pitch),b=cos(pitch),dir=[s*b,-a,-c*b],right=[c,0,s],up=[s*a,b,-c*a];
 const eye=walk?[x,1.68+footHeight(),z]:[x-dist*dir[0],gap()-dist*dir[1],z-dist*dir[2]];
 const focal=lens();return {eye,dir,right,up,focal}}
// 除不透明物遮挡的部分外，每道墙均参与混合。背面剔除防止单道墙算两次。
function orderWalls(m,lift,eye){
 const [a,b,c]=eye;for(const p of m.panels){
  p.distance=max(0,p.x-a,a-p.X)**2+max(0,p.y+lift-b,b-p.Y-lift)**2+max(0,p.z-c,c-p.Z)**2;
 }
 m.panels.sort((a,b)=>b.distance-a.distance);
 for(let j=0;j<m.panels.length;j++)m.order.set(m.panels[j].faces,j*36);
 gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,4*m.opaque,m.order);
}
function draw(){dirty=false;cam=camera();const {eye,dir,right,up,focal}=cam;
 gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 for(const k of ['eye','dir','right','up'])gl.uniform3fv(loc[k],cam[k]);gl.uniform2f(loc.scale,2*focal/innerWidth,2*focal/innerHeight);gl.uniform1i(loc.walking,+walk);
 // 将深度精度集中在教学楼附近，避免远处的薄地板与楼板交替遮挡。
 const near=walk?.08:max(.85,dist-112),far=walk?125:dist+120;
 gl.uniform2f(loc.depthRange,(far+near)/(far-near),2*near*far/(far-near));
 function pass(walls){const layers=f&&!walk?[f-1]:[0,1,2];
  if(walls&&transparent)layers.sort((a,b)=>Math.abs(eye[1]-b*gap()-1.2)-Math.abs(eye[1]-a*gap()-1.2));
  for(const i of layers){const m=meshes[i];
  gl.uniform1f(loc.lift,i*gap());gl.uniform1f(loc.layer,i);gl.bindVertexArray(m.vao);
  if(walls&&transparent)orderWalls(m,i*gap(),eye);
  gl.drawElements(gl.TRIANGLES,walls?m.walls:walk?m.opaque:m.plain,gl.UNSIGNED_INT,walls?4*m.opaque:0);
  if(!walls&&i>0&&!walk&&(f||!joined)){
   // 剖开楼层时仍显示下行梯段所连接的半层平台。
   const lower=meshes[i-1];gl.bindVertexArray(lower.vao);gl.uniform1f(loc.lift,i*gap()-rise);gl.uniform1f(loc.layer,i-1);
   for(const [first,n] of lower.landings)gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,4*first);
  }
 }}
 gl.uniform1i(loc.wall,0);pass(false);
 if(transparent){
  // 遮挡的透光率逐层相乘，保留楼板、家具的深度测试，不让近墙挡掉后续墙。
  gl.uniform1i(loc.wall,1);gl.depthMask(false);gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);pass(true);
  gl.disable(gl.BLEND);gl.depthMask(true);
 }else pass(true);
 $('tags').hidden=walk||!labels;if(walk){map();return}if(!labels)return;
 const taken=[];for(const el of $('tags').children){
  const r=el.room,isLevel=el.classList.contains('level'),lift=(r.f-1)*gap();
  let a=r.cx,b=lift+(isLevel?.8:f?1.9:1.36),c=r.cz;
  el.hidden=true;
  if(!f&&!isLevel){
   // 合拢或俯视时，不把被不透明楼板挡住的房号贴到上层。
   const cover=eye[1]>b?(r.f<3?lift+gap()-.71:Infinity):(r.f>1?lift:-Infinity);
   const t=(cover-b)/(eye[1]-b);
   if(t>0&&t<1){
    const blocked=(x,z)=>{const u=x+(eye[0]-x)*t,v=z+(eye[2]-z)*t;return u>-.36&&u<100.36&&v>-.36&&v<27.36};
    if(blocked(a,c)){
     const u=clamp(eye[0],r.x+.55,r.X-.55),v=clamp(eye[2],r.z+.55,r.Z-.55);
     if(!blocked(a,v))c=v;else if(!blocked(u,c))a=u;else continue;
    }
   }
  }
  if(sel===r&&r.stair)continue;
  const v=[a-eye[0],b-eye[1],c-eye[2]],dot=t=>t.reduce((sum,k,i)=>sum+k*v[i],0),d=dot(dir);
  if(d<=0)continue;const u=innerWidth/2+focal*dot(right)/d,w=innerHeight/2-focal*dot(up)/d;
  const hw=el.halfWidth,hh=el.halfHeight;if(u<0||u>innerWidth||w<0||w>innerHeight)continue;
  const y=[0,-5,5,-10,10,18,-18,22,-22].map(o=>w+o).find(y=>!taken.some(t=>Math.abs(t.x-u)<hw+t.hw+2&&Math.abs(t.y-y)<hh+t.hh+2));
  if(y==null)continue;taken.push({x:u,y,hw,hh});el.style.left=u+'px';el.style.top=y+'px';el.hidden=false;el.classList.toggle('chosen',r===sel);
 }
}
function ui(){document.body.classList.toggle('walk',walk);$('mode').textContent=walk?'退出漫游':'进入漫游';$('status').hidden=!sel||walk;$('room').value=sel?sel.i:'';if(sel){$('number').textContent=sel.id;$('detail').textContent=sel.name}
 if(sel?.stair)$('detail').textContent=sel.id==='中梯'?'窄 · 宽 · 窄　1 : 3 : 1':'双跑折返梯';
 $('top').textContent=f?'俯视':joined?'展开':'合拢';
 $('wall').classList.toggle('on',transparent);$('wall').setAttribute('aria-pressed',String(transparent));
 for(const el of $('levels').children)el.classList.toggle('on',+el.dataset.f===f);$('labels').classList.toggle('on',labels)}
function floor(n,arrived=false){f=n;route=null;sel=null;if(!arrived){walk=false;keys.clear()}const tags=$('tags');tags.replaceChildren();tags.hidden=false;tags.classList.toggle('multi',!f);
 $('room').replaceChildren(new Option(f?'定位房间':joined?'整栋合拢':'三层展开',''));$('room').disabled=!f;
 if(!f)for(let i=1;i<=3;i++){const b=document.createElement('button');b.className='tag level';b.room={cx:-4,cz:13.5,f:i};b.textContent=i+'F';b.title='单看'+i+'楼';b.onclick=()=>floor(i);$('tags').append(b)}
 const rooms=(f?plans[f-1].rooms.slice():plans.flatMap(p=>p.rooms)).sort((a,b)=>a.id.localeCompare(b.id,'zh',{numeric:true}));
 for(const r of rooms){
  if(!f&&!/^[0-9?]/.test(r.id))continue;
  const el=document.createElement('button');el.className='tag';el.room=r;el.textContent=r.id;el.style.setProperty('--t',ink[r.k]);
  el.title=r.f+'F · '+r.id+' '+r.name;el.onclick=()=>focusRoom(r);tags.append(el);
  if(f)$('room').add(new Option(r.id+' · '+r.name,r.i));
 }
 measureTags();if(arrived){ui();refresh()}else reset();
}
function focusRoom(r){if(f!==r.f)floor(r.f);sel=r;if(walk){enter(r);return}x=r.cx;z=r.cz;dist=10+lens()*16/min(innerWidth,innerHeight);yaw=.18;pitch=1.04;if(r.stair){z=(r.stair.a+r.stair.b)/2;yaw=0;pitch=.72;dist=5+lens()*9/min(innerWidth,innerHeight)}ui();refresh()}
function free(a,b){return a>.25&&a<99.75&&b>.25&&b<26.75&&!meshes[f-1].blocks.some(([l,h,m,n])=>a>l&&a<h&&b>m&&b<n)}
function enter(r){if(!f)floor(3);walk=true;route=null;sel=r;x=49.5;z=13.5;yaw=PI/2;pitch=.09;
 if(r?.stair){const s=r.stair;const lane=s.lanes.find(t=>t.up===(f<3));x=(lane.l+lane.h)/2;z=s.b+2.35;yaw=0;pitch=.25;ui();refresh();return}
 if(r){const d=r.door;let a=d?(d.h?d.v:d.b):r.cx,b=d?(d.h?d.b:d.v):r.cz;const candidates=[];for(let i=r.x+.5;i<r.X-.35;i+=.24)for(let j=r.z+.5;j<r.Z-.35;j+=.24)candidates.push([i,j,(i-a)**2+(j-b)**2]);const pt=candidates.sort((a,b)=>a[2]-b[2]).find(([i,j])=>free(i,j));if(pt){[x,z]=pt;yaw=Math.atan2(r.cx-x,z-r.cz)}}ui();refresh()}
function toggle(){if(walk)floor(f);else enter(sel)}
function map(){const hint=stairHint();$('hint').textContent=hint;$('hint').hidden=!hint;const ctx=$('mini').getContext('2d');ctx.clearRect(0,0,600,162);ctx.fillStyle='#e1e8e6';ctx.fillRect(0,0,600,162);let name='走廊';for(const r of plans[f-1].rooms){ctx.fillStyle=ink[r.k]+'69';ctx.fillRect(r.x*6+1,r.z*6+1,(r.X-r.x)*6-2,(r.Z-r.z)*6-2);if(x>r.x&&x<r.X&&z>r.z&&z<r.Z)name=r.id+' '+r.name} $('where').textContent=route?route.lo+'F ↔ '+(route.lo+1)+'F · '+route.id:f+'F · '+name;ctx.save();ctx.translate(x*6,z*6);ctx.rotate(yaw);ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(13,12);ctx.lineTo(0,7);ctx.lineTo(-13,12);ctx.closePath();ctx.fillStyle='#e25427';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke();ctx.restore()}
function measureTags(){const tags=$('tags');tags.hidden=false;for(const el of tags.children)el.hidden=false;
 for(const el of tags.children){el.halfWidth=el.offsetWidth/2;el.halfHeight=el.offsetHeight/2}}
function size(){let k=min(devicePixelRatio,2);canvas.width=innerWidth*k;canvas.height=innerHeight*k;if(!walk){measureTags();reset();}refresh()}
function zoom(t){if(!walk){dist=clamp(dist*t,8,fit*1.8);refresh()}}
// 鼠标平移单独反转前后轴；不改变左右、旋转或双指手势。
function pan(dx,dy){const k=-dist/lens(); x=clamp(x-k*(dx*cos(yaw)+dy*sin(yaw)),0,100);z=clamp(z-k*(dx*sin(yaw)-dy*cos(yaw)),0,27);refresh()}
const touches=new Map();canvas.oncontextmenu=e=>e.preventDefault();canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY])};canvas.onlostpointercapture=e=>touches.delete(e.pointerId);
canvas.onpointermove=e=>{const prev=touches.get(e.pointerId);if(!prev)return;const [a,b]=prev,u=e.clientX,v=e.clientY,dx=a-u,dy=b-v;touches.set(e.pointerId,[u,v]);
 if(!walk&&touches.size>1){const [i,j]=[...touches].find(p=>p[0]!==e.pointerId)[1];zoom(Math.hypot(a-i,b-j)/max(1,Math.hypot(u-i,v-j)));pan(dx/2,dy/2)}else if(!walk&&(e.buttons!==1||e.shiftKey))pan(dx,-dy);else{yaw-=dx*.006;pitch=clamp(pitch-dy*.006,walk?-1.4:.06,PI/2);refresh()}};
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.0015,-.45,.45)))};
for(const el of $('levels').children)el.onclick=()=>floor(+el.dataset.f);$('room').onchange=e=>{let v=e.target.value;if(v==='')floor(f);else focusRoom(plans[f-1].rooms[+v]);e.target.blur()};
$('stair').onclick=()=>focusRoom(plans[(f||2)-1].rooms.find(r=>r.id==='中梯'));
$('mode').onclick=toggle;$('enter').onclick=toggle;$('close').onclick=$('reset').onclick=reset;$('wall').onclick=()=>{transparent=!transparent;ui();refresh()};$('top').onclick=()=>{if(!f){joined=!joined;floor(0);return}pitch=PI/2;yaw=0;refresh()};$('labels').onclick=()=>{labels=!labels;ui();refresh()};$('plus').onclick=()=>zoom(.72);$('minus').onclick=()=>zoom(1/.72);
let last=0,moving=false;function move(t){moving=false;if(!walk||!keys.size)return;const dt=min(.05,(t-last)/1000);last=t;const has=k=>+keys.has(k),a=has('KeyW')-has('KeyS'),b=has('KeyD')-has('KeyA');yaw+=(has('ArrowRight')-has('ArrowLeft'))*dt*1.65;const step=dt*(route?2.55:4.5)/max(1,Math.hypot(a,b)),u=x+step*(a*sin(yaw)+b*cos(yaw)),v=z+step*(-a*cos(yaw)+b*sin(yaw));stride(u,z);stride(x,v);refresh();moving=true;requestAnimationFrame(move)}
function press(k){if(!walk)return;keys.add(k);if(!moving){moving=true;last=performance.now();requestAnimationFrame(move)}}
window.onkeydown=e=>{if(e.code==='Escape'&&walk)toggle();if(walk&&['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight'].includes(e.code))press(e.code)};window.onkeyup=e=>keys.delete(e.code);window.onblur=()=>keys.clear();
for(const el of $('pad').children){el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);press(el.dataset.key)};el.onlostpointercapture=()=>keys.delete(el.dataset.key)}
// 门牌号不一定唯一。用楼层与本层序号组合标识每个房间，107/108 共用一个入口。
const query=$('query'),finder=$('finder'),results=$('results');
const normalizeId=value=>String(value??'').normalize('NFKC').toUpperCase().replace(/\s+/g,'').replace(/号(?:教室|房间)?$|室$/,'');
const directory=plans.flatMap(p=>p.rooms).filter(r=>/^[0-9]/.test(r.id)).map(r=>({room:r,key:r.f+':'+r.i,aliases:[r.id,...r.id.split('·')]}));
function matchesFor(value,partial=false){
 const q=normalizeId(value);if(!q)return [];
 const exact=directory.filter(e=>e.aliases.includes(q));
 return partial?exact.concat(directory.filter(e=>!exact.includes(e)&&e.aliases.some(s=>s.startsWith(q)))):exact;
}
function hideResults(){results.hidden=true;results.replaceChildren()}
function locate(key){
 const entry=directory.find(e=>e.key===key);if(!ready||!entry)return false;
 const r=entry.room;hideResults();query.value=r.id;query.blur();keys.clear();labels=true;
 if(walk||f!==r.f)floor(r.f);focusRoom(r);return true;
}
function showResults(submit=false){
 hideResults();const q=normalizeId(query.value);if(!q&&!submit)return;
 const exact=matchesFor(q);if(submit&&exact.length===1){locate(exact[0].key);return}
 const list=exact.length>1?exact:matchesFor(q,true);
 const hint=document.createElement('small');hint.textContent=!q?'请输入门牌号，例如 305 或 308A':!list.length?'没找到这个门牌号，请核对后再试':exact.length>1?'同号房间，请按用途选择':'选择房间定位 · 回车查完整门牌号';
 results.append(hint);
 for(const {key,room:r} of list){
  const btn=document.createElement('button');btn.type='button';const badge=document.createElement('b');badge.textContent=r.f+'F · '+r.id;btn.append(badge,r.name);btn.onclick=()=>locate(key);results.append(btn);
 }
 results.hidden=false;results.scrollTop=0;
}
finder.onsubmit=e=>{e.preventDefault();showResults(true)};
query.oninput=()=>showResults();query.onfocus=()=>{keys.clear();query.select();showResults()};
finder.onkeydown=e=>{e.stopPropagation();if(e.isComposing)return;
 if(e.key==='Escape'){e.preventDefault();hideResults();query.blur();return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const items=[query,...results.querySelectorAll('button')];const i=items.indexOf(e.target);items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()}
};
document.addEventListener('pointerdown',e=>{if(!finder.contains(e.target))hideResults()});
document.addEventListener('focusin',e=>{if(!finder.contains(e.target))hideResults()});
function openRoom(value){const rows=matchesFor(value);if(rows.length===1)return locate(rows[0].key);query.value=String(value??'').slice(0,32);showResults(true);return false}
function readLink(){const q=new URLSearchParams(location.hash.slice(1)).get('room');if(q)openRoom(q)}
function setupSearch(){
 window.campusMap=Object.freeze({find:value=>matchesFor(value).map(({key,room:r})=>({key,id:r.id,floor:r.f,name:r.name})),open:openRoom,locate});
 window.addEventListener('hashchange',readLink);readLink();
}
load().then(()=>{ready=true;window.onresize=size;size();floor(0);setupSearch();$('msg').hidden=true}).catch(e=>{$('msg').textContent='打开失败：'+e.message;console.error(e)});
