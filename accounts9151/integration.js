// V9.1.51 — cloud-save foundation (launch gate off until privacy/security review).
// The offline game stays fully playable; no sign-in SDK is loaded by the guest path.
const cloudMetaKey9151='taurewild-cloud-link-v1';
const cloudTransport9151=window.TWCloudTransport;
const cloudMetaRead9151=()=>{const raw=localStorage.getItem(cloudMetaKey9151);return raw?JSON.parse(raw):{v:1,slots:{}}};
const cloudMetaWrite9151=v=>{const raw=JSON.stringify(v);localStorage.setItem(cloudMetaKey9151,raw);if(localStorage.getItem(cloudMetaKey9151)!==raw)throw Error('Unable to store cloud link.')};
const cloudDigest9151=async value=>{if(!window.crypto?.subtle)throw Error('Secure browser connection required.');const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')};
const cloudOriginalCommit9151=saveCommit921;
function cloudLocalWrite9151(n,expected,raw,empty){
 if(mode!=='title')throw Error('Return to title before restoring anything.');
 const snap=slotSnapshot936(n);if(snap.raw!==expected||snap.state!==(empty?'empty':'ready'))throw Error('Slot changed. Nothing was overwritten.');
 cloudCheck9151(raw);if(!empty)cloudCheck9151(expected);
 const key=slotKey(n);
 // Guard against cross-tab changes, preserve the same recovery mechanism.
 if(localStorage.getItem(key)!==expected)throw Error('Slot changed.');
 if(!empty&&(!recoverySeed921(key,expected)||!recoveryCopies921(key).some(c=>c.raw===expected)))throw Error('Unable to preserve the previous local checkpoint. Nothing was overwritten.');
 saveKnown921.set(key,expected);
 cloudOriginalCommit9151(key,raw);
 if(localStorage.getItem(key)!==raw)throw Error('Save could not be verified.');
}
const cloudSync9151=createTWCloudSync9151({
 transport:cloudTransport9151,
 readMeta:cloudMetaRead9151,writeMeta:cloudMetaWrite9151,digest:cloudDigest9151,
 validate:cloudCheck9151,lineage:d=>{const c=d?.questState?.__clock994;return clockValid994(c)?c.id:null},
 local:{read:slotSnapshot936,safe:()=>mode==='title'&&!cloudPage9151.hidden&&!worldHandoff8519&&!restoring8558,
  writeEmpty:(n,raw)=>cloudLocalWrite9151(n,null,raw,true),
  replace:(n,prior,raw)=>cloudLocalWrite9151(n,prior,raw,false)},
 now:()=>Date.now(),schedule:(f,ms)=>setTimeout(f,ms),cancel:t=>clearTimeout(t),autoDelay:120000,
});
saveCommit921=function(key,raw){
 const replacing=saveReplace921?.key===key;
 const ok=cloudOriginalCommit9151(key,raw);
 if(ok){try{const n=[1,2,3].find(n=>slotKey(n)===key);if(n)cloudSync9151.afterSave(n,{replaced:replacing})}catch(_){/* local save always takes priority */}}
 return ok
};
window.addEventListener('online',()=>cloudSync9151.flushOnline());
const cloudPage9151=document.createElement('section');cloudPage9151.id='titleCloud9151';cloudPage9151.className='titlePage';cloudPage9151.hidden=true;
cloudPage9151.innerHTML='<h2>Taurewild account</h2><p id="cloudNotice9151" class="titleNote"></p><div id="cloudLocal9151" style="display:grid;gap:8px"></div><div id="cloudActions9151" style="display:grid;gap:8px"></div><p id="cloudStatus9151" class="titleNote" role="status" aria-live="polite"></p><button id="cloudBack9151">BACK</button>';
$('titleScreen').append(cloudPage9151);
const cloudEntry9151=document.createElement('button');cloudEntry9151.id='cloudEntry9151';cloudEntry9151.textContent='Account & cloud saves';
$('titleOptions').insertBefore(cloudEntry9151,$('titleOptions').querySelector('.titleBack'));
let cloudPageBusy9151=false,cloudPreview9151=null,cloudAgeEligible9151=false,cloudOptIn9151=false,cloudUiEpoch9151=0;
function cloudText9151(text){$('cloudStatus9151').textContent=String(text||'')}
function cloudButton9151(host,label,fn,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled||cloudPageBusy9151;b.onclick=fn;host.append(b);return b}
function cloudLabel9151(data){if(!data)return 'Empty';const lv=Math.max(0,...(data.party||[]).map(x=>Number(x.lv)||0));return String(data.profile?.name||'Explorer').slice(0,20)+' · Lv '+lv}
function cloudSpare9151(except){return [1,2,3].find(n=>n!==except&&slotSnapshot936(n).state==='empty'&&!cloudMetaReadSafe9151(n))}
function cloudMetaReadSafe9151(n){try{return cloudMetaRead9151().slots?.[n]||null}catch(_){return null}}
async function cloudRun9151(job,{refresh=true}={}){
 if(cloudPageBusy9151||cloudPage9151.hidden)return;
 const token=cloudUiEpoch9151;cloudPageBusy9151=true;cloudRender9151();cloudText9151('Working… your local saves remain available.');
 try{
  await job();
  if(token!==cloudUiEpoch9151){if(cloudSync9151.status().ready)await cloudSync9151.signOut().catch(()=>{});return;}
  cloudText9151('Done. Local saves are protected.');
  if(refresh&&cloudSync9151.status().authenticated)cloudPreview9151=await cloudSync9151.view();
 }catch(e){if(token===cloudUiEpoch9151)cloudText9151(e.message||'Cloud sync unavailable. Local saves were kept.')}
 finally{cloudPageBusy9151=false;if(!cloudPage9151.hidden){cloudRender9151();tvEnsure()}}
}
function cloudRender9151(){
 if(cloudPage9151.hidden)return;
 const status=cloudSync9151.status(),host=$('cloudActions9151'),localHost=$('cloudLocal9151');
 host.replaceChildren();localHost.replaceChildren();
 $('cloudNotice9151').textContent=status.enabled?'Play as a guest or choose cloud backup. No cloud copy is created until you explicitly link a save. Save progress can include your character name and gameplay; sign out or disconnect sync at any time.':'Cloud accounts are not enabled in this build. Guest adventures and all three local save slots work normally. Google and Apple sign-in will be available only once security and privacy checks are complete.';
 for(let n=1;n<=3;n++){
  let d=slotSnapshot936(n),row=document.createElement('div');row.className='titleNote';row.style.cssText='padding:9px;background:#122e3a99;border:1px solid #668b86;text-align:left';
  row.textContent='Slot '+n+' · '+(d.state==='ready'?cloudLabel9151(d.data):d.state==='empty'?'Empty':d.state==='recoverable'?'Local recovery available':'Local '+d.state);
  localHost.append(row)
 }
 if(!status.enabled){
  if(!tvNative&&typeof backupPage929!=='undefined')cloudButton9151(host,'Manage local save backups',()=>{titlePage('titleOptions');$('backupEntry929')?.click()});
  return
 }
 if(!status.authenticated){
  if(!cloudAgeEligible9151){
   const p=document.createElement('p');p.className='titleNote';p.textContent='Select your age group. During the initial account trial, only adults can opt in to cloud accounts. Age is not saved or uploaded.';host.append(p);
   for(const label of ['Under 13','13–15','16–17','18 or older'])cloudButton9151(host,label,()=>{if(label==='18 or older'){cloudAgeEligible9151=true;cloudRender9151();tvEnsure()}else{cloudText9151('Guest play is still available. Cloud accounts are not available for this age group yet.');titlePage('titleMain')}});
  }else if(!cloudOptIn9151||!status.ready){
   cloudButton9151(host,'Continue to account setup',()=>{cloudOptIn9151=true;cloudRun9151(()=>cloudTransport9151.prepare(),{refresh:false})});
  }else{
   cloudButton9151(host,'Sign in with Google',()=>cloudRun9151(()=>cloudTransport9151.signInGoogle()));
   if(status.appleAvailable)cloudButton9151(host,'Sign in with Apple',()=>cloudRun9151(()=>cloudTransport9151.signInApple()));
  }
  cloudButton9151(host,'Continue as guest',()=>{if(status.ready)cloudRun9151(async()=>{await cloudSync9151.signOut();titlePage('titleMain')},{refresh:false});else titlePage('titleMain')});return
 }
 cloudButton9151(host,'Refresh cloud saves',()=>cloudRun9151(async()=>{},{}));
 if(!cloudPreview9151){const t=document.createElement('p');t.textContent='Refresh to view the online copies.';t.className='titleNote';host.append(t)}
 if(cloudPreview9151)for(let n=1;n<=3;n++){
  const v=cloudPreview9151[n],r=document.createElement('div');r.style.cssText='display:grid;gap:6px;padding:8px;background:#132c39c9;border:1px solid #90b0a2';host.append(r);
  const label=document.createElement('p');label.className='titleNote';label.textContent='Cloud slot '+n+' · '+(v.cloudError?'Could not verify':cloudLabel9151(v.cloud.data))+(v.link?' · linked':'')+(v.problem?' · sync needs review':'');r.append(label);
  if(v.localError||v.cloudError){const e=document.createElement('p');e.className='titleNote';e.textContent=v.localError||v.cloudError;r.append(e);continue}
  if(v.otherAccount){const p=document.createElement('p');p.className='titleNote';p.textContent='Linked to a different account. Sign in with the original provider to change this connection. Local play is unaffected.';r.append(p);continue}
  const a=v.local,b=v.cloud,spare=cloudSpare9151(n),same=a.state==='ready'&&a.digest===b.digest;
  const pendingLocal=!!v.link&&a.state==='ready'&&a.lineage===v.link.lineage&&b.raw!==null&&b.revision===v.link.revision&&b.digest===v.link.digest&&!same;
  const remoteNewer=!!v.link&&a.state==='ready'&&a.digest===v.link.digest&&a.lineage===v.link.lineage&&b.raw!==null&&b.lineage===v.link.lineage&&b.revision>v.link.revision&&!same;
  if(pendingLocal)cloudButton9151(r,'Sync pending local progress',()=>cloudRun9151(()=>cloudSync9151.sync(n)));
  if(remoteNewer)cloudButton9151(r,'Update from latest cloud save',()=>{if(confirm('Restore the newer cloud checkpoint? The current local checkpoint will be kept in recovery.'))cloudRun9151(()=>cloudSync9151.pull(n))});
  if(a.state==='ready'&&(b.raw===null||same))cloudButton9151(r,v.link?'Sync this slot':'Link this slot',()=>cloudRun9151(()=>v.link&&same?cloudSync9151.sync(n):cloudSync9151.link(n)));
  if(a.state==='empty'&&b.raw!==null)cloudButton9151(r,'Restore cloud save into slot '+n,()=>cloudRun9151(()=>cloudSync9151.restore(n)));
  if(a.state==='ready'&&b.raw!==null&&!same&&!pendingLocal&&!remoteNewer){
   const warning=document.createElement('p');warning.className='titleNote';warning.textContent='Different progress. Neither copy will be overwritten automatically.';r.append(warning);
   if(spare){
    cloudButton9151(r,'Keep local · preserve cloud in slot '+spare,()=>{if(confirm('Copy the current cloud version into unused local slot '+spare+', then update cloud slot '+n+' from this device?'))cloudRun9151(()=>cloudSync9151.resolve(n,'local',spare))});
    cloudButton9151(r,'Keep cloud · preserve local in slot '+spare,()=>{if(confirm('Copy this device’s version into unused local slot '+spare+', then restore cloud slot '+n+' locally?'))cloudRun9151(()=>cloudSync9151.resolve(n,'cloud',spare))});
   }else {const p=document.createElement('p');p.className='titleNote';p.textContent='An unused slot is required to keep both copies. Nothing has been replaced.';r.append(p)}
  }
  if(v.link)cloudButton9151(r,'Disconnect sync for slot '+n,()=>{if(confirm('Stop auto-syncing this slot? Both your local and cloud adventures will be kept.'))cloudRun9151(()=>cloudSync9151.disconnect(n))})
 }
 cloudButton9151(host,'Sign out · keep local saves',()=>cloudRun9151(async()=>{await cloudSync9151.signOut();cloudPreview9151=null;cloudAgeEligible9151=false;cloudOptIn9151=false},{refresh:false}));
 cloudButton9151(host,'Delete cloud account and online saves',()=>{
  if(!confirm('Permanently delete your Taurewild cloud account and ALL online save slots? Local copies on this device will remain.'))return;
  cloudRun9151(async()=>{await cloudSync9151.deleteAccount(true);cloudPreview9151=null;cloudAgeEligible9151=false;cloudOptIn9151=false},{refresh:false})
 });
}
const cloudOldTitlePage9151=titlePage;
titlePage=function(id){let result=cloudOldTitlePage9151(id);cloudPage9151.hidden=id!=='titleCloud9151';if(id!=='titleCloud9151'){cloudUiEpoch9151++;cloudPreview9151=null;if(cloudOptIn9151&&!cloudPageBusy9151&&cloudSync9151.status().ready&&!cloudSync9151.status().authenticated){cloudOptIn9151=false;cloudAgeEligible9151=false;cloudSync9151.signOut().catch(()=>{})}}return result};
cloudEntry9151.onclick=()=>{titlePage('titleCloud9151');cloudText9151('');cloudRender9151();if(cloudSync9151.status().authenticated)cloudRun9151(async()=>{});tvEnsure()};
$('cloudBack9151').onclick=()=>{titlePage('titleOptions');tvEnsure()};

let cloudUiUid9151=null;cloudTransport9151.subscribeAuth(s=>{if(s.uid!==cloudUiUid9151){cloudUiUid9151=s.uid;cloudPreview9151=null;if(!cloudPage9151.hidden)cloudRender9151()}});
