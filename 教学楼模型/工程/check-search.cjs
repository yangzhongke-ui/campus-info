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
const field=p.locator('#query');const run=async text=>{await field.fill(text);await field.press('Enter');await p.waitForFunction(()=>!dirty)};
await run('305');assert(await p.evaluate(()=>f===3&&sel.id==='305'&&labels));assert(await p.locator('.tag.chosen').isVisible());
await run(' ３０８a ');assert(await p.evaluate(()=>sel.id==='308A'));
await run('107');assert(await p.evaluate(()=>f===1&&sel.id==='108·107'));await run('108');assert(await p.evaluate(()=>sel.id==='108·107'));
await run('103');assert.equal(await p.locator('#results button').count(),2);await p.locator('#results button').last().click();assert(await p.evaluate(()=>sel.id==='103'&&sel.name==='院长办公室'));
await run('999');assert((await p.locator('#results').innerText()).includes('没找到'));await field.press('Escape');
await click('#mode');await run('205');assert(await p.evaluate(()=>!walk&&f===2&&sel.id==='205'));
await p.evaluate(()=>location.hash='room=314');await p.waitForFunction(()=>sel?.id==='314');
assert(await p.evaluate(()=>campusMap.find('103').length===2&&campusMap.locate(campusMap.find('103')[0].key)&&sel.name==='教师休息室'&&campusMap.open('305')));
const checked=await p.evaluate(()=>directory.filter(e=>campusMap.locate(e.key)&&sel===e.room&&f===e.room.f).length);assert.equal(checked,65);console.log('PASS: '+checked+' rooms, duplicate, aliases, fullwidth, unknown, walk, deep link and API');
await click('[data-f="0"]');await field.fill('30');await snap('search-preview');
for(const [width,height] of [[1440,900],[1280,720],[1024,768],[390,844]]){await p.setViewportSize({width,height});await p.waitForFunction(()=>!dirty);const ok=await p.evaluate(()=>{const a=$('nav').getBoundingClientRect(),b=$('levels').getBoundingClientRect();return a.x>=0&&a.right<=innerWidth+1&&(a.x>b.right||a.y>b.bottom)});console.log(width,ok);assert(ok)}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});