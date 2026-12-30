"""Staged cloud-account routes for existing aiohttp server. No deploy side effects."""
import asyncio, json, os, re, time
from collections import OrderedDict
from datetime import datetime, timedelta, timezone
from urllib.parse import urlsplit
from aiohttp import web

PROVISION='/v1/cloud/provision'
DELETE='/v1/cloud/delete'
PROVIDERS={'google.com','apple.com'}
UID=re.compile(r'^[A-Za-z0-9_-]{1,128}$')
HEADERS={'authorization','content-type','x-firebase-appcheck'}
class Denied(Exception):
    def __init__(self,status,code): self.status,self.code=status,code

def fail(status,code): raise Denied(status,code)
def now(): return datetime.now(timezone.utc)
def https_origin(s):
    try:
        p=urlsplit(s)
        return p.scheme=='https' and p.netloc and p.hostname and not p.username and not p.password and not p.path and not p.query and not p.fragment and s=='https://'+p.netloc
    except ValueError: return False

class Limiter:
    """Bounded process-local token bucket; process-wide capacity is also capped."""
    def __init__(self,burst,period,capacity=1024): self.burst,self.period,self.capacity=burst,period,capacity;self.buckets=OrderedDict()
    def allow(self,key):
        t=time.monotonic(); previous=self.buckets.pop(key,(self.burst,t)); tokens=min(self.burst,previous[0]+(t-previous[1])*self.burst/self.period)
        # Refuse new identities when the table is full unless expired entries can be removed.
        if len(self.buckets)>=self.capacity:
            oldest,(unused,at)=next(iter(self.buckets.items()))
            if t-at>=self.period:self.buckets.pop(oldest)
            else:return False
        self.buckets[key]=(max(0,tokens-1),t)
        return tokens>=1

class CloudRoutes:
    def __init__(self,backend,origin,app_id,enabled=False,legal_ready=False,apple_ready=False):
        if not https_origin(origin) or not app_id: raise ValueError('Cloud route configuration invalid')
        self.backend,self.origin,self.app_id=backend,origin,app_id
        self.enabled,self.legal_ready,self.apple_ready=enabled,legal_ready,apple_ready
        self.global_limit=Limiter(24,60,1);self.peer_limit=Limiter(8,60);self.uid_limit=Limiter(4,60)
        self.parallel=asyncio.Semaphore(2);self.cleanup_task=None;self.last_cleanup=None
    def response(self,status,payload,cors=True):
        headers={'Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'}
        if cors:headers['Access-Control-Allow-Origin']=self.origin
        return web.json_response(payload,status=status,headers=headers)
    def schedule_cleanup(self):
        t=time.monotonic()
        if self.cleanup_task and not self.cleanup_task.done():return
        if self.last_cleanup is not None and t-self.last_cleanup<1800:return
        self.last_cleanup=t
        async def run():
            try:
                async with self.parallel:await asyncio.to_thread(self.backend.cleanup,4)
            except Exception:pass # no IDs, credentials, content or provider responses logged
        self.cleanup_task=asyncio.create_task(run())
    async def close(self,_app):
        # Sync Admin SDK work can outlive a cancelled await; persistent fences make restart safe.
        if self.cleanup_task:
            self.cleanup_task.cancel()
            await asyncio.gather(self.cleanup_task,return_exceptions=True)
    async def handle(self,request):
        if request.headers.get('Origin')!=self.origin:return self.response(403,{'code':'denied'},False)
        if request.method=='OPTIONS':
            hs={x.strip().lower() for x in request.headers.get('Access-Control-Request-Headers','').split(',') if x.strip()}
            if request.headers.get('Access-Control-Request-Method')!='POST' or not hs<=HEADERS:return self.response(403,{'code':'denied'})
            return web.Response(status=204,headers={'Access-Control-Allow-Origin':self.origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':', '.join(sorted(HEADERS)),'Access-Control-Max-Age':'300','Vary':'Origin, Access-Control-Request-Method, Access-Control-Request-Headers','Cache-Control':'no-store'})
        if request.method!='POST' or request.path not in {PROVISION,DELETE} or request.query_string:return self.response(400,{'code':'invalid'})
        if not self.global_limit.allow('*') or not self.peer_limit.allow(request.remote or 'unknown'):return self.response(429,{'code':'offline'})
        if request.path==PROVISION and not (self.enabled and self.legal_ready):return self.response(503,{'code':'denied'})
        try:
            # Size caps apply to chunked requests too; don't trust forwarded IP or content lengths.
            if request.content_type!='application/json' or request.content_length is not None and request.content_length>12288:fail(400,'invalid')
            if request.headers.get('Content-Encoding','identity').lower()!='identity':fail(400,'invalid')
            async def read_body():
                raw=bytearray()
                async for chunk in request.content.iter_chunked(2048):
                    raw.extend(chunk)
                    if len(raw)>12288:fail(400,'invalid')
                return raw
            raw=await asyncio.wait_for(read_body(),5)
            try:data=json.loads(raw)
            except (ValueError,UnicodeError):fail(400,'invalid')
            if not isinstance(data,dict):fail(400,'invalid')
            if request.path==PROVISION and data:fail(400,'invalid')
            if request.path==DELETE and (data.get('confirm')!='DELETE' or set(data)-{'confirm','appleAccessToken'}):fail(400,'invalid')
            if 'appleAccessToken' in data and (not isinstance(data['appleAccessToken'],str) or not 0<len(data['appleAccessToken'])<=8192):fail(400,'invalid')
            bearer=request.headers.get('Authorization',''); token=bearer[7:] if bearer.startswith('Bearer ') else ''
            check=request.headers.get('X-Firebase-AppCheck','')
            if not re.fullmatch(r'[A-Za-z0-9_.-]{1,8192}',token) or not re.fullmatch(r'[A-Za-z0-9_.-]{1,8192}',check):fail(401,'auth')
            # Do not start unbounded threads or queue requests behind slow cold starts.
            if self.parallel.locked():fail(429,'offline')
            async with self.parallel:
                identity=await asyncio.to_thread(self.backend.verify,token,check,self.app_id)
                uid=identity.get('uid'); provider=identity.get('firebase',{}).get('sign_in_provider'); auth_time=identity.get('auth_time')
                if not isinstance(uid,str) or not UID.fullmatch(uid) or provider not in PROVIDERS:fail(403,'denied')
                if not self.uid_limit.allow(uid):fail(429,'offline')
                if request.path==PROVISION:
                    if provider=='apple.com' and not self.apple_ready:fail(503,'denied')
                    result=await asyncio.to_thread(self.backend.provision,uid,token)
                else:
                    if not isinstance(auth_time,(int,float)) or isinstance(auth_time,bool) or not 0<=time.time()-auth_time<=300:fail(401,'auth')
                    result=await asyncio.to_thread(self.backend.delete,uid,provider,token,check,data.get('appleAccessToken'),self.apple_ready)
            self.schedule_cleanup()
            return self.response(200,result)
        except Denied as e:return self.response(e.status,{'code':e.code})
        except Exception:return self.response(503,{'code':'offline'}) # intentionally no traceback or provider message
    def install(self,app):
        for p in (PROVISION,DELETE):
            app.router.add_post(p,self.handle);app.router.add_options(p,self.handle)
        app.on_cleanup.append(self.close)
        return self

class FirebaseBackend:
    """Admin credentials are injected only via secure server environment; never into the game."""
    def __init__(self,project,credential_file,apple_key=None):
        if not project or not credential_file: raise ValueError('Missing cloud backend configuration')
        import firebase_admin
        from firebase_admin import credentials, auth, app_check, firestore
        from google.cloud.firestore_v1.base_query import FieldFilter
        from google.auth.transport.requests import Request
        import requests
        self.auth,self.check,self.fs,self.Filter,self.Request,self.requests=auth,app_check,firestore,FieldFilter,Request,requests
        self.credential=credentials.Certificate(credential_file)
        if self.credential.project_id!=project:raise ValueError('Cloud project mismatch')
        self.app=firebase_admin.initialize_app(self.credential,{'projectId':project},name='taurewild-cloud')
        self.db=firestore.client(app=self.app);self.apple_key=apple_key
    def verify(self,token,check,app_id):
        try:
            c=self.check.verify_token(check,app=self.app)
            if c.get('sub')!=app_id:fail(403,'denied')
            return self.auth.verify_id_token(token,app=self.app,check_revoked=True)
        except Denied:raise
        except Exception:fail(401,'auth')
    def marker(self,uid):return self.db.collection('taurewildUsers').document(uid)
    def provision(self,uid,token):
        ref=self.marker(uid);fs=self.fs
        @fs.transactional
        def txn(t):
            s=ref.get(transaction=t)
            if s.exists:
                if s.to_dict().get('state')!='active':fail(403,'denied')
            else:
                # Re-verify on a Firestore retry; a revoked, deleted user cannot reprovision.
                try:u=self.auth.verify_id_token(token,app=self.app,check_revoked=True)
                except Exception:fail(401,'auth')
                if u.get('uid')!=uid:fail(403,'denied')
                t.create(ref,{'state':'active','createdAt':fs.SERVER_TIMESTAMP,'updatedAt':fs.SERVER_TIMESTAMP})
        txn(self.db.transaction(max_attempts=3));return {'active':True}
    def _revoke_apple(self,provider,token,check,apple_token,apple_ready):
        if not apple_ready or not self.apple_key or provider!='apple.com' or not apple_token:fail(503,'deletion')
        # The provider endpoint's own successful response, never a client boolean, attests revocation.
        try:
            credential=self.credential.get_credential();credential.refresh(self.Request())
            response=self.requests.post('https://identitytoolkit.googleapis.com/v2/accounts:revokeToken',headers={'Authorization':'Bearer '+credential.token,'X-Goog-Api-Key':self.apple_key,'X-Firebase-AppCheck':check},json={'providerId':'apple.com','tokenType':'ACCESS_TOKEN','token':apple_token,'idToken':token},timeout=(5,15),allow_redirects=False)
            if not 200<=response.status_code<300:fail(503,'deletion')
        except Denied:raise
        except Exception:fail(503,'deletion')
    def _finish(self,uid):
        try:self.auth.delete_user(uid,app=self.app)
        except self.auth.UserNotFoundError:pass
        # Marker remains beyond maximum ID token lifetime. No change to local game storage.
        self.marker(uid).set({'state':'deleted','updatedAt':self.fs.SERVER_TIMESTAMP,'expiresAt':now()+timedelta(hours=24)},timeout=10)
    def delete(self,uid,provider,token,check,apple_token,apple_ready):
        ref=self.marker(uid);fs=self.fs
        # A pending marker certifies revocation (if required) and slot removal were already complete.
        marker=ref.get(timeout=10)
        state=marker.to_dict().get('state') if marker.exists else None
        if state=='deleted':return {'deleted':True}
        if state!='deleting':
            user=self.auth.get_user(uid,app=self.app)
            if any(p.provider_id=='apple.com' for p in user.provider_data):self._revoke_apple(provider,token,check,apple_token,apple_ready)
            elif apple_token is not None:fail(400,'invalid')
            @fs.transactional
            def fence(t):
                current=ref.get(transaction=t)
                if current.exists and current.to_dict().get('state') in ('deleting','deleted'):return
                t.set(ref,{'state':'deleting','updatedAt':fs.SERVER_TIMESTAMP})
                for i in ('1','2','3'):t.delete(ref.collection('slots').document(i))
            fence(self.db.transaction(max_attempts=3))
        self._finish(uid);return {'deleted':True}
    def cleanup(self,limit):
        # No scheduler, no TTL billing. Indexed state/time queries, bounded work.
        fs=self.fs;coll=self.db.collection('taurewildUsers')
        for snap in coll.where(filter=self.Filter('state','==','deleting')).order_by('updatedAt').limit(limit).get(timeout=10):
            try:self._finish(snap.id)
            except Exception:
                # Rotate failing requests behind other pending deletions while preserving fence.
                try:snap.reference.update({'updatedAt':fs.SERVER_TIMESTAMP},timeout=10)
                except Exception:pass
        for snap in coll.where(filter=self.Filter('state','==','deleted')).where(filter=self.Filter('expiresAt','<=',now())).order_by('expiresAt').limit(limit).get(timeout=10):
            try:
                self.auth.get_user(snap.id,app=self.app)
            except self.auth.UserNotFoundError:
                # Last update precondition protects a refreshed marker from a cleanup race.
                try:snap.reference.delete(option=self.db.write_option(last_update_time=snap.update_time),timeout=10)
                except Exception:pass
            except Exception:pass

def install_from_env(app):
    """Call once after existing server route setup. Default does nothing, even with credentials present."""
    if os.environ.get('TAUREWILD_CLOUD_RENDER_ROUTES')!='true':return None
    required=('TAUREWILD_FIREBASE_PROJECT','TAUREWILD_FIREBASE_CREDENTIAL_FILE','TAUREWILD_CLOUD_ORIGIN','TAUREWILD_APP_CHECK_APP_ID')
    if any(not os.environ.get(x) for x in required):return None
    backend=FirebaseBackend(os.environ[required[0]],os.environ[required[1]],os.environ.get('TAUREWILD_APPLE_REVOCATION_API_KEY'))
    return CloudRoutes(backend,os.environ[required[2]],os.environ[required[3]],os.environ.get('TAUREWILD_CLOUD_ENABLED')=='true',os.environ.get('TAUREWILD_CLOUD_LEGAL_READY')=='true',os.environ.get('TAUREWILD_APPLE_REVOCATION_READY')=='true').install(app)
