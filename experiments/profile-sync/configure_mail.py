"""Only run against the second, disposable CLI project on the runner."""
from pathlib import Path
import os
assert Path.cwd()==Path(os.environ['RUNNER_TEMP'])/'sandbox'
config=Path('supabase/config.jsonc')
s=config.read_text()
# Two synthetic signups + one recovery, only inside the disposable Mailpit stack.
assert '"email_sent": 2,' in s
s=s.replace('"email_sent": 2,','"email_sent": 3,',1)
email=s.index('"email": {',s.index('"auth": {'))
i=s.index('"enable_confirmations": false',email)
assert i<s.index('"sms": {',email)
templates=Path('supabase/templates')
templates.mkdir(exist_ok=True)
for key,label in [('confirmation','CONFIRM'),('recovery','RECOVER')]:
    (templates/(key+'.html')).write_text('<p>'+label+' {{ .Token }}</p>')
s=s[:i]+s[i:].replace('"enable_confirmations": false','''"enable_confirmations": true,
      "template": {
        "confirmation":{"subject":"Lab confirmation","content_path":"./supabase/templates/confirmation.html"},
        "recovery":{"subject":"Lab recovery","content_path":"./supabase/templates/recovery.html"}
      }''',1)
config.write_text(s)
