const {createTWCloudSync9151}=require('./cloud-core.js');const assert=require('node:assert/strict'),{createHash}=require('node:crypto');let checks=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++},fails=async(fn,code)=>{await assert.rejects(fn,e=>e.code===code);checks++};
const raw=(id,n)=>JSON.stringify({lineage:id,progress:n}),hash=s=>Promise.resolve(createHash('sha256').update(s).digest('hex'));
function fixture(shared=new Map(),uid='a'){
 let auth=uid,enabled=true,slots={},metadata={v:1,slots:{}},calls=[],timers=[],listeners=[],safe=true,deny=false,clock=0,waiter=null;
 const map=()=>{if(!shared.has(auth))shared.set(auth,{});return shared.get(auth)};
 const read=n=>map()[n]||{revision:0,raw:null};
 const local={read(n){let v=slots[n];return v===undefined?{state:'empty',raw:null}:v===null?{state:'damaged',raw:'{'}:{state:'ready',raw:v}},safe:()=>safe,writeEmpty(n,r){if(local.read(n).state!=='empty')throw Error('occupied');slots[n]=r},replace(n,expected,r){if(slots[n]!==expected)throw Error('changed');slots[n]=r}};
 const T={status:()=>({enabled,authenticated:!!auth,uid:auth}),subscribeAuth(f){listeners.push(f);return()=>{}},async readSlot(n){calls.push('read');if(deny)throw Object.assign(Error('offline'),{code:'network'});return structuredClone(read(n))},async readAll(){calls.push('readAll');return Object.fromEntries([1,2,3].map(n=>[n,structuredClone(read(n))]))},async writeSlot(n,r,rev){calls.push('write');let target=map(),current=target[n]||{revision:0,raw:null};if(deny)throw Object.assign(Error('offline'),{code:'network'});if(current.revision!==rev)throw Object.assign(Error('conflict'),{code:'conflict'});let b={revision:rev+1,raw:r};target[n]=b;if(waiter)await new Promise(resolve=>waiter.resolve=resolve);return structuredClone(b)},async signOut(){auth=null;listeners.forEach(f=>f())},async deleteAccount({confirmed}){assert.equal(confirmed,true);shared.delete(auth);auth=null;listeners.forEach(f=>f())}};
 const make=()=>createTWCloudSync9151({transport:T,local,readMeta:()=>structuredClone(metadata),writeMeta:m=>metadata=structuredClone(m),validate(r){let d=JSON.parse(r);if(!d.lineage||r.length>1000)throw Object.assign(Error('invalid'),{code:'validation'});return d},lineage:d=>d.lineage,digest:hash,schedule(f){timers.push(f);return timers.length},cancel(){},now:()=>clock,autoDelay:100});
 return {local,T,make,slots,calls,timers,get metadata(){return metadata},setAuth(u){auth=u;listeners.forEach(f=>f())},setEnabled(e){enabled=e},setSafe(v){safe=v},deny(v){deny=v},setWaiter(w){waiter=w},cloud:()=>map()}
}
(async()=>{
 let a=fixture();let c=a.make();a.slots[1]=raw('first',1);a.setEnabled(false);c.afterSave(1);eq(a.calls.length,0);eq(a.timers.length,0);await fails(()=>c.link(1),'auth');a.setEnabled(true);
 // Guest does not upload without explicit link, then all three independently.
 c.afterSave(1);eq(a.calls.length,0);a.slots[2]=raw('second',2);a.slots[3]=raw('third',3);
 for(let n of [1,2,3])await c.link(n);eq(Object.keys(a.cloud()).length,3);eq(a.cloud()[1].raw,a.slots[1]);eq(a.metadata.slots[1].revision,1);
 // Explicit sync and throttled scheduling.
 a.slots[1]=raw('first',2);for(let i=0;i<100;i++)c.afterSave(1);eq(a.timers.length,1);await c.sync(1);eq(a.cloud()[1].revision,2);
 await c.sync(1);eq(a.cloud()[1].revision,2);
 // Same slot but new adventure must not clobber previous cloud copy.
 a.slots[1]=raw('replacement',9);await c.sync(1);eq(a.cloud()[1].raw,raw('first',2));c.afterSave(1,{replaced:true});eq(a.metadata.slots[1],undefined);
 // Explicit attempted link with divergent save fails, no writes.
 await fails(()=>c.link(1),'conflict');eq(a.cloud()[1].raw,raw('first',2));
 // Offline failures don't change local or cloud.
 a.slots[2]=raw('second',22);a.deny(true);await fails(()=>c.sync(2),'network');eq(a.slots[2],raw('second',22));eq(a.cloud()[2].raw,raw('second',2));a.deny(false);await c.sync(2);eq(a.cloud()[2].raw,raw('second',22));
 // Other account must not take an existing account's save.
 a.setAuth('b');await fails(()=>c.link(2),'owner');eq(a.cloud()[2],undefined);await c.sync(2);eq(a.cloud()[2],undefined);a.setAuth('a');
 // New device resumes from cloud with explicit restore and no destruction.
 const shared=new Map(),x=fixture(shared),y=fixture(shared);let cx=x.make(),cy=y.make();x.slots[1]=raw('multi',1);await cx.link(1);await cy.restore(1);eq(y.slots[1],x.slots[1]);eq(y.metadata.slots[1].revision,1);
 x.slots[1]=raw('multi',2);await cx.sync(1);y.slots[1]=raw('multi',3);await fails(()=>cy.sync(1),'conflict');eq(x.cloud()[1].raw,raw('multi',2));eq(y.slots[1],raw('multi',3));
 await fails(()=>cy.restore(1),'conflict');
 await cy.resolve(1,'local',2);eq(y.slots[2],raw('multi',2));eq(x.cloud()[1].raw,raw('multi',3));eq(y.metadata.slots[1].revision,3);
 x.slots[1]=raw('multi',4);await fails(()=>cx.sync(1),'conflict');await cx.resolve(1,'cloud',2);eq(x.slots[2],raw('multi',4));eq(x.slots[1],raw('multi',3));eq(x.metadata.slots[1].revision,3);
 // Empty store can't overwrite damaged slot, and no spare means no resolution.
 x.slots[3]=null;await fails(()=>cx.restore(1,3),'conflict');x.slots[1]=raw('multi',5);await fails(()=>cx.resolve(1,'local',2),'conflict');eq(x.slots[1],raw('multi',5));
 x.setSafe(false);await fails(()=>cx.resolve(1,'cloud',3),'busy');x.setSafe(true);
 // Sign-out and deletion never erase local expedition.
 await cx.signOut();eq(x.slots[1],raw('multi',5));await fails(()=>cx.view(),'auth');x.setAuth('a');await fails(()=>cx.deleteAccount(false),'validation');await cx.deleteAccount(true);eq(x.slots[1],raw('multi',5));eq(x.metadata.slots[1],undefined);
 // All three slots occupied, latest remote revision can still be restored
 // when local is unchanged from the last synced checkpoint. No third slot needed.
 let mspace=new Map(),m=fixture(mspace),n=fixture(mspace),cm=m.make(),cn=n.make();m.slots[1]=raw('same-line',1);await cm.link(1);await cn.restore(1);n.slots[2]=raw('two',2);n.slots[3]=raw('three',3);m.slots[1]=raw('same-line',2);await cm.sync(1);await cn.pull(1);eq(n.slots[1],raw('same-line',2));eq(n.slots[2],raw('two',2));eq(n.slots[3],raw('three',3));eq(n.metadata.slots[1].revision,2);
 // A dirty local save or different cloud lineage is never covered by a pull.
 n.slots[1]=raw('same-line',3);m.slots[1]=raw('same-line',4);await cm.sync(1);await fails(()=>cn.pull(1),'conflict');eq(n.slots[1],raw('same-line',3));
 n.setAuth('other');await fails(()=>cn.disconnect(1),'owner');eq(n.metadata.slots[1].revision,2);
 // Mid-flight account change cannot attach new account to old data.
 let z=fixture(),cz=z.make();z.slots[1]=raw('z',1);await cz.link(1);z.slots[1]=raw('z',2);const gate={resolve:null};z.setWaiter(gate);const pending=cz.sync(1);while(!gate.resolve)await new Promise(r=>setTimeout(r,1));z.setAuth('other');gate.resolve();await fails(()=>pending,'auth');eq(z.cloud()[1],undefined);eq(z.metadata.slots[1].revision,1);eq(z.slots[1],raw('z',2));
 console.log('PASS',checks,'cloud coordinator assertions: guests, 3 slots, explicit link/restore, conflict copy, offline, signout, deletion, cross-account and session-race safety');
})().catch(e=>{console.error(e);process.exit(1)})
