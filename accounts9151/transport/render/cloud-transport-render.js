/* Taurewild staged Firebase cloud-save transport.
 * Not configured = no SDK loading, no network, no identity/state persistence.
 * Public methods never expose Firebase user objects, credentials or email.
 * The game remains the owner of local saves; this transport never modifies them.
 */
(function(scope){
'use strict';
const SDK='13.5.1', MAX_BYTES=262144, MAX_REV=Number.MAX_SAFE_INTEGER;
const STRINGS={disabled:'Cloud accounts are not configured.',native:'Use supported native account sign-in once it is configured.',loading:'Cloud services are preparing.',offline:'Cloud services are unavailable; your local save is safe.',conflict:'Cloud save revision changed. Choose which save to keep.',auth:'Sign in before using cloud saves.',changed:'Account changed while the request was running.',invalid:'Invalid save or revision.',oversize:'Save exceeds the 256 KiB cloud limit.',corrupt:'Cloud save could not be verified.',cancelled:'Sign-in cancelled.',popup:'Sign-in window blocked. Try again in a full browser.',link:'Sign in with your original provider. Accounts will never be linked automatically.',confirm:'Confirm account deletion first.',deletion:'Cloud account deletion needs attention. Local data has not been changed.',denied:'Cloud service denied this request.',unsupported:'This sign-in method is not available.',unavailable:'Cloud services are unavailable.'};
const ownErrors=new WeakSet();
const err=code=>{const e=Object.assign(new Error(STRINGS[code]||STRINGS.unavailable),{code});ownErrors.add(e);return e};
function errorFor(e){
 const c=typeof e?.code==='string'?e.code:'';
 if(e&&typeof e==='object'&&ownErrors.has(e))return err(c);
 const detail=c.split('/').pop();
 if(['popup-closed-by-user','cancelled-popup-request','user-cancelled'].includes(detail))return err('cancelled');
 if(['popup-blocked','operation-not-supported-in-this-environment'].includes(detail))return err('popup');
 if(detail==='account-exists-with-different-credential')return err('link');
 if(['network-request-failed','unavailable','deadline-exceeded','aborted','resource-exhausted'].includes(detail))return err('offline');
 if(['unauthenticated','user-token-expired','user-disabled','requires-recent-login'].includes(detail))return err('auth');
 if(['permission-denied','failed-precondition','app-check-token-is-invalid'].includes(detail))return err('denied');
 if(['operation-not-allowed','auth-domain-config-required','unauthorized-domain'].includes(detail))return err('unsupported');
 return err('unavailable');
}
async function guarded(fn){try{return await fn()}catch(e){throw errorFor(e)}}
function isNative(env){
 const l=env.location||{},ua=env.navigator?.userAgent||'';
 return !!env.RiftBoot826?.native||['file:','taurewild:','capacitor:','ionic:'].includes(l.protocol)||
   l.hostname==='appassets.androidplatform.net'||/;\s*wv\)|Android.*Version\/4\.0.*Chrome\//i.test(ua)||
   /FBAN|FBAV|Instagram|Electron/i.test(ua);
}
function validBackend(config){
 if(config.backendKind!=='render')return false;
 try { const u=new URL(config.backendOrigin);return u.protocol==='https:'&&u.origin===config.backendOrigin&&!u.username&&!u.password; }catch(_){return false;}
}
function disabledReason(config,env){
 if(isNative(env))return 'native';
 const l=env.location||{},f=config.firebase||{};
 if(config.enabled!==true||config.backendReady!==true||config.legalReady!==true||l.protocol!=='https:'||
   config.allowedOrigin!==l.origin||!validBackend(config)||typeof config.appCheckSiteKey!=='string'||!config.appCheckSiteKey.trim()||
   !['apiKey','authDomain','projectId','appId'].every(k=>typeof f[k]==='string'&&f[k].trim()))return 'disabled';
 return null;
}
async function loadOfficialSDK(){
 const root='https://www.gstatic.com/firebasejs/'+SDK+'/';
 const [app,auth,store,check]=await Promise.all(['app','auth','firestore','app-check'].map(k=>import(root+'firebase-'+k+'.js')));
 return {app,auth,store,check};
}
function createTransport(config={},env=scope,loadSDK=loadOfficialSDK){
 // Snapshot configuration. No later mutable global can turn it on or swap projects.
 config={...config,firebase:{...config.firebase}};
 let sdk=null,app=null,auth=null,db=null,appCheck=null,unsubAuth=null,ready=false,opening=null,uidSeen=null,epoch=0,provisioned=null,provisioning=null,blockedUid=null,busyAuth=false;
 const listeners=new Set();
 let enc=null;
 function uidNow(){const u=auth?.currentUser?.uid||null;return u&&u!==blockedUid?u:null;}
 function status(){const reason=disabledReason(config,env);return Object.freeze({enabled:!reason,authenticated:!reason&&!!uidNow(),uid:reason?null:uidNow(),ready:!reason&&ready,appleAvailable:!reason&&config.appleDeletionReady===true,reason:reason||null});}
 function publish(){const uid=uidNow();if(uid!==uidSeen){uidSeen=uid;epoch++;provisioned=null;provisioning=null;}for(const cb of listeners){try{cb(status())}catch(_){}}}
 function subscribeAuth(cb){if(typeof cb!=='function')throw err('invalid');listeners.add(cb);try{cb(status())}catch(_){}return ()=>listeners.delete(cb);}
 function verifyEnabled(){const reason=disabledReason(config,env);if(reason)throw err(reason);}
 async function prepare(){
  verifyEnabled();if(busyAuth)throw err('loading');if(ready)return status();if(opening)return opening;
  opening=guarded(async()=>{
   // Only a configured, explicitly opted-in website enters this path.
   sdk=await loadSDK();verifyEnabled();
   app=sdk.app.initializeApp({apiKey:config.firebase.apiKey,authDomain:config.firebase.authDomain,projectId:config.firebase.projectId,appId:config.firebase.appId},'taurewild-cloud-saves');
   appCheck=sdk.check.initializeAppCheck(app,{provider:new sdk.check.ReCaptchaEnterpriseProvider(config.appCheckSiteKey),isTokenAutoRefreshEnabled:true});
   auth=sdk.auth.initializeAuth(app,{persistence:sdk.auth.inMemoryPersistence,popupRedirectResolver:sdk.auth.browserPopupRedirectResolver});
   db=sdk.store.initializeFirestore(app,{localCache:sdk.store.memoryLocalCache()});
   await auth.authStateReady();verifyEnabled();
   ready=true;unsubAuth=sdk.auth.onAuthStateChanged(auth,()=>publish());publish();return status();
  }).catch(async e=>{
   // Safe retry on a failed partial initialization. Do not leak identity or raw SDK errors.
   await teardown();throw e;
  }).finally(()=>{opening=null;});
  return opening;
 }
 function slot(n){if(!Number.isInteger(n)||n<1||n>3)throw err('invalid');return String(n);}
 function revision(v){if(!Number.isSafeInteger(v)||v<0||v>=MAX_REV)throw err('invalid');return v;}
 function checkRaw(raw){
  if(typeof raw!=='string'||!raw.length)throw err('invalid');
  // Only an enabled browser ever reaches data encoding. Old guest WebViews
  // need not provide TextEncoder to load the game.
  if(typeof TextEncoder!=='function')throw err('unsupported');
  enc??=new TextEncoder();if(enc.encode(raw).length>MAX_BYTES)throw err('oversize');
  let obj;try{obj=JSON.parse(raw)}catch(_){throw err('invalid')}
  if(!obj||typeof obj!=='object'||Array.isArray(obj))throw err('invalid');
  return raw;
 }
 function session(){verifyEnabled();if(!ready||busyAuth)throw err('loading');const uid=uidNow();if(!uid)throw err('auth');return {uid,epoch};}
 function ensureSame(s){verifyEnabled();if(uidNow()!==s.uid||epoch!==s.epoch)throw err('changed');}
 const accountRef=s=>sdk.store.doc(db,'taurewildUsers',s.uid);
 const slotRef=(s,n)=>sdk.store.doc(db,'taurewildUsers',s.uid,'slots',n);
 async function callable(name,data){
  const user=auth?.currentUser,activeCheck=appCheck;
  if(!user||!activeCheck)throw err('auth');
  const route=name==='taurewildProvisionCloud'?'/v1/cloud/provision':name==='taurewildDeleteCloudAccount'?'/v1/cloud/delete':null;
  if(!route)throw err('unsupported');
  const [token,check]=await Promise.all([user.getIdToken(),sdk.check.getToken(activeCheck)]);
  if(auth?.currentUser?.uid!==user.uid||appCheck!==activeCheck)throw err('changed');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),90000);
  try{
   const response=await env.fetch(config.backendOrigin+route,{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal,headers:{'Content-Type':'application/json','Authorization':'Bearer '+token,'X-Firebase-AppCheck':check.token},body:JSON.stringify(data)});
   if(!response.ok){if(response.status===401)throw err('auth');if(response.status===403)throw err('denied');if(response.status===400)throw err('invalid');throw err('offline');}
   const value=await response.json();if(!value||typeof value!=='object')throw err('unavailable');return value;
  }catch(e){if(ownErrors.has(e))throw e;throw err('offline');}finally{clearTimeout(timer);}
 }
 async function teardown(){
  // Immediate fencing; stop future token refresh, release in-memory Firestore, delete SDK app.
  ready=false;epoch++;provisioned=provisioning=null;const old={sdk,app,db,appCheck,auth,unsubAuth};
  sdk=app=auth=db=appCheck=unsubAuth=null;publish();
  try{old.unsubAuth?.()}catch(_){}
  try{if(old.appCheck)old.sdk.check.setTokenAutoRefreshEnabled(old.appCheck,false)}catch(_){}
  try{if(old.auth)await old.sdk.auth.signOut(old.auth)}catch(_){}
  try{if(old.db)await old.sdk.store.terminate(old.db)}catch(_){}
  try{if(old.app)await old.sdk.app.deleteApp(old.app)}catch(_){}
 }
 async function provision(s){
  ensureSame(s);
  if(provisioned===s.epoch)return;
  if(provisioning?.epoch===s.epoch)return provisioning.job;
  const job=guarded(async()=>{
   const result=await callable('taurewildProvisionCloud',{});ensureSame(s);
   if(result?.active!==true)throw err('denied');
   provisioned=s.epoch;
  }).finally(()=>{if(provisioning?.job===job)provisioning=null;});
  provisioning={epoch:s.epoch,job};return job;
 }
 function decode(snapshot){
  if(!snapshot.exists())return {revision:0,raw:null};
  const d=snapshot.data();
  if(d?.schema!==1||!Number.isSafeInteger(d.revision)||d.revision<1||d.revision>MAX_REV||!(d.raw===null||typeof d.raw==='string'))throw err('corrupt');
  if(d.raw!==null){try{checkRaw(d.raw)}catch(_){throw err('corrupt')}}
  const stamp=d.updatedAt?.toMillis?.();if(!Number.isFinite(stamp)||stamp<0)throw err('corrupt');
  return {revision:d.revision,raw:d.raw,updatedAt:stamp};
 }
 async function readOne(s,n){
  ensureSame(s);const doc=await sdk.store.getDocFromServer(slotRef(s,n));ensureSame(s);return decode(doc);
 }
 async function readSlot(n){return guarded(async ()=>{const id=slot(n),s=session();await provision(s);return readOne(s,id);});}
 async function readAll(){return guarded(async ()=>{const s=session();await provision(s);const all=await Promise.all([1,2,3].map(n=>readOne(s,String(n))));ensureSame(s);return {1:all[0],2:all[1],3:all[2]};});}
 async function commit(n,raw,expectedRevision){
  return guarded(async()=>{
   const id=slot(n),expected=revision(expectedRevision);
   if(raw!==null)checkRaw(raw);
   const s=session();await provision(s);ensureSame(s);
   // No offline queue. A transaction reads account + exact slot before writing.
   const version={revision:expected+1,raw},ref=slotRef(s,id);
   await sdk.store.runTransaction(db,async tx=>{
    ensureSame(s);
    const account=await tx.get(accountRef(s));ensureSame(s);
    if(!account.exists()||account.data().state!=='active')throw err('denied');
    const prev=decode(await tx.get(ref));ensureSame(s);
    if(prev.revision!==expected)throw err('conflict');
    tx.set(ref,{schema:1,revision:version.revision,raw,updatedAt:sdk.store.serverTimestamp()});
   },{maxAttempts:5});
   ensureSame(s);
   // A later racing writer must not raise the caller's local revision. Return only
   // the revision we know we committed. Timestamp is optional if the read races.
   try{const post=await readOne(s,id);if(post.revision===version.revision&&post.raw===raw)version.updatedAt=post.updatedAt;}catch(e){ensureSame(s)}
   return version;
  });
 }
 function writeSlot(n,raw,expectedRevision){
  if(raw===null)return Promise.reject(err('invalid'));return commit(n,raw,expectedRevision);
 }
 function deleteSlot(n,expectedRevision){return commit(n,null,expectedRevision);}
 function provider(id){return id==='google.com'?new sdk.auth.GoogleAuthProvider():new sdk.auth.OAuthProvider('apple.com');}
 async function signIn(id){
  // A popup must be initiated by an ordinary user gesture, not a later retry.
  return guarded(async()=>{
   verifyEnabled();if(!ready)throw err('loading');if(id==='apple.com'&&config.appleDeletionReady!==true)throw err('unsupported');if(busyAuth)throw err('loading');if(uidNow())throw err('changed');
   busyAuth=true;
   try{
    await sdk.auth.signInWithPopup(auth,provider(id));blockedUid=null;publish();return status();
   }finally{busyAuth=false;}
  });
 }
 async function signOut(){return guarded(async()=>{
  verifyEnabled();if(busyAuth)throw err('loading');busyAuth=true;
  try{if(opening)try{await opening}catch(_){} await teardown();return status();}finally{busyAuth=false;}
 });}
 async function deleteAccount(options={}){
  return guarded(async()=>{
   if(options.confirmed!==true)throw err('confirm');const s=session();busyAuth=true;s.epoch=++epoch;provisioned=provisioning=null;
   try{
    const user=auth.currentUser;
    // Apple linked credentials must be revoked, not silently bypassed by Google.
    const apple=user.providerData?.some(p=>p.providerId==='apple.com')===true;
    const google=user.providerData?.some(p=>p.providerId==='google.com')===true;
    if(!apple&&!google)throw err('unsupported');
    const p=provider(apple?'apple.com':'google.com');
    const result=await sdk.auth.reauthenticateWithPopup(user,p);ensureSame(s);
    // The server, not an untrusted client assertion, verifies Apple revocation.
    // This token is held transiently during the authenticated deletion call,
    // never placed in local storage, status, logs, saves or Firestore.
    let appleAccessToken;
    if(apple){
     if(config.appleDeletionReady!==true)throw err('unsupported');
     appleAccessToken=sdk.auth.OAuthProvider.credentialFromResult(result)?.accessToken;
     if(typeof appleAccessToken!=='string'||!appleAccessToken||appleAccessToken.length>8192)throw err('deletion');
    }
    await user.getIdToken(true);ensureSame(s);
    const response=await callable('taurewildDeleteCloudAccount',apple?{confirm:'DELETE',appleAccessToken}:{confirm:'DELETE'});
    // Auth invalidation may reach the SDK before the successful callable reply.
    // The server-confirmed deletion still counts. Never sign out a different UID.
    if(response?.deleted!==true)throw err('deletion');
    if(auth.currentUser?.uid&&auth.currentUser.uid!==s.uid)return {deleted:true,accountChanged:true};
    // Server has confirmed Auth deletion and cloud content removal. No local
    // save is touched here. Invalidate even if an SDK sign-out is interrupted.
    blockedUid=s.uid;epoch++;provisioned=provisioning=null;publish();
    await teardown();return {deleted:true};
   }finally{busyAuth=false;}
  });
 }
 const api=Object.freeze({status,subscribeAuth,prepare,signInGoogle:()=>signIn('google.com'),signInApple:()=>signIn('apple.com'),signOut,readSlot,readAll,writeSlot,deleteSlot,deleteAccount,MAX_BYTES});
 // No SDK or App Check requests even when configured until the player
 // explicitly opts in and UI calls prepare(). Guest startup stays offline.
 return api;
}
if(typeof module==='object'&&module.exports)module.exports={createTransport,disabledReason,MAX_BYTES};
else scope.TWCloudTransport=createTransport(scope.TWCloudFirebaseConfig||{});
})(typeof window!=='undefined'?window:globalThis);
