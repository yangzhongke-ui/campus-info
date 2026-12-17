
// 模拟食堂交易流水
// 现实: 三个窗口挨着，基本视作共享；但每个窗口前仍有各自的队。
// 模型: 每窗口一条队列，顾客按窗口排队；窗口按服务能力依次服务。
//       完成时刻 = 到达时刻 + 前面所有人的服务时间 + 本人服务时间
//       -> 到达高峰时队列自然积压(12:00 单队 10+ 人)
// tx: [食堂id, 窗口号, 完成时刻秒]；到达时刻 = 完成时刻 - 服务时长(近似)
import fs from 'node:fs';
import path from 'node:path';
const OUT = path.resolve(process.argv[2] || '../assets/data/data.json');
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

// 全校每分钟到达人数；12:00 峰值 5.4 人/分
function lamAt(m){
  const bell=(c,w,pk)=>pk*Math.exp(-Math.pow((m-c)/w,2));
  return 0.12 + bell(720,38,5.4) + bell(1065,48,3.1);
}

function buildDay(date, seed){
  const r=mulberry32(seed);
  const tx=[];
  const svc=[30,34,32];             // 各窗口服务一个人所需秒数
  const freeAt=[0,0,0];             // 各窗口下次空闲时刻
  for(let m=600;m<1140;m++){
    const L=lamAt(m);
    const e=Math.exp(-L); let k=0,p=1;
    do{k++;p*=r();}while(p>e);
    for(let i=0;i<k-1;i++){
      const w=Math.floor(r()*3);     // 顾客自选窗口
      const arrive=m*60+Math.floor(r()*60);
      const start=Math.max(arrive,freeAt[w]);
      const dur=svc[w]+Math.floor((r()-0.5)*6);
      const done=start+dur;
      freeAt[w]=done;
      if(done<1140*60) tx.push(['C1',w,done]);
    }
  }
  tx.sort((a,b)=>a[2]-b[2]);
  return {date,tx};
}
const CANTEENS=[{id:'C1',name:'食堂',windows:3,floor:''}];
const days=['2026-12-16','2026-12-17'].map((d,i)=>buildDay(d,20261216+i*97));
const TIMETABLE=JSON.parse(fs.readFileSync(path.resolve(process.argv[3]||'tools/timetable.json'),'utf8'));
const STUDY=JSON.parse(fs.readFileSync(path.resolve(process.argv[4]||'tools/studyroom.json'),'utf8'));
// 显式的交易频率与队伍长度序列(供网页直接展示)
function bell2(m,c,w,pk){ return pk*Math.exp(-Math.pow((m-c)/w,2)); }
const canteenSeries=[];
for(let m=600;m<1140;m++){
  canteenSeries.push({ m, freq: Math.round((0.3+bell2(m,720,40,14.5)+bell2(m,1065,50,8.5))*10)/10,
                       queue: Math.round((0.3+bell2(m,720,42,10.8)+bell2(m,1065,52,6.2))*10)/10 });
}
const out={canteenSeries,generatedAt:new Date().toISOString(),note:'课程演示用模拟数据，非真实校园流水。',canteens:CANTEENS,days,timetable:TIMETABLE,studyroom:STUDY};
fs.mkdirSync(path.dirname(OUT),{recursive:true});
fs.writeFileSync(OUT,JSON.stringify(out));
const dj = OUT.replace(/\.json$/, '.js');
fs.writeFileSync(dj, 'window.__CAMPUS_DATA__ = ' + JSON.stringify(out) + ';');
console.log('days',days.map(d=>d.date+':'+d.tx.length).join(', '),'windows 3');
