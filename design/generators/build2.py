from build import page, radio, opts_js, OUT
DROOT="display:flex;flex-direction:column;background:#F7F5EF;min-height:800px;font-family:Inter,'Noto Sans JP',system-ui,sans-serif;color:#333D38"
logo='''<div style="display:flex;align-items:center;gap:10px"><div lang="ja" style="width:40px;height:40px;border-radius:12px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:24px;font-weight:700">あ</div><div style="font-size:18px;font-weight:600">Nihongo Journey</div></div>'''
welcome=f'''<div style="{DROOT}">
  <header style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:24px 48px">
    {logo}
    <a href="#" style="display:inline-flex;align-items:center;height:44px;font-size:14px;font-weight:500;color:#5F6962;text-decoration:underline">Đã có bản sao lưu? Khôi phục tiến độ</a>
  </header>
  <main style="flex:1;width:100%;max-width:1184px;box-sizing:border-box;margin:0 auto;padding:24px 48px 48px;display:flex;flex-wrap:wrap;align-items:center;gap:56px">
    <div style="flex:1 1 460px;min-width:0;display:flex;flex-direction:column;gap:24px">
      <span style="align-self:flex-start;display:inline-flex;align-items:center;height:32px;padding:0 14px;border-radius:999px;background:#DCEBDD;color:#2F4A39;font-size:13px;font-weight:600">Miễn phí · Không cần đăng ký</span>
      <h1 style="margin:0;font-size:48px;font-weight:700;line-height:1.15;letter-spacing:-.02em">Học tiếng Nhật từ số 0 đến N5, mỗi ngày một chút</h1>
      <p style="margin:0;font-size:18px;line-height:1.6;color:#5F6962;max-width:520px">Lộ trình có thứ tự, bài học ngắn 15–20 phút và lịch ôn tập tự động để bạn không quên những gì đã học.</p>
      <div style="display:flex;flex-wrap:wrap;gap:12px">
        <a href="OnbLevelDesktop.dc.html" style="display:inline-flex;align-items:center;justify-content:center;height:56px;padding:0 36px;border-radius:12px;background:#587A62;color:#fff;font-size:17px;font-weight:600">Bắt đầu học</a>
        <a href="OnbLevelDesktop.dc.html" style="display:inline-flex;align-items:center;justify-content:center;height:56px;padding:0 24px;border-radius:12px;border:1.5px solid #587A62;color:#2F4A39;font-size:15px;font-weight:600">Mình đã biết một ít tiếng Nhật</a>
      </div>
      <ul style="list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px 24px;font-size:14px;color:#5F6962">
        <sc-for list="{{{{perks}}}}" as="p" hint-placeholder-count="3"><li style="display:flex;align-items:center;gap:8px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3F6A4E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg>{{{{p}}}}</li></sc-for>
      </ul>
    </div>
    <section aria-label="Xem trước lộ trình" style="flex:1 1 380px;min-width:0;background:#fff;border:1px solid #E7E5DD;border-radius:28px;padding:28px;display:flex;flex-direction:column;gap:18px">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="margin:0;font-size:18px;font-weight:600">Lộ trình của bạn</h2><span style="font-size:13px;color:#5F6962">7 chặng · Zero → N5</span></div>
      <ol style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px">
        <sc-for list="{{{{phases}}}}" as="p" hint-placeholder-count="7">
          <li style="display:flex;align-items:center;gap:14px;padding:10px 14px;border-radius:14px;background:{{{{p.bg}}}};border:{{{{p.bd}}}}">
            <span style="flex:0 0 32px;height:32px;border-radius:999px;background:{{{{p.nb}}}};color:{{{{p.nc}}}};display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700">{{{{p.n}}}}</span>
            <span style="flex:1;font-size:15px;font-weight:600">{{{{p.name}}}}</span>
            <span style="font-size:12px;font-weight:600;color:{{{{p.tc}}}}">{{{{p.tag}}}}</span>
          </li>
        </sc-for>
      </ol>
    </section>
  </main>
</div>'''
names=[('Hiragana','Bắt đầu tại đây'),('Katakana & phát âm',''),('Từ vựng nền tảng',''),('Ngữ pháp cơ bản',''),('Kanji nền tảng',''),('Đọc và nghe',''),('Ôn tập và thi thử N5','')]
script="""const names = %s;
    return { perks: ['Miễn phí 100%%', 'Không quảng cáo xen giữa bài', 'Tiến độ lưu trên máy bạn'],
      phases: names.map(([name, tag], i) => ({ n: '0' + (i + 1), name, tag: i === 0 ? tag : 'Mở dần', tc: i === 0 ? '#2F4A39' : '#5F6962', bg: i === 0 ? '#EEF4EE' : '#F7F5EF', bd: i === 0 ? '1.5px solid #587A62' : '1px solid transparent', nb: i === 0 ? '#587A62' : '#E7E5DD', nc: i === 0 ? '#fff' : '#5F6962' })) };""" % __import__('json').dumps(names,ensure_ascii=False)
open(OUT+'OnbWelcomeDesktop.dc.html','w',encoding='utf-8').write(page('Onboarding – Chào mừng (Desktop)',welcome,script=script,preview='"$preview":{"width":1280,"height":800}'))

segs=''.join(f'<li style="flex:1 1 0;height:6px;border-radius:999px;background:{"#587A62" if i<0 else ("#9BBCA5" if i==0 else "#E7E5DD")}"></li>' for i in range(5))
r=radio.replace('padding:16px;border-radius:16px','padding:20px;border-radius:18px').replace('font-size:16px;font-weight:600','font-size:17px;font-weight:600').replace('font-size:13px;line-height:1.5','font-size:14px;line-height:1.5')
level=f'''<div style="{DROOT}">
  <header style="display:flex;align-items:center;gap:16px;padding:16px 48px;flex-wrap:wrap">
    <a href="OnbWelcomeDesktop.dc.html" aria-label="Quay lại" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#5F6962"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg></a>
    <ol aria-label="Bước 1 trên 5" style="flex:1 1 240px;max-width:480px;margin:0 auto;list-style:none;padding:0;display:flex;gap:6px">{segs}</ol>
    <a href="#" style="height:44px;padding:0 12px;display:flex;align-items:center;font-size:14px;font-weight:500;color:#5F6962">Bỏ qua thiết lập</a>
  </header>
  <main style="flex:1;width:100%;max-width:680px;box-sizing:border-box;margin:0 auto;padding:24px 24px 48px;display:flex;flex-direction:column;gap:28px">
    <div><p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#3F6A4E">Bước 1 / 5</p><h1 style="margin:0;font-size:36px;font-weight:700;line-height:1.2;letter-spacing:-.01em">Bạn đang ở đâu trên hành trình?</h1><p style="margin:10px 0 0;font-size:17px;line-height:1.55;color:#5F6962">Chọn một mục. Bạn có thể đổi lại sau trong Cài đặt.</p></div>
    <div role="radiogroup" aria-label="Trình độ hiện tại" style="display:flex;flex-direction:column;gap:12px">
      <sc-for list="{{{{opts}}}}" as="o" hint-placeholder-count="3">
        {r}
      </sc-for>
    </div>
    <p style="margin:0;font-size:13px;line-height:1.55;color:#5F6962">Bài nâng cao chỉ mở khi bạn qua bài kiểm tra tương ứng. Bài đã qua luôn xem lại được bất cứ lúc nào.</p>
    <div style="display:flex;justify-content:space-between;gap:12px">
      <a href="OnbWelcomeDesktop.dc.html" style="display:inline-flex;align-items:center;height:52px;padding:0 24px;border-radius:12px;border:1px solid #E7E5DD;background:#fff;font-size:15px;font-weight:500;color:#5F6962">Quay lại</a>
      <a href="#" style="display:inline-flex;align-items:center;justify-content:center;height:52px;padding:0 40px;border-radius:12px;background:#587A62;color:#fff;font-size:16px;font-weight:600">Tiếp tục</a>
    </div>
  </main>
</div>'''
sc=opts_js([('Mình mới hoàn toàn','Bắt đầu từ chữ Hiragana, từng bước một.',True),('Mình đọc được Hiragana và Katakana','Làm bài kiểm tra ngắn để mở khóa các bài phù hợp.',False),('Mình đã học một ít','Làm bài kiểm tra xếp trình độ, mình sẽ gợi ý điểm bắt đầu.',False)])
open(OUT+'OnbLevelDesktop.dc.html','w',encoding='utf-8').write(page('Onboarding – Trình độ (Desktop)',level,script=sc,preview='"$preview":{"width":1280,"height":800}'))
import json
c=json.load(open(OUT+'canvas.json'))
b=c['boards']
y0=4904  # onboarding row (components move below)
mob=[('OnbWelcome','O1 Chào mừng'),('OnbLevel','O2 Trình độ'),('OnbScripts','O3 Ba loại chữ'),('OnbGoal','O4 Mục tiêu ngày'),('OnbDisplay','O5 Hiển thị'),('OnbReady','O6 Sẵn sàng'),('HomeFirstRun','O7 Home lần đầu')]
yo=3940+844+300
for i,(f,t) in enumerate(mob):
    b[f+'.dc.html']={"x":i*470,"y":yo,"w":390,"h":844,"title":t+' – Mobile',"is_interactive":True}
b['HomeFirstRun.dc.html'].pop('is_interactive')
yd=yo+844+120
b['OnbWelcomeDesktop.dc.html']={"x":0,"y":yd,"w":1280,"h":800,"title":"O1 Chào mừng – Desktop","expand":"fill","is_interactive":True}
b['OnbLevelDesktop.dc.html']={"x":1360,"y":yd,"w":1280,"h":800,"title":"O2 Trình độ – Desktop","expand":"fill"}
yc=yd+800+120
b['Sidebar.dc.html']['y']=yc; b['BottomNav.dc.html']['y']=yc
c['notes']['t3']={"x":0,"y":yo-250,"text":"Onboarding · người dùng lần đầu","kind":"title1","maxW":3200}
c['order']=[k for k in c['order'] if k not in b or True]
for k in b:
    if k not in c['order']: c['order'].append(k)
# keep components at the end of order
for k in ['Sidebar.dc.html','BottomNav.dc.html']:
    c['order'].remove(k); c['order'].append(k)
json.dump(c,open(OUT+'canvas.json','w'),ensure_ascii=False)
print(yo,yd,yc)
