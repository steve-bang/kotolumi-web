import json,re
src=open('build17.py',encoding='utf-8').read()
exec(src[:src.index('# R1 hub')].replace('from build import page,ROOT','from build import page,ROOT'))
def plate(jp,hira,rom,col):
    return '<div role="img" aria-label="Biển tên ga %s" style="background:#fff;border:1px solid #D6D4CB;border-radius:12px;overflow:hidden;text-align:center"><div style="height:10px;background:%s"></div><div style="padding:14px 8px 12px"><div lang="ja" style="%s;font-size:14px;color:#5F6962;letter-spacing:.2em">%s</div><div lang="ja" style="%s;font-size:44px;font-weight:700;line-height:1.15">%s</div><div style="font-size:13px;color:#5F6962;margin-top:2px">%s</div></div></div>'%(rom,col,JP,hira,JP,jp,rom)
def station():
    route='<div style="display:flex;align-items:center;gap:6px;font-size:13px;color:#5F6962"><span style="display:flex;flex-direction:column;align-items:center;gap:4px"><span style="width:14px;height:14px;border-radius:999px;background:#587A62"></span><span lang="ja" style="%s">しんじゅく</span></span><span style="flex:1;height:3px;background:#9BBCA5;margin-bottom:20px"></span><span style="display:flex;flex-direction:column;align-items:center;gap:4px"><span style="width:14px;height:14px;border-radius:999px;border:3px solid #587A62;box-sizing:border-box;background:#fff"></span><span>?</span></span><span style="flex:1;height:3px;background:#E7E5DD;margin-bottom:20px"></span><span style="display:flex;flex-direction:column;align-items:center;gap:4px"><span style="width:14px;height:14px;border-radius:999px;background:#D6D4CB"></span><span lang="ja" style="%s">うえの</span></span></div>'%(JP,JP)
    opts=[('東京',0),('新宿',0),('上野',1)]
    o=''.join('<button type="button" role="radio" aria-checked="%s" style="min-height:64px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:14px;border:2px solid %s;background:%s;font-family:inherit;color:#333D38"><span lang="ja" style="%s;font-size:22px;font-weight:700">%s</span></button>'%('true' if s else 'false','#587A62' if s else '#E7E5DD','#EEF4EE' if s else '#fff',JP,t) for t,s in opts)
    return main(top('RealHubMobile.dc.html','Tên ga','Tình huống 2 / 4 · Trên tàu')+tag('NHIỆM VỤ')+'<h2 style="margin:0;font-size:18px;font-weight:600;line-height:1.4">Loa báo ga tiếp theo là <span lang="ja" style="%s">うえの</span>. Biển nào là ga đó?</h2>'%JP+route+'<div role="radiogroup" aria-label="Chọn ga" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">%s</div><div style="background:#F7F1DF;border-radius:14px;padding:12px 14px;font-size:13px;line-height:1.55;color:#4A3F25"><strong>Mẹo:</strong> biển ga luôn ghi Hiragana ở trên chữ Hán. Bạn chỉ cần đọc dòng đó.</div><div style="flex:1"></div><a href="RealStationResultMobile.dc.html" style="%s">Kiểm tra</a>'%(o,B1))
def sres():
    w=[('上野','うえの','Ueno'),('東京','とうきょう','Tokyo'),('新宿','しんじゅく','Shinjuku')]
    cols=['#3E7CB1','#C0504D','#8AA43C']
    li=''.join('<li style="padding:10px 0;%s">%s</li>'%('border-top:1px solid #E7E5DD' if i else '',plate(a,b,c,cols[i])) for i,(a,b,c) in enumerate(w))
    return main('<div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center"><div style="width:64px;height:64px;border-radius:999px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center">%s</div><h1 style="margin:0;font-size:22px;font-weight:700">Đúng rồi, 上野 (うえの)!</h1><p style="margin:0;font-size:14px;color:#5F6962">3 tên ga mới trong sổ từ của bạn</p></div><section aria-label="Tên ga" style="background:#fff;border:1px solid #E7E5DD;border-radius:18px;padding:4px 14px"><ul style="list-style:none;margin:0;padding:0">%s</ul></section><div style="flex:1"></div><a href="RealHubMobile.dc.html" style="%s">Hoàn thành nhóm Tên ga</a>'%(ic(CHK,30,'currentColor',2.4),li,B1))
out={'RealStationMobile':('R5 Tên ga – Mobile',station()),'RealStationResultMobile':('R6 Kết quả Tên ga – Mobile',sres())}
for k,(t,b) in out.items(): open(P+k+'.dc.html','w',encoding='utf-8').write(page(t,b).replace('href="Main.dc.html"','href="HomeMobile.dc.html"'))
for a,b,t in [('RealStationMobile','RealStationDesktop','R5 Tên ga (Desktop)'),('RealStationResultMobile','RealStationResultDesktop','R6 Kết quả Tên ga (Desktop)')]:
    conv(a,b,t,900,None,narrow=560)
    s=open(P+b+'.dc.html',encoding='utf-8').read()
    for m in ['Hub','Station','StationResult']: s=s.replace('Real%sMobile.dc.html'%m,'Real%sDesktop.dc.html'%m)
    open(P+b+'.dc.html','w',encoding='utf-8').write(s)
# hub link to station
for f,suf in [('RealHubMobile','Mobile'),('RealHubDesktop','Desktop')]:
    s=open(P+f+'.dc.html',encoding='utf-8').read()
    s=s.replace('<a href="#" aria-disabled="true"','<a href="RealStation%s.dc.html" aria-disabled="true"'%suf)
    open(P+f+'.dc.html','w',encoding='utf-8').write(s)
c=json.load(open(P+'canvas.json',encoding='utf-8'));B=c['boards']
mb=B['RealResultMobile.dc.html'];md=B['RealResultDesktop.dc.html']
for i,k in enumerate(out):
    B[k+'.dc.html']={'x':mb['x']+470*(i+1),'y':mb['y'],'w':390,'h':844,'title':out[k][0],'is_interactive':True};c['order'].append(k+'.dc.html')
for i,k in enumerate(['RealStationDesktop','RealStationResultDesktop']):
    B[k+'.dc.html']={'x':md['x']+1360*(i+1),'y':md['y'],'w':1280,'h':900,'title':k.replace('Desktop',' – Desktop'),'expand':'fill'};c['order'].append(k+'.dc.html')
bs=list(B.items());print('overlap',[(a,b) for i,(a,p) in enumerate(bs) for b,q in bs[i+1:] if p['x']<q['x']+q['w'] and q['x']<p['x']+p['w'] and p['y']<q['y']+q['h'] and q['y']<p['y']+p['h']])
json.dump(c,open(P+'canvas.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
