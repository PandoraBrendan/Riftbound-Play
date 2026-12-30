'use strict';
// Exact adapter exercised against an injected, deliberately offline mock SDK;
// does not contact Firebase or test real provider OAuth. Rule emulator still
// required before production. No user data used.
const assert=require('node:assert/strict');
const {createTransport,MAX_BYTES}=require('./cloud-transport-render.js');
let count=0;
const eq=(a,b)=>{assert.deepEqual(a,b);count++};
const ok=v=>{assert(v);count++};
async function rejects(f,code){await assert.rejects(f,e=>e.code===code);count++}
function mock(){
 let current=null,observer=null,nextUid='alice',nextError=null,revokeError=false,network=true,signoutDuringDelete=false,postRace=null,delayGet=null;
 let event=[],docs=new Map(),accounts=new Map(),now=10,serial=Promise.resolve();const calls=[];
 const record=(...x)=>calls.push(x);
 const snap=(v)=>({exists:()=>v!==undefined,data:()=>v});
 const uid=()=>current?.uid;
 function check(ref){
  if(!network)throw {code:'unavailable'};
  if(!uid()||ref.split('/')[1]!==uid())throw {code:'permission-denied'};
  if(ref.includes('/slots/')&&accounts.get(uid())?.state!=='active')throw {code:'permission-denied'};
 }
 function read(ref){check(ref);return snap(ref.includes('/slots/')?docs.get(ref):accounts.get(uid()));}
 function setUser(u){current=u;observer?.();}
 function makeUser(id,provider){return {uid:id,email:id+'@private.invalid',displayName:'NOT FOR GAME',providerData:[{providerId:provider}],getIdToken:async()=>{record('refresh');return 'SECRET-NEVER-LOG'}}}
 const stamp=()=>({toMillis:()=>++now});
 const authInstance={get currentUser(){return current},authStateReady:async()=>{}};
 class Google{constructor(){this.id='google.com'}}
 class OAuth{constructor(id){this.id=id}static credentialFromResult(){return{accessToken:'SECRET-APPLE-TOKEN'}}}
 const sdk={
  app:{initializeApp:(c,n)=>{record('init',n);return {}},deleteApp:async()=>{record('dispose')}},
  check:{initializeAppCheck:(a,o)=>{record('appcheck',o.provider.key);return {}},getToken:async()=>({token:'MOCK-CHECK'}),setTokenAutoRefreshEnabled:(a,v)=>record('refresh-off',v),ReCaptchaEnterpriseProvider:class{constructor(key){this.key=key}}},
  auth:{inMemoryPersistence:'memory-auth',browserPopupRedirectResolver:'resolver',
   initializeAuth:(a,o)=>{record('auth-persistence',o.persistence);return authInstance},
   onAuthStateChanged:(a,cb)=>{observer=cb;cb();return()=>{observer=null}},
   GoogleAuthProvider:Google,OAuthProvider:OAuth,
   signInWithPopup:async(a,p)=>{record('signin',p.id);if(nextError){const e=nextError;nextError=null;throw e}setUser(makeUser(nextUid,p.id));return {user:current}},
   signOut:async()=>{record('signout');setUser(null)},
   reauthenticateWithPopup:async(u,p)=>{record('reauth',p.id);return {user:u}},
   revokeAccessToken:async(a,token)=>{record('revoke');if(revokeError)throw{code:'auth/network-request-failed'};assert.equal(token,'SECRET-APPLE-TOKEN')}
  },
  store:{terminate:async()=>record('terminate'),initializeFirestore:(a,o)=>{record('store-cache',o.localCache);return {}},memoryLocalCache:()=> 'memory-store',
   doc:(db,...p)=>p.join('/'),serverTimestamp:()=> 'SERVER',
   getDocFromServer:async(ref)=>{
    record('read',ref);const result=read(ref);
    if(delayGet){const gate=delayGet;delayGet=null;await gate}
    if(postRace&&postRace.ref===ref){docs.set(ref,{schema:1,revision:postRace.rev,raw:postRace.raw,updatedAt:stamp()});postRace=null;return read(ref)}
    return result;
   },
   runTransaction:async(db,fn)=>{
    const job=serial.then(async()=>{
     if(!network)throw{code:'unavailable'};
     let pending=[];
     await fn({get:async(ref)=>read(ref),set:(ref,value)=>{check(ref);pending.push([ref,value])}});
     for(const [ref,v] of pending){
      check(ref);const old=docs.get(ref);
      if(v.schema!==1||v.updatedAt!=='SERVER'||v.revision!==(old?.revision??0)+1||v.raw!==null&&Buffer.byteLength(v.raw)>MAX_BYTES)throw{code:'permission-denied'};
      docs.set(ref,{...v,updatedAt:stamp()});
     }
    });
    serial=job.catch(()=>{});return job;
   }
  },
  functions:{getFunctions:()=>{},httpsCallable:(f,name)=>async d=>{
   record('callable',name);
   if(!network)throw{code:'unavailable'};
   if(!uid())throw{code:'unauthenticated'};
   if(name==='taurewildProvisionCloud'){
    if(accounts.has(uid())&&accounts.get(uid()).state!=='active')throw{code:'failed-precondition'};
    if(!accounts.has(uid()))accounts.set(uid(),{state:'active'});
    return{data:{active:true}}
   }
   if(name==='taurewildDeleteCloudAccount'){
    assert.equal(d.confirm,'DELETE');
    if(current.providerData.some(p=>p.providerId==='apple.com')){record('server-revoke');assert.equal(d.appleAccessToken,'SECRET-APPLE-TOKEN');if(revokeError)throw{code:'functions/unavailable'};}else assert(!('appleAccessToken' in d));
    const deleting=uid();accounts.set(deleting,{state:'deleting'});
    for(const id of ['1','2','3'])docs.delete('taurewildUsers/'+deleting+'/slots/'+id);
    accounts.set(deleting,{state:'deleted'});
    if(signoutDuringDelete)setUser(null);
    return{data:{deleted:true}}
   }
   throw new Error('Unexpected callable');
  }}
 };
 return {sdk,calls,docs,accounts,fetch:async(url,r)=>{assert.equal(url.startsWith('https://backend.example.invalid/v1/cloud/'),true);assert.equal(r.headers.Authorization,'Bearer SECRET-NEVER-LOG');assert.equal(r.headers['X-Firebase-AppCheck'],'MOCK-CHECK');assert.equal(r.credentials,'omit');assert.equal(r.redirect,'error');const name=url.endsWith('/provision')?'taurewildProvisionCloud':'taurewildDeleteCloudAccount';try{const result=await sdk.functions.httpsCallable(null,name)(JSON.parse(r.body));return {ok:true,json:async()=>result.data}}catch(e){return {ok:false,status:e.code==='failed-precondition'?403:e.code==='unauthenticated'?401:503}}},next(v){nextUid=v},error(e){nextError=e},offline(v){network=!v},race(ref,rev,raw){postRace={ref,rev,raw}},delay(p){delayGet=p},revoke(v){revokeError=v},autoLogout(v){signoutDuringDelete=v},user:()=>current};
}
const cfg={backendKind:'render',backendOrigin:'https://backend.example.invalid',enabled:true,backendReady:true,legalReady:true,appleDeletionReady:true,allowedOrigin:'https://game.example.invalid',appCheckSiteKey:'PLACEHOLDER-NOT-A-KEY',firebase:{apiKey:'NOT-A-KEY',authDomain:'project.example.invalid',projectId:'project-test',appId:'TEST-ONLY'}};
const basic={location:{protocol:'https:',origin:cfg.allowedOrigin,hostname:'game.example.invalid'},navigator:{userAgent:'Desktop browser'}};
const env={...basic,get localStorage(){throw Error('Local identity storage touched!')}};
const raw=n=>JSON.stringify({slot:n,example:'test'});
(async()=>{
 let loads=0;
 for(const [config,scope,reason] of [[{},env,'disabled'],[{...cfg,enabled:false},env,'disabled'],[{...cfg,legalReady:false},env,'disabled'],[cfg,{...basic,location:{protocol:'file:'}},'native'],[cfg,{location:{protocol:'https:',origin:'https://appassets.androidplatform.net',hostname:'appassets.androidplatform.net'}},'native'],[cfg,{...basic,navigator:{userAgent:'Android; wv) AppleWebKit Version/4.0 Chrome/100'}},'native']]){
  const off=createTransport(config,scope,async()=>{loads++;throw Error('Must not load SDK')});
  eq(off.status().enabled,false);eq(off.status().uid,null);
  await rejects(()=>off.prepare(),reason);await rejects(()=>off.readSlot(1),reason);
 }
 eq(loads,0);
 const appleOff=mock(),appleGate=createTransport({...cfg,appleDeletionReady:false},env,async()=>appleOff.sdk);await appleGate.prepare();eq(appleGate.status().appleAvailable,false);await rejects(()=>appleGate.signInApple(),'unsupported');ok(!appleOff.calls.some(x=>x[0]==='signin'));
 const m=mock(),t=createTransport(cfg,Object.assign(Object.create(env),{fetch:m.fetch}),async()=>{loads++;return m.sdk});const observed=[];const un=t.subscribeAuth(s=>observed.push(s));
 // Even configured, guest launch stays completely offline until explicit Connect.
 await Promise.resolve();await new Promise(r=>setImmediate(r));eq(loads,0);eq(t.status(),{enabled:true,authenticated:false,uid:null,ready:false,appleAvailable:true,reason:null});
 await rejects(()=>t.signInGoogle(),'loading');await t.prepare();eq(loads,1);ok(t.status().ready);
 ok(m.calls.some(x=>x[0]==='auth-persistence'&&x[1]==='memory-auth'));ok(m.calls.some(x=>x[0]==='store-cache'&&x[1]==='memory-store'));ok(m.calls.some(x=>x[0]==='appcheck'));
 m.error({code:'auth/popup-blocked',message:'email:private@example.invalid'});await rejects(()=>t.signInGoogle(),'popup');
 await t.signInGoogle();eq(t.status().uid,'alice');eq(t.status().authenticated,true);ok(!JSON.stringify(t.status()).includes('@'));
 const missing={revision:0,raw:null};
 eq(await t.readAll(),{1:missing,2:missing,3:missing});eq(m.accounts.get('alice').state,'active');
 await rejects(()=>t.readSlot(0),'invalid');await rejects(()=>t.readSlot(4),'invalid');
 await rejects(()=>t.writeSlot(1,'bad json',0),'invalid');await rejects(()=>t.writeSlot(1,'null',0),'invalid');
 await rejects(()=>t.writeSlot(1,raw(1),-1),'invalid');await rejects(()=>t.writeSlot(1,null,0),'invalid');
 await rejects(()=>t.writeSlot(1,JSON.stringify({n:'🚀'.repeat(65536)}),0),'oversize');
 const first=await t.writeSlot(1,raw(1),0);eq(first.revision,1);eq(first.raw,raw(1));ok(Number.isFinite(first.updatedAt));
 eq((await t.readSlot(1)).raw,raw(1));
 const results=await Promise.allSettled([t.writeSlot(1,raw(11),1),t.writeSlot(1,raw(12),1)]);
 eq(results.filter(x=>x.status==='fulfilled').length,1);eq(results.filter(x=>x.status==='rejected')[0].reason.code,'conflict');
 const current=await t.readSlot(1);eq(current.revision,2);
 await rejects(()=>t.writeSlot(1,raw(13),1),'conflict');
 const del=await t.deleteSlot(1,2);eq(del.revision,3);eq(del.raw,null);
 await rejects(()=>t.writeSlot(1,raw(13),0),'conflict');eq((await t.readSlot(1)).revision,3);
 await t.writeSlot(1,raw(14),3);eq((await t.readSlot(1)).revision,4);
 const exact='{"x":"'+('a'.repeat(MAX_BYTES-8))+'"}';eq(Buffer.byteLength(exact),MAX_BYTES);
 await t.writeSlot(2,exact,0);eq((await t.readSlot(2)).raw.length,MAX_BYTES);
 await t.writeSlot(3,raw(3),0);eq((await t.readSlot(3)).revision,1);
 // Later writer after our commit: the caller receives its own committed revision.
 m.race('taurewildUsers/alice/slots/3',3,raw(33));const own=await t.writeSlot(3,raw(32),1);
 eq(own.revision,2);eq(own.raw,raw(32));await rejects(()=>t.writeSlot(3,raw(34),2),'conflict');
 m.offline(true);await rejects(()=>t.readSlot(1),'offline');await rejects(()=>t.writeSlot(1,raw(99),4),'offline');m.offline(false);eq((await t.readSlot(1)).raw,raw(14));
 // A delayed read from a signed-out account cannot land in the new session.
 let release;const gate=new Promise(r=>release=r);m.delay(gate);const inflight=t.readSlot(1);await new Promise(r=>setImmediate(r));await t.signOut();release();await rejects(()=>inflight,'changed');
 eq(t.status().authenticated,false);eq(t.status().ready,false);ok(m.calls.some(x=>x[0]==='refresh-off'&&x[1]===false));ok(m.calls.some(x=>x[0]==='terminate'));ok(m.calls.some(x=>x[0]==='dispose'));await rejects(()=>t.signInGoogle(),'loading');await t.prepare();m.next('bob');await t.signInGoogle();eq(t.status().uid,'bob');
 eq(await t.readAll(),{1:missing,2:missing,3:missing});await t.writeSlot(1,raw(222),0);
 eq(m.docs.get('taurewildUsers/alice/slots/1').raw,raw(14));ok(observed.some(x=>x.uid==='alice')&&observed.some(x=>x.uid==='bob')&&observed.some(x=>x.uid===null));
 await rejects(()=>t.deleteAccount({}),'confirm');m.autoLogout(true);eq(await t.deleteAccount({confirmed:true}),{deleted:true});eq(m.accounts.get('bob').state,'deleted');ok(!m.docs.has('taurewildUsers/bob/slots/1'));eq(t.status().uid,null);
 eq(t.status().ready,false);await t.prepare();m.next('carol');await t.signInApple();await t.writeSlot(1,raw(6),0);m.revoke(true);await rejects(()=>t.deleteAccount({confirmed:true}),'offline');ok(m.docs.has('taurewildUsers/carol/slots/1'));m.revoke(false);
 eq(await t.deleteAccount({confirmed:true}),{deleted:true});ok(!m.docs.has('taurewildUsers/carol/slots/1'));ok(m.calls.some(x=>x[0]==='server-revoke'));ok(m.calls.some(x=>x[0]==='reauth'&&x[1]==='apple.com'));
 un();ok(!JSON.stringify(m.calls).includes('SECRET-APPLE-TOKEN'));
 // Production rules strings (structural, NOT a rules emulator).
 const rules=require('node:fs').readFileSync(__dirname+'/../firestore.rules','utf8');
 for(const key of ['request.auth.uid == uid',"id in ['1','2','3']",'.toUtf8().size() <= 262144','d.updatedAt == request.time','resource.data.revision + 1','allow delete: if false','allow list: if false'])ok(rules.includes(key));
 console.log(count+' exact-adapter simulation and rule-structure checks passed; no network, accounts or paid service used.');
})().catch(e=>{console.error(e);process.exit(1)});
