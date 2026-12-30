"""Run only the reviewed local inventory checks, never GitHub deployment."""
import hashlib, json, shutil, subprocess, sys, tempfile
from pathlib import Path
from privacy import SITE
def check(directory):
    with tempfile.TemporaryDirectory() as temp:
        root=Path(temp)/'bundle'
        shutil.copytree(directory,root,ignore=shutil.ignore_patterns('.git'))
        meta=root/'provenance.json'
        info=json.loads(meta.read_text())
        assert info['sitekey']==SITE and info['captcha']=='turnstile' and info['accounts'] in ('standard','owner-pilot') and info['signup']==(info['accounts']=='standard')
        wf=(root/'.github/workflows/pages.yml').read_text()
        assert wf.count('vars.APPROVED_RELEASE_SHA == github.sha')==2
        script=wf.split('      - name: Verify reviewed inventory\n        run: |\n',1)[1].split('      - uses:',1)[0]
        assert 'sha256sum | diff' in script and 'jq -e' in script
        def verify(ok):
            result=subprocess.run(['bash','-c',script],cwd=root,capture_output=True)
            assert (result.returncode==0)==ok
        verify(True)
        for k,v in [('commit','0'*40),('origin','https://invalid.example'),('signup',not info['signup']),('sitekey','bad'),('captcha','off')]:
            meta.write_text(json.dumps({**info,k:v}))
            verify(False)
        meta.write_text(json.dumps(info))
        app=root/'runtime/profiles/app.mjs'
        old=hashlib.sha256(app.read_bytes()).hexdigest()
        app.write_text(app.read_text().replace(SITE,'changed'))
        verify(False)
        m=root/'runtime.sha256'
        m.write_text(m.read_text().replace(old,hashlib.sha256(app.read_bytes()).hexdigest()))
        meta.write_text(json.dumps({**info,'manifest_sha256':hashlib.sha256(m.read_bytes()).hexdigest()}))
        verify(False)
        print('PASS verified inventory and 7 altered variants rejected')
if __name__=='__main__':check(Path(sys.argv[1]))
