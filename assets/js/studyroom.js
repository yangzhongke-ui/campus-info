
let DATA=null, FILTER='all';
function rateColor(rate){
  if(rate>=0.9) return '#e0574a';
  if(rate>=0.65) return '#e8a33d';
  return '#0f9d58';
}
function ratePill(rate){
  if(rate>=0.9) return '<span class="pill bad">紧张</span>';
  if(rate>=0.65) return '<span class="pill warn">较满</span>';
  return '<span class="pill ok">宽松</span>';
}
function filtered(){
  const rooms = DATA.studyroom.rooms.slice();
  if(FILTER==='power') return rooms.filter(r=>r.power);
  if(FILTER==='free') return rooms.filter(r=>r.cap-r.used>=20);
  if(FILTER==='lib') return rooms.filter(r=>r.type==='图书馆');
  return rooms;
}
function renderKpi(){
  const rooms = DATA.studyroom.rooms;
  const totalCap = rooms.reduce((a,r)=>a+r.cap,0);
  const totalUsed = rooms.reduce((a,r)=>a+r.used,0);
  const free = totalCap-totalUsed;
  const best = rooms.reduce((a,b)=>((b.cap-b.used)>(a.cap-a.used)?b:a), rooms[0]);
  const items=[
    ['总座位', totalCap, '个'],
    ['当前占用', totalUsed, '人'],
    ['空余座位', free, '座'],
    ['推荐去', best.name.split(' ')[0], '余 '+(best.cap-best.used)+' 座']
  ];
  const box=document.getElementById('srKpi'); box.innerHTML='';
  for(const [l,v,u] of items){
    const d=document.createElement('div'); d.className='card';
    d.innerHTML='<div class="lbl">'+l+'</div><div class="kpi" style="font-size:'+(String(v).length>6?'22px':'30px')+'">'+v+'<small>'+u+'</small></div>';
    box.appendChild(d);
  }
}
function renderList(){
  const box=document.getElementById('srList'); box.innerHTML='';
  const rooms=filtered().slice().sort((a,b)=>(b.cap-b.used)-(a.cap-a.used));
  for(const r of rooms){
    const rate=r.used/r.cap;
    const d=document.createElement('div'); d.className='card';
    d.innerHTML=
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">'+
      '<div><b>'+r.name+'</b><div class="small muted">'+r.type+' · 开放 '+r.open+' · '+(r.power?'有插座':'无插座')+'</div></div>'+
      ratePill(rate)+'</div>'+
      '<div style="margin-top:12px"><div style="display:flex;justify-content:space-between;font-size:13px">'+
      '<span>占用 '+r.used+'/'+r.cap+'</span><span style="color:'+rateColor(rate)+'">'+Math.round(rate*100)+'%</span></div>'+
      '<div class="bar" style="margin-top:6px"><i style="width:'+(rate*100).toFixed(0)+'%;background:'+rateColor(rate)+'"></i></div></div>'+
      '<div class="small muted" style="margin-top:10px">'+r.note+'</div>';
    box.appendChild(d);
  }
}
function renderChart(){
  const t=DATA.studyroom.trend;
  const c=window.echarts.init(document.getElementById('chartTrend'));
  c.setOption({
    tooltip:{trigger:'axis'},
    legend:{data:['图书馆A区','图书馆B区','教学楼']},
    grid:{left:50,right:20,top:40,bottom:50},
    xAxis:{type:'category',data:t.map(x=>x.t)},
    yAxis:{type:'value',name:'占用人数'},
    series:[
      {name:'图书馆A区',type:'line',smooth:true,data:t.map(x=>x.A),lineStyle:{color:'#e0574a',width:2.5},itemStyle:{color:'#e0574a'}},
      {name:'图书馆B区',type:'line',smooth:true,data:t.map(x=>x.B),lineStyle:{color:'#e8a33d',width:2.5},itemStyle:{color:'#e8a33d'}},
      {name:'教学楼',type:'line',smooth:true,data:t.map(x=>x.C),lineStyle:{color:'#2f6fed',width:2.5},itemStyle:{color:'#2f6fed'}}
    ]
  });
  window.addEventListener('resize',()=>c.resize());
}
function init(){
  loadData().then(d=>{
    DATA=d;
    renderKpi(); renderList(); renderChart();
    document.querySelectorAll('[data-f]').forEach(b=>{
      b.onclick=()=>{
        FILTER=b.dataset.f;
        document.querySelectorAll('[data-f]').forEach(x=>{x.style.background='#fff';x.style.color='#2f6fed';});
        b.style.background='#2f6fed'; b.style.color='#fff';
        renderList();
      };
    });
  });
}
init();
