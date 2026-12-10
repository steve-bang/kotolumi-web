import json
from build import page, ROOT, OUT
def ic(d,s=18,c='currentColor',w=2): return '<svg width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="%s"></path></svg>'%(s,s,c,w,d)
CHK='M5 12l5 5 9-10'; BACK='M15 5l-7 7 7 7'; EYE='M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6'; MAIL='M3 6h18v12H3zM3 7l9 7 9-7'; LOCK='M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z'; WARN='M12 4l9 16H3zM12 10v4M12 17v.5'; CLOCK='M12 7v5l3 2M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0'
BTN='display:flex;align-items:center;justify-content:center;gap:8px;height:52px;border-radius:12px;background:#587A62;color:#fff;font-size:16px;font-weight:600;border:0;width:100%;font-family:inherit;box-sizing:border-box'
BTNOFF='display:flex;align-items:center;justify-content:center;height:52px;border-radius:12px;background:#E7E5DD;color:#5F6962;font-size:16px;font-weight:600;border:0;width:100%;font-family:inherit;box-sizing:border-box'
BTN2='display:flex;align-items:center;justify-content:center;gap:10px;height:52px;border-radius:12px;background:#fff;color:#333D38;border:1.5px solid #D6D4CB;font-size:15px;font-weight:600;width:100%;font-family:inherit;box-sizing:border-box'
LINK='display:inline-flex;align-items:center;min-height:44px;font-size:14px;font-weight:600;color:#2F4A39;text-decoration:underline'
def logo(): return '<div style="display:flex;align-items:center;gap:10px"><div lang="ja" style="width:40px;height:40px;border-radius:12px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center;font-family:\'Noto Sans JP\',sans-serif;font-size:22px;font-weight:700">あ</div><span style="font-size:17px;font-weight:600">Nihongo Journey</span></div>'
def field(label,ph,typ='text',err=None,val='',pwd=False):
    bc='#A84C48' if err else '#D6D4CB'
    inp='<input type="%s" placeholder="%s" value="%s" aria-label="%s" %s style="width:100%%;height:52px;box-sizing:border-box;border-radius:12px;border:1.5px solid %s;padding:0 %s 0 14px;font-size:16px;font-family:inherit;background:#fff;color:#333D38">'%(typ,ph,val,label,'aria-invalid="true"' if err else '',bc,'48px' if pwd else '14px')
    eye='<button type="button" aria-label="Hiện mật khẩu" style="position:absolute;right:0;top:0;width:48px;height:52px;border:0;background:transparent;color:#5F6962;display:flex;align-items:center;justify-content:center">'+ic(EYE,20)+'</button>' if pwd else ''
    e='<span role="alert" style="font-size:12px;color:#A84C48;line-height:1.4;display:flex;gap:6px;align-items:flex-start">'+ic(WARN,14)+err+'</span>' if err else ''
    return '<label style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:600">%s</span><span style="position:relative;display:flex">%s%s</span>%s</label>'%(label,inp,eye,e)
def google(): return '<button type="button" style="%s"><span aria-hidden="true" style="width:22px;height:22px;border-radius:999px;border:1.5px solid #5F6962;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#333D38">G</span>Tiếp tục với Google</button>'%BTN2
def divider(): return '<div style="display:flex;align-items:center;gap:12px;color:#5F6962;font-size:12px"><span style="flex:1;height:1px;background:#E7E5DD"></span>hoặc<span style="flex:1;height:1px;background:#E7E5DD"></span></div>'
def banner(kind,t):
    bg,bd,c=('#F8ECEB','#E3BDBA','#7A2E2A') if kind=='err' else ('#F7ECD8','#E8D7A8','#4A3F25')
    return '<div role="alert" style="background:%s;border:1px solid %s;border-radius:14px;padding:12px 14px;display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.5;color:%s">%s<span>%s</span></div>'%(bg,bd,c,ic(WARN,18),t)
def strength():
    seg=lambda on:'<span style="flex:1;height:6px;border-radius:999px;background:%s"></span>'%('#789B83' if on else '#E7E5DD')
    row=lambda ok,t:'<div style="display:flex;gap:8px;align-items:center;font-size:12px;color:%s">%s%s</div>'%('#2F4A39' if ok else '#5F6962',ic(CHK,14,'#2F4A39' if ok else '#B9BEB9',2.4),t)
    return '<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:6px;align-items:center">%s%s%s<span style="font-size:12px;font-weight:600;color:#2F4A39;margin-left:6px;white-space:nowrap">Khá mạnh</span></div>%s%s</div>'%(seg(1),seg(1),seg(0),row(True,'Ít nhất 8 ký tự'),row(True,'Có cả chữ và số'))
def mwrap(inner,back=None,center=False):
    h='<a href="%s" aria-label="Quay lại" style="width:44px;height:44px;margin-left:-8px;border-radius:12px;display:flex;align-items:center;justify-content:center">%s</a>'%(back,ic(BACK,20)) if back else ''
    return '<div style="%s"><main style="flex:1;min-height:0;overflow:hidden;padding:%s;display:flex;flex-direction:column;gap:14px%s">%s%s</main></div>'%(ROOT,'12px 20px 20px' if back else '28px 20px 20px',';justify-content:center' if center else '',h,inner)
def head(t,s): return '<header><h1 style="margin:0;font-size:24px;font-weight:600;line-height:1.3">%s</h1><p style="margin:6px 0 0;font-size:14px;line-height:1.55;color:#5F6962">%s</p></header>'%(t,s)
def status(ic_,bg,c,t,s,center=True): return '<div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center"><div style="width:72px;height:72px;border-radius:999px;background:%s;color:%s;display:flex;align-items:center;justify-content:center">%s</div><h1 style="margin:0;font-size:24px;font-weight:600">%s</h1><p style="margin:0;font-size:14px;line-height:1.6;color:#5F6962;max-width:320px">%s</p></div>'%(bg,c,ic_,t,s)
def btn(t,href='#',st=BTN): return '<a href="%s" style="%s">%s</a>'%(href,st,t)
files={}
# login forms
def login_form(state,desk=False):
    err=state=='wrong'
    top=''
    if state=='wrong': top=banner('err','Email hoặc mật khẩu chưa đúng. Bạn còn 2 lần thử.')
    if state=='locked': top=banner('warn','Tạm khóa đăng nhập 5 phút vì thử sai nhiều lần. Thử lại sau <strong>04:52</strong> hoặc đặt lại mật khẩu.')
    return top+field('Email','ban@gmail.com','email',val='an@gmail.com' if state!='ok' else '')+field('Mật khẩu','Nhập mật khẩu','password',err='Mật khẩu chưa đúng' if err else None,pwd=True,val='abcdef12' if state!='ok' else '')+'<div style="display:flex;justify-content:flex-end;margin-top:-6px"><a href="AuthForgotMobile.dc.html" style="%s">Quên mật khẩu?</a></div>'%LINK+('<div style="%s" aria-disabled="true">Đăng nhập</div>'%BTNOFF if state=='locked' else btn('Đăng nhập','HomeMobile.dc.html'))
def login_body(state):
    return mwrap(logo()+head('Chào mừng quay lại','Đăng nhập để tiếp tục hành trình học tiếng Nhật.')+google()+divider()+login_form(state)+'<div style="text-align:center;font-size:14px;color:#5F6962">Chưa có tài khoản? <a href="AuthRegisterMobile.dc.html" style="%s">Đăng ký</a></div><div style="text-align:center"><a href="HomeMobile.dc.html" style="%s;color:#5F6962">Tiếp tục với tư cách khách</a></div>'%(LINK,LINK))
files['AuthLoginMobile']=page('A1 Đăng nhập',login_body('ok'))
files['AuthLoginWrongMobile']=page('A11 Đăng nhập – sai mật khẩu',login_body('wrong'))
files['AuthLoginLockedMobile']=page('A11 Đăng nhập – tạm khóa',login_body('locked'))
# register
def reg_form(state):
    em='Email này đã có tài khoản. Hãy đăng nhập hoặc đặt lại mật khẩu.' if state=='exists' else None
    return field('Email','ban@gmail.com','email',err=em,val='an@gmail.com' if state=='exists' else '')+field('Mật khẩu','Tối thiểu 8 ký tự','password',pwd=True,val='hoctiengnhat1')+strength()+field('Tên hiển thị (không bắt buộc)','Ví dụ: An')+'<label style="display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.5;min-height:44px"><span style="flex:0 0 22px;height:22px;border-radius:6px;background:#587A62;color:#fff;display:flex;align-items:center;justify-content:center;margin-top:1px">'+ic(CHK,14,'#fff',3)+'</span><span>Tôi đồng ý với <a href="#" style="text-decoration:underline;color:#2F4A39">Điều khoản</a> và <a href="#" style="text-decoration:underline;color:#2F4A39">Chính sách quyền riêng tư</a></span></label>'+btn('Tạo tài khoản','AuthVerifyMobile.dc.html')
def reg_body(state):
    return mwrap(head('Tạo tài khoản','Lưu tiến độ và học trên mọi thiết bị. Miễn phí.')+google()+divider()+reg_form(state)+'<div style="text-align:center;font-size:14px;color:#5F6962">Đã có tài khoản? <a href="AuthLoginMobile.dc.html" style="%s">Đăng nhập</a></div>'%LINK,back='AuthLoginMobile.dc.html')
files['AuthRegisterMobile']=page('A2 Đăng ký',reg_body('ok'))
files['AuthRegisterExistsMobile']=page('A2 Đăng ký – email đã tồn tại',reg_body('exists'))
# forgot
files['AuthForgotMobile']=page('A3 Quên mật khẩu',mwrap(status(LOCK,'#DCEBDD','#2F4A39','Quên mật khẩu?','Nhập email đăng ký. Mình sẽ gửi link để bạn đặt mật khẩu mới.')+field('Email','ban@gmail.com','email')+btn('Gửi link đặt lại','AuthForgotSentMobile.dc.html')+'<div style="text-align:center"><a href="AuthLoginMobile.dc.html" style="%s">Quay lại đăng nhập</a></div>'%LINK,back='AuthLoginMobile.dc.html'))
files['AuthForgotSentMobile']=page('A3 Đã gửi link đặt lại',mwrap('<div style="flex:1"></div>'+status(MAIL,'#DCEBDD','#2F4A39','Kiểm tra hộp thư','Nếu email này có tài khoản, mình đã gửi link đặt lại mật khẩu tới <strong>an•••@gmail.com</strong>. Link có hạn 30 phút. Hãy xem cả mục Spam.')+'<div style="flex:1"></div><div style="%s" aria-disabled="true">Gửi lại sau 0:45</div><div style="text-align:center"><a href="AuthForgotMobile.dc.html" style="%s">Dùng email khác</a></div>'%(BTNOFF,LINK)+btn('Quay lại đăng nhập','AuthLoginMobile.dc.html',BTN2)))
# reset
files['AuthResetMobile']=page('A4 Đặt mật khẩu mới',mwrap(head('Đặt mật khẩu mới','Chọn mật khẩu bạn chưa dùng ở nơi khác.')+field('Mật khẩu mới','Tối thiểu 8 ký tự','password',pwd=True,val='nihongo2026')+strength()+field('Nhập lại mật khẩu','Nhập lại mật khẩu mới','password',pwd=True,val='nihongo2026')+'<div style="flex:1"></div>'+btn('Lưu mật khẩu','AuthResetDoneMobile.dc.html')))
files['AuthResetDoneMobile']=page('A4 Đổi mật khẩu thành công',mwrap('<div style="flex:1"></div>'+status(CHK,'#DCEBDD','#2F4A39','Đã đổi mật khẩu','Bạn có thể đăng nhập bằng mật khẩu mới. Các thiết bị khác sẽ được đăng xuất.')+'<div style="flex:1"></div>'+btn('Đăng nhập','AuthLoginMobile.dc.html')))
files['AuthResetExpiredMobile']=page('A4 Link hết hạn',mwrap('<div style="flex:1"></div>'+status(CLOCK,'#F7ECD8','#7A4E10','Link đã hết hạn','Vì an toàn, link đặt lại mật khẩu chỉ dùng được trong 30 phút và một lần.')+'<div style="flex:1"></div>'+btn('Gửi link mới','AuthForgotMobile.dc.html')+btn('Quay lại đăng nhập','AuthLoginMobile.dc.html',BTN2)))
# verify
files['AuthVerifyMobile']=page('A5 Xác minh email',mwrap('<div style="flex:1"></div>'+status(MAIL,'#DCEBDD','#2F4A39','Xác minh email của bạn','Mình đã gửi link tới <strong>an•••@gmail.com</strong>. Bấm vào link trong email để kích hoạt tài khoản.')+'<p style="margin:0;text-align:center;font-size:13px;line-height:1.55;color:#5F6962">Bạn vẫn học được trong lúc chờ. Mình sẽ nhắc xác minh sau.</p><div style="flex:1"></div>'+btn('Bắt đầu học','HomeMobile.dc.html')+'<div style="%s" aria-disabled="true">Gửi lại email sau 0:45</div><div style="text-align:center"><a href="AuthRegisterMobile.dc.html" style="%s">Đổi email</a></div>'%(BTNOFF,LINK)))
files['AuthVerifiedMobile']=page('A5 Đã xác minh email',mwrap('<div style="flex:1"></div>'+status(CHK,'#DCEBDD','#2F4A39','Email đã được xác minh','Tài khoản của bạn đã sẵn sàng. Tiến độ sẽ tự đồng bộ trên mọi thiết bị.')+'<div style="flex:1"></div>'+btn('Tiếp tục học','HomeMobile.dc.html')))
# desktop
def dwrap(form,title,sub):
    pts=''.join('<li style="display:flex;gap:10px;align-items:center;font-size:15px">%s%s</li>'%(ic(CHK,18,'#2F4A39',2.4),t) for t in ['Học miễn phí từ con số 0 đến N5','Tiến độ đồng bộ trên mọi thiết bị','Ôn tập đúng lúc, không bị quên'])
    return '''<div style="display:flex;flex-wrap:wrap;background:#F7F5EF;min-height:800px;font-family:Inter,'Noto Sans JP',system-ui,sans-serif;color:#333D38">
<section style="flex:1 1 440px;box-sizing:border-box;background:#EEF4EE;padding:56px;display:flex;flex-direction:column;justify-content:space-between;gap:32px">'''+logo()+'''<div><div lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-size:56px;font-weight:700;color:#2F4A39;line-height:1.1">日本語</div><h2 style="margin:16px 0 0;font-size:30px;font-weight:600;line-height:1.3;max-width:420px">Mỗi ngày một chút, N5 trong tầm tay</h2><ul style="list-style:none;margin:24px 0 0;padding:0;display:flex;flex-direction:column;gap:12px">'''+pts+'''</ul></div><div style="font-size:12px;color:#5F6962">Miễn phí · Không quảng cáo</div></section>
<main style="flex:1 1 480px;box-sizing:border-box;padding:48px 32px;display:flex;align-items:center;justify-content:center"><div style="width:100%;max-width:400px;display:flex;flex-direction:column;gap:14px"><header><h1 style="margin:0;font-size:28px;font-weight:600">'''+title+'''</h1><p style="margin:6px 0 0;font-size:14px;color:#5F6962">'''+sub+'''</p></header>'''+form+'''</div></main></div>'''
lf=google()+divider()+login_form('ok')+'<div style="text-align:center;font-size:14px;color:#5F6962">Chưa có tài khoản? <a href="AuthRegisterDesktop.dc.html" style="%s">Đăng ký</a></div><div style="text-align:center"><a href="#" style="%s;color:#5F6962">Tiếp tục với tư cách khách</a></div>'%(LINK,LINK)
files['AuthLoginDesktop']=page('A1 Đăng nhập (Desktop)',dwrap(lf,'Chào mừng quay lại','Đăng nhập để tiếp tục hành trình học tiếng Nhật.'),preview='"$preview":{"width":1280,"height":800}')
rf=google()+divider()+reg_form('ok')+'<div style="text-align:center;font-size:14px;color:#5F6962">Đã có tài khoản? <a href="AuthLoginDesktop.dc.html" style="%s">Đăng nhập</a></div>'%LINK
files['AuthRegisterDesktop']=page('A2 Đăng ký (Desktop)',dwrap(rf,'Tạo tài khoản','Lưu tiến độ và học trên mọi thiết bị. Miễn phí.'),preview='"$preview":{"width":1280,"height":800}')
for k,v in files.items(): open(OUT+k+'.dc.html','w',encoding='utf-8').write(v)
c=json.load(open(OUT+'canvas.json')); b=c['boards']
y0=14060+120; r=[y0,y0+964,y0+1928]
M=[('AuthLoginMobile','A1 Đăng nhập',0,0,1),('AuthLoginWrongMobile','A11 Đăng nhập – sai mật khẩu',470,0,0),('AuthLoginLockedMobile','A11 Đăng nhập – tạm khóa',940,0,0),('AuthRegisterMobile','A2 Đăng ký',1410,0,1),('AuthRegisterExistsMobile','A2 Đăng ký – email đã tồn tại',1880,0,0),
('AuthForgotMobile','A3 Quên mật khẩu',0,1,1),('AuthForgotSentMobile','A3 Đã gửi link',470,1,1),('AuthResetMobile','A4 Đặt mật khẩu mới',940,1,1),('AuthResetDoneMobile','A4 Đổi mật khẩu xong',1410,1,1),('AuthResetExpiredMobile','A4 Link hết hạn',1880,1,0),
('AuthVerifyMobile','A5 Xác minh email',0,2,1),('AuthVerifiedMobile','A5 Đã xác minh',470,2,0)]
for n,t,x,row,inter in M:
    e={"x":x,"y":r[row],"w":390,"h":844,"title":t+' – Mobile'}
    if inter: e["is_interactive"]=True
    b[n+'.dc.html']=e
b['AuthLoginDesktop.dc.html']={"x":940,"y":r[2],"w":1280,"h":800,"title":"A1 Đăng nhập – Desktop","expand":"fill"}
b['AuthRegisterDesktop.dc.html']={"x":2300,"y":r[2],"w":1280,"h":800,"title":"A2 Đăng ký – Desktop","expand":"fill"}
c['notes']['t8']={"kind":"title1","maxW":3600,"text":"Tài khoản · đăng nhập, đăng ký, mật khẩu, xác minh email","w":240,"x":0,"y":y0-250}
yc=r[2]+964; b['Sidebar.dc.html']['y']=yc; b['BottomNav.dc.html']['y']=yc
for n in list(files):
    if n+'.dc.html' not in c['order']: c['order'].append(n+'.dc.html')
for k in ['Sidebar.dc.html','BottomNav.dc.html']: c['order'].remove(k); c['order'].append(k)
json.dump(c,open(OUT+'canvas.json','w'),ensure_ascii=False); print('ok',len(files))
