import concurrent.futures, json, os, subprocess, sys, uuid
from pathlib import Path
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright
import edge

root = Path(__file__).resolve().parent
sys.path.insert(0,str(root.parents[1]/'ops/isolated/standard'))
import local_pg

sample = dict(kind='bug', title='Synthetic', description='<b>literal</b>', consent=True)


def proof(_):
    return dict(success=True, hostname=edge.HOST, action='ticket',
                challenge_ts=datetime.now(timezone.utc).isoformat())


def exercise(env,cli):
    def sql(query,role='postgres',deny=False):
        result = subprocess.run(['psql','-XAtq','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose'],
            input='set session authorization '+role+';begin;'+query+'commit;',
            env=env,text=True,capture_output=True,timeout=8)
        if deny:
            assert result.returncode and '42501' in result.stderr
        elif result.returncode:
            raise ValueError(result.stderr[:18])
        return result.stdout.strip()

    cli('psql','-Xq','-v','ON_ERROR_STOP=1','-f',root/'schema.sql',stdout=subprocess.DEVNULL)
    def write(q): return sql(q,'ticket_writer')
    def read(q): return sql(q,'ticket_reader')
    def send(source,token=None,body=sample,verify=proof):
        return edge.receive(write,verify,'%064x'%source,json.dumps(body).encode(),
                            uuid.uuid4().hex if token is None else token)

    for raw in [b'{"kind":"bug","kind":"idea"}',b'a'*8193,b'\xff',b'null']+[
            json.dumps(dict(sample,**change)).encode() for change in [
                dict(kind='x'),dict(title='x'*81),dict(description='a'*1201),
                dict(module='other'),dict(version='1'),dict(device=[]),dict(consent=1),
                dict(stock=2),dict(title='a@b'),dict(description='{"data":true}')]]:
        try: edge.validate(raw)
        except ValueError: continue
        raise AssertionError
    for i,bad in enumerate([dict(success=False),dict(hostname='other.invalid'),
                  dict(action='login'),dict(challenge_ts='2000-01-01T00:00:00Z')]):
        assert not send(i,verify=lambda t:dict(proof(t),**bad))
    assert not send(5,'') and not send(6,verify=lambda _:1/0)
    assert sql('select count(*) from ticket_lab.inbox;')=='0'
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        same = list(pool.map(lambda i: send(10+i,'same-test-token'),range(8)))
        limited = list(pool.map(lambda i: send(30),range(6)))
        assert sum(map(bool,same))==1 and sum(map(bool,limited))==3
        assert not send(31,'same-test-token')
        list(pool.map(lambda i:send(32,body={}),range(9)))
    assert int(sql("select max(n) from ticket_lab.counters where bucket like 'attempt:all:%';"))<=30
    for role in ('anon','authenticated'):
        for table in ('inbox','counters','spent'):
            for op in ('select * from {}','insert into {} default values','delete from {}'):
                sql(op.format('ticket_lab.'+table)+';',role,True)
    sql('select * from ticket_lab.inbox;','ticket_writer',True)
    sql("update ticket_lab.inbox set state='verified';",'ticket_reader',True)
    assert json.loads(edge.overview(read))[4]==4
    assert json.loads(edge.detail(read,next(filter(bool,same))))[2]==sample['description']
    assert sql('select count(*) from ticket_lab.inbox;')=='4'
    print('PASS PG17 private ACL, invalid inputs/proofs, 1/8 replay, 3/6 quota, precheck, grouping')
    sql('truncate ticket_lab.counters;')  # disposable first test window only
    attempt = edge.quota('probe','synthetic',86400,5,2)
    def check(_):
        try:
            write(attempt)
            return True
        except ValueError as err:
            assert 'P0001' in str(err)
            return False
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        assert sum(pool.map(check,range(8)))==2
    browser(send, json.loads(edge.detail(read,next(filter(bool,same))))[2])
    assert sql('select count(*) from ticket_lab.inbox;')=='10'


def browser(send, literal):
    runtime = Path(os.environ['RUNTIME']).resolve()
    origin = 'https://dokfa-tracker.github.io/'
    calls = []
    def submit(data):
        calls.append(data)
        assert set(data)==set(edge.FIELDS)|{'consent'}
        return send(100+len(calls),body=data)
    def route(r):
        if not r.request.url.startswith(origin) or r.request.method!='GET':
            return r.abort()
        name = r.request.url[len(origin):].split('?')[0] or 'index.html'
        path = (runtime/name).resolve()
        if name=='tickets.js': return r.fulfill(content_type='text/javascript',body=(root/'form.js').read_text().replace('127.0.0.1','dokfa-tracker.github.io'))
        if not path.is_relative_to(runtime) or not path.is_file(): return r.abort()
        if name=='index.html':
            return r.fulfill(content_type='text/html',body=path.read_text().replace(
                '</body>','<script src="/tickets.js"></script></body>'))
        r.fulfill(path=path)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'])
        c = b.new_context(viewport=dict(width=360,height=780),is_mobile=True,service_workers='block')
        c.route('**/*',route)
        t = c.new_page()
        t.set_default_timeout(3500)

        t.goto(origin)
        def click(selector): t.locator(selector).first.evaluate('b=>b.click()')
        click('#setupGuest')
        click('#setupSkip')
        if t.query_selector('#setupHome'): click('#setupHome')
        t.reload()
        def backup():
            with t.expect_download() as f: t.evaluate("download()")
            return json.loads(f.value.path().read_text())
        before = backup()
        labels = set()
        for i,lang in enumerate(['en','es','pt-BR','it','de','fr']):
            click('#languageToggle')
            click('[data-language="'+lang+'"]')
            click('[data-open-contact]')
            box = t.locator('#ticketLab')
            if not box.evaluate('d=>d.open'): box.locator('summary').click()
            labels.add(box.locator('summary').inner_text())
            assert t.eval_on_selector('#contactDialog','d=>d.scrollWidth<=d.clientWidth+1')
            if i%2: box.locator('[value=idea]').check()
            box.locator('[name=title]').fill(sample['title'])
            box.locator('textarea').fill(sample['description'])
            btn = box.locator('button')
            btn.click()
            assert len(calls)==i
            box.locator('[name=consent]').check()
            c.set_offline(True)
            btn.click()
            assert len(calls)==i and box.locator('output').inner_text()
            c.set_offline(False)
            if not i:
                btn.click()
                assert not calls and box.locator('textarea').input_value()
                t.expose_function('ticketLabSubmit',submit)
            btn.click()
            t.wait_for_function("()=>!document.querySelector('#ticketLab button').disabled")
            assert uuid.UUID(box.locator('output').inner_text().split()[-1]).version==4
            assert not box.locator('textarea').input_value()
            t.eval_on_selector('#contactDialog','d=>d.close()')
        assert len(labels)==6 and backup()==before
        # Isolated triage rendering, without access to the application context.
        reader = b.new_page()
        reader.evaluate("(s)=>{document.body.textContent=s}",literal)
        assert reader.inner_text('body')==literal and not reader.locator('b').count()
        b.close()
        print('PASS Chromium Contact 360px, 6 languages, consent, offline, missing transport, receipts, JSON')


if __name__=='__main__':
    local_pg.exercise = exercise
    local_pg.launch()
