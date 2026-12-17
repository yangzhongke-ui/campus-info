const fs = require('fs'), zlib = require('zlib');
const [source, target] = process.argv.slice(2);
const glb = fs.readFileSync(source);
if (glb.readUInt32LE(0)!==0x46546c67 || glb.readUInt32LE(8)!==glb.length) throw Error('GLB');
const shell=fs.readFileSync('viewer.html','utf8'), script=fs.readFileSync('viewer.js','utf8');
const layout=JSON.stringify(require('./layout.json')).replaceAll('<','\u003c');
const html=shell.replace('/*SCRIPT*/',()=>script).replace('/*LAYOUT*/',()=>layout).replace('__GLB__',zlib.gzipSync(glb,{level:9}).toString('base64'));
fs.writeFileSync(target,html);console.log('packed',Buffer.byteLength(html),'bytes');