/* STAGED EXAMPLE: deploy only into an owner-approved, isolated Firebase project
 * after emulator/rules tests, Apple/Google OAuth and App Check are set up.
 * No account, service or billing is provisioned by this source file.
 */
'use strict';
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {onSchedule}=require('firebase-functions/v2/scheduler');
const {initializeApp,applicationDefault}=require('firebase-admin/app');
const {getAuth}=require('firebase-admin/auth');
const {getFirestore,FieldValue,Timestamp}=require('firebase-admin/firestore');
const credential=applicationDefault();
initializeApp({credential});
const db=getFirestore(),auth=getAuth(),opts={region:'europe-west2',enforceAppCheck:true,timeoutSeconds:60,maxInstances:10};
const now=()=>FieldValue.serverTimestamp();
const account=uid=>db.collection('taurewildUsers').doc(uid);
const providerOk=provider=>provider==='google.com'||provider==='apple.com';
function fail(code,text){throw new HttpsError(code,text);}
function requireEnabled(){
 if(process.env.TAUREWILD_CLOUD_ENABLED!=='true'||process.env.TAUREWILD_CLOUD_LEGAL_READY!=='true')fail('failed-precondition','Cloud accounts are not enabled.');
}
function bearer(req){return (req.rawRequest?.get('authorization')||'').match(/^Bearer ([^ ]+)$/i)?.[1];}
function appleKey(){return process.env.TAUREWILD_APPLE_REVOCATION_READY==='true'&&process.env.TAUREWILD_APPLE_REVOCATION_API_KEY||null;}
async function identity(req,recent=false){
 const token=bearer(req);
 if(!req.auth?.uid||!token)fail('unauthenticated','Sign in first.');
 let verified;
 try{verified=await auth.verifyIdToken(token,true);}catch(_){fail('unauthenticated','Sign in again.');}
 if(verified.uid!==req.auth.uid||!providerOk(verified.firebase?.sign_in_provider))fail('permission-denied','Unsupported account.');
 if(recent&&(!Number.isFinite(verified.auth_time)||Date.now()/1000-verified.auth_time>300||verified.auth_time>Date.now()/1000+30))fail('unauthenticated','Sign in again before deleting.');
 return verified;
}
exports.taurewildProvisionCloud=onCall(opts,async(req)=>{
 requireEnabled();
 if(!req.data||Object.keys(req.data).length)fail('invalid-argument','Unexpected request.');
 const u=await identity(req),ref=account(u.uid);
 if(u.firebase.sign_in_provider==='apple.com'&&!appleKey())fail('failed-precondition','Apple accounts are not yet enabled.');
 await db.runTransaction(async t=>{
  const snap=await t.get(ref);
  if(snap.exists&&snap.data().state!=='active')fail('failed-precondition','Account is being deleted.');
  // The marker is never creatable by the client. Re-check identity inside
  // transaction retries; a retained tombstone fences off stale tokens.
  if(!snap.exists){await identity(req);t.create(ref,{state:'active',createdAt:now(),updatedAt:now()});}
 });
 return {active:true};
});
async function finishDeletion(uid){
 const ref=account(uid);
 try{await auth.deleteUser(uid)}catch(e){if(e.code!=='auth/user-not-found')throw e}
 // No gameplay data or email is retained. This short-lived server-only marker
 // prevents any already issued token/paused client from reprovisioning a UID.
 await ref.set({state:'deleted',updatedAt:now(),expiresAt:Timestamp.fromMillis(Date.now()+24*60*60*1000)});
}
// Staged server-side Apple revocation. Official Identity Platform REST API
// receives the fresh Firebase ID token linking the account and the Apple token.
// No client-supplied success flag is trusted, and no provider token is stored.
async function revokeApple(req,d,u){
 const key=appleKey();
 if(!key||u.firebase.sign_in_provider!=='apple.com'||typeof d.appleAccessToken!=='string'||!d.appleAccessToken||d.appleAccessToken.length>8192)fail('failed-precondition','Apple account revocation is unavailable.');
 const googleToken=await credential.getAccessToken();
 const header={'Content-Type':'application/json','Authorization':'Bearer '+googleToken.access_token,'X-Goog-Api-Key':key};
 const appCheck=req.rawRequest?.get('x-firebase-appcheck');if(appCheck)header['X-Firebase-AppCheck']=appCheck;
 let response;
 try{response=await fetch('https://identitytoolkit.googleapis.com/v2/accounts:revokeToken',{
  method:'POST',headers:header,signal:AbortSignal.timeout(15000),
  body:JSON.stringify({providerId:'apple.com',tokenType:'ACCESS_TOKEN',token:d.appleAccessToken,idToken:bearer(req)})
 })}catch(_){fail('unavailable','Apple revocation is not confirmed. Try again.');}
 if(!response.ok)fail('failed-precondition','Apple revocation is not confirmed. Try again.');
}
exports.taurewildDeleteCloudAccount=onCall(opts,async(req)=>{
 // Existing accounts must be deletable even while new sign-ups are paused.
 const d=req.data;if(!d||d.confirm!=='DELETE'||Object.keys(d).some(k=>!['confirm','appleAccessToken'].includes(k)))fail('invalid-argument','Confirm account deletion.');
 const u=await identity(req,true),ref=account(u.uid);
 const user=await auth.getUser(u.uid);
 if(user.providerData.some(p=>p.providerId==='apple.com'))await revokeApple(req,d,u);
 else if('appleAccessToken' in d)fail('invalid-argument','Unexpected provider credential.');
 // Atomically fence all future slot access and delete exactly the three slots.
 // Any older in-flight transaction has read the account marker and conflicts.
 await db.runTransaction(async t=>{
  const snap=await t.get(ref);
  if(snap.exists&&snap.data().state==='deleted')return;
  t.set(ref,{state:'deleting',updatedAt:now()});
  for(const id of ['1','2','3'])t.delete(ref.collection('slots').doc(id));
 });
 try{await finishDeletion(u.uid)}catch(_){fail('unavailable','Deletion is fenced and awaiting server cleanup.');}
 return {deleted:true};
});
// Operational recovery: a fenced deletion cannot be reactivated even when the
// callable times out. Approve scheduler/billing and enable the expirations TTL
// policy before production activation. Do not log UIDs, raw saves or tokens.
exports.taurewildRetryCloudDeletion=onSchedule({region:'europe-west2',schedule:'every 60 minutes',timeoutSeconds:300,maxInstances:1},async()=>{
 const pending=await db.collection('taurewildUsers').where('state','==','deleting').limit(100).get();
 for(const d of pending.docs){try{await finishDeletion(d.id)}catch(_){/* next run retries */}}
});
