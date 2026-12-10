from build import page, ROOT, OUT
def ic(d,s=18,c='currentColor',w=2): return '<svg width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="%s"></path></svg>'%(s,s,c,w,d)
BELL='M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0'
def sw(label,sub,on):
    return '<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #E7E5DD;min-height:56px"><div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:600">%s</div><div style="font-size:12px;color:#5F6962;margin-top:2px;line-height:1.4">%s</div></div><button type="button" role="switch" aria-checked="%s" aria-label="%s" style="flex:0 0 52px;height:32px;border-radius:999px;border:0;padding:3px;display:flex;justify-content:%s;background:%s"><span style="width:26px;height:26px;border-radius:999px;background:#fff;display:block"></span></button></div>'%(label,sub,'true' if on else 'false',label,'flex-end' if on else 'flex-start','#587A62' if on else '#B9BEB9')
def act(label,sub,btn):
    return '<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #E7E5DD;min-height:60px"><div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:600">%s</div><div style="font-size:12px;color:#5F6962;margin-top:2px;line-height:1.4">%s</div></div><a href="#" style="flex:0 0 auto;display:flex;align-items:center;height:44px;padding:0 14px;border-radius:10px;border:1px solid #9BBCA5;background:#fff;color:#2F4A39;font-size:13px;font-weight:600">%s</a></div>'%(label,sub,btn)
def chip(t,on): return '<button type="button" aria-pressed="%s" style="min-width:44px;height:44px;border-radius:12px;border:1.5px solid %s;background:%s;color:%s;font-size:13px;font-weight:600;font-family:inherit;padding:0 10px">%s</button>'%('true' if on else 'false','#587A62' if on else '#E7E5DD','#DCEBDD' if on else '#fff','#2F4A39' if on else '#333D38',t)
def goal(t,s,on): return '<button type="button" aria-pressed="%s" style="flex:1;height:56px;border-radius:12px;border:1.5px solid %s;background:%s;color:%s;font-family:inherit;font-size:13px;font-weight:600">%s<br><span style="font-weight:400;font-size:11px;color:%s">%s</span></button>'%('true' if on else 'false','#587A62' if on else '#E7E5DD','#DCEBDD' if on else '#fff','#2F4A39' if on else '#333D38',t,'#2F4A39' if on else '#5F6962',s)
days=''.join(chip(t,t not in('T7','CN')) for t in ['T2','T3','T4','T5','T6','T7','CN'])
b='''<div style="%s"><main style="flex:1;min-height:0;overflow:hidden;padding:16px;display:flex;flex-direction:column;gap:12px">
<header style="display:flex;align-items:center;gap:8px"><a href="#" aria-label="Quay lại" style="width:44px;height:44px;margin-left:-8px;border-radius:12px;display:flex;align-items:center;justify-content:center">%s</a><h1 style="margin:0;font-size:20px;font-weight:600">Nhắc học và mục tiêu</h1></header>
<section style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:14px 16px"><h2 style="margin:0 0 8px;font-size:15px;font-weight:600">Mục tiêu mỗi ngày</h2><div style="display:flex;gap:8px">%s</div>
<h2 style="margin:12px 0 8px;font-size:15px;font-weight:600">Ngày học trong tuần</h2><div style="display:flex;gap:6px;flex-wrap:wrap">%s</div></section>
<section aria-label="Nhắc học" style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:4px 16px"><div style="display:flex;align-items:center;gap:12px;padding:10px 0;min-height:56px"><span style="flex:0 0 36px;height:36px;border-radius:12px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center">%s</span><div style="flex:1"><div style="font-size:14px;font-weight:600">Giờ nhắc học</div><div style="font-size:12px;color:#5F6962">Chọn cách nhắc phù hợp với máy của bạn</div></div><span style="font-size:16px;font-weight:600">20:30</span></div>
%s%s%s</section>
<section style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:0 16px">%s%s</section>
</main></div>'''%(ROOT,ic('M15 5l-7 7 7 7',20),
 goal('5 phút','Bận rộn',False)+goal('15 phút','Khuyên dùng',True)+goal('30 phút','Tăng tốc',False),days,ic(BELL,18),
 act('Thông báo trình duyệt','Chỉ hiện khi trình duyệt đang chạy. Trên iPhone cần thêm app vào màn hình chính.','Cho phép'),
 act('Thêm vào lịch điện thoại','Lặp hằng ngày và vẫn nhắc khi bạn đã đóng app.','Tải lịch'),
 sw('Nhắc khi mở app','Hiện lời nhắc ở trang chủ nếu hôm nay bạn chưa học',True),
 sw('Bảo vệ chuỗi','Tự dùng khi bạn lỡ một ngày, tối đa 2 lần mỗi tháng',True).replace('border-top:1px solid #E7E5DD;',''),
 sw('Nhắc qua email','Gửi tới an@gmail.com. Cần đăng nhập và xác minh email.',False))
open(OUT+'HabitSettingsMobile.dc.html','w',encoding='utf-8').write(page('Nhắc học và mục tiêu',b))
print('ok')
