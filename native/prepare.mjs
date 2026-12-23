import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const platform=process.argv[2];
assert(['android','ios'].includes(platform));
function run(program,args,cwd='.'){
  const result=spawnSync(program,args,{cwd,stdio:'inherit',env:{...process.env,CI:'true',CAPACITOR_DISABLE_TELEMETRY:'1'}});
  if(result.status!==0) throw result.error || Error(program+' failed');
}
function cap(...args){
  run(process.execPath,['node_modules/@capacitor/cli/'+JSON.parse(readFileSync('node_modules/@capacitor/cli/package.json')).bin.cap,...args]);
}
if(!existsSync(platform))cap('add',platform,...(platform==='ios'?['--packagemanager','SPM']:[]));
cap('sync',platform);
const android=platform==='android';
const root=android?'android/app/src/main/assets':'ios/App/App';
if(android){
  const file='android/app/src/main/AndroidManifest.xml';
  const xml=readFileSync(file,'utf8').replace('android:allowBackup="true"','android:allowBackup="false"');
  assert(xml.includes('android:allowBackup="false"'));
  writeFileSync(file,xml);
}
const config=JSON.parse(readFileSync(root+'/capacitor.config.json'));
assert.equal(config.appId,'com.example.lwpt.preview');
assert(!config.server?.url);
const assets=root+'/public/';
const names=readdirSync('www');
for(const name of names) assert(readFileSync('www/'+name).equals(readFileSync(assets+name)),name);
for(const name of readdirSync(assets)) if(!names.includes(name)){
  assert(['cordova.js','cordova_plugins.js'].includes(name),name);
  assert.equal(readFileSync(assets+name).length,0,name);
}
console.log('Verified',platform,'assets');
if(android && process.argv.includes('--debug')){
  assert(process.env.ANDROID_HOME,'Set ANDROID_HOME to the installed Android SDK');
  run('./gradlew',['assembleDebug'],'android');
}
