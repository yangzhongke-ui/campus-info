// 从任意目录运行；默认生成独立副本，不覆盖演示入口。
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
process.chdir(__dirname);
if(process.argv.includes('--geometry')){
 const text=fs.readFileSync('布局.js','utf8');
 const plans=vm.runInNewContext(text+'; floors.slice(1).map((rooms,i)=>({rooms,walls:walls(i+1)}))');
 fs.writeFileSync('layout.json',JSON.stringify(plans));
 for(const script of ['export.py','validate.py'])execFileSync(process.env.PYTHON||'python',['-B',script],{stdio:'inherit'});
}
execFileSync(process.execPath,['pack.cjs','../教学楼_楼梯贯通_v02.glb','../教学楼_重建.html'],{stdio:'inherit'});