const fs=require('fs'), path=require('path'),url=require('url');
const tmp=process.env.TEMP;fs.mkdirSync(tmp,{recursive:true});process.env.TMP=process.env.TEMP=tmp;
(async()=>{const {chromium}=await import(url.pathToFileURL(path.resolve(process.argv[2],'index.mjs')));
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-background-networking']});
try{const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>{console.error(e);process.exitCode=1});
if(!process.argv[3]){console.log('WebGL2:',await p.evaluate(()=>!!document.createElement('canvas').getContext('webgl2')));return;}
p.on('console',m=>{if(m.type()==='error')console.error(m.text())});await p.goto(url.pathToFileURL(path.resolve(process.argv[3])).href);
await p.waitForFunction(()=>document.getElementById('msg').hidden||document.getElementById('msg').textContent.includes('失败'),null,{timeout:7000});
console.log(await p.title(),await p.locator('.tag').count(),await p.evaluate(()=>document.getElementById('msg').hidden?'ready':document.getElementById('msg').textContent));
const assert=require('assert');const click=async s=>p.locator(s).evaluate(e=>e.click());
const snap=async name=>{await p.waitForFunction(()=>!dirty);await p.screenshot({path:name+'.png'})};
await click('#stair');await snap('stair-close');await click('#enter');await snap('stair-walk');
const tests=await p.evaluate(()=>{
 const cases=[];const check=(ok,s)=>{if(!ok)throw Error(s+JSON.stringify([f,x,z,route?.id,footHeight()]))};
 for(const shaft of shafts)for(const dest of [2,3])for(const ascending of [true,false])for(const side of shaft.stair.lanes.filter(t=>!t.up)){
  const s=shaft.stair,wide=s.lanes.find(t=>t.up),from=ascending?dest-1:dest,to=ascending?dest:dest-1,mid=t=>(t.l+t.h)/2;
  floor(from);enter(plans[from-1].rooms.find(r=>r.id===shaft.id));x=mid(ascending?wide:side);z=12.1;
  function go(a,b){const u=x,v=z,len=Math.ceil(Math.hypot(a-x,b-z)/.068);for(let j=1;j<=len;j++){const height=footHeight();stride(u+(a-u)*j/len,v+(b-v)*j/len);check(Math.abs(footHeight()-height)<.03,'vertical jump')}check(Math.abs(x-a)+Math.abs(z-b)<.001,'blocked ' +[a,b])}
  go(x,1.08);check(Math.abs(footHeight()-(dest-1.5)*rise)<1e-5,'landing');go(mid(ascending?side:wide),z);go(x,12.1);
  check(!route&&f===to&&Math.abs(footHeight()-(to-1)*rise)<1e-6,'arrival');cases.push(shaft.id+from+'->'+to);
 }
 floor(2);enter(plans[1].rooms.find(r=>r.id==='中梯'));draw();check(gl.getError()===0,'WebGL');return cases;});console.log(tests.length,tests.join(' '));
await p.keyboard.down('w');await p.waitForFunction(()=>route&&z<1.55);await p.keyboard.up('w');await p.keyboard.down('a');await p.waitForFunction(()=>x<49.55);await p.keyboard.up('a');await p.keyboard.down('s');await p.waitForFunction(()=>f===3&&!route,null,{timeout:8000});await p.keyboard.up('s');console.log('WASD arrival',await p.evaluate(()=>[f,x,z,footHeight()]));
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});