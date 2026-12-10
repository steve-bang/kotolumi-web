import json
from build import page, ROOT, OUT
def ic(d,s=18,c='currentColor',w=2): return '<svg width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="%s"></path></svg>'%(s,s,c,w,d)
CHK='M5 12l5 5 9-10'; LOCK='M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z'; X='M6 6l12 12M18 6L6 18'; BELL='M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0'
BTN='display:flex;align-items:center;justify-content:center;height:52px;border-radius:12px;background:#587A62;color:#fff;font-size:16px;font-weight:600;border:0;width:100%;font-family:inherit'
BTN2='display:flex;align-items:center;justify-content:center;height:48px;border-radius:12px;background:#fff;color:#333D38;border:1px solid #E7E5DD;font-size:15px;font-weight:600;width:100%;font-family:inherit'
def pill(t,bg,c): return '<span style="font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:%s;color:%s;white-space:nowrap">%s</span>'%(bg,c,t)
files={}
# ---------- E1 Can-do journey ----------
kana=''.join('<button type="button" aria-label="Nghe %s" lang="ja" style="width:52px;height:52px;border-radius:14px;border:1px solid #C9DCCB;background:#fff;font-family:\'Noto Sans JP\',sans-serif;font-size:26px;font-weight:600;color:#2F4A39">%s</button>'%(k,k) for k in 'あいうえお')
def row(done,title,sub,badge=None):
    circ=('#587A62','#fff',CHK) if done=='y' else (('#DCEBDD','#2F4A39','M12 6v6l4 2') if done=='n' else ('#F2F1EB','#5F6962',LOCK))
    return '<div style="display:flex;gap:12px;align-items:center;padding:12px 0;border-top:1px solid #E7E5DD;min-height:56px"><span style="flex:0 0 32px;height:32px;border-radius:999px;background:%s;color:%s;display:flex;align-items:center;justify-content:center">%s</span><div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:600;line-height:1.35">%s</div><div style="font-size:12px;color:#5F6962;margin-top:2px">%s</div></div></div>'%(circ[0],circ[1],ic(circ[2],16,'currentColor',2.2),title,sub)
b1='''<div style="%s"><main style="flex:1;min-height:0;overflow:hidden;padding:16px;display:flex;flex-direction:column;gap:14px">
<header><h1 style="margin:0;font-size:22px;font-weight:600">Bạn đã làm được gì</h1><p style="margin:4px 0 0;font-size:13px;color:#5F6962">Mỗi bài học là một việc bạn làm được ngoài đời</p></header>
<section aria-label="Chữ đã đọc được" style="background:#EEF4EE;border:1px solid #C9DCCB;border-radius:20px;padding:16px">
 <div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#2F4A39">BẠN ĐÃ ĐỌC ĐƯỢC</div>
 <div style="display:flex;gap:8px;margin-top:10px">%s</div>
 <p style="margin:12px 0 0;font-size:13px;line-height:1.5;color:#333D38">Và <strong>5 từ thật</strong>: <span lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-weight:600">あい · いえ · うえ · あお · いいえ</span></p>
 <div style="margin-top:10px;display:flex;align-items:center;gap:8px;font-size:12px;color:#2F4A39">%s Nhớ chắc: 92%% (kiểm tra lại sau 3 ngày)</div>
</section>
<section aria-label="Cột mốc" style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:4px 16px 8px"><h2 style="margin:12px 0 4px;font-size:15px;font-weight:600">Cột mốc của bạn</h2>%s%s%s%s</section>
<section aria-label="Ước tính" style="background:#F7F1DF;border:1px solid #E8D7A8;border-radius:16px;padding:12px 16px;font-size:13px;line-height:1.5;color:#4A3F25">Với 15 phút mỗi ngày, bạn sẽ đọc hết Hiragana sau khoảng <strong>5 tuần</strong>.</section>
</main><dc-import name="BottomNav" active="journey" hint-size="390px,72px"></dc-import></div>'''%(ROOT,kana,ic(CHK,14,'#2F4A39',2.4),
 row('y','Đọc 5 nguyên âm あいうえお','Hoàn thành · 3 ngày trước'),
 row('y','Đọc 5 từ thật đầu tiên','Chào hỏi: いいえ = không'),
 row('n','Đọc hàng か (か・き・く・け・こ)','Đang học · 40%'),
 row('l','Đọc hết Hiragana','Còn 28 bài · mở khóa Phase 2'))
files['JourneyCanDoMobile']=page('Hành trình – Bạn đã làm được gì',b1)
# ---------- E2 Comeback ----------
b2='''<div style="%s"><main style="flex:1;min-height:0;overflow:hidden;padding:24px 16px 16px;display:flex;flex-direction:column;gap:16px">
<div style="display:flex;justify-content:flex-end"><a href="#" aria-label="Đóng" style="width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#5F6962">%s</a></div>
<header><div lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-size:32px;font-weight:700;color:#2F4A39">おかえり</div><h1 style="margin:6px 0 0;font-size:24px;font-weight:600;line-height:1.3">Chào mừng bạn quay lại!</h1><p style="margin:8px 0 0;font-size:15px;line-height:1.6;color:#5F6962">Bạn nghỉ 5 ngày. Không sao cả, lộ trình vẫn giữ nguyên, không bài nào bị mất.</p></header>
<section aria-label="Đã giữ cho bạn" style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:16px;display:flex;flex-direction:column;gap:12px">
 <div style="display:flex;gap:12px;align-items:center"><span style="flex:0 0 36px;height:36px;border-radius:12px;background:#F7F1DF;color:#5E4818;display:flex;align-items:center;justify-content:center">%s</span><div style="font-size:14px;line-height:1.45"><strong>Chuỗi 7 ngày vẫn còn.</strong><br><span style="color:#5F6962">Bảo vệ chuỗi đã dùng 1 lần (còn 1 lần tháng này).</span></div></div>
 <div style="display:flex;gap:12px;align-items:center"><span style="flex:0 0 36px;height:36px;border-radius:12px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center">%s</span><div style="font-size:14px;line-height:1.45"><strong>5 chữ cần nhớ lại nhẹ nhàng.</strong><br><span style="color:#5F6962">Khởi động 3 phút là đủ để bắt nhịp.</span></div></div>
</section>
<div style="flex:1"></div>
<a href="#" style="%s">Khởi động 3 phút</a>
<a href="#" style="%s">Tiếp tục Unit 03 · Hàng K và S</a>
</main></div>'''%(ROOT,ic(X,20),ic('M12 3s5 4 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 1-5 1-8z',18),ic('M21 12a9 9 0 1 1-3-6.7M21 4v5h-5',18),BTN,BTN2)
files['ComebackMobile']=page('Quay lại sau thời gian nghỉ',b2)
# ---------- E3 Weekly recap ----------
b3='''<div style="%s"><main style="flex:1;min-height:0;overflow:hidden;padding:16px;display:flex;flex-direction:column;gap:14px">
<header style="display:flex;justify-content:space-between;align-items:flex-start"><div><div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#5F6962">TỔNG KẾT TUẦN · 1–7/12</div><h1 style="margin:4px 0 0;font-size:22px;font-weight:600">Một tuần rất đều!</h1></div><a href="#" aria-label="Đóng" style="width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#5F6962;margin:-8px -8px 0 0">%s</a></header>
<section aria-label="Số ngày học" style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:16px"><div style="display:flex;justify-content:space-between;align-items:baseline"><div><span style="font-size:32px;font-weight:700">5</span><span style="font-size:14px;color:#5F6962"> / 7 ngày</span></div><span style="font-size:13px;color:#5F6962">84 phút học</span></div>
 <div style="display:flex;gap:8px;align-items:flex-end;height:84px;margin-top:10px"><sc-for list="{{days}}" as="d" hint-placeholder-count="7"><div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;justify-content:flex-end;height:100%%"><div style="width:100%%;height:{{d.h}}px;border-radius:8px;background:{{d.c}}"></div><span style="font-size:11px;color:#5F6962">{{d.n}}</span></div></sc-for></div></section>
<div style="display:flex;gap:10px"><div style="flex:1;background:#EEF4EE;border-radius:16px;padding:12px"><div style="font-size:24px;font-weight:700">18</div><div style="font-size:12px;color:#2F4A39">từ mới</div></div><div style="flex:1;background:#EEF4EE;border-radius:16px;padding:12px"><div style="font-size:24px;font-weight:700">88%%</div><div style="font-size:12px;color:#2F4A39">trả lời đúng</div></div><div style="flex:1;background:#F7F1DF;border-radius:16px;padding:12px"><div style="font-size:24px;font-weight:700">+240</div><div style="font-size:12px;color:#4A3F25">XP</div></div></div>
<section aria-label="Điểm sáng" style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:14px 16px;display:flex;flex-direction:column;gap:10px">
 <div style="font-size:14px;line-height:1.5"><strong style="color:#2F4A39">Điểm sáng:</strong> bạn đã thuộc chắc hàng あ.</div>
 <div style="font-size:14px;line-height:1.5"><strong style="color:#8A5A12">Cần chú ý:</strong> <span lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-weight:600">し</span> và <span lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-weight:600">つ</span> hay bị nhầm.</div></section>
<section aria-label="Mục tiêu tuần sau" style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:14px 16px;display:flex;align-items:center;gap:12px"><div style="flex:1"><div style="font-size:12px;color:#5F6962">Mục tiêu tuần sau</div><div style="font-size:15px;font-weight:600;margin-top:2px">5 ngày · 15 phút mỗi ngày</div></div><a href="#" style="font-size:14px;font-weight:600;color:#2F4A39;min-height:44px;display:flex;align-items:center;padding:0 4px">Đổi</a></section>
<div style="flex:1"></div><a href="#" style="%s">Ôn し và つ (2 phút)</a>
</main></div>'''%(ROOT,ic(X,20),BTN)
js3="days:[{n:'T2',h:52,c:'#789B83'},{n:'T3',h:64,c:'#789B83'},{n:'T4',h:6,c:'#E7E5DD'},{n:'T5',h:48,c:'#789B83'},{n:'T6',h:70,c:'#789B83'},{n:'T7',h:6,c:'#E7E5DD'},{n:'CN',h:40,c:'#789B83'}]"
files['WeeklyRecapMobile']=page('Tổng kết tuần',b3,script='return { '+js3+' };')
# ---------- E4 Habit settings ----------
def sw(label,sub,on):
    return '<div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid #E7E5DD;min-height:60px"><div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:600">%s</div><div style="font-size:12px;color:#5F6962;margin-top:2px;line-height:1.4">%s</div></div><button type="button" role="switch" aria-checked="%s" aria-label="%s" style="flex:0 0 52px;height:32px;border-radius:999px;border:0;padding:3px;display:flex;justify-content:%s;background:%s"><span style="width:26px;height:26px;border-radius:999px;background:#fff;display:block"></span></button></div>'%(label,sub,'true' if on else 'false',label,'flex-end' if on else 'flex-start','#587A62' if on else '#B9BEB9')
def chip(t,on): return '<button type="button" aria-pressed="%s" style="min-width:44px;height:44px;border-radius:12px;border:1.5px solid %s;background:%s;color:%s;font-size:13px;font-weight:600;font-family:inherit;padding:0 10px">%s</button>'%('true' if on else 'false','#587A62' if on else '#E7E5DD','#DCEBDD' if on else '#fff','#2F4A39' if on else '#333D38',t)
days=''.join(chip(t,t!='T7' and t!='CN') for t in ['T2','T3','T4','T5','T6','T7','CN'])
b4='''<div style="%s"><main style="flex:1;min-height:0;overflow:hidden;padding:16px;display:flex;flex-direction:column;gap:14px">
<header style="display:flex;align-items:center;gap:8px"><a href="#" aria-label="Quay lại" style="width:44px;height:44px;margin-left:-8px;border-radius:12px;display:flex;align-items:center;justify-content:center">%s</a><h1 style="margin:0;font-size:20px;font-weight:600">Nhắc học và mục tiêu</h1></header>
<section style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:16px"><h2 style="margin:0 0 10px;font-size:15px;font-weight:600">Mục tiêu mỗi ngày</h2><div style="display:flex;gap:8px"><button type="button" aria-pressed="false" style="flex:1;height:56px;border-radius:12px;border:1.5px solid #E7E5DD;background:#fff;font-family:inherit;font-size:13px;font-weight:600">5 phút<br><span style="font-weight:400;color:#5F6962;font-size:11px">Bận rộn</span></button><button type="button" aria-pressed="true" style="flex:1;height:56px;border-radius:12px;border:1.5px solid #587A62;background:#DCEBDD;font-family:inherit;font-size:13px;font-weight:600;color:#2F4A39">15 phút<br><span style="font-weight:400;font-size:11px">Khuyên dùng</span></button><button type="button" aria-pressed="false" style="flex:1;height:56px;border-radius:12px;border:1.5px solid #E7E5DD;background:#fff;font-family:inherit;font-size:13px;font-weight:600">30 phút<br><span style="font-weight:400;color:#5F6962;font-size:11px">Tăng tốc</span></button></div>
<h2 style="margin:16px 0 10px;font-size:15px;font-weight:600">Ngày học trong tuần</h2><div style="display:flex;gap:6px;flex-wrap:wrap">%s</div></section>
<section style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:4px 16px"><div style="display:flex;align-items:center;gap:12px;padding:12px 0;min-height:60px"><span style="flex:0 0 36px;height:36px;border-radius:12px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center">%s</span><div style="flex:1"><div style="font-size:14px;font-weight:600">Giờ nhắc học</div><div style="font-size:12px;color:#5F6962">Thông báo trình duyệt, chỉ lưu trên máy bạn</div></div><span style="font-size:16px;font-weight:600">20:30</span></div>
%s%s%s</section>
</main></div>'''%(ROOT,ic('M15 5l-7 7 7 7',20),days,ic(BELL,18),
 sw('Bảo vệ chuỗi','Tự dùng khi bạn lỡ một ngày, tối đa 2 lần mỗi tháng',True),
 sw('Gợi ý ôn tập','Nhắc khi có chữ sắp quên theo lịch lặp lại',True),
 sw('Chế độ bận','Chỉ ôn 3 phút những ngày bạn không kịp học',False))
files['HabitSettingsMobile']=page('Nhắc học và mục tiêu',b4)
for k,v in files.items(): open(OUT+k+'.dc.html','w',encoding='utf-8').write(v)
c=json.load(open(OUT+'canvas.json')); b=c['boards']
y=11876+120
t=[('JourneyCanDoMobile','E1 Bạn đã làm được gì – Mobile',0),('ComebackMobile','E2 Quay lại sau khi nghỉ – Mobile',470),('WeeklyRecapMobile','E3 Tổng kết tuần – Mobile',940),('HabitSettingsMobile','E4 Nhắc học và mục tiêu – Mobile',1410)]
for n,ti,x in t: b[n+'.dc.html']={"x":x,"y":y,"w":390,"h":844,"title":ti}
c['notes']['t6']={"kind":"title1","maxW":3200,"text":"Động lực · thấy tiến bộ và muốn quay lại","w":240,"x":0,"y":y-250}
b['Sidebar.dc.html']['y']=y+844+120; b['BottomNav.dc.html']['y']=y+844+120
for n,_,_ in t:
    if n+'.dc.html' not in c['order']: c['order'].append(n+'.dc.html')
for k in ['Sidebar.dc.html','BottomNav.dc.html']:
    c['order'].remove(k); c['order'].append(k)
json.dump(c,open(OUT+'canvas.json','w'),ensure_ascii=False)
print('ok',y)
