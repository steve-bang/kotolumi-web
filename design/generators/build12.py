import json
from build import page, ROOT, OUT
def ic(d,s=18,c='currentColor',w=2): return '<svg width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="%s"></path></svg>'%(s,s,c,w,d)
CHK='M5 12l5 5 9-10'; X='M6 6l12 12M18 6L6 18'; SPK='M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11'; SLOW='M12 7v5l3 2M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0'
BTN='display:flex;align-items:center;justify-content:center;height:52px;border-radius:12px;background:#587A62;color:#fff;font-size:16px;font-weight:600;width:100%;box-sizing:border-box'
BTNOFF='display:flex;align-items:center;justify-content:center;height:52px;border-radius:12px;background:#E7E5DD;color:#5F6962;font-size:16px;font-weight:600;width:100%;box-sizing:border-box'
JP="font-family:'Noto Sans JP',sans-serif"
def top(n,t): return '<header style="display:flex;align-items:center;gap:12px"><a href="#" aria-label="Thoát bài" style="width:44px;height:44px;margin-left:-8px;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#5F6962">%s</a><div role="progressbar" aria-valuenow="%d" aria-valuemin="0" aria-valuemax="%d" aria-label="Tiến độ phiên" style="flex:1;height:10px;border-radius:999px;background:#EEF4EE;overflow:hidden"><div style="width:%d%%;height:100%%;background:#789B83"></div></div><span style="font-size:13px;color:#5F6962">%d/%d</span></header>'%(ic(X,20),n,t,n*100//t,n,t)
def prompt(tag,t,sub=''): return '<div><div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#2F4A39">%s</div><h1 style="margin:6px 0 0;font-size:22px;font-weight:600;line-height:1.3">%s</h1>%s</div>'%(tag,t,('<p style="margin:6px 0 0;font-size:14px;color:#5F6962">%s</p>'%sub) if sub else '')
def feed(ok,title,body,btn='Tiếp tục'):
    bg,bd,c,ico=('#EEF4EE','#C9DCCB','#2F4A39',CHK) if ok else ('#F8ECEB','#E3BDBA','#7A2E2A',X)
    return '<div style="margin:0 -16px -16px;padding:16px;background:%s;border-top:1px solid %s;display:flex;flex-direction:column;gap:12px"><div role="status" style="display:flex;gap:10px;align-items:flex-start;color:%s"><span style="flex:0 0 28px;height:28px;border-radius:999px;background:%s;color:#fff;display:flex;align-items:center;justify-content:center">%s</span><div><div style="font-size:16px;font-weight:600">%s</div><div style="font-size:13px;line-height:1.5;margin-top:2px;color:#333D38">%s</div></div></div><a href="#" style="%s">%s</a></div>'%(bg,bd,c,'#587A62' if ok else '#A84C48',ic(ico,16,'#fff',3),title,body,BTN if ok else BTN.replace('#587A62','#A84C48'),btn)
def w(inner): return '<div style="%s"><main style="flex:1;min-height:0;overflow:hidden;padding:16px;display:flex;flex-direction:column;gap:16px">%s</main></div>'%(ROOT,inner)
def mcard(t,st,jp):
    bg,bd,c,op={'idle':('#fff','#D6D4CB','#333D38',1),'sel':('#DCEBDD','#587A62','#2F4A39',1),'done':('#EEF4EE','#C9DCCB','#2F4A39',1)}[st]
    mark=ic(CHK,16,'#2F4A39',3) if st=='done' else ''
    return '<button type="button" aria-pressed="%s" %s style="height:60px;border-radius:14px;border:1.5px solid %s;background:%s;color:%s;font-size:%dpx;font-weight:600;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:8px;%s">%s%s</button>'%('true' if st=='sel' else 'false','disabled' if st=='done' else '',bd,bg,c,26 if jp else 20,JP if jp else '',t,mark)
def match(done):
    L=[('あ','done'),('い','sel' if not done else 'done'),('う','idle' if not done else 'done'),('え','idle' if not done else 'done'),('お','idle' if not done else 'done')]
    R=[('u','idle' if not done else 'done'),('a','done'),('o','idle' if not done else 'done'),('i','idle' if not done else 'done'),('e','idle' if not done else 'done')]
    cols='<div style="display:flex;gap:12px"><div style="flex:1;display:flex;flex-direction:column;gap:10px">'+''.join(mcard(t,s,True) for t,s in L)+'</div><div style="flex:1;display:flex;flex-direction:column;gap:10px">'+''.join(mcard(t,s,False) for t,s in R)+'</div></div>'
    foot=feed(True,'Ghép đúng cả 5 cặp!','Bạn đã nhớ được あいうえお. Làm tốt lắm.') if done else '<div style="flex:1"></div><div aria-disabled="true" style="%s">Kiểm tra</div>'%BTNOFF
    return w(top(4 if not done else 5,12)+prompt('GHÉP CẶP','Ghép chữ với âm đọc','Chạm một chữ, rồi chạm âm đọc tương ứng.')+cols+foot)
def opt(t,st,rom=''):
    bg,bd,c={'idle':('#fff','#D6D4CB','#333D38'),'ok':('#EEF4EE','#587A62','#2F4A39'),'bad':('#F8ECEB','#A84C48','#7A2E2A')}[st]
    mark={'ok':ic(CHK,18,'#2F4A39',3),'bad':ic(X,18,'#A84C48',3),'idle':''}[st]
    return '<button type="button" lang="ja" style="height:96px;border-radius:16px;border:2px solid %s;background:%s;color:%s;font-size:40px;font-weight:600;font-family:inherit;%s;display:flex;align-items:center;justify-content:center;gap:8px">%s%s</button>'%(bd,bg,c,JP,t,mark)
def listen(wrong):
    sp='<div style="display:flex;flex-direction:column;align-items:center;gap:10px"><button type="button" aria-label="Nghe phát âm" style="width:88px;height:88px;border-radius:999px;border:0;background:#587A62;color:#fff;display:flex;align-items:center;justify-content:center">%s</button><a href="#" style="display:flex;align-items:center;gap:6px;min-height:44px;font-size:14px;font-weight:600;color:#2F4A39">%s Nghe chậm</a></div>'%(ic(SPK,36,'#fff'),ic(SLOW,16))
    o=[('し','ok' if wrong else 'idle'),('つ','bad' if wrong else 'idle'),('ん','idle'),('そ','idle')]
    grid='<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'+''.join(opt(t,s) for t,s in o)+'</div>'
    foot=feed(False,'Chưa đúng, không sao!','Đáp án là し (shi). つ đọc là tsu, miệng chặn hơi ở đầu lưỡi. Mình sẽ cho bạn ôn lại hai chữ này.') if wrong else '<div style="flex:1"></div><div aria-disabled="true" style="%s">Kiểm tra</div>'%BTNOFF
    return w(top(7,12)+prompt('NGHE VÀ CHỌN','Bạn nghe thấy chữ nào?')+sp+grid+foot)
def tile(t,on=False,ghost=False):
    return '<button type="button" lang="ja" %s style="min-height:52px;padding:0 18px;border-radius:12px;border:1.5px solid %s;background:%s;color:%s;font-size:20px;font-weight:600;font-family:inherit;%s">%s</button>'%('disabled' if ghost else '','#E7E5DD' if ghost else '#D6D4CB','#F2F1EB' if ghost else '#fff','#B9BEB9' if ghost else '#333D38',JP,t)
def order(ok):
    placed=['わたしは','がくせい','です'] if ok else ['わたしは','がくせい']
    ans='<div aria-label="Câu của bạn" style="min-height:76px;border-radius:16px;background:#fff;border:1.5px dashed %s;padding:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center">%s</div>'%('#587A62' if ok else '#9BBCA5',''.join(tile(t) for t in placed))
    rest=[('わたしは',True),('がくせい',True),('あなた',False),('です',ok)]
    bank='<div style="display:flex;flex-wrap:wrap;gap:8px">'+''.join(tile(t,ghost=g) for t,g in rest)+'</div>'
    hint='<a href="#" style="display:inline-flex;align-items:center;min-height:44px;font-size:14px;font-weight:600;color:#2F4A39;text-decoration:underline">Gợi ý</a>'
    foot=feed(True,'Chính xác!','わたしは がくせい です。 Trợ từ は đánh dấu chủ đề của câu.') if ok else '<div style="flex:1"></div><div aria-disabled="true" style="%s">Kiểm tra</div>'%BTNOFF
    return w(top(9 if not ok else 10,12)+prompt('SẮP XẾP CÂU','Sắp xếp thành câu','Nghĩa: "Tôi là sinh viên."')+ans+bank+(hint if not ok else '')+foot)
files={'MatchMobile':page('Q1 Ghép cặp',match(False)),'MatchDoneMobile':page('Q1 Ghép cặp – đúng',match(True)),'ListenMobile':page('Q2 Nghe rồi chọn',listen(False)),'ListenWrongMobile':page('Q2 Nghe rồi chọn – sai',listen(True)),'OrderMobile':page('Q3 Sắp xếp câu',order(False)),'OrderDoneMobile':page('Q3 Sắp xếp câu – đúng',order(True))}
frame=lambda inner:'<div style="width:390px;height:760px;border:1px solid #E7E5DD;border-radius:24px;overflow:hidden;background:#F7F5EF;position:relative;flex:0 0 auto">'+inner.replace('width:390px;height:844px','width:390px;height:760px')+'</div>'
d='''<div style="background:#EDEBE4;min-height:900px;box-sizing:border-box;padding:40px;font-family:Inter,'Noto Sans JP',system-ui,sans-serif;color:#333D38;display:flex;flex-direction:column;gap:24px"><header><h1 style="margin:0;font-size:26px;font-weight:600">Ba kiểu bài mới – Desktop</h1><p style="margin:6px 0 0;font-size:14px;color:#5F6962;max-width:720px">Trên desktop, bài luyện dùng đúng bố cục một cột này, rộng tối đa 560px, đặt giữa màn hình và ẩn thanh điều hướng để tập trung. Ba khung dưới đây là cùng một nội dung ở kích thước khung đó.</p></header><div style="display:flex;flex-wrap:wrap;gap:24px;justify-content:center">'''+frame(match(False))+frame(listen(True))+frame(order(True))+'</div></div>'
files['QuestionTypesDesktop']=page('Q Ba kiểu bài (Desktop)',d,preview='"$preview":{"width":1280,"height":900}')
for k,v in files.items(): open(OUT+k+'.dc.html','w',encoding='utf-8').write(v)
c=json.load(open(OUT+'canvas.json')); b=c['boards']
y0=18836+120+964+860+120+120
M=[('MatchMobile','Q1 Ghép cặp',0),('MatchDoneMobile','Q1 Ghép cặp – đúng',470),('ListenMobile','Q2 Nghe rồi chọn',940),('ListenWrongMobile','Q2 Nghe rồi chọn – sai',1410),('OrderMobile','Q3 Sắp xếp câu',1880),('OrderDoneMobile','Q3 Sắp xếp câu – đúng',2350)]
for n,t,x in M: b[n+'.dc.html']={"x":x,"y":y0,"w":390,"h":844,"title":t+' – Mobile'}
b['QuestionTypesDesktop.dc.html']={"x":0,"y":y0+964,"w":1280,"h":900,"title":"Q Ba kiểu bài – Desktop","expand":"fill"}
c['notes']['t11']={"kind":"title1","maxW":4000,"text":"Ba kiểu bài mới · ghép cặp, nghe rồi chọn, sắp xếp câu","w":240,"x":0,"y":y0-250}
yc=y0+964+900+120; b['Sidebar.dc.html']['y']=yc; b['BottomNav.dc.html']['y']=yc
for n in files:
    if n+'.dc.html' not in c['order']: c['order'].append(n+'.dc.html')
for k in ['Sidebar.dc.html','BottomNav.dc.html']: c['order'].remove(k); c['order'].append(k)
json.dump(c,open(OUT+'canvas.json','w'),ensure_ascii=False); print('ok',y0)
