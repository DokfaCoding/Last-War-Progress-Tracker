"""Apply the same whole-level semantics to source and filtered pilot HTML."""
import re

def whole(h):
    def replace(a,b):
        nonlocal h
        assert h.count(a)==1,a
        h=h.replace(a,b)
    def sub(pattern,b=''):
        nonlocal h
        h,n=re.subn(pattern,b,h,flags=re.M)
        assert n==1,pattern
    # Preserve valid legacy pairs in old exports until a level changes, never use them.
    sub(r'^function heroXpProgress.*\n')
    sub(r',progress=heroXpProgress\(h\),next=.*?;',';')
    sub(r"(?<=</select></label>)'\+\(next!==null.*", "</div>';")
    replace('!["goal","progress"].includes(field)','field!=="goal"')
    sub(r'^ else\{const max=globalThis.LWInventory.heroXpCost.*\n')
    replace('invested=heroXpProgress(h)??0,n=', 'n=')
    for a in ['h.level+1)-invested','h.level,cap)-invested']:
        replace(a,a.split('-')[0])
    h=h.replace(',heroXpProgress(h)','')
    for a in [';estimated||=need>0&&x.upperBound','next.upperBound=c.upperBound;',',progress:heroXpProgress(h)','a.reason==="progress"?"Vérifier l’XP partielle du héros.":','a.upperBound?"Coût XP maximal : progression partielle non renseignée.":','if(a.kind==="xp"&&a.upperBound&&a.status==="next")','if(a.kind==="xp"&&Object.hasOwn(base,"xp"))actual.xp=null;', 'q("[data-spend-xp]")?.addEventListener("input",refresh);','if(simulate){h.xpProgress=0;h.xpProgressLevel=h.level}',',xpProgress=heroXpProgress(h)','(xpProgress!==null?tile("XP investie",fmt(xpProgress)):"")+','-(heroXpProgress(a)??0)']:
        if 'upperBound&&' in a:
            sub('^ '+re.escape(a)+'.*\\n')
        else: replace(a,'')
    sub('^ .*data-spend-xp value=.*\\n')
    sub(r'if\(a.kind!=="xp"\|\|!split\)return split;const v=q.*?split.actual.xp=n;')
    h=re.sub(r'"(?:XP déjà investie dans le niveau actuel \(facultatif\)|Sans XP partielle[^"]*|Vérifier l’XP partielle du héros.|Coût XP maximal[^"]*)":"[^"]*",','',h)
    assert all(a not in h for a in ['heroXpProgress','upperBound','XP partielle','data-spend-xp'])
    return h
