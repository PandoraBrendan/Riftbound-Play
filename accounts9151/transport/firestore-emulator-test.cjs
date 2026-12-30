'use strict';
// Optional actual Firestore rules tests, ONLY for locally running emulator.
// Install reviewed firebase-tools, firebase, @firebase/rules-unit-testing
// dependencies into a separate test workspace prior to use. No production app.
const assert=require('node:assert/strict'),fs=require('node:fs');
const host=process.env.FIRESTORE_EMULATOR_HOST;
if(host!=='127.0.0.1:8080'&&host!=='localhost:8080')throw Error('Local Firestore emulator on port 8080 required. Never run against production.');
const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {doc,setDoc,getDoc,collection,getDocs,deleteDoc,serverTimestamp,Timestamp}=require('firebase/firestore');
(async()=>{
 const test=await initializeTestEnvironment({projectId:'demo-taurewild-cloud-rules',firestore:{rules:fs.readFileSync(__dirname+'/firestore.rules','utf8'),host:'127.0.0.1',port:8080}});
 let checks=0;
 const succeeds=async fn=>{await assertSucceeds(fn);checks++},fails=async fn=>{await assertFails(fn);checks++};
 const ctx=(uid,provider='google.com')=>test.authenticatedContext(uid,{firebase:{sign_in_provider:provider}}).firestore();
 const alice=ctx('alice'),bob=ctx('bob'),guest=test.unauthenticatedContext().firestore(),wrong=ctx('alice','password');
 const account=(db,uid)=>doc(db,'taurewildUsers',uid);
 const slot=(db,uid,id)=>doc(db,'taurewildUsers',uid,'slots',String(id));
 const body=(rev=1,raw='{"test":1}')=>({schema:1,revision:rev,raw,updatedAt:serverTimestamp()});
 try{
  await test.clearFirestore();
  await test.withSecurityRulesDisabled(async c=>{
   await setDoc(account(c.firestore(),'alice'),{state:'active'});
   await setDoc(account(c.firestore(),'bob'),{state:'active'});
  });
  await fails(getDoc(slot(guest,'alice',1)));await fails(getDoc(slot(bob,'alice',1)));await fails(getDoc(slot(wrong,'alice',1)));
  await fails(getDocs(collection(alice,'taurewildUsers','alice','slots')));
  await fails(getDocs(collection(alice,'taurewildUsers')));
  await fails(setDoc(account(alice,'alice'),{state:'active'}));
  await fails(setDoc(account(alice,'missing'),{state:'active'}));
  await succeeds(getDoc(slot(alice,'alice',1)));
  await fails(setDoc(slot(alice,'alice',4),body()));
  await fails(setDoc(slot(bob,'alice',1),body()));
  await fails(setDoc(slot(wrong,'alice',1),body()));
  await fails(setDoc(slot(alice,'alice',1),body(2)));
  await fails(setDoc(slot(alice,'alice',1),{...body(),email:'not-allowed'}));
  await fails(setDoc(slot(alice,'alice',1),{...body(),schema:2}));
  await fails(setDoc(slot(alice,'alice',1),{...body(),raw:{test:true}}));
  await fails(setDoc(slot(alice,'alice',1),{...body(),updatedAt:Timestamp.fromMillis(123)}));
  await fails(setDoc(slot(alice,'alice',1),body(1,'x'.repeat(262145))));
  await fails(setDoc(slot(alice,'alice',1),body(1,'🚀'.repeat(65537))));
  await succeeds(setDoc(slot(alice,'alice',1),body(1,'a'.repeat(262144))));
  await fails(setDoc(slot(alice,'alice',1),body(1)));
  await fails(setDoc(slot(alice,'alice',1),body(3)));
  await succeeds(setDoc(slot(alice,'alice',1),body(2)));
  await succeeds(setDoc(slot(alice,'alice',1),body(3,null)));
  await fails(deleteDoc(slot(alice,'alice',1)));
  await fails(setDoc(slot(alice,'alice',1),body(1)));
  await succeeds(setDoc(slot(alice,'alice',1),body(4)));
  for(const id of [2,3])await succeeds(setDoc(slot(alice,'alice',id),body()));
  await succeeds(setDoc(slot(bob,'bob',1),body()));
  await test.withSecurityRulesDisabled(async c=>{await setDoc(account(c.firestore(),'alice'),{state:'deleting'})});
  await fails(getDoc(slot(alice,'alice',1)));await fails(setDoc(slot(alice,'alice',1),body(5)));await fails(setDoc(account(alice,'alice'),{state:'active'}));
  const noAccount=ctx('missing');await fails(setDoc(slot(noAccount,'missing',1),body()));
  await succeeds(getDoc(slot(bob,'bob',1)));
  console.log(checks+' tests against actual locally compiled Firestore Security Rules.');
 }finally{await test.cleanup()}
})().catch(e=>{console.error(e);process.exit(1)});
