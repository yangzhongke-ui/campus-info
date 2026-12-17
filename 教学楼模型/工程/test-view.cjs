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
assert(await p.evaluate(()=>f===0&&transparent&&gap()===24&&meshes.every(m=>m.walls>0)&&gl.getError()===0));
await snap('all-check');await click('#top');await snap('stack-check');assert(await p.evaluate(()=>gap()<4));
await click('#top');await click('#wall');assert(await p.evaluate(()=>!transparent));await click('#wall');
await click('[data-f="1"]');await snap('one-check');await click('[data-f="0"]');
async function drag(button='left'){
 const state=()=>p.evaluate(()=>[yaw,pitch,x,z]);const start=await state();
 await p.mouse.move(500,430);await p.mouse.down({button});await p.mouse.move(550,430,{steps:3});const horizontal=await state();
 await p.mouse.move(550,460,{steps:3});const mid=await state();
 if(button==='left')assert(mid[0]>start[0]&&mid[1]>start[1]);else{
  const c=Math.cos(start[0]),s=Math.sin(start[0]);const dx=horizontal[2]-start[2],dz=horizontal[3]-start[3],vx=mid[2]-horizontal[2],vz=mid[3]-horizontal[3];
  assert(dx*c+dz*s<0&&Math.abs(dx*s-dz*c)<1e-5);assert(vx*s-vz*c>0&&Math.abs(vx*c+vz*s)<1e-5);console.log('horizontal preserved, vertical reversed');
 }
 await p.mouse.move(500,430,{steps:3});await p.mouse.up({button});const end=await state();assert(end.every((a,i)=>Math.abs(a-start[i])<.0001));
}
await drag();await drag('right');await click('#mode');await drag();await click('#mode');console.log('drag axes OK');
await p.mouse.move(500,430);await p.mouse.down();await p.mouse.move(610,480,{steps:3});await p.mouse.up();await p.mouse.wheel(0,-140);await p.waitForFunction(()=>dist<fit&&yaw!==0);
for(const i of [0,1,2,3]){await click('[data-f="'+i+'"]');await p.waitForFunction(i=>f===i&&!dirty,i);console.log('floor',i,await p.locator('.tag').count())}
await p.getByRole('button',{name:'305',exact:true}).click();await click('#enter');await p.waitForFunction(()=>walk&&!dirty);console.log('room',await p.locator('#where').textContent());assert((await p.locator('#where').textContent()).includes('305'));
await p.keyboard.press('Escape');await click('#mode');await p.keyboard.down('w');await p.waitForFunction(()=>x>50);await p.keyboard.up('w');console.log('walk',await p.evaluate(()=>[x,z,gl.getError()]));await p.keyboard.press('Escape');await p.waitForFunction(()=>!walk&&!dirty);console.log('OK')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
