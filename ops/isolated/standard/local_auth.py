"""Isolated GoTrue + Mailpit, never reads hosted config or prints mail."""
import local_pg, os, http.client as clientlib, json, re, subprocess as sp, secrets, time, threading, socket
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
class Template(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'<p>{{ .Token }}</p>')
host='127.0.0.1'
def port():
    with socket.socket() as s:
        s.bind((host,0))
        return str(s.getsockname()[1])
def exercise(env,cli):
    folder=Path(os.environ['LAB']).resolve()
    http=HTTPServer((host,0),Template)
    threading.Thread(target=http.serve_forever,daemon=True).start()
    tpl=f'http://{host}:{http.server_port}/mail.html'
    a,m,s=port(),port(),port()
    url='http://'+host+':'+a
    box='http://'+host+':'+m+'/api/v1/'
    def sql(query):cli('psql','-Xq','-v','ON_ERROR_STOP=1','-c',query,stdout=sp.DEVNULL)
    sql('create schema auth')
    db='postgresql://postgres:'+env['PGPASSWORD']+'@'+host+':'+env['PGPORT']+'/postgres?sslmode=disable&search_path=auth'
    cfg=dict(DB_DRIVER='postgres',DB_DATABASE_URL=db,DB_NAMESPACE='auth',DB_MIGRATIONS_PATH=str(folder/'migrations'),API_HOST=host,API_PORT=a,SITE_URL=url,JWT_SECRET=secrets.token_hex(40),JWT_AUD='authenticated',EXTERNAL_EMAIL_ENABLED='true',MAILER_AUTOCONFIRM='false',SMTP_HOST=host,SMTP_PORT=s,SMTP_ADMIN_EMAIL='noreply@example.invalid',SMTP_MAX_FREQUENCY='1s',MAILER_OTP_LENGTH='8',MAILER_OTP_EXP='3600',MAILER_TEMPLATES_CONFIRMATION=tpl,MAILER_TEMPLATES_RECOVERY=tpl)
    procs=[]
    class Client:
        def request(self,method,uri,headers={},timeout=2,**args):
            addr,path=uri[7:].split('/',1)
            conn=clientlib.HTTPConnection(addr,timeout=timeout)
            conn.request(method,'/'+path,json.dumps(args['json']) if 'json' in args else None,{'Content-Type':'application/json',**headers})
            r=conn.getresponse(); data=r.read();conn.close()
            r.ok=200<=r.status<300;r.status_code=r.status;r.json=lambda:json.loads(data)
            return r
        def get(self,*args,**kw):return self.request('GET',*args,**kw)
    client=Client()
    client.trust_env=False
    def call(path,body,token=None):
        r=client.request('PUT' if token else 'POST',url+path,json=body,headers={'Authorization':'Bearer '+token} if token else {},timeout=6,allow_redirects=False)
        print(path.split('?')[0],r.status_code)
        return r
    def otp(n):
        for _ in range(50):
            msgs=client.get(box+'messages',timeout=2).json()['messages']
            if len(msgs)>=n:
                msg=client.get(box+'message/'+msgs[0]['ID'],timeout=2).json()
                return re.search(r'\b[0-9]{8}\b',msg['HTML']+msg['Text'])[0]
            time.sleep(.1)
        raise RuntimeError('mail timeout')
    try:
        for args,conf in [(['mailpit','--smtp',host+':'+s,'--listen',host+':'+m,'--database',':memory:','--disable-version-check'],{}),(['auth'],{'GOTRUE_'+k:v for k,v in cfg.items()})]:
            procs.append(sp.Popen([folder/args[0],*args[1:]],cwd=folder,env=dict(PATH=env['PATH'],API_EXTERNAL_URL=url,**conf),stdout=sp.DEVNULL,stderr=sp.DEVNULL))
        for _ in range(100):
            try:
                if client.get(url+'/health',timeout=1).ok:break
            except ConnectionError:pass
            time.sleep(.1)
        else:raise RuntimeError('startup '+str([p.poll() for p in procs]))
        email='sample@example.com'
        cred=dict(email=email,password=secrets.token_hex(16))
        assert call('/signup',cred).ok
        def verify(code,kind='signup'):return call('/verify',dict(email=email,token=code,type=kind))
        value=otp(1)
        assert not verify(str((int(value)+1)%100000000).zfill(8)).ok
        assert verify(value).ok and not verify(value).ok
        login='/token?grant_type=password'
        assert call(login,cred).ok
        time.sleep(1.1)
        assert call('/recover',dict(email=email)).ok
        old=otp(2)
        sql("update auth.users set recovery_sent_at=now()-interval '2 hours'")
        assert not verify(old,'recovery').ok
        assert call('/recover',dict(email=email)).ok
        value=otp(3)
        session=verify(value,'recovery')
        assert session.ok and not verify(value,'recovery').ok
        new=secrets.token_hex(16)
        assert call('/user',dict(password=new),session.json()['access_token']).ok
        assert not call(login,cred).ok and call(login,dict(email=email,password=new)).ok
        print('PASS local Auth signup, recovery, expired and reused codes, password rotation')
    finally:
        for p in procs:p.terminate()
        for p in procs:p.wait(timeout=8)
        http.shutdown()
if __name__=='__main__':
    local_pg.exercise=exercise
    local_pg.launch()
