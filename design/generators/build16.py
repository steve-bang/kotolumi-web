import json,re
from build import page,ROOT
P='/home/claude/nj/project/'
def ic(d,s=18,c='currentColor',w=2): return '<svg width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="%s"></path></svg>'%(s,s,c,w,d)
CHK='M5 12l5 5 9-10';CLOSE='M6 6l12 12M18 6L6 18';TARGET='M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z';CLOCK='M12 7v5l3 2M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0';EYE='M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6';SHIELD='M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'
B1='display:flex;align-items:center;justify-content:center;height:52px;border-radius:12px;background:#587A62;color:#fff;font-size:16px;font-weight:600;box-sizing:border-box;text-decoration:none;font-family:inherit;border:0;width:100%'
B2='display:flex;align-items:center;justify-content:center;height:52px;border-radius:12px;background:#fff;color:#333D38;border:1.5px solid #D6D4CB;font-size:15px;font-weight:600;box-sizing:border-box;text-decoration:none;font-family:inherit;width:100%'
LK='display:inline-flex;align-items:center;justify-content:center;min-height:44px;font-size:14px;font-weight:600;color:#5F6962;text-decoration:underline'
FF="font-family:Inter,'Noto Sans JP',system-ui,sans-serif;color:#333D38"
def wrap(inner,desk,h=800):
    if desk: return '<div style="display:flex;flex-direction:column;min-height:%dpx;background:#F7F5EF;%s"><div style="width:100%%;max-width:600px;margin:0 auto;box-sizing:border-box;flex:1;display:flex;flex-direction:column;gap:20px;padding:40px 24px;justify-content:center">%s</div></div>'%(h,FF,inner)
    return '<div style="%s"><main style="flex:1;min-height:0;overflow:hidden;padding:12px 20px 20px;display:flex;flex-direction:column;gap:16px">%s</main></div>'%(ROOT,inner)
def topbar(step,total,x_href,label):
    return '<div style="display:flex;align-items:center;gap:8px;margin-left:-8px"><a href="%s" aria-label="Thoát bài kiểm tra" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#5F6962">%s</a><div role="progressbar" aria-valuenow="%d" aria-valuemin="0" aria-valuemax="%d" aria-label="Tiến độ bài kiểm tra" style="flex:1;height:8px;border-radius:999px;background:#E7E5DD;overflow:hidden"><div style="width:%d%%;height:100%%;background:#789B83"></div></div><span style="font-size:13px;color:#5F6962;min-width:44px;text-align:right">%d / %d</span></div>'%(x_href,ic(CLOSE,20),step,total,step*100//total,step,total)
# P1 intro
def intro(desk):
    facts=[(CLOCK,'Khoảng 6 phút','15 câu, từ dễ đến khó'),(SHIELD,'Không tính điểm','Không có đúng hay sai. Chỉ để gợi ý chỗ bắt đầu'),(TARGET,'Làm đúng sức mình','Câu nào chưa biết, bấm "Mình chưa biết"')]
    f=''.join('<li style="display:flex;gap:14px;align-items:center;background:#fff;border:1px solid #E7E5DD;border-radius:16px;padding:14px 16px"><span style="flex:0 0 40px;height:40px;border-radius:12px;background:#EEF4EE;color:#2F4A39;display:flex;align-items:center;justify-content:center">%s</span><span><span style="display:block;font-size:15px;font-weight:600">%s</span><span style="display:block;margin-top:2px;font-size:13px;line-height:1.5;color:#5F6962">%s</span></span></li>'%(ic(i,20),t,s) for i,t,s in facts)
    body=('<a href="OnbLevel.dc.html" aria-label="Quay lại" style="width:44px;height:44px;margin-left:-8px;display:flex;align-items:center;justify-content:center;color:#5F6962">%s</a>'%ic('M15 5l-7 7 7 7',20) if not desk else '')+'<header><div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">KIỂM TRA XẾP TRÌNH ĐỘ</div><h1 style="margin:6px 0 0;font-size:%dpx;font-weight:700;line-height:1.25">Bạn đã biết đến đâu rồi?</h1><p style="margin:8px 0 0;font-size:%dpx;line-height:1.6;color:#5F6962">Làm bài ngắn để mình gợi ý bài phù hợp, không phải học lại những gì bạn đã biết.</p></header><ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px">%s</ul>'%(32 if desk else 24,16 if desk else 14,f)+('<div style="flex:1"></div>' if not desk else '')+'<a href="%s" style="%s">Bắt đầu kiểm tra</a><div style="text-align:center"><a href="%s" style="%s">Mình học từ đầu</a></div>'%('PlaceQuestion%s.dc.html'%('Desktop' if desk else 'Mobile'),B1,'RoadmapMobile.dc.html' if not desk else 'Roadmap.dc.html',LK)
    return wrap(body,desk)
# P2 question
def question(desk):
    opts=[('nước',0),('lửa',1),('cây',0),('núi',0)]
    o=''.join('<button type="button" role="radio" aria-checked="%s" style="min-height:60px;text-align:left;box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:0 16px;border-radius:14px;border:2px solid %s;background:%s;font-size:16px;font-weight:500;color:#333D38;font-family:inherit"><span style="flex:0 0 22px;height:22px;border-radius:999px;box-sizing:border-box;border:2px solid %s;display:flex;align-items:center;justify-content:center"><span style="width:10px;height:10px;border-radius:999px;background:%s"></span></span>%s</button>'%('true' if s else 'false','#587A62' if s else '#E7E5DD','#EEF4EE' if s else '#fff','#587A62' if s else '#9AA19B','#587A62' if s else 'transparent',t) for t,s in opts)
    nxt='PlaceResult%s.dc.html'%('Desktop' if desk else 'Mobile')
    body=topbar(7,15,'PlaceExit%s.dc.html'%('Desktop' if desk else 'Mobile'),'')+'<div><div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">TỪ VỰNG · MỨC 2</div><h1 style="margin:6px 0 0;font-size:%dpx;font-weight:600">「ひ」nghĩa là gì?</h1></div><div lang="ja" style="display:flex;justify-content:center;padding:%dpx 0;font-family:\'Noto Sans JP\',sans-serif;font-size:72px;font-weight:500;color:#2F4A39">火</div><div role="radiogroup" aria-label="Đáp án" style="display:flex;flex-direction:column;gap:10px">%s</div>'%(26 if desk else 20,8 if desk else 4,o)
    body+=('<div style="flex:1"></div>' if not desk else '')+'<div style="display:flex;flex-direction:column;gap:8px"><a href="%s" style="%s">Tiếp tục</a><div style="text-align:center"><a href="%s" style="%s">Mình chưa biết</a></div></div>'%(nxt,B1,nxt,LK)
    return wrap(body,desk,880)
# P3 exit
def exit_(desk):
    body='<div style="flex:1"></div>'*(not desk)+'<div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center"><div style="width:72px;height:72px;border-radius:999px;background:#F7ECD8;color:#7A4E10;display:flex;align-items:center;justify-content:center">%s</div><h1 style="margin:0;font-size:24px;font-weight:600">Thoát bài kiểm tra?</h1><p style="margin:0;font-size:14px;line-height:1.6;color:#5F6962;max-width:340px">Bạn đã làm 7 / 15 câu. Mình sẽ lưu lại, bạn làm tiếp trong 24 giờ tới mà không mất kết quả.</p></div>'%ic(CLOCK,32)+'<div style="flex:1"></div>'*(not desk)+'<a href="PlaceQuestion%s.dc.html" style="%s">Làm tiếp</a><a href="%s" style="%s">Lưu và thoát</a><div style="text-align:center"><a href="%s" style="%s">Bỏ kiểm tra, học từ đầu</a></div>'%('Desktop' if desk else 'Mobile',B1,'HomeMobile.dc.html' if not desk else 'Main.dc.html',B2,'RoadmapMobile.dc.html' if not desk else 'Roadmap.dc.html',LK)
    return wrap(body,desk)
# P4 result
def result(desk):
    sk=[('Hiragana',100),('Katakana',80),('Từ vựng',55),('Ngữ pháp',30)]
    bars=''.join('<div style="display:flex;align-items:center;gap:12px;font-size:14px"><span style="flex:0 0 78px">%s</span><div style="flex:1;height:8px;border-radius:999px;background:#E7E5DD;overflow:hidden"><div style="width:%d%%;height:100%%;background:#789B83"></div></div><span style="flex:0 0 40px;text-align:right;color:#5F6962">%d%%</span></div>'%(n,v,v) for n,v in sk)
    body='<div style="display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center"><div style="width:72px;height:72px;border-radius:999px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center">%s</div><h1 style="margin:0;font-size:%dpx;font-weight:700">Xong rồi!</h1><p style="margin:0;font-size:14px;color:#5F6962">Dựa trên 15 câu bạn vừa làm</p></div>'%(ic(CHK,34,'currentColor',2.4),30 if desk else 24)
    body+='<section aria-label="Gợi ý điểm bắt đầu" style="background:#EEF4EE;border:1px solid #C9DCCB;border-radius:20px;padding:18px 20px"><div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">GỢI Ý ĐIỂM BẮT ĐẦU</div><div style="margin-top:6px;font-size:20px;font-weight:600">Phase 3 · Từ vựng đầu tiên</div><p style="margin:6px 0 0;font-size:14px;line-height:1.55;color:#5F6962">Bạn đã đọc được Hiragana và Katakana. Phase 1–2 sẽ được đánh dấu đã nắm, vẫn xem lại được bất cứ lúc nào.</p></section>'
    body+='<section aria-label="Kỹ năng" style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:16px 20px;display:flex;flex-direction:column;gap:12px"><div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#5F6962">KẾT QUẢ THEO KỸ NĂNG</div>%s</section>'%bars
    body+='<p style="margin:0;font-size:13px;line-height:1.55;color:#5F6962">Chưa đúng ý? Bạn đổi điểm bắt đầu bất cứ lúc nào, hoặc làm lại bài kiểm tra sau 7 ngày.</p>'+('<div style="flex:1"></div>' if not desk else '')+'<a href="%s" style="%s">Bắt đầu từ Phase 3</a><a href="%s" style="%s">Chọn điểm bắt đầu khác</a>'%('LessonMobile.dc.html' if not desk else 'Lesson.dc.html',B1,'RoadmapMobile.dc.html' if not desk else 'Roadmap.dc.html',B2)
    return wrap(body,desk,980)
out={}
for fn,t,fnc,h in [('Intro','P1 Giới thiệu kiểm tra',intro,800),('Question','P2 Câu hỏi kiểm tra',question,880),('Exit','P3 Thoát giữa chừng',exit_,800),('Result','P4 Kết quả và gợi ý',result,980)]:
    out['Place%sMobile'%fn]=(page(t+' (Mobile)',fnc(False)),390,844,t+' – Mobile',False)
    out['Place%sDesktop'%fn]=(page(t+' (Desktop)',fnc(True),preview='"$preview":{"width":1280,"height":%d}'%h),1280,h,t+' – Desktop',True)
for k,(html,w,h,t,d) in out.items(): open(P+k+'.dc.html','w',encoding='utf-8').write(html)
c=json.load(open(P+'canvas.json',encoding='utf-8'));B=c['boards']
y=max(v['y']+v['h'] for v in B.values())+120
x=0
for k,(html,w,h,t,d) in out.items():
    if not d: B[k+'.dc.html']={'x':x,'y':y,'w':w,'h':h,'title':t,'is_interactive':True}; x+=470
y2=y+844+120;x=0
for k,(html,w,h,t,d) in out.items():
    if d: B[k+'.dc.html']={'x':x,'y':y2,'w':w,'h':h,'title':t,'expand':'fill'}; x+=1360; c['order'].append(k+'.dc.html')
for k,(html,w,h,t,d) in out.items():
    if not d: c['order'].append(k+'.dc.html')
# link from onboarding level (mobile+desktop) not changed; overlap check
bs=list(B.items());print([(a,b) for i,(a,p) in enumerate(bs) for b,q in bs[i+1:] if p['x']<q['x']+q['w'] and q['x']<p['x']+p['w'] and p['y']<q['y']+q['h'] and q['y']<p['y']+p['h']])
json.dump(c,open(P+'canvas.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(B))
