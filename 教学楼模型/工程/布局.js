// 图纸坐标：西→东为 x，北→南为 z。100 × 27 是归一化画布，不是米。
const floors=[[],[],[],[]], kinds={c:'教室',m:'机房',o:'办公及其他',t:'卫生间',s:'楼梯',u:'待核实'};
function room(f,x,z,X,Z,tag,side,at=.5){
 const [id,k='o',name]=tag.split('/'); const r={f,x,z,X,Z,id,k,name:name||kinds[k],side,at}; floors[f].push(r);return r;
}
function row(f,top,x,xs,tags){tags.split(' ').forEach((tag,i)=>{let X=xs[i];if(tag!=='-')room(f,x,top?0:16,X,top?11:27,tag,top?'S':'N');x=X})}
function ends(f,east,tags){const [a,b,c]=tags.split(' ');let p=east?88:13,q=east?91.5:10;
 room(f,east?p:0,0,east?100:p,8.5,a,'S',east?.13:.88);
 room(f,east?q:0,8.5,east?100:q,18.5,b,east?'W':'E');
 room(f,east?p:0,18.5,east?100:p,27,c,'N',east?.13:.88);}
const west='西梯/s/西楼梯',mid='中梯/s/中楼梯',east='东梯/s/东楼梯',wcF='女卫/t/女卫生间',wcM='男卫/t/男卫生间';
ends(3,false,'312/c 311/c 310/c');ends(3,true,'317/m/计算机基础训练室 318/m/计算机基础训练室 319/c');
row(3,true,13,[17.5,24,35,48.6,54.3,65,77.5,83.5,88],[west,wcF,'313/c','314/c',mid,'315/c','316/c',wcM,east].join(' '));
row(3,false,13,[18,23.5,29,39,49.5,56,66.5,76.5,82.5,88],'309/o/继续教育教务办公室 308A/o/财务室 308/o/保卫办公室 307/c 306/c 305/c 304/c 303/c 302/o/电教办公室 301/o/电教工作室');
ends(2,false,'?/u ?/u ?/u');ends(2,true,'218/c 219/c 220/c');
row(2,true,13,[17.5,24,35,48.6,54.3,64,72.5,77.5,83.5,88],[west,wcF,'213/c','214/c',mid,'215/c','216/o/保卫监控室','217/o/副院长办公室',wcM,east].join(' '));
row(2,false,13,[18,23.5,34,44.5,51,62,73,78,83,88],'?/u ?/u 208/c 207/c 206/c 205/c 204/c 203/o/副院长办公室 202/o/党委副书记办公室 201/o/党委书记办公室');
ends(1,false,'113/o/金工实习中心铣工车间2 112/o/数控加工工艺实验室2 111/o/数控加工工艺实验室1');
room(1,88,0,100,7.6,'122/o/汽车构造实验室','S',.14);room(1,91.5,7.6,100,14,'123/o/检测与质量工程系办公室','W',.32);room(1,91.5,14,100,17.5,'124/u','W');room(1,88,17.5,100,27,'125/o/视频会议室','N',.14);
row(1,true,13,[17.5,24,36,42.5,46.5],[west,wcF,'114/o/工程基础教学部办公室','115/o/教学科研办公室2','116/u'].join(' '));
room(1,46.5,0,48.6,6.5,'116A/o/消防泵室','S');room(1,48.6,0,54.3,6.5,mid,'S');room(1,54.3,0,56.5,6.5,'117A/o/保安队长室','S');
row(1,true,56.5,[62,70,74,78.5,83.5,88],['117/o/继续教育办公室','118/o/公共基础课教研室','119/u','120/o/综合办公室','121/o/教学科研成果展示室',east].join(' '));
row(1,false,13,[17.5,23.5,36,40.5,46.5],'110/u 109/o/文印室 108·107/o/教学科研办公室1 106/o/团委 105/o/学生工作办公室');
room(1,46.5,20.7,50,27,'105A/o/广播站','N');room(1,53.5,20.7,57,27,'104A/o/保安值班室','N');
row(1,false,57,[65,69.5,74,79.5,84.5,88],'103/o/教师休息室 103A/u 103/o/院长办公室 102/o/综合办公室 - 101/o/副院长办公室');
room(1,79.5,16,84.5,19.5,'杂物间/o/杂物间','N');room(1,79.5,19.5,84.5,27,'浴室/o/男浴室','');
// 只沿实拍图的墙段建模，保留共墙，只在面向过道的一边开门。
function walls(f){const all={};function add(h,b,a,e,door){let line=all[h+':'+b]??={h,b,parts:[],gaps:[]};line.parts.push([a,e]);if(door!==null)line.gaps.push(door)}
 for(const r of floors[f]){let {x,z,X,Z,side,at,k}=r;for(const s of 'NSWE'){let h='NS'.includes(s),a=h?x:z,e=h?X:Z,b=({N:z,S:Z,W:x,E:X})[s],d=null;
 if(s===side){let w=k==='s'?e-a-.32:Math.min(2.18,e-a-.42),v=Math.max(a+w/2+.13,Math.min(e-w/2-.13,a+(e-a)*at));d=[v-w/2,v+w/2];r.door={h,b,v,w}}add(h,b,a,e,d)}}
 let out=[];for(let {h,b,parts,gaps} of Object.values(all)){const points=[...new Set([...parts,...gaps].flat())].sort((a,b)=>a-b);for(let i=1;i<points.length;i++){let a=points[i-1],e=points[i],c=(a+e)/2;if(parts.some(([l,r])=>l<c&&r>c)&&!gaps.some(([l,r])=>l<c&&r>c))out.push({h,b,a,e})}}return out}
// 楼梯井由各层共用同一轴线。a 是半层平台边，b 是走廊一侧的起步边。
for(const rooms of floors.slice(1))for(const r of rooms.filter(r=>r.k==='s')){
 const middle=r.id==='中梯',l=r.x+.13,h=r.X-.13,edges=middle?[0,.2,.8,1]:[0,.5,1];
 const lanes=edges.slice(1).map((v,i)=>({l:l+(h-l)*edges[i],h:l+(h-l)*v,up:i===(middle?1:0)}));
 r.stair={l,h,a:middle?2:2.35,b:middle?6.35:8.35,n:middle?10:12,lanes,rise:3.08};
}
for(let f=1;f<=3;f++){walls(f);floors[f].forEach((r,i)=>{r.i=i;r.cx=(r.x+r.X)/2;r.cz=(r.z+r.Z)/2})}
