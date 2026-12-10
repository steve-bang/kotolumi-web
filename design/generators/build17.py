import json,re
from build import page,ROOT
src=open('build15.py',encoding='utf-8').read()
exec(src[:src.index('items=[')])
P='/home/claude/nj/project/'
def ic(d,s=18,c='currentColor',w=2): return '<svg width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="%s"></path></svg>'%(s,s,c,w,d)
BACK='M15 5l-7 7 7 7';CHK='M5 12l5 5 9-10';LOCK='M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z';SPK='M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6';ARROW='M5 12h14M13 6l6 6-6 6'
B1='display:flex;align-items:center;justify-content:center;height:52px;border-radius:12px;background:#587A62;color:#fff;font-size:16px;font-weight:600;box-sizing:border-box;text-decoration:none;width:100%'
B2='display:flex;align-items:center;justify-content:center;height:52px;border-radius:12px;background:#fff;color:#333D38;border:1.5px solid #D6D4CB;font-size:15px;font-weight:600;box-sizing:border-box;text-decoration:none;width:100%'
JP="font-family:'Noto Sans JP',sans-serif"
def top(href,t,s=''):
    return '<header style="display:flex;align-items:center;gap:8px"><a href="%s" aria-label="Quay lại" style="width:44px;height:44px;margin-left:-8px;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#333D38">%s</a><div><h1 style="margin:0;font-size:20px;font-weight:600">%s</h1>%s</div></header>'%(href,ic(BACK,20),t,('<div style="font-size:12px;color:#5F6962;margin-top:2px">%s</div>'%s) if s else '')
def tag(t): return '<div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">%s</div>'%t
def main(inner): return '<div style="%s"><main style="flex:1;min-height:0;overflow:hidden;padding:12px 16px 16px;display:flex;flex-direction:column;gap:14px">%s</main></div>'%(ROOT,inner)
def word(jp,rd,vn,on=False):
    return '<button type="button" aria-pressed="%s" style="display:flex;align-items:center;gap:12px;width:100%%;text-align:left;box-sizing:border-box;min-height:64px;padding:10px 14px;border-radius:14px;border:2px solid %s;background:%s;font-family:inherit;color:#333D38"><span lang="ja" style="%s;font-size:26px;font-weight:700;min-width:84px">%s</span><span style="flex:1"><span style="display:block;font-size:13px;color:#5F6962">%s</span><span style="display:block;font-size:15px;font-weight:600;margin-top:1px">%s</span></span></button>'%('true' if on else 'false','#587A62' if on else '#E7E5DD','#EEF4EE' if on else '#fff',JP,jp,rd if on else 'Chạm để xem cách đọc',vn if on else '???')
# R1 hub
def hub():
    cats=[('Biển hiệu','Cửa ra, lối vào, nhà vệ sinh','5 tình huống','2 / 5','#DCEBDD','出',40,False),('Thực đơn','Ramen, cà ri, đồ uống','4 tình huống','0 / 4','#F7F1DF','麺',0,False),('Tên ga','Tokyo, Shinjuku, Ueno','4 tình huống','Mở sau Phase 3','#F8ECEE','駅',0,True)]
    li=''.join('<li><a href="%s" aria-disabled="%s" style="display:flex;gap:14px;align-items:center;padding:14px;border-radius:18px;background:#fff;border:1px solid #E7E5DD;color:#333D38;opacity:%s"><span lang="ja" aria-hidden="true" style="flex:0 0 56px;height:56px;border-radius:16px;background:%s;display:flex;align-items:center;justify-content:center;%s;font-size:26px;font-weight:700;color:#2F4A39">%s</span><span style="flex:1;min-width:0"><span style="display:block;font-size:16px;font-weight:600">%s</span><span style="display:block;margin-top:2px;font-size:13px;color:#5F6962">%s</span><span style="display:block;margin-top:8px;height:6px;border-radius:999px;background:#E7E5DD;overflow:hidden"><span style="display:block;width:%d%%;height:100%%;background:#789B83"></span></span></span><span style="font-size:12px;color:#5F6962;text-align:right;max-width:84px">%s</span>%s</a></li>'%('RealSignMobile.dc.html' if n=='Biển hiệu' else ('RealMenuMobile.dc.html' if n=='Thực đơn' else '#'),'true' if lk else 'false','.6' if lk else '1',bg,JP,g,n,d,pr,st,ic(LOCK,16,'#5F6962') if lk else '') for n,d,c,st,bg,g,pr,lk in [(a,b,c_,d_,e,f,g_,h) for a,b,c_,d_,e,f,g_,h in cats])
    return main('<header><h1 style="margin:0;font-size:24px;font-weight:600">Nhật Bản đời thường</h1><p style="margin:6px 0 0;font-size:14px;line-height:1.55;color:#5F6962">Đọc những thứ bạn sẽ gặp thật khi đi Nhật. Chỉ cần Hiragana là bắt đầu được.</p></header><ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px">%s</ul><section aria-label="Từ đã gặp" style="background:#EEF4EE;border-radius:18px;padding:14px 16px;font-size:14px;line-height:1.55"><strong>Bạn đã gặp 6 từ ngoài đời.</strong> Các từ này tự vào hàng ôn tập để nhớ lâu.</section>'%li)
# R2 sign scene
def sign():
    sign_='<div role="img" aria-label="Biển báo xanh lá có chữ 出口 và mũi tên" style="background:#2E6B4D;border-radius:16px;padding:22px 20px;display:flex;align-items:center;justify-content:center;gap:18px;color:#fff;box-shadow:inset 0 0 0 4px #fff3"><span lang="ja" style="%s;font-size:64px;font-weight:700;letter-spacing:.04em">出口</span>%s</div>'%(JP,ic(ARROW,44,'#fff',2.4))
    return main(top('RealHubMobile.dc.html','Biển hiệu','Tình huống 1 / 5 · Ở ga tàu')+tag('BẠN ĐANG ĐỨNG Ở GA')+'<h2 style="margin:0;font-size:18px;font-weight:600;line-height:1.4">Bạn đang tìm cửa ra. Biển nào chỉ đường?</h2>'+sign_+'<div style="display:flex;flex-direction:column;gap:10px">'+word('出口','でぐち · degu-chi','Cửa ra',True)+word('入口','いりぐち','Lối vào')+'</div><div style="background:#F7F1DF;border-radius:14px;padding:12px 14px;font-size:13px;line-height:1.55;color:#4A3F25"><strong>Mẹo nhớ:</strong> 口 giống cái miệng, chỗ để đi ra hoặc đi vào. 出 là ra, 入 là vào.</div><div style="flex:1"></div><a href="RealMenuMobile.dc.html" style="%s">Đã hiểu, tiếp tục</a>'%B1)
# R3 menu scene
def menu():
    rows=[('ラーメン','ramen','¥850'),('うどん','udon','¥700'),('カレー','cà ri','¥900'),('みず','nước','Miễn phí')]
    r=''.join('<div style="display:flex;justify-content:space-between;align-items:baseline;padding:8px 0;%s"><span lang="ja" style="%s;font-size:22px;font-weight:600">%s</span><span style="font-size:14px;color:#5F6962">%s</span></div>'%('border-top:1px dashed #D6D4CB' if i else '',JP,a,c) for i,(a,b,c) in enumerate(rows))
    menu_='<div role="img" aria-label="Thực đơn" style="background:#FBF6EA;border:1px solid #E8D7A8;border-radius:16px;padding:12px 18px"><div lang="ja" style="%s;font-size:12px;letter-spacing:.2em;color:#7A4E10;text-align:center;padding-bottom:6px">お品書き</div>%s</div>'%(JP,r)
    opts=[('ラーメン',1),('うどん',0),('カレー',0)]
    o=''.join('<button type="button" role="radio" aria-checked="%s" style="min-height:56px;display:flex;align-items:center;justify-content:center;border-radius:14px;border:2px solid %s;background:%s;font-family:inherit;%s;font-size:20px;font-weight:600;color:#333D38"><span lang="ja">%s</span></button>'%('true' if s else 'false','#587A62' if s else '#E7E5DD','#EEF4EE' if s else '#fff',JP,t) for t,s in opts)
    return main(top('RealSignMobile.dc.html','Thực đơn','Tình huống 1 / 4 · Quán mì')+tag('NHIỆM VỤ')+'<h2 style="margin:0;font-size:18px;font-weight:600;line-height:1.4">Bạn muốn gọi món mì nước có sợi nhỏ, giá 850 yên. Chọn món nào?</h2>'+menu_+'<div role="radiogroup" aria-label="Chọn món" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">%s</div><div style="flex:1"></div><a href="RealResultMobile.dc.html" style="%s">Kiểm tra</a>'%(o,B1))
# R4 result
def result():
    w=[('出口','でぐち','Cửa ra'),('入口','いりぐち','Lối vào'),('ラーメン','ラーメン','Mì ramen'),('みず','みず','Nước')]
    li=''.join('<li style="display:flex;align-items:center;gap:12px;padding:12px 0;%s"><span lang="ja" style="%s;font-size:22px;font-weight:700;min-width:84px">%s</span><span style="flex:1;font-size:14px;color:#5F6962">%s · <span style="color:#333D38;font-weight:600">%s</span></span></li>'%('border-top:1px solid #E7E5DD' if i else '',JP,a,b,c) for i,(a,b,c) in enumerate(w))
    return main('<div style="flex:1"></div><div style="display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center"><div style="width:72px;height:72px;border-radius:999px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center">%s</div><h1 style="margin:0;font-size:24px;font-weight:700">Đúng rồi, ラーメン!</h1><p style="margin:0;font-size:14px;line-height:1.6;color:#5F6962;max-width:320px">Bạn vừa đọc được 4 từ mà du khách hay gặp ở Nhật.</p></div><section aria-label="Từ mới" style="background:#fff;border:1px solid #E7E5DD;border-radius:18px;padding:4px 16px"><ul style="list-style:none;margin:0;padding:0">%s</ul></section><p style="margin:0;font-size:13px;line-height:1.55;color:#5F6962;text-align:center">4 từ đã vào hàng ôn tập, sẽ nhắc lại đúng lúc.</p><div style="flex:1"></div><a href="RealHubMobile.dc.html" style="%s">Sang tình huống tiếp theo</a><a href="Main.dc.html" style="%s">Về trang chủ</a>'%(ic(CHK,34,'currentColor',2.4),li,B1,B2))
out={'RealHubMobile':('R1 Nhật Bản đời thường – Mobile',hub()),'RealSignMobile':('R2 Biển hiệu – Mobile',sign()),'RealMenuMobile':('R3 Thực đơn – Mobile',menu()),'RealResultMobile':('R4 Kết quả tình huống – Mobile',result())}
for k,(t,b) in out.items(): open(P+k+'.dc.html','w',encoding='utf-8').write(page(t,b))
# fix hrefs for HomeMobile
for k in out:
    s=open(P+k+'.dc.html',encoding='utf-8').read().replace('href="Main.dc.html"','href="HomeMobile.dc.html"'); open(P+k+'.dc.html','w',encoding='utf-8').write(s)
# desktop
for a,b,t,h,sb in [('RealHubMobile','RealHubDesktop','R1 Nhật Bản đời thường (Desktop)',900,'practice'),('RealSignMobile','RealSignDesktop','R2 Biển hiệu (Desktop)',900,None),('RealMenuMobile','RealMenuDesktop','R3 Thực đơn (Desktop)',900,None),('RealResultMobile','RealResultDesktop','R4 Kết quả tình huống (Desktop)',900,None)]:
    conv(a,b,t,h,sb,narrow=640 if sb else 560)
    s=open(P+b+'.dc.html',encoding='utf-8').read()
    s=re.sub(r'<dc-import name="BottomNav"[^>]*></dc-import>','',s)
    for m in ['Hub','Sign','Menu','Result']: s=s.replace('Real%sMobile.dc.html'%m,'Real%sDesktop.dc.html'%m)
    s=s.replace('HomeMobile.dc.html','Main.dc.html')
    open(P+b+'.dc.html','w',encoding='utf-8').write(s)
c=json.load(open(P+'canvas.json',encoding='utf-8'));B=c['boards']
y=max(v['y']+v['h'] for v in B.values())+120;x=0
for k in out: B[k+'.dc.html']={'x':x,'y':y,'w':390,'h':844,'title':out[k][0],'is_interactive':True};c['order'].append(k+'.dc.html');x+=470
y+=964;x=0
for k in ['RealHubDesktop','RealSignDesktop','RealMenuDesktop','RealResultDesktop']:
    B[k+'.dc.html']={'x':x,'y':y,'w':1280,'h':900,'title':k.replace('Desktop',' – Desktop'),'expand':'fill'};c['order'].append(k+'.dc.html');x+=1360
bs=list(B.items());print('overlap',[(a,b) for i,(a,p) in enumerate(bs) for b,q in bs[i+1:] if p['x']<q['x']+q['w'] and q['x']<p['x']+p['w'] and p['y']<q['y']+q['h'] and q['y']<p['y']+p['h']])
json.dump(c,open(P+'canvas.json','w',encoding='utf-8'),ensure_ascii=False,indent=1);print(len(B))
