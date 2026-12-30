'use strict';
// Exercises the exact staged server source with isolated mock Admin SDK + HTTP
// endpoint. No provider calls, server credentials, real accounts or billing.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/functions/index.js','utf8');
let checks=0;
const eq=(a,b)=>{assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)));checks++};
const ok=v=>{assert(v);checks++};
const rejects=async(f,c)=>{await assert.rejects(f,e=>e.code===c);checks++};
const docs=new Map(),users=new Map(),tokens=new Map(),requests=[];
let deleteFailure=false,appleResponseOk=false,now=Date.now();
function addUser(uid,provider,age=0){
 users.set(uid,{providerData:[{providerId:provider}]});
 tokens.set('MOCK-'+uid,{uid,auth_time:Math.floor(now/1000)-age,firebase:{sign_in_provider:provider}});
}
class HttpsError extends Error{constructor(code,msg){super(msg);this.code=code}}
const auth={
 async verifyIdToken(token,revoked){eq(revoked,true);const v=tokens.get(token);if(!v||!users.has(v.uid))throw Error('Invalid');return v},
 async getUser(uid){if(!users.has(uid))throw{code:'auth/user-not-found'};return users.get(uid)},
 async deleteUser(uid){if(deleteFailure)throw Error('transient');if(!users.has(uid))throw{code:'auth/user-not-found'};users.delete(uid)}
};
const snap=(r)=>({exists:docs.has(r.path),data:()=>docs.get(r.path)});
const ref=path=>({path,id:path.split('/').at(-1),collection:n=>({doc:id=>ref(path+'/'+n+'/'+id)}),set:async v=>{docs.set(path,v)}});
const db={
 collection:n=>({doc:id=>ref(n+'/'+id),where:(field,cmp,state)=>({limit:()=>({get:async()=>({docs:[...docs].filter(([p,v])=>p.split('/').length===2&&v[field]===state).map(([p])=>({id:p.split('/')[1]}))})})})}),
 async runTransaction(fn){const updates=[];await fn({get:async r=>snap(r),create:(r,v)=>{if(docs.has(r.path))throw Error('Duplicate');updates.push([r.path,v])},set:(r,v)=>updates.push([r.path,v]),delete:r=>updates.push([r.path,null])});for(const [p,v] of updates){if(v===null)docs.delete(p);else docs.set(p,v)}}
};
const credential={getAccessToken:async()=>({access_token:'MOCK-SERVICE-TOKEN'})};
const modules={
 'firebase-functions/v2/https':{onCall:(opts,fn)=>{eq(opts.enforceAppCheck,true);return fn},HttpsError},
 'firebase-functions/v2/scheduler':{onSchedule:(opts,fn)=>fn},
 'firebase-admin/app':{initializeApp:()=>{},applicationDefault:()=>credential},
 'firebase-admin/auth':{getAuth:()=>auth},
 'firebase-admin/firestore':{getFirestore:()=>db,FieldValue:{serverTimestamp:()=>now},Timestamp:{fromMillis:v=>v}}
};
const env={},exportsObject={};
const box={require:n=>{assert(modules[n],n);return modules[n]},process:{env},exports:exportsObject,Date,Number,AbortSignal,fetch:async(url,params)=>{requests.push({url,headers:params.headers,body:JSON.parse(params.body)});return {ok:appleResponseOk}}};
vm.runInNewContext(source,box);
const {taurewildProvisionCloud:provision,taurewildDeleteCloudAccount:drop,taurewildRetryCloudDeletion:retry}=exportsObject;
const req=(uid,data={},token='MOCK-'+uid,app='mock-app-check')=>({auth:{uid},data,rawRequest:{get:k=>k==='authorization'?'Bearer '+token:k==='x-firebase-appcheck'?app:undefined}});
const seed=uid=>{for(const id of ['1','2','3'])docs.set('taurewildUsers/'+uid+'/slots/'+id,{raw:'test-only'})};
(async()=>{
 addUser('alice','google.com');addUser('bob','apple.com');addUser('old','google.com',1000);addUser('bad','password');
 await rejects(()=>provision(req('alice')),'failed-precondition');
 env.TAUREWILD_CLOUD_ENABLED='true';await rejects(()=>provision(req('alice')),'failed-precondition');
 env.TAUREWILD_CLOUD_LEGAL_READY='true';
 await rejects(()=>provision(req('alice',{},'MOCK-bob')),'permission-denied');
 await rejects(()=>provision(req('bad')),'permission-denied');
 await rejects(()=>provision(req('alice',{uid:'bob'})),'invalid-argument');
 eq(await provision(req('alice')),{active:true});eq(docs.get('taurewildUsers/alice').state,'active');
 await rejects(()=>provision(req('bob')),'failed-precondition');
 env.TAUREWILD_APPLE_REVOCATION_READY='true';env.TAUREWILD_APPLE_REVOCATION_API_KEY='MOCK-KEY';
 eq(await provision(req('bob')),{active:true});
 seed('alice');seed('bob');seed('old');
 await rejects(()=>drop(req('alice',{confirm:'NO'})),'invalid-argument');
 await rejects(()=>drop(req('old',{confirm:'DELETE'})),'unauthenticated');
 await rejects(()=>drop(req('bob',{confirm:'DELETE',appleRevoked:true})),'invalid-argument');
 await rejects(()=>drop(req('bob',{confirm:'DELETE'})),'failed-precondition');
 await rejects(()=>drop(req('bob',{confirm:'DELETE',appleAccessToken:'MOCK-APPLE-ACCESS'})),'failed-precondition');
 eq(docs.get('taurewildUsers/bob').state,'active');ok(docs.has('taurewildUsers/bob/slots/1'));ok(users.has('bob'));
 const r=requests.at(-1);eq(r.url,'https://identitytoolkit.googleapis.com/v2/accounts:revokeToken');eq(r.body,{providerId:'apple.com',tokenType:'ACCESS_TOKEN',token:'MOCK-APPLE-ACCESS',idToken:'MOCK-bob'});eq(r.headers['X-Goog-Api-Key'],'MOCK-KEY');
 appleResponseOk=true;eq(await drop(req('bob',{confirm:'DELETE',appleAccessToken:'MOCK-APPLE-ACCESS'})),{deleted:true});
 eq(docs.get('taurewildUsers/bob').state,'deleted');ok(!users.has('bob'));ok(!docs.has('taurewildUsers/bob/slots/1'));ok(!JSON.stringify([...docs]).includes('MOCK-APPLE-ACCESS'));ok(docs.has('taurewildUsers/alice/slots/1'));
 await rejects(()=>provision(req('bob')),'unauthenticated');
 deleteFailure=true;await rejects(()=>drop(req('alice',{confirm:'DELETE'})),'unavailable');eq(docs.get('taurewildUsers/alice').state,'deleting');ok(!docs.has('taurewildUsers/alice/slots/1'));ok(users.has('alice'));
 await rejects(()=>provision(req('alice')),'failed-precondition');
 deleteFailure=false;await retry();eq(docs.get('taurewildUsers/alice').state,'deleted');ok(!users.has('alice'));ok(docs.get('taurewildUsers/alice').expiresAt>Date.now());
 console.log(checks+' staged backend assertions passed in isolated simulator, including server Apple revocation success/failure and deletion retry. Real service unavailable and not tested.');
})().catch(e=>{console.error(e);process.exit(1)});
