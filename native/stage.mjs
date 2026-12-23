import {addOCR} from './ocr.mjs';
import {readFileSync,writeFileSync,mkdirSync,readdirSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

// Explicit audited inputs. A new Tracker release needs a fresh review.
const inputs = JSON.parse(readFileSync('inputs.json'));
const bundle = new Map();
for (const [name, digest] of Object.entries(inputs)) {
  assert(/^[a-z0-9-]+\.(js|html|png)$/.test(name));
  const bytes = readFileSync('../'+name);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),digest,name);
  bundle.set(name,bytes);
}
const pack = JSON.parse(bundle.get('portraits.js').toString().split(' = ')[1].trim().slice(0,-1));
assert.equal(Object.keys(pack.portraits).length,31);
bundle.set('portraits.js','const builtinPortraitPack = '+JSON.stringify({
  format:pack.format,version:pack.version,source:'Wiki Last War Survival',
  portraits:pack.portraits,variants:{}
})+';');
const policy = "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'none'; worker-src 'self'; base-uri 'none'; form-action 'none'";
let html = bundle.get('index.html').toString()
  .replace('</head>','<style>.wall-feedback{display:none!important}</style></head>')
  .replace('<link rel="manifest" href="manifest.webmanifest">','')
  .replace('<meta charset="utf-8">','<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+policy+'">')
  .replace(/offline\.js\?v=[^"]+/,'preview.js')
  .replace(/const ocrCollectionURL="[^"]+",ocrCollectionKey="[^"]+";/,'const ocrCollectionURL="",ocrCollectionKey="";')
  .replace('keys=kinds.filter(k=>Object.hasOwn(importExampleFiles,k))','keys=[]');
assert(html.includes(policy) && html.includes('src="preview.js"') && html.includes('keys=[];if(!keys.length)'));
bundle.set('index.html',html);
bundle.set('preview.js',readFileSync('preview.js'));
addOCR(bundle);
mkdirSync('www',{recursive:true});
assert(lstatSync('www').isDirectory());
for(const file of readdirSync('www')) {
  const stat=lstatSync('www/'+file);
  assert(bundle.has(file) && stat.isFile() && stat.nlink===1,file);
}
for(const [name,data] of bundle){
  assert(!/sb_publishable|supabase\.co|PRIVATE KEY|manifest\.webmanifest/i.test(data.toString()),name);
  writeFileSync('www/'+name,data);
}
console.log(bundle.size,'assets');
