"""Read dated, matched CDCP member and claim tables, plus separate reference series."""
from datetime import datetime
import re
from bs4 import BeautifulSoup
if __package__:
    from .editions import CFG, read, publish, check, hashof
else:
    from editions import CFG, read, publish, check, hashof

def number(text):
    check(re.fullmatch(r'(?:\d{1,3}(?:,\d{3})+|\d+)',text),'invalid count '+text)
    return int(text.replace(',',''))

def parse(raw,cfg=CFG):
    page=BeautifulSoup(raw,'html.parser',from_encoding='utf-8')
    for tag in page.select('sup'):
        tag.decompose()
    text=lambda t:' '.join(t.get_text(' ',strip=True).replace('\u200b','').split())
    stamp=re.search(r'valid as of:\s*(\w+ \d+, \d{4})',text(page))
    check(stamp,'CDCP reference date missing')
    asof=datetime.strptime(stamp[1],'%B %d, %Y').date()
    periods={}
    providers={}
    ever={}
    for t in page.select('main table'):
        rows=[[text(x) for x in r.select('th,td')] for r in t.select('tr')]
        caption=text(t.caption or t.find_parent('details').summary)
        if 'oral health providers' in caption:
            check(not providers and rows[1]==['Dentists and dental specialists','Denturist','Independently practicing hygienist'],'provider columns changed')
            for k,*vals in rows[2:]:
                key='Canada' if k=='Total' else k
                check(key not in providers and len(vals)==4,'provider schema')
                providers[key]=[v if v in ('<10','N/A') else number(v) for v in vals]
            continue
        year=re.search(r'benefit period (\d{4}) to (\d{4})',caption)
        check(year and int(year[1])+1==int(year[2]),'CDCP period missing')
        measure={'Number of enrolled members':'members',
                 'Number of enrolled members with an approved claim':'used',
                 'Number of approved applicants':'applicants'}[rows[0][1]]
        axis='ages' if rows[0][0]=='Age group' else 'regions'
        scope=periods.setdefault(year[1],{}).setdefault(axis,{})
        check(measure not in scope,'duplicate CDCP table')
        nums={}
        for name,v in rows[1:]:
            if name=="65 and over":name="65 and older"
            v=number(v)
            if name=='Total number since the launch of the CDCP':
                check(ever.setdefault(measure,v)==v,'lifetime totals differ')
                continue
            if name.startswith('Total number'):
                check(name.endswith(year[0]),'wrong benefit year')
                name='Canada'
            check(name not in nums,'duplicate row')
            nums[name]=v
        check(set(nums)==set(cfg[axis]+['Canada']),'member geography or age changed')
        check(nums['Canada']>0 and sum(nums.values())==2*nums['Canada'],'national totals mismatch')
        scope[measure]=nums
    regions=['Canada']+cfg['regions']
    check(set(providers)==set(regions) and set(ever)=={'members','used'} and ever['members']>=ever['used'],'reference series missing')
    eligible=[]
    for y,metrics in periods.items():
        if 'members' not in metrics['regions']:
            continue
        for axis in ('regions','ages'):
            block=metrics[axis]
            for name,v in block['members'].items():
                check(v>=block['used'][name] and v>0,'invalid claim denominator')
            for key in ('members','used'):
                check(metrics['regions'][key]['Canada']==block[key]['Canada'],'age totals differ')
        eligible.append(y)
    check(len(eligible)>=2 and int(max(eligible)) in (asof.year-1,asof.year),'matched periods missing')
    return dict(asof=asof.isoformat(),regions=regions,ages=cfg['ages'],periods=periods,providers=providers,
                ever=ever,matched=sorted(eligible),source=cfg['source'])

def main():
    raw=read(CFG['source'])
    publish(parse(raw),{'health_canada':hashof(raw)},CFG['shortcuts'])

if __name__=='__main__':
    main()
