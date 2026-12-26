"""Only run against the second, disposable CLI project on the runner."""
from pathlib import Path
import os
assert Path.cwd()==Path(os.environ['RUNNER_TEMP'])/'sandbox'
config=Path('supabase/config.jsonc')
s=config.read_text()
# Two synthetic signups + two recoveries + one invitation, only inside the disposable Mailpit stack.
assert '"email_sent": 2,' in s
s=s.replace('"email_sent": 2,','"email_sent": 5,',1)
email=s.index('"email": {',s.index('"auth": {'))
i=s.index('"enable_confirmations": false',email)
assert i<s.index('"sms": {',email)
assert '"otp_expiry": 3600' in s[email:s.index('"sms": {',email)]
s=s[:email]+s[email:].replace('"otp_expiry": 3600','"otp_expiry": 60',1)
templates=Path('supabase/templates')
templates.mkdir(exist_ok=True)
for key in ['confirmation','recovery','invite']:
    html=(Path(__file__).parent/'emails'/(key+'.html')).read_text()
    assert html.count('{{')==1 and '{{ .Token }}' in html and 'href' not in html
    (templates/(key+'.html')).write_text(html)
s=s[:i]+s[i:].replace('"enable_confirmations": false','''"enable_confirmations": true,
      "template": {
        "invite":{"subject":"Lab invite","content_path":"./supabase/templates/invite.html"},
        "confirmation":{"subject":"Lab confirmation","content_path":"./supabase/templates/confirmation.html"},
        "recovery":{"subject":"Lab recovery","content_path":"./supabase/templates/recovery.html"}
      }''',1)
config.write_text(s)
