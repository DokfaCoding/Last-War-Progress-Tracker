// Run from the app root with node test-i18n.cjs.
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const source = fs.readFileSync("i18n.js","utf8");
const locales = {fr:"fr-FR",en:"en-US",es:"es-ES","pt-BR":"pt-BR",it:"it-IT",de:"de-DE"};
const storage = new Map();
function boot(languages=["fr-FR"]){
  const context = {navigator:{languages},localStorage:{
    getItem:key=>storage.get(key), setItem:(key,value)=>storage.set(key,value)
  }};
  return vm.runInNewContext(source+"\n;({translations,tr,setLanguage,locale,detectLanguage,language,languageMode,additionalLabels})",context);
}
const app=boot();
const invariantLabels=["UR","SSR","SR","Ultimate Overlord","lastwargame.online"];
assert.equal(app.translations.en["Escouade"],"Squad");
assert.ok(Object.keys(app.additionalLabels).length>=637);
for(const key of invariantLabels)assert.ok(app.additionalLabels[key].every(v=>v===key));
const keys=Object.keys(app.translations.fr);
const signature=s=>s.match(/\d+|<[^>]+>|\{[^}]+\}|\bEW\b/g)||[];
for(const code of Object.keys(locales)){
  if(code!=="fr" && code!=="en"){
    const dictionary=JSON.parse(fs.readFileSync("locales/"+code+".draft.json","utf8"));
    assert.deepEqual(Object.keys(dictionary),keys);
    for(const [key,value] of Object.entries(dictionary)){
      assert.equal(app.translations[code][key],value,key);
      assert.deepEqual(signature(key),signature(value),key);
    }
    for(const [key,values] of Object.entries(app.additionalLabels)){
      assert.equal(values.length,4);
      assert.ok(app.translations[code][key].trim(),key);
      assert.deepEqual(signature(key),signature(app.translations[code][key]),key);
    }
  }
  assert.equal(app.detectLanguage({languages:["xx",locales[code]]}),code);
  for(const target of Object.keys(locales)){
    app.setLanguage(code);
    app.setLanguage(target);
    assert.equal(boot().language,target);
    assert.equal(app.locale(),locales[target]);
  }
}
app.setLanguage("auto");
assert.equal(boot(["pt-PT"]).language,"pt-BR");
assert.equal(boot(["xx"]).language,"en");
storage.set("rain.hero.language.v1","constructor");
assert.equal(boot(["de_AT"]).language,"de");
app.setLanguage("it");
app.translations.en.example="English";
assert.equal(app.tr("example"),"English");
assert.equal(app.tr("missing"),"missing");
console.log("PASS",keys.length,"base keys,",Object.keys(app.additionalLabels).length,"additional labels, 36 transitions, persistence, Auto and fallback");
