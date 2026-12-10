import json,re,os
src=open('build9.py',encoding='utf-8').read()
exec(src[:src.index("files={}")])   # helpers only
P=OUT
FONT_BTN='display:inline-flex;align-items:center;justify-content:center;height:52px;border-radius:12px;font-size:16px;font-weight:600;font-family:inherit;box-sizing:border-box;text-decoration:none'
PRI=FONT_BTN+';padding:0 40px;background:#587A62;color:#fff'
SEC='display:inline-flex;align-items:center;height:52px;padding:0 24px;border-radius:12px;border:1px solid #E7E5DD;background:#fff;font-size:15px;font-weight:500;color:#5F6962;text-decoration:none;box-sizing:border-box'
def tpl(name):
    s=open(P+name,encoding='utf-8').read(); return s
LOGIN=tpl('AuthLoginDesktop.dc.html'); LVL=tpl('OnbLevelDesktop.dc.html')
SIDE=LOGIN[LOGIN.index('<section'):LOGIN.index('</section>')+10]
def write(name,title,html,h):
    open(P+name+'.dc.html','w',encoding='utf-8').write(html)
# ---------- auth desktop
def auth(name,title,inner,h=800):
    a=LOGIN
    a=re.sub(r'<title>.*?</title>','<title>%s</title>'%title,a)
    a=re.sub(r'<main.*?</main>','<main style="flex:1 1 480px;box-sizing:border-box;padding:48px 32px;display:flex;align-items:center;justify-content:center"><div style="width:100%%;max-width:400px;display:flex;flex-direction:column;gap:14px">%s</div></main>'%inner,a,flags=re.S)
    a=a.replace('"$preview":{"width":1280,"height":800}','"$preview":{"width":1280,"height":%d}'%h)
    write(name,title,a,h)
def hd(t,s): return '<header><h1 style="margin:0;font-size:28px;font-weight:600">%s</h1><p style="margin:6px 0 0;font-size:14px;line-height:1.55;color:#5F6962">%s</p></header>'%(t,s)
def stat(ic_,bg,c,t,s): return '<div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center"><div style="width:72px;height:72px;border-radius:999px;background:%s;color:%s;display:flex;align-items:center;justify-content:center">%s</div><h1 style="margin:0;font-size:28px;font-weight:600">%s</h1><p style="margin:0;font-size:14px;line-height:1.6;color:#5F6962">%s</p></div>'%(bg,c,ic_,t,s)
def lnk(t,href): return '<div style="text-align:center"><a href="%s" style="%s">%s</a></div>'%(href,LINK,t)
auth('AuthForgotDesktop','A3 Quên mật khẩu (Desktop)',stat(LOCK,'#DCEBDD','#2F4A39','Quên mật khẩu?','Nhập email đăng ký. Mình sẽ gửi link để bạn đặt mật khẩu mới.')+field('Email','ban@gmail.com','email')+btn('Gửi link đặt lại','AuthForgotSentDesktop.dc.html')+lnk('Quay lại đăng nhập','AuthLoginDesktop.dc.html'))
auth('AuthForgotSentDesktop','A3 Đã gửi link đặt lại (Desktop)',stat(MAIL,'#DCEBDD','#2F4A39','Kiểm tra hộp thư','Nếu email này có tài khoản, mình đã gửi link đặt lại mật khẩu tới <strong>an•••@gmail.com</strong>. Link có hạn 30 phút. Hãy xem cả mục Spam.')+'<div style="%s" aria-disabled="true">Gửi lại sau 0:45</div>'%BTNOFF+lnk('Dùng email khác','AuthForgotDesktop.dc.html')+btn('Quay lại đăng nhập','AuthLoginDesktop.dc.html',BTN2))
auth('AuthResetDesktop','A4 Đặt mật khẩu mới (Desktop)',hd('Đặt mật khẩu mới','Chọn mật khẩu bạn chưa dùng ở nơi khác.')+field('Mật khẩu mới','Tối thiểu 8 ký tự','password',pwd=True,val='nihongo2026')+strength()+field('Nhập lại mật khẩu','Nhập lại mật khẩu mới','password',pwd=True,val='nihongo2026')+btn('Lưu mật khẩu','AuthResetDoneDesktop.dc.html'))
auth('AuthResetDoneDesktop','A4 Đổi mật khẩu thành công (Desktop)',stat(CHK,'#DCEBDD','#2F4A39','Đã đổi mật khẩu','Bạn có thể đăng nhập bằng mật khẩu mới. Các thiết bị khác sẽ được đăng xuất.')+btn('Đăng nhập','AuthLoginDesktop.dc.html'))
auth('AuthVerifyDesktop','A5 Xác minh email (Desktop)',stat(MAIL,'#DCEBDD','#2F4A39','Xác minh email của bạn','Mình đã gửi link tới <strong>an•••@gmail.com</strong>. Bấm vào link trong email để kích hoạt tài khoản.')+'<p style="margin:0;text-align:center;font-size:13px;line-height:1.55;color:#5F6962">Bạn vẫn học được trong lúc chờ. Mình sẽ nhắc xác minh sau.</p>'+btn('Bắt đầu học','Main.dc.html')+'<div style="%s" aria-disabled="true">Gửi lại email sau 0:45</div>'%BTNOFF+lnk('Đổi email','AuthRegisterDesktop.dc.html'))
auth('AuthVerifiedDesktop','A5 Email đã xác minh (Desktop)',stat(CHK,'#DCEBDD','#2F4A39','Email đã được xác minh','Tài khoản của bạn đã sẵn sàng. Tiến độ sẽ tự đồng bộ trên mọi thiết bị.')+btn('Tiếp tục học','Main.dc.html'))
# ---------- onboarding desktop
def onb(name,title,step,back,nxt,body,h=880,lead='Tiếp tục',skip='OnbReadyDesktop.dc.html'):
    o=LVL
    o=re.sub(r'<title>.*?</title>','<title>%s</title>'%title,o)
    o=o.replace('"$preview":{"width":1280,"height":880}','"$preview":{"width":1280,"height":%d}'%h)
    o=o.replace('Bước 1 trên 5','Bước %d trên 5'%step)
    lis=''.join('<li style="flex:1 1 0;height:6px;border-radius:999px;background:%s"></li>'%('#9BBCA5' if i<step else '#E7E5DD') for i in range(5))
    o=re.sub(r'(<ol aria-label="Bước %d trên 5"[^>]*>).*?(</ol>)'%step,lambda m:m.group(1)+lis+m.group(2),o,flags=re.S)
    o=o.replace('href="OnbWelcomeDesktop.dc.html" aria-label="Quay lại"','href="%s" aria-label="Quay lại"'%back)
    o=o.replace('<a href="#" style="height:44px;padding:0 12px','<a href="%s" style="height:44px;padding:0 12px'%skip)
    main='<main style="flex:1;width:100%%;max-width:680px;box-sizing:border-box;margin:0 auto;padding:24px 24px 48px;display:flex;flex-direction:column;gap:28px">%s<div style="display:flex;justify-content:space-between;gap:12px"><a href="%s" style="%s">Quay lại</a><a href="%s" style="%s">%s</a></div></main>'%(body,back,SEC,nxt,PRI,lead)
    o=re.sub(r'<main.*?</main>',lambda m:main,o,flags=re.S)
    o=re.sub(r'<script type="text/x-dc".*?</script>','<script type="text/x-dc" data-dc-script data-props=\'{"$preview":{"width":1280,"height":%d}}\'>\nclass Component extends DCLogic {\n  renderVals() { return {}; }\n}\n</script>'%h,o,flags=re.S)
    write(name,title,o,h)
def oh(k,t,s): return '<div><p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#3F6A4E">Bước %s / 5</p><h1 style="margin:0;font-size:36px;font-weight:700;line-height:1.2;letter-spacing:-.01em">%s</h1><p style="margin:10px 0 0;font-size:17px;line-height:1.55;color:#5F6962">%s</p></div>'%(k,t,s)
# O3 scripts
cards=[('あ','Hiragana','Học đầu tiên','Chữ cơ bản, 46 chữ. Dùng cho hầu hết từ và ngữ pháp.','#DCEBDD','2px solid #587A62','#F7F1DF','#5E4818'),('ア','Katakana','Phase 2','Dùng cho từ mượn, ví dụ コーヒー (cà phê).','#F8ECEE','1px solid #E7E5DD','#F2F1EB','#5F6962'),('日','Kanji','Phase 5','Chữ Hán, học song song với từ vựng và ví dụ.','#F7F1DF','1px solid #E7E5DD','#F2F1EB','#5F6962')]
li=''.join('<li style="display:flex;gap:16px;align-items:center;padding:20px;border-radius:18px;background:#fff;border:%s"><div lang="ja" aria-hidden="true" style="flex:0 0 64px;height:64px;border-radius:16px;background:%s;display:flex;align-items:center;justify-content:center;font-family:\'Noto Sans JP\',sans-serif;font-size:32px;font-weight:700;color:#2F4A39">%s</div><div style="flex:1;min-width:0"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><span style="font-size:17px;font-weight:600">%s</span><span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:%s;color:%s">%s</span></div><div style="margin-top:4px;font-size:14px;line-height:1.5;color:#5F6962">%s</div></div></li>'%(bd,tile,g,n,tb,tc,tag,d) for g,n,tag,d,tile,bd,tb,tc in cards)
onb('OnbScriptsDesktop','O3 Ba loại chữ (Desktop)',2,'OnbLevelDesktop.dc.html','OnbGoalDesktop.dc.html',oh('2','Tiếng Nhật có 3 loại chữ','Bạn học lần lượt, không phải học cùng lúc.')+'<ol style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px">%s</ol><p style="margin:0;font-size:15px;line-height:1.6;color:#5F6962">Hôm nay bạn chỉ cần làm quen với <strong style="color:#333D38">Hiragana</strong>. Phần còn lại sẽ mở dần theo tiến độ.</p>'%li,lead='Đã hiểu, tiếp tục')
# O4 goal
opts=[('10 phút · Nhẹ nhàng','Phù hợp khi lịch trình bận rộn.',0),('15–20 phút · Cân bằng','Lộ trình tham khảo khoảng 26 tuần để hoàn thành N5.',1),('30 phút · Tăng tốc','Dành cho người muốn tiến nhanh hơn.',0)]
rb=''.join('<button type="button" role="radio" aria-checked="%s" style="width:100%%;text-align:left;box-sizing:border-box;display:flex;align-items:center;gap:14px;padding:20px;border-radius:18px;border:2px solid %s;background:%s;color:#333D38;min-height:72px;font-family:inherit"><span style="flex:0 0 24px;height:24px;border-radius:999px;box-sizing:border-box;border:2px solid %s;display:flex;align-items:center;justify-content:center"><span style="width:12px;height:12px;border-radius:999px;background:%s"></span></span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><span style="font-size:17px;font-weight:600">%s</span>%s</span><span style="font-size:14px;line-height:1.5;color:#5F6962">%s</span></span></button>'%('true' if s else 'false','#587A62' if s else '#E7E5DD','#EEF4EE' if s else '#fff','#587A62' if s else '#9AA19B','#587A62' if s else 'transparent',t,'<span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:#F7F1DF;color:#5E4818">Đề xuất</span>' if s else '',d) for t,d,s in opts)
onb('OnbGoalDesktop','O4 Mục tiêu ngày (Desktop)',3,'OnbScriptsDesktop.dc.html','OnbDisplayDesktop.dc.html',oh('3','Mỗi ngày bạn muốn học bao lâu?','Học đều mỗi ngày hiệu quả hơn học dồn.')+'<div role="radiogroup" aria-label="Mục tiêu mỗi ngày" style="display:flex;flex-direction:column;gap:12px">%s</div><p style="margin:0;font-size:13px;line-height:1.55;color:#5F6962">Đây chỉ là mục tiêu, không phải áp lực. Bỏ lỡ một ngày cũng không sao.</p>'%rb)
# O5 display
rows=[('Romaji','Nên bật khi mới học. Sẽ giảm dần theo tiến độ.',1),('Furigana','Hiện cách đọc phía trên chữ Kanji.',1),('Tự phát âm','Tự đọc audio khi mở thẻ chữ mới.',0)]
sw=''.join('<li style="display:flex;align-items:center;gap:16px;padding:16px 4px;%s"><div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:600">%s</div><div style="margin-top:2px;font-size:13px;line-height:1.5;color:#5F6962">%s</div></div><button type="button" role="switch" aria-checked="%s" aria-label="%s" style="flex:0 0 52px;width:52px;height:44px;border:0;background:transparent;padding:0;display:flex;align-items:center;justify-content:center"><span style="width:52px;height:30px;border-radius:999px;background:%s;display:flex;align-items:center;justify-content:%s;padding:3px;box-sizing:border-box"><span style="width:24px;height:24px;border-radius:999px;background:#fff"></span></span></button></li>'%('border-top:1px solid #E7E5DD' if i else '',n,d,'true' if on else 'false',n,'#587A62' if on else '#9AA19B','flex-end' if on else 'flex-start') for i,(n,d,on) in enumerate(rows))
prev='<section aria-label="Xem trước" style="background:#fff;border:1px solid #E7E5DD;border-radius:18px;padding:28px;display:flex;flex-direction:column;gap:6px;align-items:center;text-align:center"><span style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#5F6962">XEM TRƯỚC</span><div lang="ja" style="font-family:\'Noto Sans JP\',sans-serif;font-size:34px;font-weight:500;margin-top:6px"><ruby>私<rt style="font-size:13px;color:#5F6962">わたし</rt></ruby>は<ruby>学生<rt style="font-size:13px;color:#5F6962">がくせい</rt></ruby>です。</div><div style="font-size:15px;color:#3F6A4E">watashi wa gakusei desu</div><div style="font-size:15px;color:#5F6962">Tôi là sinh viên.</div></section>'
onb('OnbDisplayDesktop','O5 Hiển thị (Desktop)',4,'OnbGoalDesktop.dc.html','OnbReadyDesktop.dc.html',oh('4','Chọn cách hiển thị','Xem thử ngay bên dưới. Có thể đổi bất cứ lúc nào.')+prev+'<ul style="list-style:none;margin:0;padding:0 16px;background:#fff;border:1px solid #E7E5DD;border-radius:18px">%s</ul>'%sw,h=960)
# O6 ready
plan=[('Điểm bắt đầu','Hiragana, từ số 0'),('Mục tiêu','15–20 phút mỗi ngày'),('Hiển thị','Romaji bật · Furigana bật')]
pl=''.join('<div style="display:flex;justify-content:space-between;gap:16px;padding:14px 0;font-size:15px;%s"><span style="color:#5F6962">%s</span><span style="font-weight:600;text-align:right">%s</span></div>'%('border-top:1px solid #E7E5DD' if i else '',k,v) for i,(k,v) in enumerate(plan))
ready='''<div style="display:flex;flex-direction:column;background:#F7F5EF;min-height:880px;font-family:Inter,'Noto Sans JP',system-ui,sans-serif;color:#333D38"><main style="flex:1;width:100%%;max-width:640px;box-sizing:border-box;margin:0 auto;padding:64px 24px;display:flex;flex-direction:column;gap:24px;justify-content:center"><div style="display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center"><div style="width:80px;height:80px;border-radius:999px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center">%s</div><h1 style="margin:0;font-size:36px;font-weight:700">Bạn đã sẵn sàng!</h1><p lang="ja" style="margin:0;font-family:'Noto Sans JP',sans-serif;font-size:18px;color:#3F6A4E">さあ、はじめましょう</p></div><section aria-label="Kế hoạch của bạn" style="background:#fff;border:1px solid #E7E5DD;border-radius:18px;padding:6px 24px">%s</section><section aria-label="Bài đầu tiên" style="background:#EEF4EE;border-radius:18px;padding:20px 24px"><div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">BÀI ĐẦU TIÊN · 5 PHÚT</div><div style="margin-top:6px;font-size:18px;font-weight:600">Giới thiệu hệ thống chữ viết tiếng Nhật</div></section><section aria-label="Lưu tiến độ" style="background:#F7F1DF;border-radius:18px;padding:16px 24px;font-size:14px;line-height:1.6;color:#4A3F25"><strong>Bạn đang học với tư cách khách.</strong> Tiến độ lưu trên máy này. Tạo tài khoản để không mất khi đổi máy.<br><a href="AuthRegisterDesktop.dc.html" style="%s;color:#2F4A39">Tạo tài khoản (không bắt buộc)</a></section><div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center"><a href="Lesson.dc.html" style="%s">Bắt đầu bài đầu tiên</a><a href="Main.dc.html" style="%s">Xem trang chủ trước</a></div></main></div>'''%(ic(CHK,40,'currentColor',2.4),pl,LINK,PRI,SEC)
o=re.sub(r'<title>.*?</title>','<title>O6 Sẵn sàng (Desktop)</title>',LVL)
o=re.sub(r'<div style="display:flex;flex-direction:column;background:#F7F5EF;min-height:880px.*?</x-dc>',lambda m:ready+'\n</x-dc>',o,flags=re.S)
o=re.sub(r'<script type="text/x-dc".*?</script>','<script type="text/x-dc" data-dc-script data-props=\'{"$preview":{"width":1280,"height":880}}\'>\nclass Component extends DCLogic {\n  renderVals() { return {}; }\n}\n</script>',o,flags=re.S)
write('OnbReadyDesktop','O6 Sẵn sàng (Desktop)',o,880)
# ---------- patch existing links
def sub(f,a,b):
    s=open(P+f,encoding='utf-8').read()
    assert a in s,(f,a)
    open(P+f,'w',encoding='utf-8').write(s.replace(a,b,1))
sub('OnbLevelDesktop.dc.html','<a href="#" style="display:inline-flex;align-items:center;justify-content:center;height:52px;padding:0 40px','<a href="OnbScriptsDesktop.dc.html" style="display:inline-flex;align-items:center;justify-content:center;height:52px;padding:0 40px')
sub('OnbLevelDesktop.dc.html','<a href="#" style="height:44px;padding:0 12px','<a href="OnbReadyDesktop.dc.html" style="height:44px;padding:0 12px')
sub('AuthLoginDesktop.dc.html','href="AuthForgotMobile.dc.html"','href="AuthForgotDesktop.dc.html"')
sub('AuthLoginDesktop.dc.html','href="HomeMobile.dc.html"','href="Main.dc.html"')
s=open(P+'AuthRegisterDesktop.dc.html',encoding='utf-8').read()
s=s.replace('AuthVerifyMobile.dc.html','AuthVerifyDesktop.dc.html')
open(P+'AuthRegisterDesktop.dc.html','w',encoding='utf-8').write(s)
# ---------- canvas
c=json.load(open(P+'canvas.json',encoding='utf-8'))
B=c['boards']
new=[('OnbScriptsDesktop','O3 Ba loại chữ – Desktop',2720,6048,880,False),('OnbGoalDesktop','O4 Mục tiêu ngày – Desktop',4080,6048,880,False),('OnbDisplayDesktop','O5 Hiển thị – Desktop',5440,6048,960,False),('OnbReadyDesktop','O6 Sẵn sàng – Desktop',6800,6048,880,False),
('AuthForgotDesktop','A3 Quên mật khẩu – Desktop',3660,16108,800,False),('AuthForgotSentDesktop','A3 Đã gửi link – Desktop',5020,16108,800,False),('AuthResetDesktop','A4 Đặt mật khẩu mới – Desktop',6380,16108,800,False),('AuthResetDoneDesktop','A4 Đổi mật khẩu xong – Desktop',7740,16108,800,False),('AuthVerifyDesktop','A5 Xác minh email – Desktop',9100,16108,800,False),('AuthVerifiedDesktop','A5 Email đã xác minh – Desktop',10460,16108,800,False)]
for n,t,x,y,h,i in new:
    B[n+'.dc.html']={'x':x,'y':y,'w':1280,'h':h,'title':t,'expand':'fill'}
    if n+'.dc.html' not in c['order']: c['order'].append(n+'.dc.html')
json.dump(c,open(P+'canvas.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('done',len(B))
