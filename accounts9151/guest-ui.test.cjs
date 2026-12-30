const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const {parseHTML}=require('linkedom');
const {window}=parseHTML('<html><body><main id="titleScreen"><section id="titleMain"><button id="titleContinue">Continue</button></section><section id="titleOptions" hidden><button class="titleBack">Back</button><button id="backupEntry929">Backups</button></section></main></body></html>');
const document=window.document,db=new Map(),calls={timers:0,fetches:0,confirms:0};
const localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,String(v)),removeItem:k=>db.delete(k)};
const baseData={layout:73,roster:9,xpCurve831:1,statGrowth835:1,trackedQuestId:null,companionOn:true,creatureNotes:{},trainerWins:[],discoveredAncients:[],questState:{__clock994:{id:'test-lineage',offset:0,played:123}},picked:[],profile:{name:'Local Test',gender:'male'},party:[{id:'0-0',lv:5,hp:25,xp:0,pp:[20]}],storage:[],lead:0,coins:100,bag:{basic:5},caught:['0-0'],bosses:[],p:{x:24,y:21},worldTime:0,weather:'Clear',weatherTimer:0,timeOfDay:'Day',solarSeconds830:32400};
const initial=JSON.stringify(baseData);db.set('tw1',initial);
const box={window,document,localStorage,TextEncoder,Uint8Array,crypto:require('node:crypto').webcrypto,URL,console,Date,Map,Set,
 navigator:{userAgent:'Test desktop'},location:{protocol:'https:',origin:'https://example.test',hostname:'example.test'},fetch(){calls.fetches++;throw Error('Guest network not allowed')},
 setTimeout(){calls.timers++;return calls.timers},clearTimeout(){},confirm(){calls.confirms++;return false},mode:'title',worldHandoff8519:null,restoring8558:false,tvNative:false,
 $:id=>document.getElementById(id),tvEnsure(){},slotKey:n=>'tw'+n,saveKnown921:new Map(),saveReplace921:null,
 slotSnapshot936(n){let raw=db.get('tw'+n);return raw===undefined?{state:'empty',raw:null,data:null}:{state:'ready',raw,data:JSON.parse(raw)}},
 saveCommit921(key,raw){localStorage.setItem(key,raw);return true},recoverySeed921:()=>true,recoveryCopies921:()=>[],clockValid994:c=>!!c?.id&&Number.isFinite(c.played),
 playerSpecies964:()=>true,ashtonOnly964:()=>false,moveDB852:{},titlePage(id){for(const p of ['titleMain','titleOptions'])document.getElementById(p).hidden=p!==id}
};
const full=fs.readFileSync(require('node:path').join(__dirname,'../startup826/game.js'),'utf8');let patch=full.slice(full.indexOf('// Explicit release gate:'),full.lastIndexOf('})();'));
vm.createContext(box);vm.runInContext(patch,box,{timeout:1000});
assert.equal(window.TWCloudTransport.status().enabled,false);assert.equal(calls.fetches,0);assert.equal(calls.timers,0);
assert(document.getElementById('cloudEntry9151'));box.titlePage('titleOptions');document.getElementById('cloudEntry9151').click();
assert.equal(document.getElementById('titleCloud9151').hidden,false);assert.equal(document.getElementById('titleMain').hidden,true);
assert.match(document.getElementById('cloudNotice9151').textContent,/not enabled/);
assert.match(document.getElementById('cloudLocal9151').textContent,/Slot 1 · Local Test · Lv 5/);
assert.match(document.getElementById('cloudLocal9151').textContent,/Slot 2 · Empty/);
assert.match(document.getElementById('cloudLocal9151').textContent,/Slot 3 · Empty/);
assert(!document.getElementById('cloudActions9151').textContent.includes('Sign in'));
assert.equal(db.get('tw1'),initial);assert.equal(calls.fetches,0);
document.getElementById('cloudBack9151').click();assert.equal(document.getElementById('titleCloud9151').hidden,true);assert.equal(document.getElementById('titleOptions').hidden,false);
const after=JSON.stringify({...baseData,coins:123});assert.equal(box.saveCommit921('tw1',after),true);assert.equal(db.get('tw1'),after);assert.equal(calls.timers,0);assert.equal(calls.fetches,0);assert.equal(db.size,1);
console.log('PASS guest title UI / original local-save entry point: 3 slots, zero network, zero sync timers, no extra data, normal return.');
