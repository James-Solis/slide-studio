import json,sys,subprocess,re
from pptx import Presentation
n=sys.argv[1];J=json.load(open(f'ex/{n}.json'))
for k in 'st':
    subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir','ex',f'ex/{n}-{k}.pptx'],capture_output=True,timeout=80)
    html=subprocess.run(['pdftotext','-bbox-layout',f'ex/{n}-{k}.pdf','-'],capture_output=True,text=True).stdout
    bad=0;mis=0
    for i,pg in enumerate(html.split('<page ')[1:]):
        L=[(float(a),float(b),float(c),float(d),' '.join(re.findall(r'>([^<]+)</word>',body))) for a,b,c,d,body in re.findall(r'<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</line>',pg,re.S)]
        title,fit,sub=J['slides'][i];head=[l for l in L if l[1]<130 and l[3]-l[1]>18 and l[4] and (title.startswith(l[4][:12]) or l[4][:18] in title)]
        rest=[l for l in L if l not in head];end=max(l[3] for l in head);nxt=min(l[1] for l in rest)
        big=[t for t in J['prev'][i] if t['pt']>=17.9];right=max(l[2] for l in head)
        c=nxt<end-3.5 or right>960;m=len(head)!=len(big);bad+=c;mis+=m
        if c or m:print(f"  {k} slide {i+1} {fit:6} sub={bool(sub)!s:5} preview {len(big)} line(s) {big[0]['pt']}pt | export {len(head)} line(s), title ends {end:.0f}, next starts {nxt:.0f}, right edge {right:.0f}{'  COLLIDES/OFF SLIDE' if c else ''}")
    print(n,{'s':'shapes','t':'table'}[k],'collisions or off-slide:',bad,'| line count differs from preview:',mis)
