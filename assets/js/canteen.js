
// 吃饭页：三个窗口视为共享队列，展示交易频率 + 估算平均队伍长度
const D = window.__CAMPUS_DATA__;
const S = D.canteenSeries;           // [{m, freq, queue}]
let NOW = 720;                       // 默认 12:00
let chart=null;

function hhmm(min){ const h=Math.floor(min/60),m=Math.round(min%60); return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'); }
function at(m){ return S[Math.min(Math.max(m-600,0), S.length-1)]; }

// 找未来 2 小时内第一个不挤(<=2 人)的时段；找不到则取队伍最短的时刻
function bestSlot(){
  let best=null;
  for(let m=NOW; m<=Math.min(NOW+120,1139); m+=5){
    const s=at(m);
    if(!best || s.queue < best.q) best={m, q:s.queue};
    if(m > NOW && s.queue <= 2) return {m, q:s.queue};
  }
  return best;
}

function level(q){
  if(q>=8) return {txt:'很挤', color:'#e0574a'};
  if(q>=4) return {txt:'较挤', color:'#e8a33d'};
  if(q>=1.5) return {txt:'正常', color:'#2f6fed'};
  return {txt:'较空', color:'#0f9d58'};
}

function render(){
  const s = at(NOW);
  const lv = level(s.queue);
  const best = bestSlot();
  const blv = level(best.q);

  document.getElementById('kpiTime').textContent = hhmm(NOW);
  document.getElementById('kpiSub').textContent = lv.txt;
  document.getElementById('kpiFreq').innerHTML = s.freq + '<small>笔/分</small>';
  document.getElementById('kpiQueue').innerHTML = s.queue + '<small>人</small>';
  document.getElementById('kpiQueueSub').textContent = '每条队伍约 ' + s.queue + ' 人';
  const busy = s.queue >= 4;                 // 较挤及以上才算高峰
  const hasBetter = best.q < s.queue - 0.3;
  let advTitle, advSub, advColor;
  if(!busy){
    advTitle = '现在就去';
    advSub = '当前每条队伍约 ' + s.queue + ' 人';
    advColor = lv.color;
  } else if(hasBetter){
    advTitle = hhmm(best.m);
    advSub = '届时每条队伍约 ' + best.q + ' 人（约 ' + Math.round(best.m - NOW) + ' 分钟后）';
    advColor = blv.color;
  } else {
    advTitle = '错开高峰';
    advSub = '未来一小时内没有明显更空的时段';
    advColor = lv.color;
  }
  document.getElementById('kpiAdvice').innerHTML = advTitle;
  document.getElementById('kpiAdvice').style.color = advColor;
  document.getElementById('kpiAdviceSub').textContent = advSub;
  document.getElementById('timeLabel').textContent = hhmm(NOW);

  // 建议区
  const box = document.getElementById('advice');
  let lines = [];
  lines.push('<div style="padding:7px 0;border-bottom:1px dashed var(--line)"><b style="color:'+lv.color+'">'+hhmm(NOW)+'</b>　交易频率 '+s.freq+' 笔/分，平均每条队伍约 <b>'+s.queue+' 人</b>（'+lv.txt+'）</div>');
  if(!busy){
    lines.push('<div style="padding:7px 0;border-bottom:1px dashed var(--line)">当前时段较空，建议<b>直接前往</b></div>');
  } else if(hasBetter){
    lines.push('<div style="padding:7px 0;border-bottom:1px dashed var(--line)">建议 <b style="color:'+blv.color+'">'+hhmm(best.m)+'</b> 前后再来，届时每条队伍约 '+best.q+' 人</div>');
  } else {
    lines.push('<div style="padding:7px 0;border-bottom:1px dashed var(--line)">未来一小时内没有明显更空的时段，建议错开高峰</div>');
  }
  // 高峰提示
  let peak=null, peakM=0;
  for(const x of S){ if(x.queue>peak){peak=x.queue; peakM=x.m;} }
  lines.push('<div style="padding:7px 0">全天高峰在 <b>'+hhmm(peakM)+'</b>，每条队伍约 '+peak+' 人；'+hhmm(peakM-40)+'–'+hhmm(peakM+40)+' 建议避开</div>');
  box.innerHTML = lines.join('');

  if(chart){
    chart.setOption({
      tooltip:{trigger:'axis'},
      legend:{data:['平均队伍长度（人）','交易频率（笔/分钟）']},
      grid:{left:55,right:60,top:40,bottom:55},
      xAxis:{type:'category',data:S.map(x=>hhmm(x.m)),axisLabel:{interval:29}},
      yAxis:[
        {type:'value',name:'队伍长度（人）',min:0},
        {type:'value',name:'笔/分钟',min:0,splitLine:{show:false}}
      ],
      series:[
        {name:'平均队伍长度（人）',type:'line',smooth:true,data:S.map(x=>x.queue),
         lineStyle:{width:2.5,color:'#e0574a'},itemStyle:{color:'#e0574a'},
         areaStyle:{color:'rgba(224,87,74,.10)'},
         markLine:{silent:true,symbol:'none',data:[{xAxis:hhmm(NOW),label:{formatter:'现在'}}],lineStyle:{color:'#16223c',type:'dashed'}}},
        {name:'交易频率（笔/分钟）',type:'line',yAxisIndex:1,smooth:true,data:S.map(x=>x.freq),
         lineStyle:{width:2,color:'#2f6fed'},itemStyle:{color:'#2f6fed'}}
      ]
    },true);
  }
}

function init(){
  chart = echarts.init(document.getElementById('chartDay'));
  window.addEventListener('resize',()=>chart.resize());
  const sl=document.getElementById('timeSlider'); sl.value=NOW;
  sl.oninput=()=>{NOW=+sl.value;render();};
  let playing=false,timer=null;
  document.getElementById('playBtn').onclick=()=>{
    playing=!playing;
    document.getElementById('playBtn').textContent=playing?'⏸ 暂停':'▶ 自动播放';
    if(playing) timer=setInterval(()=>{let n=NOW+5;if(n>1135)n=600;NOW=n;sl.value=n;render();},700);
    else clearInterval(timer);
  };
  render();
}
init();
