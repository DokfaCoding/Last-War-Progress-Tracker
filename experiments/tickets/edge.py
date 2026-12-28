"""Local adapter only. db executes one transaction per call, raising on failure."""
import hashlib, json, re, unicodedata, uuid
from datetime import datetime, timezone

HOST = 'dokfa-tracker.github.io'
FIELDS = ('kind','title','description','module','version','device')


def literal(value):
    return "convert_from(decode('%s','hex'),'UTF8')" % value.encode().hex()


def unique(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError
    return result


def validate(raw):
    if type(raw) is not bytes or not 1 <= len(raw) <= 8192:
        raise ValueError
    data = json.loads(raw.decode(), object_pairs_hook=unique)
    if type(data) != dict or set(data)-set(FIELDS)-{'consent'} or data.get('consent') is not True:
        raise ValueError
    values = [data.get(k,'') for k in FIELDS]
    for field, value in zip(FIELDS, values):
        if type(value) != str or any(unicodedata.category(c).startswith('C') and
                                     not (field == 'description' and c == '\n') for c in value):
            raise ValueError
    kind,title,desc,module,version,device = [v.strip() for v in values]
    if kind not in ('bug','idea') or not 3 <= len(title) <= 80 or not 10 <= len(desc) <= 1200:
        raise ValueError
    if module not in ('','VS','OCR','Drone','PWA') or device not in ('','Android','iOS','Desktop'):
        raise ValueError
    if version and not re.fullmatch(r'[0-9]{1,3}(?:\.[0-9]{1,3}){2}',version):
        raise ValueError
    if '@' in title+desc or re.search(r'[{}]|https?://',title+desc,re.I):
        raise ValueError
    return kind,title,desc,module,version,device


def quota(stage, source, period, total, personal):
    # Fixed UTC windows, global row first. An exception rolls back the entire stage.
    sql = ''
    for key, cap in [('all',total),(source,personal)]:
        sql += f"""
        insert into ticket_lab.counters as c(bucket,n,expires)
        values ('{stage}:{key}:'||floor(extract(epoch from now())/{period}),1,now()+interval '2 days')
        on conflict(bucket) do update set n=c.n+1 where c.n<{cap};
        if not found then raise exception 'quota'; end if;
        """
    return 'do $$ begin '+sql+' end $$;'


def receive(db, verify, source, raw, token):
    # source is a trusted, rotating ingress pseudonym; never read it from the body.
    try:
        if not re.fullmatch('[0-9a-f]{64}',source):
            return None
        db(quota('attempt',source,60,30,6))
        values = validate(raw)
        if type(token) != str or not re.fullmatch('[!-~]{1,2048}',token):
            return None
        digest = hashlib.sha256(token.encode()).hexdigest()
        db(quota('verify',source,86400,100,10)+
           f"insert into ticket_lab.spent(digest) values ('{digest}');")
        proof = verify(token)  # server transport injected in tests, no browser verdict
        age = (datetime.now(timezone.utc)-datetime.fromisoformat(proof['challenge_ts'])).total_seconds()
        if (proof.get('success') is not True or proof.get('hostname') != HOST or
                proof.get('action') != 'ticket' or not 0 <= age < 300):
            return None
        ticket = str(uuid.uuid4())
        db(quota('save',source,86400,30,3)+
           'insert into ticket_lab.inbox(id,'+','.join(FIELDS)+') values ('+
           literal(ticket)+'::uuid,'+','.join(map(literal,values))+');')
        return ticket
    except Exception:
        return None


def overview(read):
    return read("""select json_build_array(kind,module,cluster,state,count(*),max(created),(array_agg(id order by created desc))[1])
        from ticket_lab.inbox group by kind,module,cluster,state order by max(created) desc limit 30;""")


def detail(read, ticket):
    return read("select json_build_array(kind,title,description,module,version,device,state) "
                "from ticket_lab.inbox where id='"+str(uuid.UUID(ticket))+"';")
