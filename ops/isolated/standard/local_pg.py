"""Synthetic disposable PostgreSQL 17 only. No external connection parameters."""
import concurrent.futures, os, secrets, socket, subprocess, tempfile, threading, uuid
from pathlib import Path
here=Path(__file__).resolve().parent
def launch():
    with tempfile.TemporaryDirectory() as tmp:
        pg=Path(tmp)/'pg'
        pw=Path(tmp)/'secret'
        pw.write_text(secrets.token_hex(24))
        with socket.socket() as sock:
            sock.bind(('127.0.0.1',0))
            port=str(sock.getsockname()[1])
        env=dict(PATH=os.environ['PATH'],PGHOST='127.0.0.1',PGPORT=port,PGPASSWORD=pw.read_text(),PGUSER='postgres',PGDATABASE='postgres')
        def cli(*args,**kw):
            return subprocess.run(args,env=env,check=True,**kw)
        cli('initdb','-D',pg,'-U','postgres','--pwfile='+str(pw),'--auth-host=scram-sha-256','--auth-local=reject','--no-locale','-E','UTF8',stdout=subprocess.DEVNULL)
        with (pg/'postgresql.conf').open('a') as f:
            f.write(f"\nlisten_addresses='127.0.0.1'\nport={port}\nunix_socket_directories=''\nlog_min_error_statement=panic\n")
        cli('pg_ctl','-D',pg,'-l',str(pg/'log'),'-w','start')
        try:exercise(env,cli)
        finally:cli('pg_ctl','-D',pg,'-m','fast','-w','stop')
def exercise(env,cli):
    def sql(s,deny=None):
        r=subprocess.run(['psql','-XAtq','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose'],input=s,env=env,capture_output=True,text=True)
        if deny: assert r.returncode and deny in r.stderr,r.stderr[:120]
        else: assert not r.returncode,r.stderr[:170]
        return r.stdout.strip()
    assert sql('show server_version_num').startswith('17')
    template=Path('tests/profiles/delta.mjs').read_text()
    ddl=template[template.index('const baseline='):template.index("await run('grant update")]
    script="""import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8'),t='public.lwpt_player_progress';
const a='00000000-0000-4000-8000-000000000001',b=a.slice(0,-1)+'2';
const run=s=>console.log(s.replace('create trigger bump','create trigger lwpt_progress_revision'));
"""+ddl
    fixture=cli('node','--input-type=module',input=script,text=True,capture_output=True).stdout
    sql(fixture)
    sql("""create role service_role;
    alter table auth.users add column email text;
    update auth.users set email='synthetic@example.invalid';
    create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
    insert into auth.sessions(id,user_id) select gen_random_uuid(),id from auth.users;
    create or replace function auth.jwt() returns jsonb language sql stable as $$
      select jsonb_build_object('session_id',current_setting('test.sid',true),'is_anonymous',current_setting('test.anonymous')::boolean)$$;""")
    sql(Path('profiles/sql/up.sql').read_text())
    a,b=sql('select id from auth.users order by id').splitlines()
    def login(u):
        sid=sql(f"select id from auth.sessions where user_id='{u}'")
        return f"set test.anonymous=false;set test.uid='{u}';set test.sid='{sid}';set role authenticated;"
    A,B=login(a),login(b)
    t='public.lwpt_player_progress'
    gate='select public.lwpt_profile_access()'
    read='select user_id from '+t
    insert="insert into "+t+"(payload) values ('{\"version\":1,\"heroes\":[]}');"
    sql(f"insert into lwpt_private.admission values('{a}')")
    sql(A+insert)
    patch=f"update {t} set payload=payload||jsonb_build_object('stock',7)"
    for i in [1,2,3]: sql(A+patch+f",expected_revision='{i}'")
    snapshot=f"select md5(string_agg(x::text,',' order by user_id)) from {t} x"
    old=sql(snapshot)
    sql(B+insert,'42501')
    sql((here/'open.sql').read_text())
    assert old==sql(snapshot) and sql(A+'select revision from '+t)=='4'
    sql('set role anon;'+read,'42501');sql('set role anon;'+gate,'42501')
    sql('set role authenticated;select * from auth.users','42501')
    sql('set role authenticated;select * from auth.sessions','42501')
    assert sql(A+gate)==a and not sql(B+gate)
    sql(B+insert,'42501')
    sql(f"update auth.users set email_confirmed_at=now() where id='{b}'")
    assert not sql(A+"set test.anonymous=true;"+gate)
    assert not sql(A+f"set test.sid='{uuid.uuid4()}';"+gate)
    for col,value,restore in [('is_anonymous','true','false'),('deleted_at','now()','null'),('banned_until',"now()+interval '1 hour'",'null')]:
        sql(f"update auth.users set {col}={value} where id='{b}'")
        assert not sql(B+gate)
        sql(f"update auth.users set {col}={restore} where id='{b}'")
    sql(B+insert)
    sql(B+insert,'23505')
    assert sql(B+'select revision from '+t)=='1'
    assert sql(B+read)==b and sql(A+read)==a
    assert not sql(B+patch+f",expected_revision='4' where user_id='{a}' returning user_id")
    sql(B+patch+',revision=5','42501');sql(A+patch,'PT400')
    barrier=threading.Barrier(2)
    def race(i):
        barrier.wait()
        try:return sql(A+patch.replace('stock\',7',"stock',"+str(i))+",expected_revision='4' returning revision")
        except AssertionError as e:
            if 'PT409' not in str(e):raise
            return 'PT409'
    with concurrent.futures.ThreadPoolExecutor(2) as pool:
        assert sorted(pool.map(race,[8,9]))==['5','PT409']
    def limit(n,extra):
        return A+f"""with v as(select jsonb_build_object('version',1,'heroes',jsonb_agg(i),'pad','') as p from generate_series(1,{n}) i)
         update {t} set expected_revision='5',payload=v.p||jsonb_build_object('pad',repeat('x',2097152+{extra}-octet_length(v.p::text))) from v returning octet_length(payload::text)"""
    sql(limit(501,0),'23514');sql(limit(500,1),'23514');assert sql(limit(500,0))=='2097152'
    sql(f"update auth.sessions set not_after=now() where user_id='{b}'")
    assert not sql(B+read)
    sql("update auth.sessions set not_after=null")
    before=sql(snapshot)
    sql((here/'close.sql').read_text())
    assert not sql(B+read) and sql(A+read)==a and before==sql(snapshot)
    sql((here/'open.sql').read_text())
    assert sql(B+read)==b and before==sql(snapshot)
    print('PASS PG17 pilot rev4, admission, session, RLS, PT400, race PT409, 500/501 heroes, byte limits, close/reopen')
if __name__=='__main__':launch()
