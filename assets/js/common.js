
// 公共工具: 加载数据 + 时间格式化
// 注意: 直接双击 HTML 时浏览器是 file:// 协议, fetch 本地 JSON 会被 CORS 拦截。
// 因此这里做两级回退: 先 fetch, 失败则用页面内联的 __CAMPUS_DATA__ 。
async function loadData(){
  if (window.__CAMPUS_DATA__) return window.__CAMPUS_DATA__;
  try{
    const r = await fetch('assets/data/data.json');
    if (r.ok) return await r.json();
  }catch(e){ /* file:// 下必然失败, 走下面的兜底 */ }
  return null;
}
function nowMin(){ const d=new Date(); return d.getHours()*60+d.getMinutes(); }
