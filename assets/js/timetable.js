
// 课表页：周一至周五 × 节次 的课表网格，点格子看位置指引
const D = window.__CAMPUS_DATA__;
const DAYS = ['','周一','周二','周三','周四','周五'];
// 行 = 按上课时间划分的时段, 与课表 app 的显示一致
const PERIODS = [
  {id:'m1', label:'1-2节', time:'08:00-09:35', from:'08:00', to:'09:35'},
  {id:'m2', label:'3-5节', time:'09:55-12:20', from:'09:55', to:'12:20'},
  {id:'m3', label:'6-7节', time:'13:00-14:35', from:'13:00', to:'14:35'},
  {id:'m4', label:'8-10节',time:'14:50-17:25', from:'14:50', to:'17:25'}
];
let CUR = null;
let use3D = true;  // 白教课程默认直接展示三维模型
let use3DByCourse = {};  // 每门课独立记录是否显示三维
// 只有白教的门牌且模型覆盖(204/208, 模型只建了 1-3 层)才启用三维模型
const MODEL_ROOMS = {'204':'204','208':'208'};

function coursesOf(day, periodId){
  const row = PERIODS.find(p=>p.id===periodId);
  if(!row) return [];
  // 课程时段与该行时段有重叠即归入该行
  return D.timetable.filter(c=>{
    if(c.day!==day) return false;
    const t = c.time || '';
    const s = t.split('-')[0], e = t.split('-')[1] || t;
    return s < row.to && e > row.from;
  });
}

function renderGrid(){
  const t = document.getElementById('ttGrid');
  let html = '<thead><tr><th style="width:92px;background:#f8fafd"></th>';
  for(let d=1;d<=5;d++) html += '<th style="text-align:center;padding:10px 6px">' + DAYS[d] + '</th>';
  html += '</tr></thead><tbody>';
  for(const p of PERIODS){
    html += '<tr><td style="background:#f8fafd;padding:8px 6px;vertical-align:top">'
          + '<div style="font-weight:600;font-size:13px">' + p.label + '</div>'
          + '<div style="font-size:11px;color:var(--muted)">' + p.time + '</div></td>';
    for(let d=1;d<=5;d++){
      const cs = coursesOf(d, p.id);
      html += '<td style="padding:0;vertical-align:top;border-bottom:1px solid var(--line)">';
      for(const c of cs){
        html += '<div class="ttCell" data-cid="'+c.id+'" style="cursor:pointer;padding:8px 9px;border-left:4px solid '+c.color+';border-bottom:1px solid var(--line)">'
              + '<div style="font-size:13px;font-weight:600;line-height:1.35">'+c.name+'</div>'
              + '<div style="font-size:11px;color:var(--muted);margin-top:3px">'+c.room+'</div>'
              + '<div style="font-size:11px;color:var(--muted)">'+c.teacher+'</div>'
              + '</div>';
      }
      html += '</td>';
    }
    html += '</tr>';
  }
  html += '</tbody>';
  t.innerHTML = html;
  t.querySelectorAll('.ttCell').forEach(el=>{
    el.onclick=()=>{
      const c = D.timetable.find(x=>x.id===el.dataset.cid);
      if(c) selectCourse(c);
    };
  });
}

// 楼层简图: 按楼分组。白=白家庄校区, 教=教学楼, 实=实验楼
// 只有"白教"在教学楼三维模型范围内(模型覆盖 1-3 层, 门牌 101-319)
const FLOORS = {
  '白教':{name:'白家庄校区 · 教学楼', rooms:[
      {id:'204',name:'204',x:40,y:40,w:120,h:56},
      {id:'208',name:'208',x:190,y:40,w:120,h:56},
      {id:'401机房',name:'401机房',x:40,y:120,w:120,h:56}
    ],
    hall:{x:150,y:200,w:70,h:40,label:'楼梯间'}, lift:{x:330,y:200,w:70,h:40,label:'电梯'},
    door:{x:30,y:200,w:70,h:40,label:'入口'}},
  '白实':{name:'白家庄校区 · 实验楼（无三维模型）', rooms:[
      {id:'二合班',name:'二合班',x:40,y:40,w:130,h:56},
      {id:'三合班',name:'三合班',x:200,y:40,w:130,h:56}
    ],
    hall:{x:150,y:120,w:70,h:44,label:'楼梯间'}, lift:{x:330,y:120,w:70,h:44,label:'电梯'},
    door:{x:30,y:190,w:80,h:40,label:'入口'}},
  '白操':{name:'白家庄校区 · 操场', rooms:[{id:'篮球场',name:'篮球场',x:40,y:40,w:160,h:70}],
    hall:null, lift:null, door:{x:250,y:60,w:70,h:36,label:'校门'}},
  '线上':null
};
function floorOf(course){
  if(course.building.indexOf('白教')===0) return FLOORS['白教'];
  if(course.building.indexOf('白实')===0) return FLOORS['白实'];
  if(course.building.indexOf('白操')===0 || course.building.indexOf('白家庄操场')>=0) return FLOORS['白操'];
  return null;
}

function selectCourse(c){
  CUR = c;
  const map = document.getElementById('floorMap');
  const fl = floorOf(c);
  const title = document.getElementById('floorTitle');
  if(!fl){
    title.textContent = c.building + ' · ' + c.room;
    map.innerHTML = '<div style="padding:40px;text-align:center;color:var(--muted)">该课程为线上授课，无需到校。</div>';
  } else {
    title.textContent = fl.name + ' · ' + c.room;
    let s = '<svg viewBox="0 0 440 260" width="100%" style="display:block">';
    s += '<rect x="0" y="0" width="440" height="260" fill="#fbfcfe"/>';
    if(fl.hall){
      s += '<rect x="'+fl.hall.x+'" y="'+fl.hall.y+'" width="'+fl.hall.w+'" height="'+fl.hall.h+'" fill="#eef2fa" stroke="#d6deec"/>';
      s += '<text x="'+(fl.hall.x+fl.hall.w/2)+'" y="'+(fl.hall.y+fl.hall.h/2+4)+'" text-anchor="middle" font-size="11" fill="#69738a">'+fl.hall.label+'</text>';
    }
    if(fl.lift){
      s += '<rect x="'+fl.lift.x+'" y="'+fl.lift.y+'" width="'+fl.lift.w+'" height="'+fl.lift.h+'" rx="4" fill="#e6f6ed" stroke="#9fd9ba"/>';
      s += '<text x="'+(fl.lift.x+fl.lift.w/2)+'" y="'+(fl.lift.y+fl.lift.h/2+4)+'" text-anchor="middle" font-size="11" fill="#0f9d58">'+fl.lift.label+'</text>';
    }
    if(fl.door){
      s += '<rect x="'+fl.door.x+'" y="'+fl.door.y+'" width="'+fl.door.w+'" height="'+fl.door.h+'" rx="4" fill="#fdf3e0" stroke="#e8c98a"/>';
      s += '<text x="'+(fl.door.x+fl.door.w/2)+'" y="'+(fl.door.y+fl.door.h/2+4)+'" text-anchor="middle" font-size="11" fill="#b57d18">'+fl.door.label+'</text>';
    }
    for(const r of fl.rooms){
      const isT = r.id===c.room;
      s += '<rect x="'+r.x+'" y="'+r.y+'" width="'+r.w+'" height="'+r.h+'" rx="5" fill="'+(isT?'#2f6fed':'#fff')+'" stroke="'+(isT?'#1d4fbb':'#d6deec')+'" stroke-width="'+(isT?2.5:1)+'"/>';
      s += '<text x="'+(r.x+r.w/2)+'" y="'+(r.y+r.h/2+4)+'" text-anchor="middle" font-size="'+(isT?13:12)+'" font-weight="'+(isT?700:500)+'" fill="'+(isT?'#fff':'#1b2230')+'">'+r.name+'</text>';
    }
    // 动线
    const tgt = fl.rooms.find(r=>r.id===c.room) || fl.rooms[0];
    const pts = [];
    if(fl.door) pts.push([fl.door.x+fl.door.w/2, fl.door.y+fl.door.h/2]);
    if(fl.hall) pts.push([fl.hall.x+fl.hall.w/2, fl.hall.y+fl.hall.h]);
    pts.push([tgt.x+tgt.w/2, fl.hall? fl.hall.y+fl.hall.h : tgt.y+tgt.h]);
    pts.push([tgt.x+tgt.w/2, tgt.y+tgt.h]);
    s += '<polyline points="'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'" fill="none" stroke="#e0574a" stroke-width="2.5" stroke-dasharray="6 4"/>';
    s += '<circle cx="'+pts[0][0]+'" cy="'+pts[0][1]+'" r="5" fill="#e8a33d"/>';
    s += '<circle cx="'+(tgt.x+tgt.w/2)+'" cy="'+(tgt.y+tgt.h)+'" r="6" fill="#e0574a"/>';
    s += '</svg>';
    map.innerHTML = s;
  }
  renderRoute(c);
  setupMapToggle(c);
}

function renderRoute(c){
  const box = document.getElementById('routeBox');
  const steps = (c.path||[]).join(' → ');
  const items = [
    ['时间', c.time],
    ['地点', c.building + ' ' + c.room],
    ['参照', c.landmarks],
    ['路线', steps],
    ['走法', c.walk]
  ];
  box.innerHTML = items.map(it=>
    '<div style="padding:8px 0;border-bottom:1px dashed var(--line);display:flex;gap:10px">'
    + '<div style="width:40px;flex:none;color:var(--muted);font-size:13px">'+it[0]+'</div>'
    + '<div style="flex:1;font-size:14px">'+it[1]+'</div></div>').join('');
}

function init(){
  renderGrid();
  const first = D.timetable[0];
  if(first) selectCourse(first);
}
init();


// 三维模型与手绘简图切换
function setupMapToggle(c){
  const btn = document.getElementById('viewToggle');
  const box2d = document.getElementById('floorMap');
  const box3d = document.getElementById('map3d');
  const frame = document.getElementById('mapFrame');
  const isJiao = c.building.indexOf('白教')===0;
  const room = isJiao ? MODEL_ROOMS[c.room] : null;
  if(!room){
    btn.style.display = 'none';
    box2d.style.display = '';
    box3d.style.display = 'none';
    frame.src = 'about:blank';
    return;
  }
  // 每门课独立记录；首次默认显示三维
  if(use3DByCourse[c.id] === undefined) use3DByCourse[c.id] = true;
  const show3D = use3DByCourse[c.id];
  btn.style.display = '';
  btn.textContent = show3D ? '切换手绘简图' : '切换三维视图';
  if(show3D){
    box2d.style.display = 'none';
    box3d.style.display = '';
    const target = './教学楼模型/教学楼_交互漫游.html#room=' + encodeURIComponent(room);
    if(frame.src.indexOf('room='+encodeURIComponent(room)) < 0) frame.src = target;
  } else {
    box2d.style.display = '';
    box3d.style.display = 'none';
  }
  btn.onclick = () => {
    use3DByCourse[c.id] = !use3DByCourse[c.id];
    setupMapToggle(c);
  };
}
