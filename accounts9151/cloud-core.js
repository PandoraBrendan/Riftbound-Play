// Account-local cloud save coordinator. No SDK or network access is initialized here.
// Secrets, provider credentials and identity attributes are never persisted by this code.
function createTWCloudSync9151(deps){
 const SLOTS=[1,2,3],busy=new Set(),timers=new Map(),problems=new Map(),lastTry=new Map();
 const delay=deps.autoDelay??120000;let epoch=0,closed=false;
 const invalid=(message,code='validation')=>Object.assign(new Error(message),{code});
 const slot=n=>{if(!SLOTS.includes(n))throw invalid('Choose save slot 1, 2 or 3.');return n};
 const getStatus=()=>{try{return deps.transport.status()||{enabled:false}}catch(_){return {enabled:false}}};
 const state=()=>{try{const d=deps.readMeta();return d&&d.v===1&&d.slots&&typeof d.slots==='object'?d:{v:1,slots:{}}}catch(_){return {v:1,slots:{}}}};
 const validLink=l=>l&&typeof l.owner==='string'&&/^[a-f0-9]{64}$/.test(l.owner)&&Number.isSafeInteger(l.revision)&&l.revision>0&&typeof l.digest==='string'&&/^[a-f0-9]{64}$/.test(l.digest)&&typeof l.lineage==='string'&&l.lineage.length>0&&l.lineage.length<100;
 const getLink=n=>{let l=state().slots[n];return validLink(l)?l:null};
 function updateLink(n,link){
  let m=state();if(link)m.slots[n]=link;else delete m.slots[n];
  deps.writeMeta(m);
  let after=getLink(n);
  if(link?JSON.stringify(after)!==JSON.stringify(link):after!==null)throw invalid('Cloud link could not be saved on this device. Your expedition was kept.','storage');
 }
 function setProblem(n,e){problems.set(n,e?.code||'network')}
 function clearProblem(n){problems.delete(n)}
 function clearTimer(n){let t=timers.get(n);if(t!==undefined){deps.cancel(t);timers.delete(n)}}
 function cancelAll(){for(const n of SLOTS)clearTimer(n);epoch++;problems.clear();lastTry.clear()}
 let seenUid=getStatus().uid??null;const unsub=deps.transport.subscribeAuth?.(next=>{const uid=(next||getStatus()).uid??null;if(uid!==seenUid){seenUid=uid;cancelAll()}});
 async function context(){
  if(closed)throw invalid('Cloud synchronization is closed.','disabled');
  const t=getStatus();if(!t.enabled||!t.authenticated||!t.uid)throw invalid('Sign in to use cloud saves.','auth');
  const e=epoch,owner=await deps.digest(String(t.uid));const c={uid:t.uid,owner,epoch:e};check(c);return c
 }
 function check(c){let t=getStatus();if(closed||epoch!==c.epoch||!t.enabled||!t.authenticated||t.uid!==c.uid)throw invalid('The signed-in account changed. Nothing else was synchronized.','auth')}
 async function local(n){
  const v=deps.local.read(slot(n));if(v.state!=='ready')return {state:v.state,raw:v.raw??null};
  const data=deps.validate(v.raw),lineage=deps.lineage(data);if(typeof lineage!=='string'||!lineage||lineage.length>=100)throw invalid('Open this expedition and save once before linking it.');
  return {state:'ready',raw:v.raw,data,lineage,digest:await deps.digest(v.raw)}
 }
 async function remote(v){
  if(!v||!Number.isSafeInteger(v.revision)||v.revision<0||v.raw!==null&&typeof v.raw!=='string'||v.revision===0&&v.raw!==null)throw invalid('Cloud save could not be verified.','remote');
  if(v.raw===null)return {revision:v.revision,raw:null,updatedAt:v.updatedAt??null};
  const data=deps.validate(v.raw),lineage=deps.lineage(data);if(!lineage)throw invalid('Cloud save has no stable expedition identity.','remote');
  return {revision:v.revision,raw:v.raw,data,lineage,digest:await deps.digest(v.raw),updatedAt:v.updatedAt??null}
 }
 async function readRemote(n,c){let r=await remote(await deps.transport.readSlot(n));check(c);return r}
 function assertTitle(){if(!deps.local.safe())throw invalid('Return to the title before changing cloud links.','busy')}
 function assertOwner(n,c){let l=getLink(n);if(l&&l.owner!==c.owner)throw invalid('This slot is linked to a different account. Disconnect it locally before any new cloud backup.','owner');return l}
 function verifyLocal(n,raw){if(deps.local.read(n).raw!==raw)throw invalid('The local slot changed. Review both saves before trying again.','conflict')}
 function linked(n,c,revision,digest,lineage){check(c);updateLink(n,{owner:c.owner,revision,digest,lineage})}
 async function locked(n,fn){slot(n);if(busy.has(n))throw invalid('This slot is already syncing. Try again shortly.','busy');busy.add(n);try{return await fn()}finally{busy.delete(n)}}
 async function view(){
  let c=await context();const from=await deps.transport.readAll();check(c);let result={};
  for(const n of SLOTS){
   const l=getLink(n);let a,b,localError=null,cloudError=null;
   try{a=await local(n)}catch(e){a={state:'blocked',raw:null};localError=e.message}
   try{b=await remote(from[n]??from[String(n)]??{revision:0,raw:null})}catch(e){b={revision:null,raw:null};cloudError=e.message}
   check(c);result[n]={local:a,cloud:b,link:l&&l.owner===c.owner?l:null,otherAccount:!!l&&l.owner!==c.owner,problem:problems.get(n)||null,localError,cloudError}
  }
  return result
 }
 // Explicit opt-in only. Two different saves are never overwritten by linking.
 async function link(n){return locked(n,async()=>{
  assertTitle();const c=await context();assertOwner(n,c);
  let a=await local(n);if(a.state!=='ready')throw invalid('Only a valid local save can be linked.');let b=await readRemote(n,c);verifyLocal(n,a.raw);check(c);
  if(b.raw!==null&&b.digest!==a.digest)throw invalid('Both devices have different progress. Review the versions before choosing.','conflict');
  if(b.raw===null){const v=await remote(await deps.transport.writeSlot(n,a.raw,b.revision));check(c);if(v.raw!==a.raw||v.revision!==b.revision+1)throw invalid('Cloud write could not be confirmed.','remote');b=v}
  verifyLocal(n,a.raw);linked(n,c,b.revision,a.digest,a.lineage);clearProblem(n);return b
 })}
 // Pull into an empty slot only. Copying to another slot preserves a divergent
 // version as a local-only adventure; it never silently links another cloud slot.
 async function restore(n,target=n){return locked(n,async()=>{
  assertTitle();slot(target);const c=await context();if(target===n)assertOwner(n,c);
  const b=await readRemote(n,c);if(b.raw===null)throw invalid('No cloud adventure in this slot.');
  if(deps.local.read(target).state!=='empty'||getLink(target))throw invalid('Choose an empty, unlinked local slot. Nothing was overwritten.','conflict');
  check(c);assertTitle();deps.local.writeEmpty(target,b.raw);verifyLocal(target,b.raw);
  if(target===n)linked(n,c,b.revision,b.digest,b.lineage);clearProblem(n);return b
 })}
 // Explicit pull of a newer cloud revision when local bytes are still exactly
 // the previously synced checkpoint. No spare slot needed: local adapter must
 // preserve and verify rolling recovery before replacing the saved primary.
 async function pull(n){return locked(n,async()=>{
  assertTitle();const c=await context(),l=assertOwner(n,c);if(!l)throw invalid('Link this slot first.','conflict');
  const a=await local(n),b=await readRemote(n,c);
  if(a.state!=='ready'||a.digest!==l.digest||a.lineage!==l.lineage||b.raw===null||b.lineage!==l.lineage||b.revision<=l.revision)throw invalid('The local and cloud versions need review. Nothing was overwritten.','conflict');
  const fresh=await readRemote(n,c);if(fresh.revision!==b.revision||fresh.digest!==b.digest)throw invalid('Cloud progress changed again. Nothing was overwritten.','conflict');
  check(c);assertTitle();verifyLocal(n,a.raw);deps.local.replace(n,a.raw,b.raw);verifyLocal(n,b.raw);linked(n,c,b.revision,b.digest,b.lineage);clearProblem(n);return b
 })}
 // Both copies are retained on this device before the player intentionally
 // resolves a conflict. If all three are occupied there is no replacement.
 async function resolve(n,keep,spare){return locked(n,async()=>{
  assertTitle();slot(spare);if(spare===n||!['local','cloud'].includes(keep))throw invalid('Choose a spare slot and the version to keep.');
  const c=await context();assertOwner(n,c);
  const a=await local(n),b=await readRemote(n,c);
  if(a.state!=='ready'||b.raw===null||a.digest===b.digest)throw invalid('No differing pair of valid saves to resolve.');
  if(deps.local.read(spare).state!=='empty'||getLink(spare))throw invalid('An unused slot is needed to preserve the other version. Nothing was overwritten.','conflict');
  check(c);assertTitle();verifyLocal(n,a.raw);
  const retained=keep==='local'?b.raw:a.raw;deps.local.writeEmpty(spare,retained);verifyLocal(spare,retained);
  if(keep==='local'){
   check(c);verifyLocal(n,a.raw);
   const saved=await remote(await deps.transport.writeSlot(n,a.raw,b.revision));check(c);
   if(saved.raw!==a.raw||saved.revision!==b.revision+1)throw invalid('Cloud replacement could not be confirmed. Both local versions are kept.','remote');
   verifyLocal(n,a.raw);linked(n,c,saved.revision,a.digest,a.lineage);
  }else{
   // Re-read remote before replacing local; if it has changed, leave both local copies.
   const fresh=await readRemote(n,c);if(fresh.revision!==b.revision||fresh.digest!==b.digest)throw invalid('Cloud progress changed again. Both local versions remain.','conflict');
   check(c);assertTitle();verifyLocal(n,a.raw);deps.local.replace(n,a.raw,b.raw);verifyLocal(n,b.raw);linked(n,c,b.revision,b.digest,b.lineage)
  }
  clearProblem(n);return true
 })}
 // Automatic upload only for a previously explicitly linked expedition.
 async function sync(n){return locked(n,async()=>{
  const c=await context(),l=getLink(n);if(!l||l.owner!==c.owner)return {state:'local'};
  const a=await local(n);if(a.state!=='ready'||a.lineage!==l.lineage){clearTimer(n);return {state:'local'}}
  check(c);verifyLocal(n,a.raw);if(a.digest===l.digest){clearProblem(n);return {state:'current'}}
  lastTry.set(n,deps.now());
  try{
   const b=await remote(await deps.transport.writeSlot(n,a.raw,l.revision));check(c);
   if(b.raw!==a.raw||b.revision!==l.revision+1)throw invalid('The cloud did not confirm this exact save.','remote');
   // The user can keep playing while an upload is in flight. Track exactly
   // what was acknowledged, not any later local bytes.
   const after=deps.local.read(n),cur=getLink(n);
   if(cur?.owner!==c.owner||cur?.revision!==l.revision||cur?.lineage!==l.lineage)return {state:'changed'};
   if(after.state==='ready'){
    let newer;try{newer=deps.lineage(deps.validate(after.raw))}catch(_){}
    if(newer===l.lineage){linked(n,c,b.revision,a.digest,a.lineage);clearProblem(n);if(after.raw!==a.raw)schedule(n)}
   }
   return {state:'synced'}
  }catch(e){setProblem(n,e);throw e}
 })}
 function schedule(n){
  const t=getStatus();if(closed||!t.enabled||!t.authenticated||timers.has(n)||problems.get(n)==='conflict')return;
  const l=getLink(n);if(!l)return;
  // Never restart the timer per movement/autosave and never run at frame rate.
  const wait=Math.max(delay,delay-(deps.now()-(lastTry.get(n)||0)));
  timers.set(n,deps.schedule(()=>{timers.delete(n);sync(n).catch(e=>setProblem(n,e))},wait))
 }
 function afterSave(n,{replaced=false}={}){
  if(!SLOTS.includes(n))return;
  if(replaced){clearTimer(n);try{if(getLink(n))updateLink(n,null)}catch(_){setProblem(n,{code:'storage'})}return}
  schedule(n)
 }
 async function disconnect(n){assertTitle();slot(n);const c=await context();assertOwner(n,c);check(c);clearTimer(n);updateLink(n,null);clearProblem(n)}
 async function signOut(){cancelAll();await deps.transport.signOut()}
 async function deleteAccount(confirmed){
  if(confirmed!==true)throw invalid('Account deletion must be explicitly confirmed.');
  assertTitle();const c=await context();cancelAll();await deps.transport.deleteAccount({confirmed:true});
  for(const n of SLOTS){if(getLink(n)?.owner===c.owner)try{updateLink(n,null)}catch(_){}}
 }
 function flushOnline(){for(const n of SLOTS)schedule(n)}
 function dispose(){closed=true;cancelAll();if(typeof unsub==='function')unsub()}
 return {status:getStatus,view,link,restore,pull,resolve,sync,afterSave,disconnect,signOut,deleteAccount,flushOnline,dispose,problems};
}
if(typeof module==='object'&&module.exports)module.exports={createTWCloudSync9151};
