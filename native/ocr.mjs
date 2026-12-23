import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const inputs = JSON.parse(readFileSync('ocr-inputs.json'));

export function addOCR(bundle) {
  const notices = [readFileSync('OCR-NOTICES.txt','utf8')];
  for(const [path,sha] of Object.entries(inputs)) {
    const data=readFileSync('node_modules/'+path);
    assert.equal(createHash('sha256').update(data).digest('hex'),sha,path);
    const name=path.split('/').at(-1);
    if(/LICEN[SC]E/i.test(name)) notices.push(path+'\n'+data.toString());
    else {
      assert(!bundle.has(name));
      bundle.set(name,data);
    }
  }
  bundle.set('ocr-licenses.txt',notices.join('\n\n'));
  const cdn='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  const call='window.Tesseract.createWorker("eng",1,{logger:()=>{}})';
  const local='window.Tesseract.createWorker("eng",1,{workerPath:"./worker.min.js",workerBlobURL:false,corePath:"./",langPath:"./",cacheMethod:"none",logger:()=>{}})';
  for(const [file,count] of [['index.html',2],['wall-scan.js',1]]){
    const source=bundle.get(file).toString();
    assert.equal(source.split(cdn).length,count+1,file);
    assert.equal(source.split(call).length,count+1,file);
    bundle.set(file,source.replaceAll(cdn,'./tesseract.min.js').replaceAll(call,local));
  }
}
