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
await click('[data-f="1"]');
const flicker=await p.evaluate(()=>{
 const r=plans[0].rooms.find(r=>r.id.includes('108')), vals=[];
 for(let i=0;i<20;i++){pitch=.45+.04*i;yaw=.25*Math.sin(i*.38);draw();const v=[r.cx-cam.eye[0],.097-cam.eye[1],r.cz-cam.eye[2]];
 const dot=t=>t.reduce((s,a,j)=>s+v[j]*a,0),k=cam.focal/dot(cam.dir),u=Math.round(innerWidth/2+k*dot(cam.right)),w=Math.round(innerHeight/2+k*dot(cam.up));
 const buf=new Uint8Array(24*12*4);gl.readPixels(u-12,w-6,24,12,gl.RGBA,gl.UNSIGNED_BYTE,buf);let bad=0;for(let j=2;j<buf.length;j+=4)if(buf[j]>210)bad++;vals.push(bad)}
 return {whitePixels:vals.reduce((a,b)=>a+b),frames:vals.filter(x=>x>0).length,depth:gl.getParameter(gl.DEPTH_BITS)};});console.log('108 floor test:',flicker);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});