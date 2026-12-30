// Inventory beta: fixed four-column layout, independently matched sprites.
// 8x8 RGB descriptors extracted from supplied inventory screenshots, not whole images.
(function(root){"use strict";
const templates=Object.fromEntries(Object.entries({"medals":"48a47a99598598788857958a28b18bf949aa988e7265438b28b18bb6558e9aec5417a38b38b28b468857b6455628b38b39b38afd2ec2fd367529b39b39bba3fc4fc4e93b8129b49b39cba3fb3fb4e93b9139c49c4aca94e82f93c728623ac4ac","UR":"e83e83e83e83d94d94e83e83e83e83eb7fc8eb5fc4d73e83e83e83fd7fc6fc5eb4d83e83e93eb5fc6fc4fb4fb2e93e93e94fc4fc5fb3fb2fb1a61e93eb5fc4fb3fb2fa1fa1fa1c84c83d93fb1fb1fa1d92f90b73fa3da4fa1e91fa1a62b72e94","SSR":"94d94d94d94da6da6d94d94d94d94dc9debed9deaf84c94da4d94debfeaffafe8e94c94da4dc8ef9ff8ef8ff7ed7ea4da5de8ef8ee6ee6ee6ec3ca4dc7df8fe6ee5ee5ee5ee5ea5ca4bd4ee6ee5ee5ee5ee5e94bc5dc7de6ee4ee6e93ac3cb5c","SR":"18b18b18b18b39b39b18b18b18b18b7cd8ee5cd5ff17a18b18b18b8ff6ff6ff5df18a18b28b5cd6ef5ff4ff2ef3cd28b29b3ef5ef2ef2ef1ef17c29b3bd1ef2ef1ef1ef0df1df49b27b2ae1ef1ef0df2be0cf38a3ac4bd1ef1be1df26917c39b","ew":"e83d83cb7fe7db5d95c95e83e83c74853b83a73d83fe9b73e83c84a75edca85e72ec7c73e93ca6c95975b94d94d94e94e93866422da5a85db4c62e93d84765432753a63ed6c73e93c94543754b73eb4eb4c83e94ca4c94963c83da3dc7ca3c94","aw":"e83e83c74b84d96e83e83e83e83b74a61b71d93db5d83e83e83c96c82eb4c94ec4c84e83e83ec7eb4c93b73b73eb4e84c84d95b73eb4c72d82eb4c74da6d94941951d92db6da3c73c84da3d93b61ea3ea4c61e94ea4d93c61c41d82ea4a41fa3","gearMythicBP":"e44e44e44e44e44e44e44e44e44d44b45fbbe9ad77c55e44e54c88fddc88eddfdce87e54e55c55d88eede98c76e54e55e55d77a44a44e98c76c33e55e55fdcf77f76fedd98b34e55d55e76e87d54e87c43d55e55d44e32e87fa9fbad32e65e65","gearCeramic":"e83e83e83e83e83e83e83e83e83e83d83ed8fe9ea6e83e83e83e83eb2fe3fe5febec6e83e93e93ec1764995fe7eb3e93e93ea2ed1764dc4ed7b72e93e93fb1ca2fd1fd1d83a73e93e94896fb1ec3fd3c71e94e94ea4322565ba5c83952ea4fa3","gearBP":"e83e83d73c73c73d84e84e83e83d84ca9edcedbedaec8b63e83b85edcba8eecedbecad83e93d84cb9eecec9964eb7e93e93ca8ca8a86db8a97ea6e93e93ecab85c95edbca7b74e93e94c97db9b86b96a73b73f94d84a63d95ec9edbe93e94ea3","mat3":"94d94d94d94d94d94d94d94d94d94d94ac52ea494d94d94d94d94dd72c61b41c74a5994da4dc73e91d82eb4c52d6294ca5dd71fd2eb1fe3c62c62a5da4bc71fb1fd1fd2ec3ea4a5da5be92d81fb1fd2ec3965b5db5d947c73c71eb2dc5c5dc5e","mat2":"18b18b18b18b18b18b18b18b18b18b18b18b18b18b18b18b18b18b18b28b6ae49c18b18b29b28b49c7be7be7ae47b28b29b9cd8ce9ce8be45b46c29b29ceeeeff58c55b55b28a29c39cccdeee77c65a39b3ac2ac3ac39b78956939b3ac3ac3ac","mat1":"1961961961961961961961961a61a61a61963a72961a61a61a61a68cbdefdef8ba1a61a61a61a6ceeceecde8aa1a61a61a61a7acdacdacd9ac5a91a62a79bbbcdabdabdace69a2a72b7abdabd9ac9ac9ac5792b72b799c99c89c89c99b2962b7","mat0":"777777777777777778777777878878878777889778878878888888888667899aba778888888888888788eeeccb777888989989677999eedaaa777989999777888eedbbbeed667999888899ddcaaa66666666699a999cccaa9777aaaa9aaaaaaa","gearOre":"1961961961961961961961961a61a61a62981771a61a61a61a61a61a68de37c1a61a61a61a61a6288dff49e2871a61a61a71a759eeff8be48c1a61a62a72889efcefdef59e2972a72a736d6be39d5be6be7ac2b72b78ac8bc6ac5ad4ad49c2b7","gearGold":"ccdccdccdbbbbbcccdccdccdccdccdba4fe2fe2a96cccccdccd996fc1f80e91fe1987ccdccdeb2fb1fc1fd1fd1d95ccdcccfb1fc1fc1fd1fc1ea3ccdcccfb1fb1fc1fd1fd1e82ccdccdea2fc1fd1fe2fd1b51ccdccd864fb1fd2fc1d91766ccd","overlordBond":"e83e83e83c84a63e83e83e83e83d84c74ed6da3d95c73e83e83d94ecaeb7e96ed9952e83e93c95ea6ffcec9da5962e93ca5ec6fe9ea4ec8ec6ec5c74d93db4fd7d71eb5b72c71a63e94ec4e84da4d83b82a63e93fa3c82d82b72d92eb4c83fa3","overlordGorillaShard":"e83e83e83766c84e83e83e83e83c84aa9755a85dc7c84e83e83fd7a99976866d94fe9d74e84da3877dba976d72fe9c74c73c83779866a87865fd7c74d94a63babcaa432b98eb5c73c8384198aa77643a87da4c84c83fd4b84532b96fe9d83e94","overlordShard":"e83e83e83d97da7e83e83e83e83c85edad84ea4ec9d84e83d84eb5d71e93e92e93fd9c84d95e82eb5fe8fd7e82fb4b73da6d61ea4eb4fc5ea5fc6b53da4e82c71eb3eb3ea4fc6b53c73fc4ea4d82d82fc7fc5b73b73d82fd6fd7fd5fb3e82c84","overlordCert":"e83d83c84c94ca6cb6b94e83e83db669a7867865aceb4d84c73ed56ce2ac2bd3cedb3b84b74da41bd27a27b1bcc82a64ec6ca419b19c29c2bcdb5db4db6a9526a0cd28b3aadb3a85b8398618a1bd17a5a9ec4a73b847980ee19b0ee8a8ca4e93","overlordGuide":"1961964985997797795781961a61865ce29c37b28c5571a61a62863bd1ad19d19d5571a61a64984be5be9de2ad5581a61a74997de9debef4bd4571a62a75996ce8df7ce4be3662a72b75681be8df4ce4ce3662b72b76692be2be1be3be3772b7","overlordSkill":"18b17abbbbbabcaddab9718b18b18bc6aeb4ea3c5b95318b18b18bd6dfc4fb6b3a27918b29b379db7cb9cb7fb128b29b29b997ccaffbba8ea228a29b29bbb8dc9998cb7db886429c3acb84dc9668fe8ea48643ac3acb85776fd7654e8139b3ac"}).map(([k,v])=>[k,Array.from(v,x=>parseInt(x,16))]));
// Special inventory. Quantized upper sprite area only, above the count.
Object.assign(templates,Object.fromEntries(Object.entries({
  // Equipment tab, 8×8 upper icon samples only.
  "droneParts": "e83e83e83e83e84e83e83e83e83e83ec4d94ec5952d84e83e83e83fe5fd4ec4fd6eb5e83e83ff5fd4c92fd4c72b61e83e83ec4fe4d92fc3fc4ec5e93e93ee5fc3fc3fd4e92ec4d83e93fe4fd4d83ea4c82c72e93fa3c73ed4da3eb3ea3fa3fa3",
  "droneData": "1961961961961961961961961a668a899db5dc6dc6dc77841a678a457456456456dc69731964582ad09d6de09ddb68632863571ad9ff3be09eed56533973684be8ef7df0ae67a5648634790ae4cf5df0af78a28696366735836827927989b297",
  "chip": "e83e83b87d73e83e83e83e83e83ba9dddda7e83e83e83e83d84eedcb7998c83e83e83e83e83688cbaca5dc6e83e93e83e93c85a96bbba96cb6e93e93e93e93788ba9cb8ca8d95e93e93e93e94b85bbbca5dcce93fa3fa3fa3c95b96bba987fa3",
  "armCore": "e83e83e83e83e83e83e83e83e83b99879778866a64c74e83e83fffeff346ccd88a458d83e83fffdef358bdf78b469e83e93aacbdf6ad69d57b569e93e93eff57a8df69d459459e93e93cde4697be9be46a57ae93fa3a994588ad8ad46a57afa3",
  "armMaterial": "1961961961961961961961961a61a6196abd78a5881961a61a619679abcdcdebcd3681a61a68abbcdcdedde56a67a1a6296acecdedefcde56b67a2962a746989bbcd67b57b67a2a72b72a756b8ac67a57b4682b72b72b729756b34867a2a72b7"
}).map(([k,v])=>[k,Array.from(v,c=>parseInt(c,16))])));
// Drone chest OCR references from user-provided cropped game tiles.
Object.assign(templates,Object.fromEntries(Object.entries({"component1":"aabaabaaa666bbbaaaaabaabbbbaaa988886a98baaaaaaaba98ed8ed9dc7ec8ca8dbb888777876ca5db6ed6dcda9c888778975dc7a9966766c87a999889a84eb4b8355665b65a99998865564486454665a65999aa9a875445655546768766aaa","component2":"9ca9ca9a9666ababbb9ca9ca9ca9ba987887998aa99ba9ca5a7ec7ed8dc7ec8ca8dbb397286976ca5db6ed6dcda9c196296975dc7a9966766c87a2a72a7974eb5a8355665b65a2a72a665564486454665a6592a72b75744456555457694652b7","component3":"9bc9bc99a666abcbbc9bc9bc9bc9bc988887998bba9ac9bc6aaec8ed8dc7ec8ca8dbb48a279976ca5db6ed6dcda9c28a28a975dc7a9966766c87a29b29b984eb4a8355665b65a29c39a65564486454665a65939c3ac6764456555457694673ac","component4":"b9eb9ebbbbbba9cccdb9eb9eb9eb9da98a98877a99b9db9ea7ced7ed9dc7ec8ca8dbb96c84b976cb5db6ed6dcda9c94c94b975dc7a9976767c87aa5da5d984eb5a8355665b65ab5da5c65564486454665a659b5db5d856545655545769748c5e","component5":"ebaebacccaaacbb888ebaebaebaecaa98a99a99b99ecaecae83db6db6db6db7ca7caae83e93a87db5db5ec7dbd98ce93e93876cb798976767b98be93e93655db4a8355765a648e93f9387543475454765a868e93fa3b73754755656757c83fa3","componentChoice5":"eb9eb9a99998ca9a98eb9eb9eb9eb9a88887987ca9eb9eb9ea7dbbbaaa9aa9aa99a99d96db9edaedbdccdcc978b78b85ca8db6db4b85dcba77656a75a75b96b83a73aaa645645c83a85777a99545777745644c83e93a74964555656534b74fa3","chipChestGreen":"1a61961961961961961961965a87c94d73d74d84b87ba397adb4e74e84e8aecbdc9ca6a97b92e53f74d7efeacb3a52858b97c99da5c7cec9ba0942756a82b43852a39ca7a80632654971b26a91b38c97ba0522642a72750931b47b85872542a7","chipChestBlue":"18b18b18b18b18b18b18b18b18b89b8ac6bc5bc38b57a18b69bade8de7debee99a88928a69b5be7ef6ddeee99c46927a79b6bd7cd4bdddd78a35927a38a8acacc7bdccd78a35829b38b47a57849abcd67a13639c3ac37914738aaab56878969a","chipChestPurple":"e83e83e83e83e83e83e83e83e83c9bc9ec9cdaac87b78e83d97dbeeceeceedec8fc8ed84d86d8eeaeecffffd9fa7dc86b77b7deaeb7dfdfa7e96cb74d85a7ed8e75bdbf86e85bd84e9496da6c84bc9e76d74be94fa397596bb8ea8e65c88ab96","chipChestGold":"e83e83e83e83e83e83e83e83e83da5eb5d96da7c86c83e83d95edadcbdbaed9fb5fb4c73d94da6ec5ecbfe9fa6b73b74c83eb5e96eb4fd6e94953c73d94d94eb5d84fd5e94953c84e94b73953c83fc5d94733e94fa3b84964976fc5c84988b96"}).map(([k,v])=>[k,Array.from(v,x=>parseInt(x,16))])));
// Choice Lv3/Lv4: same stock as random chests, distinct OCR variants.
 // Captured tiles and unselected-palette descriptors; never store the shown quantity.
 const choiceVariants=Object.fromEntries(Object.entries({"componentChoice3":["abdabdaab777999ccdabdabdabdabcaabaabaababcabdabd8abdddcbba89bab878878468aa9fd6ec9dcbedda77b7768989adc8eb4c95dca976656468689a96c93863a9a645645279689778a9854576774564437939a3683675566566443783ac","9bc9bcaab777999ccd9bc9bc9bc9bcaabaabaababc9ac9bc6aadddcbba89bab87887848a279fd6ec9dcbedda77b7728a28adc8eb4c95dca97665629b29ba96c93863a9a64564529c39a778a9854576774564439c3ac3683675566566443783ac","9bc9bcaab777999ccd9bc9bc9bc9bca88887987ca99ac9bc6aadbbbaaa9aa9aa99a9948a279edaedbdccdcc978b7828a28adb6db4b85dcba7765629b29bb96b83a73aaa64564529c39a777a9954577774564439c3aca74964555656534b743ac"],"componentChoice4":["caecaebbbaaa889ccccaecaecaecaea9aa9a99a99bcaecaeb8cdddcbba99bab988878849b9aed7ec9dcbedda77b77969a8bdc7db5c94dca97665674886ab96c83963a9a64564584a96a778a9854577874564494aa4c849748555667644849c5d","b9eb9ebbbaaa889cccb9eb9eb9eb9da9aa9a99a99bb9db9ea7cdddcbba99bab98887896c84bed7ec9dcbedda77b7794c94bdc7db5c94dca976656a5da5db96c83963a9a645645b5da5c778a98545778745644b5db5d849748555667644849c5e","b9eb9ebbbaaa889cccb9eb9eb9eb9da88887987ca9b9db9ea7cdbbbaaa9aa9aa99a9996c84bedaedbdccdcc978b7894c94bdb6db4b85dcba77656a5da5db96b83a73aaa645645b5da5c777a99545777745644b5db5da74964555656534b74c5e"]}).map(([k,vs])=>[k,vs.map(v=>Array.from(v,x=>parseInt(x,16)))]));
 // Regular Lv5, alternate rendering. Compare both references as one candidate
 // so the runner-up margin still measures a different chest. No quantity stored.
 const regular5Alt=Array.from("eb9eb9baa545a98cbaeb9eb9eb9eb9ba9ba8ba9cbaeb9eb9c83ec6ec7dc7dc7ca7dbba63c74876b95ca6ec5cbc99cc73d84a85ec798966866c87ae94e94864ea3b8355665b65ae93d9376544475454665a658e94fa3a73545655545868964fa3",x=>parseInt(x,16));
 const stockAlias={componentChoice3:"component3",componentChoice4:"component4"};
const materials=["mat0","mat1","mat2","mat3"];
function parse(raw){
 const s=String(raw??"").trim().replace(/[\u00a0\u202f ]/g,"").toUpperCase();
 const m=s.match(/^(\d+)(?:[.,](\d{1,3}))?([KMG])$/);
 if(m){const unit={K:1000,M:1e6,G:1e9}[m[3]],step=unit/10**(m[2]?.length||0),v=Number(m[1])*unit+Number(m[2]||0)*step,min=Math.max(0,Math.ceil(v-step/2)),max=v+step-1;
 return Number.isSafeInteger(min)&&Number.isSafeInteger(max)&&max<=1e12?{min,max,raw:s,approx:true}:null}
 if(!/^\d+$/.test(s)&&!/^\d{1,3}(?:,\d{3})+$/.test(s)&&!/^\d{1,3}(?:\.\d{3})+$/.test(s))return null;
 const n=Number(s.replace(/[,.]/g,""));return Number.isSafeInteger(n)&&n<=1e12?{min:n,max:n,raw:s,approx:false}:null;
}
function ceramics(direct,mats){
 if(!direct||mats.length!==4||mats.some(x=>!x))return null;
 const weights=[1,4,16,64],v=f=>Math.floor(mats.reduce((s,x,i)=>s+x[f]*weights[i],0)/256);
 const extra={min:v("min"),max:v("max")},min=direct.min+extra.min,max=direct.max+extra.max;
 return max<=1e12?{min,max,raw:direct.raw,approx:min!==max,direct:{min:direct.min,max:direct.max},converted:extra,materials:mats.map(x=>({min:x.min,max:x.max,raw:x.raw}))}:null;
}
function feature(p,w,x,y,scale=1){
 const v=[];const d=scale===1?3:2;
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
 const xx=x+Math.round(Math.round(8+(i+.5)*118/8)*scale),yy=y+Math.round(Math.round(7+(j+.5)*94/8)*scale);
 let r=0,g=0,b=0;for(const dy of [-d,0,d])for(const dx of [-d,0,d]){const n=((yy+dy)*w+xx+dx)*4;r+=p[n];g+=p[n+1];b+=p[n+2]}v.push(r/153,g/153,b/153)
 }return v;
}
function score(a,b){let s=0;for(let i=0;i<a.length;i++)s+=Math.abs(a[i]-b[i]);return s/a.length}
function locate(p,w,h){
 if(w!==691||h<850||h>2100)return [];
 let gold=null;
 for(let y=Math.floor(h*.31);y+100<Math.floor(h*.70);y+=2){const z=score(feature(p,w,53,y,100/134),templates.gearGold);if(z<.8&&(!gold||z<gold.score))gold={k:"gearGold",x:53,y,score:z,stats:true}}
 if(gold)return [gold];
 const grid=[...Object.entries(templates).filter(([k])=>k!=="gearGold").map(([k,t])=>[k,k==="component5"?[t,regular5Alt]:[t]]),...Object.entries(choiceVariants)],found=[];
 for(const x of [38,198,359,519]){
 const candidates=[];
 for(let y=Math.floor(h*.13);y+136<Math.min(h,Math.ceil(h*.73));y+=2){
 const f=feature(p,w,x,y),scores=grid.map(([k,ts])=>({k:stockAlias[k]||k,variant:k,score:Math.min(...ts.map(t=>score(f,t)))})).sort((a,b)=>a.score-b.score);
 if(scores[0].score<=.88&&scores[1].score-scores[0].score>=.3)candidates.push({...scores[0],x,y})}
 const picked=[];for(const v of candidates.sort((a,b)=>a.score-b.score))if(!picked.some(z=>Math.abs(z.y-v.y)<112))picked.push(v);found.push(...picked)
 }return found;
}
// Reads of the same chest variant are repeated observations, not extra stock.
function mergeComponentReads(reads){
 const groups=new Map();
 for(const r of reads){
  const k=r.variant||"regular";if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);
 }
 let total=0,conflict=false,reliable=true;
 for(const rs of groups.values()){
  const values=rs.map(r=>({r,p:parse(r.raw)})).filter(x=>x.p);
  if(!values.length){conflict=true;continue}
  const p=values[0].p;
  if(values.some(x=>x.p.min!==p.min||x.p.max!==p.max||x.r.alternative)){conflict=true;continue}
  if(groups.size>1&&p.approx){conflict=true;continue}
  if(!values.some(x=>x.r.confidence>=75))reliable=false;
  total+=p.min;
 }
 if(total>1e12)conflict=true;
 if(groups.size===1&&!conflict){const r=reads.find(r=>parse(r.raw));return {raw:r?.raw||"",use:reliable,conflict,combined:false}}
 return {raw:conflict?"":String(total),use:!conflict&&reliable,conflict,combined:groups.size>1};
}
function cleanBounds(raw,keys){
 const bounds={},valid=b=>b&&Number.isSafeInteger(b.min)&&Number.isSafeInteger(b.max)&&b.min>=0&&b.max>=b.min&&b.max<=1e12;
 for(const k of keys){const b=raw?.bounds?.[k];if(!valid(b))continue;
 const x={min:b.min,max:b.max,raw:String(b.raw??"").slice(0,40),at:typeof b.at==="string"?b.at.slice(0,40):""};
 if(k==="gearCeramic"&&valid(b.direct)&&valid(b.converted)&&b.direct.min+b.converted.min===b.min&&b.direct.max+b.converted.max===b.max){x.direct={min:b.direct.min,max:b.direct.max};x.converted={min:b.converted.min,max:b.converted.max};if(Array.isArray(b.materials)&&b.materials.length===4&&b.materials.every(valid))x.materials=b.materials.map(y=>({min:y.min,max:y.max,raw:String(y.raw??"").slice(0,40)}))}
 bounds[k]=x}return {bounds}
}

// Isolate individual white glyphs in the bottom-right quantity label.
// Reference shapes were sampled from other inventory items, not the tested target counts.
const glyphs=Object.entries({"0":[15,19,"7efeffe7e7e7e7e7effffe3c"],"1":[9,19,"0f7fffff1f1f1f1f1f1f1f1f"],"2":[14,19,"7cfeff0f0f3f7efce0ffffff"],"3":[14,19,"7cfeff0f3e3e3e3f07fffe7c"],"4":[16,18,"3c38387070e6eeffffff0e0e"],"5":[14,19,"fefefee0fefeff0f0ffefe7c"],"6":[16,19,"3efefee0fefeffe7e7fefe3c"],"7":[14,19,"ffffff0f0e1e1e1c3c3c3878"],"8":[16,19,"7cfeffe7fe7efeefe7fffe3c"],"9":[16,19,"7cfeffe7ffff7f770ffefe38"],"K":[15,18,"e7e6eeeefcfcfcfeeeeee6e6"],"M":[22,18,"e7efffffffffffdfdbdbdbdb"],",":[6,9,"ffffffffff7f7f1f1ffefef8"],".":[6,4,"fffffffffffffffffffefefe"]}).map(([ch,[w,h,hex]])=>({ch,w,h,bits:Array.from(hex,c=>parseInt(c,16).toString(2).padStart(4,"0")).join("")}));
function glyphParts(p,w,h){
 const mask=new Uint8Array(w*h),labels=new Int32Array(w*h),queue=new Int32Array(w*h),out=[];
 for(let i=0;i<mask.length;i++){const j=i*4,min=Math.min(p[j],p[j+1],p[j+2]),max=Math.max(p[j],p[j+1],p[j+2]);mask[i]=min>175&&max-min<60?1:0}
 let id=0;
 for(let i=0;i<mask.length;i++){
  if(!mask[i]||labels[i])continue;
  id++;let head=0,tail=1;queue[0]=i;labels[i]=id;
  let l=w,r=0,t=h,b=0;
  while(head<tail){const k=queue[head++],x=k%w,y=Math.floor(k/w);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||xx>=w||yy<0||yy>=h)continue;const q=yy*w+xx;if(mask[q]&&!labels[q]){labels[q]=id;queue[tail++]=q}}
  }
  const ww=r-l+1,hh=b-t+1;if(tail<3||hh<2)continue;
  let bits="";for(let j=0;j<12;j++)for(let k=0;k<8;k++){const x=l+Math.min(ww-1,Math.floor((k+.5)*ww/8)),y=t+Math.min(hh-1,Math.floor((j+.5)*hh/12));bits+=labels[y*w+x]===id?"1":"0"}
  out.push({x:l,y:t,w:ww,h:hh,area:tail,bits});
 }
 return out;
}
function glyphMatch(p){
 return glyphs.filter(g=>(".,".includes(g.ch))===(p.h<12)).map(g=>{
  let d=0;for(let i=0;i<96;i++)if(g.bits[i]!==p.bits[i])d++;
  return {ch:g.ch,score:d/96+Math.abs(p.w/p.h-g.w/g.h)*.20}
 }).sort((a,b)=>a.score-b.score);
}
function readGlyphs(p,w,h){
 const parts=glyphParts(p,w,h),anchors=parts.filter(p=>p.h>=14&&p.h<=23&&p.area>=65&&p.w>=7&&p.w<=26&&p.y>=3&&p.y+p.h<=h-2&&p.x+p.w>=w-13).sort((a,b)=>b.x+b.w-a.x-a.w||Math.abs(a.h-19)-Math.abs(b.h-19));
 for(const anchor of anchors){
  const base=anchor.y+anchor.h,top=anchor.y,H=anchor.h;
  const good=parts.filter(p=>Math.abs(p.y-top)<=2&&Math.abs(p.y+p.h-base)<=2&&Math.abs(p.h-H)<=2&&p.area>=65&&p.w>=7&&p.w<=26||p.w<=8&&p.h>=3&&p.h<=11&&p.area>=14&&p.y>=base-6&&p.y<=base-2&&p.y+p.h>=base-1&&p.y+p.h<=base+6).sort((a,b)=>a.x-b.x);
  const ix=good.indexOf(anchor),seq=[anchor];if(ix<0)continue;
  for(let i=ix-1;i>=0;i--){const p=good[i],gap=seq[0].x-p.x-p.w;if(gap>6)break;if(gap<0)continue;seq.unshift(p)}
  let raw="",worst=0,margin=1;
  for(const p of seq){const m=glyphMatch(p);if(m.length<2){worst=1;break}raw+=m[0].ch;worst=Math.max(worst,m[0].score);margin=Math.min(margin,m[1].score-m[0].score)}
  // Reject partial / malformed groups and ambiguous character shapes.
  if(worst>.23||margin<.018||!parse(raw)||raw.length>11)continue;
  // A comma on the game UI is a thousands separator, not a decimal suffix.
  if(/[KMG]$/.test(raw)&&raw.includes(","))continue;
  if(!/[KMG]$/.test(raw)&&raw.includes("."))continue;
  return {raw,confidence:worst<=.17&&margin>=.04?96:82,worst,margin};
 }
 return null;
}

// Observed income is an estimate, never a new stock or a spending entry.
// A correction preserves the detection timestamp and the original stock action.
function cleanSpendTiming(raw,detectedAt){
 const limit=Date.parse(detectedAt),date=x=>typeof x==="string"&&x.length<=40&&Number.isFinite(Date.parse(x))?Date.parse(x):null;
 if(!Number.isFinite(limit)||!raw||typeof raw!=="object")return null;
 const at=date(raw.at),after=date(raw.after),through=date(raw.through);
 if(at!==null&&at<=limit)return {at:new Date(at).toISOString()};
 if(after!==null&&through!==null&&after<through&&through<=limit)return {after:new Date(after).toISOString(),through:new Date(through).toISOString()};
 return null;
}
function reviseSpending(entry,{heroUsed, timing, xpActual}={}){
 if(!entry||!entry.actual||!entry.planned)return null;
 const next={...entry,actual:{...entry.actual}};
 const key=["grade","ew","aw"].includes(entry.kind)?Object.keys(entry.planned).find(k=>["UR","SSR","SR","ew","aw"].includes(k)&&entry.planned[k]>0):null;
 if(heroUsed!==undefined){
  if(!key||entry.actual[key]!==null||!Number.isSafeInteger(heroUsed)||heroUsed<0||heroUsed>entry.planned[key])return null;
  next.heroUsed=heroUsed;next.actual[key]=entry.planned[key]-heroUsed;
 }
 if(xpActual!==undefined){if(entry.kind!=="xp"||entry.actual.xp!==null||!Number.isSafeInteger(xpActual)||xpActual<0||xpActual>entry.planned.xp)return null;next.actual.xp=xpActual}
 if(timing!==undefined){if(timing===null)delete next.timing;else{const clean=cleanSpendTiming(timing,entry.at);if(!clean)return null;next.timing=clean}}
 return next;
}
function rareIncome(k){return k==="aw"||k==="gearMythicBP"}
function parseMonthlyEstimate(value){
 if(typeof value==="string"){const t=value.trim();if(t==="")return null;if(!/^\d+(?:[.,]\d+)?$/.test(t))return undefined;value=Number(t.replace(",","."))}
 return typeof value==="number"&&Number.isFinite(value)&&value>=0&&value<=1e12?value:undefined;
}
function monthlyEstimateRate(value){
 const n=parseMonthlyEstimate(value);return typeof n==="number"?n*84/365.2425:null;
}
function validIncomeMonth(month,now=new Date()){
 if(typeof month!=="string"||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||month<"2000-01")return false;
 const current=String(now.getFullYear()).padStart(4,"0")+"-"+String(now.getMonth()+1).padStart(2,"0");
 return month<current;
}
function cleanMonthlyIncome(raw,keys,now=new Date()){
 const result={};for(const [month,values] of Object.entries(raw||{})){
  if(!validIncomeMonth(month,now))continue;
  const row={};for(const k of keys){if(k==="gearGold")continue;const x=values?.[k];
   if(!x||!Number.isSafeInteger(x.total)||x.total<0||x.total>1e12||!Number.isSafeInteger(x.bonus)||x.bonus<0||x.bonus>x.total)continue;
   row[k]={total:x.total,bonus:x.bonus};
  }if(Object.keys(row).length)result[month]=row;
 }return result;
}
function monthlyIncome(history,k){
 const rows=Object.entries(history||{}).filter(([,v])=>v?.[k]).sort(([a],[b])=>a.localeCompare(b));
 let total=0,bonus=0,days=0;for(const [month,v] of rows){const [y,m]=month.split("-").map(Number);days+=new Date(Date.UTC(y,m,0)).getUTCDate();total+=v[k].total;bonus+=v[k].bonus}
 const count=rows.length,regular=total-bonus;
 return {count,days,total,bonus,regular,monthly:count?regular/count:null,weekly:days?regular*7/days:null,forecast:!rareIncome(k)&&count?regular*7/days:null,indicative:rareIncome(k)&&count>=3?regular/count:null};
}
function observedIncome(snapshots,spending,k){
 const out={periods:[],count:0,days:0,min:0,max:0,weeklyMin:null,weeklyMax:null,forecast:null};
 if(k==="gearGold")return out;
 const valid=x=>x&&Number.isSafeInteger(x.min)&&Number.isSafeInteger(x.max)&&x.min>=0&&x.max>=x.min;
 const map=new Map();
 for(const x of snapshots||[]){
  const at=Date.parse(x?.at),v=x?.values?.[k];if(!Number.isFinite(at)||!valid(v))continue;
  const prev=map.get(at);
  if(prev){if(prev.value.min!==v.min||prev.value.max!==v.max||!!prev.value.converted!==!!v.converted)prev.conflict=true}
  else map.set(at,{at,value:v,conflict:false});
 }
 const rows=[...map.values()].sort((a,b)=>a.at-b.at),seen=new Set(),expenses=[];
 for(const e of spending||[]){
  const at=Date.parse(e?.at);if(!Number.isFinite(at)||!Object.hasOwn(e?.actual||{},k))continue;
  const n=e.actual[k];if(n===0)continue;
  const sig=JSON.stringify([at,e.kind,e.id,e.i,e.slot,e.from,e.target,e.source,n]);
  if(seen.has(sig))continue;seen.add(sig);
  const timing=cleanSpendTiming(e.timing,e.at);
  if(timing?.at)expenses.push({point:Date.parse(timing.at),n});
  else if(timing)expenses.push({after:Date.parse(timing.after),through:Date.parse(timing.through),n});
  else if(e.source==="report"||e.mode==="updated")expenses.push({after:-Infinity,through:at,n,uncertain:true});
  else expenses.push({point:at,n});
 }
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i],days=(b.at-a.at)/86400000;
  const p={from:a.at,to:b.at,days,status:"ok",spent:0};
  out.periods.push(p);
  if(a.conflict||b.conflict){p.status="conflict";continue}
  if(k==="gearCeramic"&&!!a.value.converted!==!!b.value.converted){p.status="scope";continue}
  for(const e of expenses){
   let contained;
   if(e.point!==undefined){if(e.point<=a.at||e.point>b.at)continue;contained=true}
   else{if(e.through<=a.at||e.after>=b.at)continue;contained=e.after>=a.at&&e.through<=b.at&&!e.uncertain}
   if(!contained||!Number.isSafeInteger(e.n)||e.n<0){p.status="spending";break}
   p.spent+=e.n;
  }
  if(p.status!=="ok")continue;
  const low=b.value.min-a.value.max+p.spent,high=b.value.max-a.value.min+p.spent;
  if(high<0){p.status="negative";continue}
  p.min=Math.max(0,low);p.max=high;
  out.count++;out.days+=days;out.min+=p.min;out.max+=p.max;
 }
 if(out.days>0){out.weeklyMin=out.min*7/out.days;out.weeklyMax=out.max*7/out.days;
  // A full week of comparable observations is required before forecasting.
  if(out.days>=7&&!rareIncome(k))out.forecast=Math.floor(out.weeklyMin);
 }
 return out;
}
// One unopened chest grants exactly ONE of its configured rewards.
const chestLimit=1e12;
function cleanChests(raw,keys){
 const list=[],seen=new Set(),allowed=new Set(keys.filter(k=>k!=="gearGold"));
 for(const x of Array.isArray(raw)?raw:[]){
  if(!x||typeof x.id!=="string"||!/^[-a-zA-Z0-9_]{1,80}$/.test(x.id)||seen.has(x.id)||typeof x.name!=="string"||!x.name.trim()||!Number.isSafeInteger(x.count)||x.count<0||x.count>chestLimit)continue;
  const options={};for(const [k,n] of Object.entries(x.options||{}))if(allowed.has(k)&&Number.isSafeInteger(n)&&n>0&&n<=chestLimit&&n*Math.max(1,x.count)<=chestLimit)options[k]=n;
  // Reject malformed definitions, not just individual rewards (which would alter flexibility).
  if(!Object.keys(options).length||Object.keys(options).length!==Object.keys(x.options||{}).length)continue;
  seen.add(x.id);list.push({id:x.id,name:x.name.trim().slice(0,100),count:x.count,options,...(["specificEW","mixedSpecific","universalDual","universalTriple","specificAwS6","overlordSkills"].includes(x.family)?{family:x.family,...(Number.isInteger(x.tier)&&x.tier>=1&&x.tier<=5?{tier:x.tier}:{}),...(/^(I|II|III|IV|V|VI|VII|VIII|IX|X)$/.test(x.roman||"")?{roman:x.roman}:{})}:{})});
  if(list.length>=100)break;
 }
 return list;
}
function chestFamilies(schedule){
 const ids=Object.keys(schedule).sort((a,b)=>schedule[a][0]-schedule[b][0]||schedule[a][1]-schedule[b][1]);
 return {ids,tiers:[1,2,3,4,5].map(t=>ids.filter(id=>schedule[id][0]<=t))};
}
// Roman numerals version a family, not a global chest identifier.
// The standard EW family expands by three heroes per version.
// Other families have their own starting contents; unknown versions require review.
function chestVersionDefault(family,roman){
 const n=["I","II","III","IV","V"].indexOf(roman)+1;
 if(family==="specificEW"&&n)return n;
 if(family==="mixedSpecific"&&roman==="I")return 5;
 return null;
}
function chestTemplate(family,tier,schedule,amounts){
 if(family==="specificAwS6")return Object.fromEntries(["kimberly","dva","tesla"].map(id=>["aw:"+id,amounts.specificAw]));
 if(family==="overlordSkills")return {medals:amounts.medals,overlordSkill:amounts.overlordSkill};
 const {ids,tiers}=chestFamilies(schedule),group=tiers[tier-1],out={};
 if(family==="universalDual"||family==="universalTriple"){for(const k of family==="universalDual"?["UR","ew"]:["UR","ew","aw"])out[k]=amounts[k];return out}
 if(!group||!["specificEW","mixedSpecific"].includes(family))return null;
 for(const id of group)out["ew:"+id]=amounts.specificEW;
 if(family==="mixedSpecific")for(const id of ids)out["hero:"+id]=amounts.specificHero;
 return out;
}
// Universal shard choices follow scarcity, even when a lower-tier resource
// is currently missing. Specific hero/weapon choices must never become universal.
function chestPreferredKeys(c){
 const keys=Object.keys(c.options),has=k=>keys.includes(k);
 if(has("medals")&&has("overlordSkill"))return ["overlordSkill"];
 if(has("UR")&&has("ew")&&keys.every(k=>["UR","ew","aw"].includes(k)))return [has("aw")?"aw":"ew"];
 if(keys.some(k=>k.startsWith("ew:"))&&keys.some(k=>k.startsWith("hero:")))return keys.filter(k=>k.startsWith("ew:"));
 return keys;
}
function chestPotential(chests,k){return (chests||[]).reduce((sum,c)=>sum+c.count*(c.options[k]||0),0)}
// Greedy conservative proposal: use narrow chests first, and within a group
// cover the resource with the least alternative supply first. No stock mutation.
function planChests(chests,needs){
 const missing=Object.fromEntries(Object.entries(needs||{}).filter(([k,n])=>k!=="gearGold"&&Number.isSafeInteger(n)&&n>0)),initial={...missing},used=[],gains={};
 const pool=(chests||[]).map(c=>({...c,options:{...c.options}})).filter(c=>c.count>0);
 const ordered=[...pool].sort((a,b)=>Object.keys(a.options).length-Object.keys(b.options).length||a.id.localeCompare(b.id));
 for(const c of ordered){
  while(c.count>0){
   const choices=chestPreferredKeys(c).filter(k=>missing[k]>0);
   if(!choices.length)break;
   const supply=k=>pool.reduce((sum,z)=>sum+(z.id===c.id||!chestPreferredKeys(z).includes(k)?0:z.count*(z.options[k]||0)),0);
   choices.sort((a,b)=>supply(a)/missing[a]-supply(b)/missing[b]||c.options[b]/missing[b]-c.options[a]/missing[a]||a.localeCompare(b));
   const k=choices[0],n=Math.min(c.count,Math.ceil(missing[k]/c.options[k])),amount=n*c.options[k];
   c.count-=n;missing[k]=Math.max(0,missing[k]-amount);gains[k]=(gains[k]||0)+amount;
   used.push({id:c.id,name:c.name,key:k,count:n,amount});
  }
 }
 return {used,gains,missing:Object.fromEntries(Object.entries(missing).filter(([,n])=>n>0)),complete:Object.values(missing).every(n=>n===0),requested:initial};
}
function planShardChests(chests,kind,id,upgrade,unlock,stock,reserve=0){
 if(!["ew","aw"].includes(kind)||typeof id!=="string"||!id)return null;
 if(![upgrade,unlock,stock,reserve].every(n=>Number.isSafeInteger(n)&&n>=0))return null;
 const key=kind+":"+id,first=planChests(chests,{[key]:upgrade+unlock}),specific=first.gains[key]||0;
 const unlockMissing=Math.max(0,unlock-specific),applied=Math.min(upgrade,Math.max(0,specific-unlock));
 const counts={};for(const u of first.used)counts[u.id]=(counts[u.id]||0)+u.count;
 const rest=chests.map(c=>({...c,count:c.count-(counts[c.id]||0)}));
 const second=planChests(rest,{[kind]:Math.max(0,upgrade-applied+reserve-stock)});
 const missing={...second.missing};if(unlockMissing)missing[key]=unlockMissing;
 return {used:[...first.used,...second.used],missing,complete:!Object.keys(missing).length};
}
function planEWChests(chests,id,upgrade,unlock,stock,reserve){return planShardChests(chests,"ew",id,upgrade,unlock,stock,reserve)}
// Transactional funding of ONE milestone from a shared simulation inventory.
function forecastFunding(action,stock,chests,specific={},allowChests=true,converted=0){
 const fail=reason=>({ok:false,reason});
 if(!action||action.reserve===null)return fail("data");
 const reserve=action.reserve??0,unlock=action.specific??0;
 if(!Number.isSafeInteger(reserve)||reserve<0||!Number.isSafeInteger(unlock)||unlock<0)return fail("unknown");
 const cost={},credits={},used=[],remaining={...specific};let pool=(chests||[]).map(c=>({...c,options:{...c.options}}));
 const known=n=>Number.isSafeInteger(n)&&n>=0;
 for(const [k,n] of Object.entries(action.cost||{})){if(k==="gearGold")continue;if(!known(n))return fail("unknown");cost[k]=n}
 function allocate(needs){
  const plan=planChests(allowChests?pool:[],needs);
  if(!plan.complete)return null;
  for(const u of plan.used){const x=openChests(pool,u.id,u.key,u.count);if(!x)return null;pool=x.chests;used.push(u)}
  return plan.gains;
 }
 const kind=action.kind,shard=["ew","aw"].includes(kind)&&typeof action.id==="string",key=shard?kind+":"+action.id:null;
 if(unlock&&!key)return fail("specific");
 if(key){
  const available=known(remaining[key])?remaining[key]:0,upgrade=cost[kind]??0,need=unlock+upgrade;
  // Existing specific shards first. Open matching specific chests only for
  // this milestone; prefer them over universal shards, as in the dashboard.
  let have=available;
  if(allowChests&&have<need){
   const p=planChests(pool,{[key]:need-have});
   for(const u of p.used){const x=openChests(pool,u.id,u.key,u.count);if(!x)return fail("unknown");pool=x.chests;used.push(u);have+=x.amount}
  }
  if(have<unlock)return fail("specific");
  const applied=Math.min(upgrade,have-unlock);
  remaining[key]=have-unlock-applied;cost[kind]=upgrade-applied;
 }
 const needs={};
 for(const k of new Set([...Object.keys(cost),...(reserve?["ew"]:[])])){
  const amount=(cost[k]||0)+(k==="ew"?reserve:0);
  if(!amount)continue;
  if(!known(stock[k]))return fail("data");
  const n=Math.max(0,amount-stock[k]);if(n)needs[k]=n;
 }
 const gains=allocate(needs);if(!gains)return fail("funds");
 for(const [k,n] of Object.entries(gains)){if(!known(stock[k])||!known(stock[k]+n)||stock[k]+n>chestLimit)return fail("data");credits[k]=n}
 const balance={...stock};for(const [k,n] of Object.entries(credits))balance[k]+=n;
 for(const [k,n] of Object.entries(cost)){if(n){if(!known(balance[k])||balance[k]<n)return fail("funds");balance[k]-=n}}
 if(reserve&&(!known(balance.ew)||balance.ew<reserve))return fail("funds");
 const ceramic=stock.gearCeramic,held=known(ceramic)&&known(converted)?Math.min(ceramic,converted):0;
 const fromConversion=Math.min(held,Math.max(0,(cost.gearCeramic||0)-((ceramic||0)-held+(credits.gearCeramic||0))));
 return {ok:true,cost,credits,used,chests:pool,specific:remaining,balance,converted:held-fromConversion,fromConversion};
}
// VS dates are server calendar dates (reset at 00:00 UTC-2).
const vsBase={UR:10000,SSR:3500,SR:1000,medals:10,ew:10000,aw:10000};
const vsFirst=Object.fromEntries(Object.entries(vsBase).map(([k,n])=>[k,n*2]));
const vsMax={UR:25000,SSR:8750,SR:2500,medals:25,ew:25000,aw:25000};
function vsServerDay(now=new Date()){return new Date(now.getTime()-7200000).toISOString().slice(0,10)}
function vsDayAdd(day,n){return new Date(Date.parse(day+"T00:00:00Z")+n*86400000).toISOString().slice(0,10)}
function vsWeekday(day){return new Date(day+"T00:00:00Z").getUTCDay()}
function cleanVS(raw){
 const profile=["base","first","max","custom"].includes(raw?.profile)?raw.profile:"base",points={};
 for(const k of Object.keys(vsBase)){const n=raw?.points?.[k];if(Number.isSafeInteger(n)&&n>=0&&n<=1e9)points[k]=n}
 const monday=typeof raw?.monday==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(raw.monday)&&vsWeekday(raw.monday)===1?raw.monday:null;
 const dailyPoints={};for(const [k,n] of Object.entries(raw?.dailyPoints||{}))if(/^[A-Za-z0-9]{1,30}$/.test(k)&&typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=1e9)dailyPoints[k]=n;
 return {enabled:raw?.enabled===true,profile,points,dailyPoints,monday,goal:Number.isSafeInteger(raw?.goal)&&raw.goal>=0&&raw.goal<=1e12?raw.goal:7200000};
}
function vsActionKeys(action){
 if(!action||!["grade","skill","ew","aw","xp"].includes(action.kind))return [];
 const keys=Object.keys(action.cost||{}).filter(k=>Object.hasOwn(vsBase,k)&&(action.cost[k]>0));
 if(action.specific>0&&["aw","ew"].includes(action.kind)&&!keys.includes(action.kind))keys.push(action.kind);
 if(action.kind==="xp")keys.push("xp");return keys;
}
function vsEligible(action,day,season,hq){
 const keys=vsActionKeys(action),weekday=vsWeekday(day);
 if(!keys.length||Number.isInteger(hq)&&hq<10)return false;
 return keys.every(k=>k==="ew"?Number.isInteger(season)&&season>=1&&weekday===4:k==="aw"?Number.isInteger(season)&&season>=6&&weekday===4:k==="xp"?weekday===1||weekday===4:weekday===4||weekday===1&&["UR","SSR","SR"].includes(k)&&Number.isInteger(season)&&season>=3);
}
function vsRecommendedDay(action,day,season,hq,settings){
 const p=cleanVS(settings),keys=vsActionKeys(action);
 if(!p.enabled||!keys.length||Number.isInteger(hq)&&hq<10)return day;
 // Unknown EW/awakening season: do not infer availability.
 if(keys.some(k=>k==="ew"&&!(Number.isInteger(season)&&season>=1)||k==="aw"&&!(Number.isInteger(season)&&season>=6)))return day;
 for(let n=0;n<7;n++){const d=vsDayAdd(day,n);if((vsWeekday(d)===4||d===p.monday)&&vsEligible(action,d,season,hq))return d}
 return day;
}
function vsRates(settings){const p=cleanVS(settings),base=p.profile==="base"?vsBase:p.profile==="first"?vsFirst:p.profile==="max"?vsMax:{};return {...base,...p.points}}
function vsScore(action,day,season,hq,settings){
 if(!vsEligible(action,day,season,hq))return null;
 const points=vsRates(settings);
 let total=0;for(const k of vsActionKeys(action)){
  if(k==="xp"){const row=vsDefs.xp,rate=vsDailyRate(row,settings);if(rate===null)return null;total+=Math.floor(Math.floor((action.cost?.xp||0)/row.unit)*rate);continue}
  if(!Object.hasOwn(points,k))return null;
  const n=(action.cost?.[k]||0)+(k===action.kind?(action.specific||0):0);total+=n*points[k];
 }return Number.isSafeInteger(total)?total:null;
}
// Standalone calculator: only the six resource types actually tracked/scored.
// Quantities are hypothetical and never mutate the inventory.
function vsCalculator(counts,settings,day,season,hq,already=0){
 const rates=vsRates(settings),p=cleanVS(settings),rows={},unknown=[],excluded=[];let total=0;
 if(!Number.isSafeInteger(already)||already<0)return null;
 for(const k of Object.keys(vsBase)){
  const n=counts?.[k]??0;if(!Number.isSafeInteger(n)||n<0||n>1e12)return null;
  const kind=k==="medals"?"skill":k==="ew"||k==="aw"?k:"grade",a={kind,cost:{[k]:1}};
  if(!vsEligible(a,day,season,hq)){if(n)excluded.push(k);rows[k]={eligible:false,points:null};continue}
  if(!Object.hasOwn(rates,k)){if(n)unknown.push(k);rows[k]={eligible:true,points:null};continue}
  const score=n*rates[k];if(!Number.isSafeInteger(score)||!Number.isSafeInteger(total+score))return null;
  total+=score;rows[k]={eligible:true,points:score};
 }
 if(!Number.isSafeInteger(total+already))return null;
 return {rows,unknown,excluded,total,combined:total+already,remaining:Math.max(0,p.goal-total-already),surplus:Math.max(0,total+already-p.goal),complete:!unknown.length&&!excluded.length};
}
// Game config facts: https://lw-spy.com/game-data/heroes/exp/ and /events/alliance-duel/
// XP cost indexed by current level (1 through 174).
const heroXP=[0,...Array.from({length:21},(_,i)=>(i+1)*100),2300,2700,3200,3900,4600,5500,6600,8000,9500,12000,14000,17000,20000,24000,29000,35000,41000,49000,59000,71000,85000,110000,130000,150000,180000,220000,260000,310000,370000,440000,530000,630000,760000,910000,1100000,1400000,1600000,1900000,2100000,2300000,2500000,2800000,3100000,3400000,3700000,4100000,4500000,4900000,5400000,5900000,6500000,7200000,7900000,8700000,9500000,11000000,12000000,13000000,13000000,14000000,14000000,15000000,16000000,17000000,17000000,18000000,19000000,20000000,21000000,22000000,23000000,24000000,26000000,27000000,28000000,30000000,31000000,33000000,...Array.from({length:32},(_,i)=>35000000+i*2000000),...Array.from({length:18},(_,i)=>100000000+i*5000000),...Array.from({length:15},(_,i)=>200000000+i*15000000),...Array.from({length:10},(_,i)=>435000000+i*25000000)];
function heroXpCost(from,to){return Number.isInteger(from)&&Number.isInteger(to)&&from>=1&&to>=from&&to<=175?heroXP.slice(from,to).reduce((a,b)=>a+b,0):null}
// A goal can exceed the current HQ cap, but only accessible levels are scheduled.
function heroXpGoal(level,goal,hq){
 const valid=n=>Number.isInteger(n)&&n>=1&&n<=175;
 if(!valid(level)||!valid(goal)||!Number.isInteger(hq)||hq<1||hq>35||level>hq*5)return null;
 const target=Math.min(goal,hq*5);
 if(target<=level)return {target:level,cost:0,total:goal>level?heroXpCost(level,goal):0,locked:goal>level};
 return {target,cost:heroXpCost(level,target),total:heroXpCost(level,goal),locked:goal>target};
}
// Tactical drone full-level reference costs, indexed by CURRENT level.
// Source: https://lw-spy.com/game-data/drone/levels/ (2026-12-15).
// Five fixed segments for parts-bearing levels; data-only levels use nominal fifths.
// Critical training can only occur during data-only upgrades before level 150.
const droneLevels=[null];
const droneEarly=[[5000,11250,5],[6000,15000,10],[11200,18750,20],[18000,22500,30],[26250,26250,40],[30000,30000,50],[75000,37500,60],[75000,37500,80],[75000,37500,100],[75000,37500,120],[135000,45000,140],[135000,45000,160],[157500,45000,180],[157500,45000,200],[200000,52500,250],[200000,52500,300],[225000,52500,350],[225000,52500,400],[300000,60000,450],[300000,60000,500],[375000,75000,600],[375000,75000,700],[1080800,180000,800],[1080800,180000,1000],[1260800,210000,1500],[1260800,210000,2000],[1681200,240000,3000],[1681200,240000,4000],[2100000,300000,5000]];
for(const [data,last,parts] of droneEarly){for(let n=0;n<4;n++)droneLevels.push({droneData:data,droneParts:0});droneLevels.push({droneData:last,droneParts:parts})}
for(let n=146;n<150;n++)droneLevels.push({droneData:2100000,droneParts:0});
for(let n=150;n<250;n++){const parts=500+100*Math.floor((n-150)/10);droneLevels.push({droneData:parts*1800,droneParts:parts})}
const droneLate=[[3800000,2000],[4500000,2250],[5250000,2500],[6050000,2750],[6900000,3000],[7800000,3250],[8750000,3500],[9375000,3750],[10000000,4000],[10625000,4250]];
for(const [data,parts] of droneLate)for(let n=0;n<5;n++)droneLevels.push({droneData:data,droneParts:parts});
function droneCost(from,to,segment=0){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<1||to<from||to>300||!Number.isInteger(segment)||segment<0||segment>4||(from===300&&segment!==0))return null;
 const out={droneParts:0,droneData:0};
 for(let n=from;n<to;n++){const c=droneLevels[n],f=n===from?(5-segment)/5:1;out.droneParts+=Math.round(c.droneParts*f);out.droneData+=Math.round(c.droneData*f)}
 return out;
}
function droneCriticalPossible(level){
 return Number.isInteger(level)&&level>=1&&level<150&&droneLevels[level].droneParts===0;
}
function droneCostHasCritical(from,to,segment=0){
 if(!droneCost(from,to,segment))return null;
 for(let n=from;n<to;n++)if(droneCriticalPossible(n))return true;
 return false;
}
function droneReach(from,segment,cap,stock){
 if(!droneCost(from,from,segment)||!Number.isInteger(cap)||cap<from||cap>300||!stock||!["droneParts","droneData"].every(k=>Number.isSafeInteger(stock[k])&&stock[k]>=0))return null;
 const remaining={...stock},spent={droneParts:0,droneData:0};let level=from,step=segment,criticalPossible=false;
 while(level<cap){
  const c=droneLevels[level],p=c.droneParts/5,d=c.droneData/5;
  if(remaining.droneParts<p||remaining.droneData<d)break;
  remaining.droneParts-=p;remaining.droneData-=d;spent.droneParts+=p;spent.droneData+=d;
  criticalPossible||=droneCriticalPossible(level);
  if(++step===5){level++;step=0}
 }
 const next=level<cap?{droneParts:Math.max(0,droneLevels[level].droneParts/5-remaining.droneParts),droneData:Math.max(0,droneLevels[level].droneData/5-remaining.droneData)}:null;
 return {level,segment:step,spent,remaining,next,criticalPossible,nextCriticalPossible:level<cap&&droneCriticalPossible(level)};
}
// Combat Boost EXP from current level to next, detailed reference:
// https://www.lastwar-guide.org/calculators/drone-combat-boost
// LW Spy cumulative total differs by 50,000 XP in the 775–800 band.
const combatBoostXP=[0,...Array.from({length:899},(_,i)=>{
 const n=i+1;
 if(n<80)return Math.max(1000,n*100);
 if(n<160)return 12000+(n-80)*200;
 if(n<240)return 36000+(n-160)*300;
 if(n<400)return 66000+(n-240)*400;
 if(n<560)return 140000+(n-400)*500;
 if(n<790)return Math.min(626000,320000+(n-560)*3000);
 if(n<800)return 650000;
 return 700000+Math.floor((n-800)/5)*50000;
})];
const combatBoostMilestones=[10,150,300,450,600,750,900];
function combatBoostCost(from,to,invested=0){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<1||to<from||to>900||!Number.isSafeInteger(invested)||invested<0||(from===900?invested!==0:invested>=combatBoostXP[from]))return null;
 return to===from?0:combatBoostXP.slice(from,to).reduce((a,b)=>a+b,0)-invested;
}
function combatBoostStage(level){
 if(!Number.isInteger(level)||level<1||level>900)return null;
 const stage=combatBoostMilestones.filter(n=>n<=level).length;
 return {stage,presets:Math.min(4,stage),skillBoost:Math.max(0,Math.min(5,stage-1)),next:combatBoostMilestones.find(n=>n>level)??null};
}
function combatBoostReach(from,invested,stock){
 if(combatBoostCost(from,from,invested)===null||!Number.isSafeInteger(stock)||stock<0||stock>1e12)return null;
 let level=from,progress=invested,left=stock;
 while(level<900&&left>=combatBoostXP[level]-progress){left-=combatBoostXP[level]-progress;level++;progress=0}
 if(level<900){progress+=left;left=0}
 return {level,progress,spent:stock-left,remaining:left,...combatBoostStage(level)};
}
// Restricted Area, LW Spy config-derived summary, checked 2026-12-15.
// Level: bosses, first boss power, last boss power, supply probability %, battle materials,
// core probability within supply %, material probability within supply %, victory materials.
const restrictedAreaRows=Object.freeze([
 [50,7030500,9750000,4.2,60,10,40,1000],
 [50,9780000,11224200,4.4,72,14,38,2000],
 [50,11247200,12526000,4.6,89,18,36,3000],
 [50,12534000,12926000,4.8,107,22,35,4000],
 [100,13025300,14800000,5,119,25,33,4500],
 [100,14815100,15740800,5.2,125,28,32,5000],
 [100,15748900,16298300,5.4,130,31,31,5200],
 [100,16303400,16679300,5.6,138,33,30,5300],
 [100,16692300,17715700,5.8,144,36,29,5400],
 [100,17723300,18346000,6,148,38,28,5500]
].map(([bosses,first,last,supply,material,coreChance,boxMaterialChance,bossMaterials],i)=>Object.freeze({level:i+1,bosses,first,last,supply:supply/100,material,coreChance:coreChance/100,boxMaterialChance:boxMaterialChance/100,bossMaterials})));
// All 800 per-boss powers read from the displayed results of Cpt Hedgehog's
// Restricted Area calculator, 2026-12-17. Exact delta coding (units of 100),
// not interpolation. Row endpoints independently agree with LW Spy.
const restrictedAreaBossEncoding=[
 [7030500,[555],"0000000000000000000000000000000000000000000000000"],
 [9780000,[300,290,289],"0000000000000000000000001121121121121121121121121"],
 [11247200,[231,230,290,291],"0110110111011011011101102232322323223232232322323"],
 [12534000,[80],"0000000000000000000000000000000000000000000000000"],
 [13025300,[253,252,107,108],"001000100100010010001000100100010010001000100100022232232223222322322232232223222322322232232223222"],
 [14815100,[150,151,38,37],"010100101010010100101010010101001010010101001010022232223222322322232223222322322232223222322232232"],
 [15748900,[81,82,31,30],"000000000000000010000000000000000000000000000000023233232323232323232323233232323232323232323232332"],
 [16303400,[51,50,25,26],"010000100010000100001000010000100001000010000100023223232232232322323223232232322323223232232322323"],
 [16692300,[130,77,78],"000000000000000000000000000000000000000000000000012112111211211121112112111211211121121112111211211"],
 [17723300,[76,50,51],"000000000000000000000000000000000000000000000000011111111112111111111111121111111111111211111111111"]
];
const restrictedAreaBossPowers=Object.freeze(restrictedAreaBossEncoding.map(([first,steps,encoded])=>{
 const row=[first];for(const k of encoded)row.push(row[row.length-1]+steps[Number(k)]*100);
 return Object.freeze(row);
}));
function restrictedAreaBossPower(zone,stage){
 return Number.isInteger(zone)&&Number.isInteger(stage)?restrictedAreaBossPowers[zone-1]?.[stage-1]??null:null;
}
function restrictedAreaCleared(zone,boss){
 if(!Number.isInteger(zone)||!Number.isInteger(boss)||!restrictedAreaRows[zone-1]||boss<0||boss>restrictedAreaRows[zone-1].bosses)return null;
 return restrictedAreaRows.slice(0,zone-1).reduce((n,r)=>n+r.bosses,0)+boss;
}
function cleanRestrictedAreaSettings(raw){
 const zone=Number.isInteger(raw?.zone)&&raw.zone>=1&&raw.zone<=10?raw.zone:6;
 const boss=Number.isInteger(raw?.boss)&&raw.boss>=0&&raw.boss<=restrictedAreaRows[zone-1].bosses?raw.boss:null;
 const power=Number.isSafeInteger(raw?.power)&&raw.power>=0&&raw.power<=1e12?raw.power:null;
 return {zone,boss,power};
}
function restrictedAreaYield(level,hours){
 const r=restrictedAreaRows[level-1];if(!Number.isInteger(level)||!r||!Number.isFinite(hours)||hours<0||hours>24)return null;
 const rolls=Math.floor(hours*120);
 const armMaterial=rolls*((1-r.supply)*.33*r.material+r.supply*r.boxMaterialChance*1000),armCore=rolls*r.supply*r.coreChance;
 return {rolls,armMaterial,armCore};
}
function restrictedAreaPower(power){
 if(!Number.isSafeInteger(power)||power<0)return null;
 // Game comparison retained from the observed boundary rule: power > boss.
 let completed=0,cleared=0,zone=1,boss=0,nextBoss=null;
 for(let z=0;z<restrictedAreaBossPowers.length;z++){
  const row=restrictedAreaBossPowers[z];
  const n=row.filter(p=>power>p).length;cleared+=n;zone=z+1;boss=n;
  if(n===row.length){completed++;continue}
  nextBoss={zone,stage:n+1,power:row[n],required:row[n]+1,missing:row[n]+1-power};
  break;
 }
 const next=completed<10?restrictedAreaRows[completed].last+1:null;
 return {completed,zone,next,missing:next===null?0:Math.max(0,next-power),boss,cleared,nextBoss};
}
const armamentBaseTotals=Object.freeze([
 {armMaterial:694000,armCore:255,oil:1200000},
 {armMaterial:1090000,armCore:455,oil:1200000},
 {armMaterial:1784000,armCore:710,oil:1200000},
 {armMaterial:2970000,armCore:1680,oil:1200000},
 {armMaterial:120000,armCore:200,oil:1200000}
].map(Object.freeze));
// Base tier, each destination percentage has its own cost. Sources: Last War Guide
// and REMB Store T11 Research Details — Base. Final breakthrough is a separate action.
const armamentBaseSteps=Object.freeze(Array.from({length:401},(_,i)=>{
 if(i===400)return Object.freeze({piece:4,from:0,to:100,armMaterial:120000,armCore:200,oil:1200000});
 const piece=Math.floor(i/100),to=i%100+1,from=to-1;
 const rates=[[6000,8000,10,15],[10000,12000,20,25],[16000,20000,30,40]][piece];
 const armMaterial=to===100?0:piece===3?30000:rates[to<50?0:1];
 const armCore=piece===3?((to<=50&&to%3===0)||(to>50&&to%2===1)||to===100?40:0):to%5===0?rates[to<50?2:3]:0;
 return Object.freeze({piece,from,to,armMaterial,armCore,oil:to===100?1200000:0});
}));
function armamentBaseIndex(piece,percent){
 if(!Number.isInteger(piece)||!Number.isInteger(percent)||piece<0||piece>4||percent<0||percent>100||(piece===4&&percent!==0&&percent!==100))return null;
 return piece===4?400+(percent===100?1:0):piece*100+percent;
}
function armamentBaseRange(from,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>401)return null;
 const sum={armMaterial:0,armCore:0,oil:0};
 for(const a of armamentBaseSteps.slice(from,to))for(const k of Object.keys(sum))sum[k]+=a[k];
 return sum;
}
function armamentBaseReach(from,stock,limit=401){
 if(!armamentBaseRange(from,limit)||!stock||!["armMaterial","armCore","oil"].every(k=>Number.isSafeInteger(stock[k])&&stock[k]>=0))return null;
 let end=from;const left={...stock};while(end<limit){
  const step=armamentBaseSteps[end];if(Object.keys(left).some(k=>left[k]<step[k]))break;
  for(const k of ["armMaterial","armCore","oil"])left[k]-=step[k];end++;
 }
 return {end,spent:armamentBaseRange(from,end),remaining:left,next:end<401?armamentBaseSteps[end]:null};
}
// LW Spy, config-derived per-piece totals and separate breakthroughs.
// These aggregates are not used to invent individual percent costs.
// Post-unlock model: screenshot rows from T11 Unlock Calculator (2026-12-16),
// Player correction: paired 2% rows contain TWO 1% actions; cores on the odd destination.
// This parity is observed in-game for 1★ armor and inferred for 2–4★ from the player's correction.
// Aggregate LW Spy data differs for star 2 Body Armor (2.45M vs screenshot 2.94M)
// and star 3 Helmet/Weapon oil (4M vs screenshot 3.6M); use screenshot values there.
// Unshown ordinary rows and closing steps are reconstructed from the patterns/totals,
// not independently verified game rows. Keep this provenance visible in the UI.
const armamentStarPatterns=Object.freeze([
 null,
 {materials:[30000,30000,30000,30000],cores:40,oil:[3200000,3200000,3200000,3200000],unlock:[140000,225,3200000]},
 {materials:[25000,30000,30000,30000],cores:45,oil:[3600000,3600000,3600000,3600000],unlock:[160000,250,3600000]},
 {materials:[30000,30000,30000,30000],cores:50,oil:[3600000,4000000,4000000,3600000],unlock:[180000,275,4000000]},
 {materials:[36000,36000,36000,36000],cores:60,oil:[4800000,4800000,4800000,4800000],unlock:[200000,300,4800000]}
]);
const armamentTierSteps=Object.freeze([armamentBaseSteps,...armamentStarPatterns.slice(1).map((r,i)=>{
 const tier=i+1;
 return Object.freeze(Array.from({length:401},(_,j)=>{
  if(j===400)return Object.freeze({tier,piece:4,from:0,to:100,armMaterial:r.unlock[0],armCore:r.unlock[1],oil:r.unlock[2]});
  const piece=Math.floor(j/100),to=j%100+1,from=to-1;
  // Tier 1: 99 ordinary material steps; odd destinations require cores, plus closing step.
  // Tier 2+: 49 ordinary pairs, cores on the first step; closing pair is reconstructed.
  // In the closing pair, cores are assigned to 99%, oil to 100%; not verified independently.
  const armMaterial=to>=(tier===1?100:99)?0:r.materials[piece];
  const armCore=(to%2===1||(tier===1&&to===100))?r.cores:0;
  return Object.freeze({tier,piece,from,to,armMaterial,armCore,oil:to===100?r.oil[piece]:0});
 }));
})]);
function armamentTierRange(tier,from,to){
 const rows=armamentTierSteps[tier];
 if(!Number.isInteger(tier)||!rows||!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>401)return null;
 const sum={armMaterial:0,armCore:0,oil:0};
 for(let i=from;i<to;i++)for(const k of Object.keys(sum))sum[k]+=rows[i][k];
 return sum;
}
const armamentTierTotals=Object.freeze(armamentTierSteps.map((_,tier)=>Object.freeze(Array.from({length:5},(_,piece)=>Object.freeze(armamentTierRange(tier,piece*100,piece===4?401:(piece+1)*100))))));
function armamentTierRemaining(tier,piece,percent){
 const idx=armamentBaseIndex(piece,percent),cost=idx===null?null:armamentTierRange(tier,idx,401);
 return cost?{cost,exact:tier===0}:null;
}
function armamentTierReach(tier,from,stock,limit=401){
 if(!armamentTierRange(tier,from,limit)||!stock||!["armMaterial","armCore","oil"].every(k=>Number.isSafeInteger(stock[k])&&stock[k]>=0))return null;
 const left=Object.fromEntries(["armMaterial","armCore","oil"].map(k=>[k,stock[k]]));let end=from;
 while(end<limit){const step=armamentTierSteps[tier][end];if(Object.keys(left).some(k=>left[k]<step[k]))break;for(const k of Object.keys(left))left[k]-=step[k];end++}
 return {end,spent:armamentTierRange(tier,from,end),remaining:left,next:end<401?armamentTierSteps[tier][end]:null};
}
// Power model calibrated on Dokfa's T11 calculator captures, 2026-12-16.
// Base includes maxed SF flat bonuses. Values are effective, not independently established natural stats.
// Integer units of 1/16000 preserve the fitted decimal values and avoid floating-point tie errors.
const armamentPowerBase=Object.freeze([[56224100,447400,89700],[60315300,513000,96100]].map(Object.freeze));
const armamentPowerRates=Object.freeze([
 [[1,.01,0],[0,.02,.01],[3,0,0],[0,.03,0]],
 [[1,.01,0],[0,.02,.01],[3,0,0],[0,.03,0]],
 [[2,0,0],[0,.02,.01],[2,0,0],[0,.04,0]],
 [[2,0,0],[0,.02,.01],[2,0,0],[0,.04,0]],
 [[2,0,0],[0,.01,.01],[1,0,0],[0,.02,0]]
].map(t=>Object.freeze(t.map(v=>Object.freeze(v.map(x=>Math.round(x*16000)))))));
const armamentPowerConstants=Object.freeze([0,6,12,18,20]);
// Index is the existing cost engine's 0..401 position, not a count of verified stat steps.
// 400 = all sections complete but breakthrough pending; 401 = breakthrough completed.
// Odd percentages in tiers 2–4 were not sampled. No interpolation is claimed.
function armamentTroopPower(tier,index,march,tech=[60,60,60]){
 if(!Number.isInteger(tier)||tier<0||tier>4||!Number.isInteger(index)||index<0||index>401||!Number.isSafeInteger(march)||march<1||march>1000000||!Array.isArray(tech)||tech.length!==3||!tech.every(v=>Number.isFinite(v)&&v>=0&&v<=60&&Math.abs(v*100-Math.round(v*100))<1e-8))return null;
 if(tier>=2&&index<400&&index%2!==0)return null;
 const unlocked=Math.min(4,tier+(index===401?1:0)),stats=armamentPowerBase[unlocked===0?0:1].slice(),flat=[0,0,0];let bonus=0;
 for(let t=0;t<=tier;t++)for(let p=0;p<4;p++){
  const progress=t<tier?100:Math.max(0,Math.min(100,index-p*100)),steps=progress/(t>=2?2:1);
  armamentPowerRates[t][p].forEach((v,k)=>flat[k]+=v*steps);
  if(t>0&&progress===100)bonus++;
 }
 const scaled=stats.map((v,k)=>(v+flat[k])*(10000+Math.round(tech[k]*100)+bonus*100));
 // P = (HP + 25*ATK + 70*DEF)/2 + C. Exact half-up rounding, once at end.
 const denominator=320000000n,weighted=BigInt(scaled[0])+25n*BigInt(scaled[1])+70n*BigInt(scaled[2])+BigInt(armamentPowerConstants[unlocked])*denominator;
 const power=Number((weighted*BigInt(march)+denominator/2n)/denominator);
 return {troop:unlocked===0?10:11,tier:unlocked,march,bonus,constant:armamentPowerConstants[unlocked],stats:scaled.map(v=>v/160000000),flat:flat.map(v=>v/16000),perUnit:Number(weighted)/Number(denominator),power};
}
// March-size component model. Sources: Theria Games Tank/Aircraft/Missile Center
// tables, LWMA mastery tree, Last War Codex Shirley, LW Spy decoration data.
// Overlord base march curve: 38 directly observed bond levels and 6
// compatible indirect battle reports (Dokfa, 2026-12-17). The plateau
// after bond 84 is extrapolated; an actual measurement takes precedence.
// Dokfa video 2026-12-16: level 49 -> 50 grants 4 instead of 2.
// Model agrees with observed levels 1, 10, 30–50, 55, 150, 175.
function marchHeroBase(level){
 if(!Number.isInteger(level)||level<1||level>175)return null;
 return 50+2*(level-1)+(level>=50?2:0);
}
function marchCenterBonus(level){
 if(!Number.isInteger(level)||level<0||level>35)return null;
 return level===0?0:level<=27?7+3*level:level<=30?88+4*(level-27):100+3*(level-30);
}
function marchMasteryBonus(levels){
 if(!Array.isArray(levels)||levels.length!==2||!levels.every(n=>Number.isInteger(n)&&n>=0&&n<=5))return null;
 return 2*(levels[0]+levels[1]);
}
function marchShirleyBonus(stars){
 // -1 = not unlocked, 0 = unlocked without stars.
 return Number.isInteger(stars)&&stars>=-1&&stars<=5?(stars<0?0:stars===0?1:2*stars):null;
}
function marchDecorationBonus(level){
 return Number.isInteger(level)&&level>=0&&level<=5?2*level:null;
}
// Only normal heroes receive vehicle-center and matching mastery bonuses.
// Overlord contribution is supplied as its TOTAL capacity (raw bond
// contribution plus survivor/decoration effects), preventing double counting.
function marchSquadBreakdown(heroes,settings,overlord=null){
 const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000;
 if(!Array.isArray(heroes)||heroes.length>5||!settings||!heroes.every(h=>h&&["tank","air","missile"].includes(h.type)))return null;
 const shirley=marchShirleyBonus(settings.shirley),decoration=marchDecorationBonus(settings.decoration);
 const rows=heroes.map(h=>{
  const base=valid(h.base)?h.base:marchHeroBase(h.level),center=marchCenterBonus(settings.centers?.[h.type]),mastery=marchMasteryBonus(settings.mastery?.[h.type]);
  const parts=[base,center,mastery,shirley,decoration];
  return {type:h.type,base,center,mastery,shirley,decoration,total:parts.every(v=>v!==null)?parts.reduce((a,b)=>a+b,0):null};
 });
 const extra=overlord===null?0:valid(overlord.total)?overlord.total:null;
 const total=extra!==null&&rows.every(h=>h.total!==null)?rows.reduce((a,h)=>a+h.total,extra):null;
 return {heroes:rows,overlord:extra,total,complete:total!==null};
}
// Temporary Restricted Area optimization: score unique, eligible heroes individually.
function marchOptimalSquad(heroes,settings,overlord=null,preferred=[]){
 const seen=new Set(),known=[],missing=[],prefer=new Set(preferred);
 for(const h of heroes){
  if(!h?.id||seen.has(h.id))continue;
  seen.add(h.id);
  const score=marchSquadBreakdown([h],settings)?.total;
  if(score==null){missing.push(h.id);continue}
  known.push({id:h.id,total:score});
 }
 known.sort((a,b)=>b.total-a.total||Number(prefer.has(b.id))-Number(prefer.has(a.id))||(a.id<b.id?-1:a.id>b.id?1:0));
 const chosen=known.slice(0,5),extra=overlord===null?0:overlord.total;
 const complete=chosen.length===5&&Number.isSafeInteger(extra)&&extra>=0&&extra<=1000000;
 return {chosen,known:known.length,missing,overlord:extra,total:complete?chosen.reduce((n,h)=>n+h.total,extra):null};
}
function cleanMarchComponents(raw){
 const bounded=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max?v:null;
 const types=["tank","air","missile"];
 return {
  centers:Object.fromEntries(types.map(k=>[k,bounded(raw?.centers?.[k],0,35)])),
  mastery:Object.fromEntries(types.map(k=>[k,[0,1].map(i=>bounded(raw?.mastery?.[k]?.[i],0,5))])),
  shirley:bounded(raw?.shirley,-1,5),decoration:bounded(raw?.decoration,0,5),
  overlordRaw:bounded(raw?.overlordRaw,1,1000000),overlordBond:bounded(raw?.overlordBond,0,120)
 };
}
// Provisional curve: raw bond capacity before global bonuses.
// Bond 0–10 is informational: the Overlord cannot be deployed yet.
function marchOverlordEstimate(bond){
 if(!Number.isInteger(bond)||bond<0||bond>120)return null;
 if(bond===0)return 0;
 if(bond<=10)return 80+20*bond;
 if(bond<=40)return 240+4*bond;
 return Math.min(435,360+bond);
}
// An actual raw measurement is scoped to the bond at which it was recorded.
// After a bond change, keep the old measurement but use the curve until a new
// one is entered; clearing the override also restores the curve.
function marchOverlordRaw(components,bond){
 const estimate=marchOverlordEstimate(bond);
 if(estimate===null)return null;
 const c=cleanMarchComponents(components);
 return c.overlordRaw!==null&&c.overlordBond===bond?c.overlordRaw:estimate;
}
function marchOverlordTotal(components,bond){
 if(!Number.isInteger(bond)||bond<11||bond>120)return null;
 const c=cleanMarchComponents(components),raw=marchOverlordRaw(c,bond),s=marchShirleyBonus(c.shirley),d=marchDecorationBonus(c.decoration);
 return raw!==null&&s!==null&&d!==null?raw+s+d:null;
}
function cleanTroopPowerSettings(raw){
 const march=Number.isSafeInteger(raw?.march)&&raw.march>=1&&raw.march<=1000000?raw.march:null;
 const tech=Array.isArray(raw?.tech)&&raw.tech.length===3&&raw.tech.every(v=>Number.isFinite(v)&&v>=0&&v<=60&&Math.abs(v*100-Math.round(v*100))<1e-8)?raw.tech.slice():[60,60,60];
 return {march,tech,mode:raw?.mode==="auto"?"auto":"manual",components:cleanMarchComponents(raw?.components)};
}
function armamentVerifiedNext(tier,piece,percent){
 return tier===1&&piece===1&&percent===50?armamentTierSteps[1][150]:null;
}
function armamentBreakthrough(tier,piece,percent){
 if(!armamentTierRemaining(tier,piece,percent))return null;
 return (piece===4&&percent===0)||(piece===3&&percent===100)?armamentTierTotals[tier][4]:null;
}
// Overlord reference curves, LW Spy / Alliance Center, 2026-12-16.
// Training checkpoints: avoid inventing individual level costs where only aggregates are verified.
const overlordSkillCumulative=Object.freeze([0,0,1000,2000,3500,5000,8000,13000,20000,29000,40000,53000,68000,85000,105000,128000,154000,183000,215000,250000,288000,329000,373000,420000,470000,525000,585000,650000,720000,795000,875000,975000,1075000,1175000,1275000,1375000,1475000,1575000,1675000,1775000,1875000]);
const overlordBondCheckpoints=Object.freeze([0,10,20,40,60,90,120,170,220,295,370,465,565,690,815,965,1115,1315,1515,1765,2015,2315,2615,2965,3315]);
const overlordTrainingCheckpoints=Object.freeze([[0,0],[38000,180],[100000,600],[196000,1280],[340000,2200],[536000,3380],[780000,4800],[1076000,6480],[1420000,8400],[1816000,10580],[2260000,13000],[2752000,15680],[3292000,18570],[3892000,21570],[4492000,24570],[5092000,27570],[5692000,30570]]);
function overlordPromotionCost(from,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>60)return null;
 let sum=0;for(let n=from;n<to;n++)sum+=[10,20,40,80,120,200][Math.floor(n/10)];
 return sum;
}
function overlordSkillCost(from,to){
 return Number.isInteger(from)&&Number.isInteger(to)&&from>=1&&to>=from&&to<=40?overlordSkillCumulative[to]-overlordSkillCumulative[from]:null;
}
// Bond costs: five-level checkpoints; level 51 is 15, remaining 52–55 are 20.
function overlordBondCost(from,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>120)return null;
 let sum=0;for(let n=from+1;n<=to;n++){const i=Math.floor((n-1)/5);sum+=n===51?15:n>=52&&n<=55?20:(overlordBondCheckpoints[i+1]-overlordBondCheckpoints[i])/5}
 return sum;
}
// Alliance Center 20-level bands agree with LW Spy 50-level checkpoints through 540.
// Individual levels 541–600 remain unknown except for the exact checkpoint intervals.
function overlordTrainingStep(n){
 if(!Number.isInteger(n)||n<1||n>800)return null;
 if(n>=541&&n<=600)return null;
 const band=Math.floor((n-1)/20),guide=n>600?12000:band<5?600+200*band:1600+400*(band-5),cert=n>600?300:10*(band+1);
 return {overlordGuide:guide,overlordCert:n%5===0?cert:0};
}
function overlordTrainingCost(from,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>800)return null;
 if(from===to)return {overlordGuide:0,overlordCert:0};
 if(from%50===0&&to%50===0){const a=overlordTrainingCheckpoints[from/50],b=overlordTrainingCheckpoints[to/50];return {overlordGuide:b[0]-a[0],overlordCert:b[1]-a[1]}}
 const cost={overlordGuide:0,overlordCert:0};
 for(let n=from+1;n<=to;n++){const x=overlordTrainingStep(n);if(!x)return null;cost.overlordGuide+=x.overlordGuide;cost.overlordCert+=x.overlordCert}
 return cost;
}
const overlordSkillUnlocks=Object.freeze([[3,13,23,33,43,53],[5,15,25,35,45,55],[10,20,30,40,50,60],[27,37,47,57]].map(Object.freeze));
function overlordSkillCaps(rank){
 if(!Number.isInteger(rank)||rank<0||rank>60)return null;
 return overlordSkillUnlocks.map((xs,i)=>{if(i===3&&rank<17)return 0;const n=xs.filter(x=>rank>=x).length;return i===3?(n===4?40:15+5*n):(n===6?40:5+5*n)});
}
function overlordSkillPlan(rank,levels,stock,secondary=15,armorTarget=40){
 const caps=overlordSkillCaps(rank);if(!caps||!Array.isArray(levels)||levels.length!==4||!levels.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=caps[i]&&(caps[i]===0?v===0:v>=1))||!Number.isSafeInteger(stock)||stock<0||![15,20].includes(secondary)||![35,40].includes(armorTarget))return null;
 const next=levels.slice(),steps=[];let left=stock,blocked=null;
 const waves=[[10,[2,1,3,0]],[15,[2,1]],[20,[2,1]],[25,[2,1]],[15,[3,0]],[30,[2,1]],...(secondary===20?[[20,[3,0]]]:[]),[40,[1]],[40,[2]]];
 // Secondary skills are held until both priority skills are maxed, at which point spending is optional.
 for(const [target,ids] of waves){
  for(const i of ids){
   if(target===15&&ids[0]===3&&(next[1]<25||next[2]<25))continue;
   if(target===20&&ids[0]===3&&(next[1]<30||next[2]<30))continue;
   if(target===40&&i===1&&(rank<55||next[2]<30))continue;
   if(target===40&&i===2&&(rank<60||next[1]<40))continue;
   const goal=Math.min(target,caps[i],target===40&&i===1&&rank<60?armorTarget:40);while(next[i]<goal){
    const from=next[i],cost=overlordSkillCost(from,from+1);if(cost===null)return null;
    if(cost>left){blocked={skill:i+1,from,to:from+1,cost,missing:cost-left};return {levels:next,steps,spent:stock-left,remaining:left,blocked,caps}}
    next[i]++;left-=cost;steps.push({skill:i+1,from,to:from+1,cost});
   }
  }
 }
 return {levels:next,steps,spent:stock-left,remaining:left,blocked,caps};
}
function overlordBondCap(levels){
 if(!Array.isArray(levels)||levels.length!==3||!levels.every(n=>Number.isInteger(n)&&n>=0&&n<=800))return null;
 return Math.min(120,Math.floor(Math.min(...levels)/50)*10);
}
function overlordTrainingPlan(levels,bond,stock){
 const bc=overlordBondCap(levels);if(bc===null||!stock||!["overlordGuide","overlordCert"].every(k=>Number.isSafeInteger(stock[k])&&stock[k]>=0))return null;
 const next=levels.slice(),left={overlordGuide:stock.overlordGuide,overlordCert:stock.overlordCert},steps=[];let reason=null;
 while(true){
  const min=Math.min(...next),cap=Math.min(800,(Math.floor(min/50)+1)*50);
  // Training unlocks bond levels, never the reverse. Only the shared 50-level cap and resources limit training.
  const candidates=[0,1,2].filter(i=>next[i]<cap).sort((a,b)=>next[a]-next[b]||a-b);
  if(!candidates.length){reason="cap";break}
  let choice=null;
  for(const i of candidates){const c=overlordTrainingStep(next[i]+1);if(c&&c.overlordGuide<=left.overlordGuide&&c.overlordCert<=left.overlordCert){choice={i,c};break}}
  if(!choice){reason=candidates.some(i=>!overlordTrainingStep(next[i]+1))?"unknownCost":"stock";break}
  const {i,c}=choice,from=next[i]++;for(const k of Object.keys(left))left[k]-=c[k];steps.push({track:i,from,to:from+1,...c});
 }
 return {levels:next,steps,spent:{overlordGuide:stock.overlordGuide-left.overlordGuide,overlordCert:stock.overlordCert-left.overlordCert},remaining:left,reason};
}
function overlordReferenceCost(kind,from,to){
 if(kind==="training")return overlordTrainingCost(from,to);
 const fn={promotion:overlordPromotionCost,bond:overlordBondCost,skill:overlordSkillCost}[kind],key={promotion:"overlordShard",bond:"overlordBond",skill:"overlordSkill"}[kind];
 if(!fn)return null;const n=fn(from,to);return n===null?null:{[key]:n};
}
function heroXpNext(teams,heroes,hq){
 if(!Number.isInteger(hq)||hq<1||hq>35)return {status:"unknown",reason:"hq"};
 // XP is balanced within a squad; the main DPS only breaks equal-level ties.
 const mainDps=new Set(["dva","kim","kimberly","tesla"]);
 const seen=new Set();let waiting=false;
 for(let t=0;t<Math.min(3,teams.length);t++){
  const candidates=[];
  for(const id of teams[t]?.slots||[]){
   if(!id||seen.has(id))continue;seen.add(id);const h=heroes[id];if(!h)continue;
   if(h.goal===null)continue;const goal=h.goal??hq*5;
   if(!Number.isInteger(h.level)||h.levelEstimated||h.level>hq*5){candidates.push({id,team:t+1,status:"unknown",reason:"level"});continue}
   if(h.level>=Math.min(goal,hq*5)){if(goal>hq*5)waiting=true;continue}
   const target=Math.min(Math.min(goal,hq*5),Math.floor(h.level/5)*5+5),cost=heroXpGoal(h.level,target,hq);
   if(!cost){candidates.push({id,team:t+1,status:"unknown",reason:"level"});continue}
   candidates.push({id,team:t+1,status:"next",from:h.level,target,cost:{xp:cost.cost},priority:h.priority??5,wave:Math.floor(h.level/5)});
  }
  if(candidates.length){const unknown=candidates.find(a=>a.status==="unknown");if(unknown)return unknown;return candidates.sort((a,b)=>a.from-b.from||Number(!mainDps.has(a.id.toLowerCase()))-Number(!mainDps.has(b.id.toLowerCase())))[0]}
 }
 return {status:waiting?"waiting":"complete"};
}
// Each row: key, French label, English label, points per scoring block, block size,
// category-specific research, minimum season (null = no known season restriction).
const vsDefs={};
function vsDef(k,fr,en,base,unit=1,category="",season=null,uncertain=false){vsDefs[k]={k,fr,en,base,unit,category,season,uncertain};return k}
vsDef("radar","Tâches radar","Radar tasks",10000,1,"radar");
vsDef("stamina","Endurance","Stamina",150);vsDef("droneData","Données de combat drone","Drone battle data",3);vsDef("droneParts","Pièces de drone","Drone parts",2500);
vsDef("food","Nourriture récoltée (hors radar)","Food gathered (excluding radar)",20,100);vsDef("iron","Fer récolté (hors radar)","Iron gathered (excluding radar)",20,100);vsDef("coin","Or récolté (hors radar)","Coin gathered (excluding radar)",20,60);
vsDef("xp","XP héros","Hero EXP",1,660,"",null,true);vsDef("chip","Matériel de puces premium obtenu en ouvrant des coffres","Premium chip materials gained from chests",1125,1,"",null,true);
vsDef("UR","Fragments UR","UR shards",10000);vsDef("SSR","Fragments SSR","SSR shards",3500);vsDef("SR","Fragments SR","SR shards",1000);vsDef("medals","Médailles de compétence","Skill medals",10);vsDef("ew","Fragments EW","EW shards",10000,1,"",1);vsDef("aw","Fragments d’éveil","Awakening shards",10000,1,"",6);
vsDef("truck","Camions UR envoyés","UR trucks dispatched",100000,1,"truck");vsDef("secret","Missions secrètes UR","UR secret tasks",75000,1,"secret");vsDef("survivor","Recrutements de survivants","Survivor recruitment",1500,1,"survivor");vsDef("recruit","Recrutements de héros","Hero recruitment",1500,1,"recruit");
for(const [k,fr,en] of [["buildSpeed","de construction","Construction"],["researchSpeed","de technologie","Research"],["trainSpeed","de formation","Training"],["healSpeed","de guérison","Healing"]])vsDef(k,"Accélérateurs "+fr+" (minutes)",en+" speed-ups (minutes)",50,1,"speed");
vsDef("building","Puissance bâtiment gagnée","Building power gained",10,1,"building");vsDef("tech","Puissance technologie gagnée","Tech power gained",10,1,"tech");vsDef("valor","Badges de valeur","Valor Badges",300);
vsDef("armMaterial","Matériaux d’armement","Armament materials",1,1,"",4);vsDef("armCore","Noyaux d’armement","Armament cores",2500,1,"",4);
for(let n=1;n<=7;n++)vsDef("component"+n,"Coffres composants drone niv. "+n,"Drone component chests Lv. "+n,[1100,3300,10000,30000,90000,270000,810000][n-1]);
for(let n=1;n<=11;n++){vsDef("train"+n,"T"+n+" entraînés","T"+n+" trained",(n+1)*10,1,"training",n===11?4:null);vsDef("rival"+n,"T"+n+" adversaire VS éliminés","Rival T"+n+" defeated",(n+1)*5,1,"kills",n===11?4:null,true);vsDef("kill"+n,"T"+n+" autres éliminés","Other T"+n+" defeated",n+1,1,"kills",n===11?4:null,true);vsDef("loss"+n,"T"+n+" perdus","Own T"+n+" lost",n+1,1,"",n===11?4:null,true)}
vsDef("overlordShard","Fragments de promotion Suzerain","Overlord promotion shards",10000,1,"",2);vsDef("overlordGuide","Guides d’entraînement Suzerain","Overlord training guidebooks",625,100,"",2);vsDef("overlordCert","Certificats Suzerain","Overlord training certificates",1500,1,"",2);vsDef("overlordBond","Badges de lien Suzerain","Overlord bond badges",30000,1,"",2);vsDef("overlordSkill","Badges compétence Suzerain","Overlord skill badges",5,1,"",2);
vsDef("diamond","Diamants des packs achetés","Diamonds from purchased packs",30);
const vsSequence=(p,n)=>Array.from({length:n},(_,i)=>p+(i+1));
const vsDays={1:["radar","stamina","droneParts","droneData","food","iron","coin","xp","chip","UR","SSR","SR"],2:["truck","secret","survivor","buildSpeed","building","armCore","armMaterial"],3:["radar","valor","researchSpeed","tech",...vsSequence("component",7)],4:["UR","SSR","SR","medals","ew","aw","xp","recruit"],5:["radar","buildSpeed","building","researchSpeed","tech","trainSpeed",...vsSequence("train",11),"overlordShard","overlordGuide","overlordCert","overlordBond","overlordSkill"],6:["truck","secret","buildSpeed","researchSpeed","trainSpeed","healSpeed",...vsSequence("rival",11),...vsSequence("kill",11),...vsSequence("loss",11)]};
// Only actions with an independently countable quantity can be used to
// complete a score. All milestone-linked spending remains manual until
// the relevant account progress and exact costs are modelled.
function vsCompletionKind(k){
 if(["buildSpeed","researchSpeed","trainSpeed","healSpeed"].includes(k))return "speed";
 if(["radar","truck","secret","survivor","recruit"].includes(k)||/^component[1-7]$/.test(k))return "count";
 return null;
}
function vsDailyRows(day,season,includeLocked=false,offseason4=false){
 return (vsDays[day]?[...vsDays[day],"diamond"]:[]).map(k=>({...vsDefs[k],completion:vsCompletionKind(k),locked:(vsDefs[k].season!==null&&(!Number.isInteger(season)||season<vsDefs[k].season))||(season===4&&!offseason4&&/^(armCore|armMaterial|(?:train|rival|kill|loss)11)$/.test(k))||(day===1&&["UR","SSR","SR"].includes(k)&&(!Number.isInteger(season)||season<3))})).filter(r=>includeLocked||!r.locked)
}
function vsDailyRate(row,settings,overrides={}){
 const p=cleanVS(settings),v=overrides[row.k]??p.dailyPoints[row.k];if(row.k==="diamond")return 30;
 if(Object.hasOwn(vsBase,row.k))return vsRates(p)[row.k]??null;
 if(Number.isFinite(v)&&v>=0)return v;
 if(p.profile==="custom")return null;
 const general=p.profile==="base"?1:p.profile==="first"?2:2.5;
 const extra=p.profile==="base"?0:row.category?0.5:0;
 return row.base*(general+extra);
}
function vsDailyCalculate(day,season,counts,settings,overrides={},already=0,offseason4=false){
 if(!Number.isSafeInteger(already)||already<0)return null;
 const p=cleanVS(settings),rows=vsDailyRows(day,season,false,offseason4),results=[];let total=0,partial=false;
 for(const row of rows){const n=counts?.[row.k]??0;if(!Number.isSafeInteger(n)||n<0||n>1e12)return null;const rate=vsDailyRate(row,p,overrides),blocks=Math.floor(n/row.unit);
 const score=rate===null?null:Math.floor(blocks*rate);if(score!==null&&(!Number.isSafeInteger(score)||!Number.isSafeInteger(total+score)))return null;
 if(n&&score===null)partial=true;total+=score??0;results.push({...row,n,rate,score});}
 if(!Number.isSafeInteger(total+already))return null;
 return {rows:results,total,combined:total+already,remaining:Math.max(0,p.goal-total-already),surplus:Math.max(0,total+already-p.goal),partial};
}
function vsFinishQuantity(row,remaining){
 if(!row||!vsCompletionKind(row.k)||!Number.isFinite(row.rate)||row.rate<=0||!Number.isSafeInteger(remaining)||remaining<=0)return null;
 const n=row.n??0,oldBlocks=Math.floor(n/row.unit),oldScore=Math.floor(oldBlocks*row.rate),target=oldScore+remaining;
 let blocks=Math.max(oldBlocks,Math.ceil(target/row.rate));if(!Number.isSafeInteger(blocks))return null;
 if(Math.floor(blocks*row.rate)<target)blocks++;
 if(blocks>oldBlocks&&Math.floor((blocks-1)*row.rate)>=target)blocks--;
 const quantity=blocks*row.unit-n,points=Math.floor(blocks*row.rate)-oldScore;
 if(!Number.isSafeInteger(quantity)||quantity<0||n+quantity>1e12||!Number.isSafeInteger(points)||points<remaining)return null;
 return {quantity,points,excess:points-remaining};
}
// Exact two-action combinations with integer points per scoring block.
// Unconstrained quantities: not an inventory/priority optimizer.
function vsExactPairs(rows,remaining,limit=3){
 if(!Number.isSafeInteger(remaining)||remaining<=0)return [];
 const target=BigInt(remaining),out=[];
 const eligible=rows.filter(r=>vsCompletionKind(r.k)&&Number.isSafeInteger(r.rate)&&r.rate>0&&Number.isSafeInteger(r.unit)&&r.unit>0).sort((a,b)=>Number(vsCompletionKind(b.k)==="speed")-Number(vsCompletionKind(a.k)==="speed"));
 const egcd=(a,b)=>{let x=1n,y=0n,u=0n,v=1n;while(b){const q=a/b;[a,b]=[b,a%b];[x,u]=[u,x-q*u];[y,v]=[v,y-q*v]}return [a,x,y]};
 for(let i=0;i<eligible.length;i++)for(let j=i+1;j<eligible.length;j++){
  const a=eligible[i],b=eligible[j],A=BigInt(a.rate),B=BigInt(b.rate),[g,x]=egcd(A,B);
  if(target%g!==0n)continue;const step=B/g,k=((x*(target/g))%step+step)%step;
  // Require both actions to make a positive contribution.
  const k1=k===0n?step:k,l=(target-A*k1)/B;if(l<=0n||A*k1+B*l!==target)continue;
  const qa=k1*BigInt(a.unit)-BigInt((a.n??0)%a.unit),qb=l*BigInt(b.unit)-BigInt((b.n??0)%b.unit);
  if(qa<=0n||qb<=0n||qa+BigInt(a.n??0)>1000000000000n||qb+BigInt(b.n??0)>1000000000000n)continue;
  out.push([{k:a.k,quantity:Number(qa)},{k:b.k,quantity:Number(qb)}]);if(out.length>=limit)return out;
 }
 return out;
}
function openChests(chests,id,key,count){
 if(!Number.isSafeInteger(count)||count<=0||key==="gearGold")return null;
 const c=(chests||[]).find(x=>x.id===id),unit=c?.options?.[key];
 if(!c||!Number.isSafeInteger(unit)||unit<=0||count>c.count||count*unit>chestLimit)return null;
 return {chests:chests.map(x=>x.id===id?{...x,count:x.count-count}:x),key,amount:count*unit};
}
root.LWInventory={version:"1.14.29",parse,mergeComponentReads,ceramics,locate,cleanBounds,materials,readGlyphs,observedIncome,rareIncome,parseMonthlyEstimate,monthlyEstimateRate,validIncomeMonth,cleanMonthlyIncome,monthlyIncome,cleanSpendTiming,reviseSpending,cleanChests,chestFamilies,chestVersionDefault,chestTemplate,chestPreferredKeys,chestPotential,planChests,planShardChests,planEWChests,forecastFunding,vsBase,vsFirst,vsMax,vsRates,vsCalculator,heroXP,heroXpCost,heroXpGoal,heroXpNext,droneLevels,droneCost,droneCriticalPossible,droneCostHasCritical,droneReach,combatBoostXP,combatBoostMilestones,combatBoostCost,combatBoostStage,combatBoostReach,restrictedAreaRows,restrictedAreaBossPowers,restrictedAreaBossPower,restrictedAreaCleared,cleanRestrictedAreaSettings,restrictedAreaYield,restrictedAreaPower,armamentBaseTotals,armamentBaseSteps,armamentBaseIndex,armamentBaseRange,armamentBaseReach,armamentTierTotals,armamentTierSteps,armamentTierRange,armamentTierReach,armamentTierRemaining,armamentBreakthrough,armamentVerifiedNext,armamentTroopPower,marchHeroBase,marchCenterBonus,marchMasteryBonus,marchShirleyBonus,marchDecorationBonus,marchSquadBreakdown,marchOptimalSquad,cleanMarchComponents,marchOverlordEstimate,marchOverlordRaw,marchOverlordTotal,cleanTroopPowerSettings,overlordPromotionCost,overlordSkillCost,overlordBondCost,overlordTrainingCost,overlordReferenceCost,overlordSkillCaps,overlordSkillPlan,overlordBondCap,overlordTrainingPlan,vsCompletionKind,vsDailyRows,vsDailyRate,vsDailyCalculate,vsFinishQuantity,vsExactPairs,vsServerDay,vsDayAdd,vsWeekday,cleanVS,vsActionKeys,vsEligible,vsRecommendedDay,vsScore,openChests};
})(globalThis);