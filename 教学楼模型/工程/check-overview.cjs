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
for(const [width,height] of [[2434,1104],[1366,768],[1920,1080],[1440,900]]){
 await p.setViewportSize({width,height});await p.waitForFunction(w=>innerWidth===w&&canvas.width===w&&!dirty,width);
 const stats=await p.evaluate(()=>{const rooms=[...document.querySelectorAll('.tag:not(.level)')];const shown=rooms.filter(e=>!e.hidden);const rects=shown.map(e=>e.getBoundingClientRect());
 const clash=rects.filter((a,i)=>rects.some((b,j)=>i!==j&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top));
 return {missing:rooms.filter(e=>e.hidden).map(e=>e.room.id),shown:shown.length,overlap:clash.length,gl:gl.getError()}});console.log(width,stats);assert(!stats.gl&&!stats.overlap);
}
await p.getByRole('button',{name:'305',exact:true}).click();assert(await p.evaluate(()=>f===3&&sel.id==='305'));await click('[data-f="0"]');await click('#labels');await p.waitForFunction(()=>!dirty);assert(await p.locator('.tag:visible').count()===0);await click('#labels');await p.waitForFunction(()=>!dirty);
const opacity=await p.evaluate(()=>{floor(3);x=50;z=13.5;pitch=.005;yaw=0;dist=65;draw();
 const m=meshes[2],sample=(outer,inner)=>{gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bindVertexArray(m.vao);gl.uniform1i(loc.wall,1);gl.depthMask(false);gl.enable(gl.BLEND);
 for(let i=0;i<m.panels.length;i++){const s=m.panels[i];if((outer&&s.edge===4)||(inner&&!s.edge&&s.Z-s.z<.5))gl.drawElements(gl.TRIANGLES,36,gl.UNSIGNED_INT,(m.opaque+36*i)*4)}
 gl.depthMask(true);gl.disable(gl.BLEND);const a=new Uint8Array(canvas.width*4);gl.readPixels(0,Math.round(canvas.height/2+cam.focal*.65/dist),canvas.width,1,gl.RGBA,gl.UNSIGNED_BYTE,a);return [...a].filter((v,i)=>i%4===3)};
 const a=sample(true,false),b=sample(false,true),c=sample(true,true);let i=a.findIndex((v,i)=>v>=31&&v<=35&&b[i]>178&&b[i]<184);return [a[i],b[i],c[i],gl.getError()]});console.log('opacity /255 exterior, two interiors, all three, GL error',opacity);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
