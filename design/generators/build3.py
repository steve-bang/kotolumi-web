import json
from build import page, ROOT, radio, opts_js, radiolist, head, H1, SUB, OUT
CHEV='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg>'
CLOSE='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>'
SPK='<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"></path></svg>'
def btn(href,label,h=52): return f'<a href="{href}" style="display:flex;align-items:center;justify-content:center;height:{h}px;border-radius:12px;background:#587A62;color:#fff;font-size:16px;font-weight:600">{label}</a>'
def topbar(back_href, icon, title):
    return f'<header style="padding:8px 16px 4px 8px;display:flex;align-items:center;gap:4px"><a href="{back_href}" aria-label="Quay lại" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#5F6962">{icon}</a><div style="font-size:16px;font-weight:600">{title}</div></header>'
files={}

# --- Practice Center mobile
pc='''<div style="'''+ROOT+'''">
  <main style="flex:1;min-height:0;overflow:hidden;padding:16px;display:flex;flex-direction:column;gap:12px">
    <header><h1 style="margin:0;font-size:22px;font-weight:600">Luyện tập</h1><p style="margin:2px 0 0;font-size:13px;color:#5F6962">Luyện lại kiến thức đã học</p></header>
    <section aria-label="Gợi ý" style="background:#EEF4EE;border-radius:20px;padding:16px;display:flex;flex-direction:column;gap:10px">
      <span style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">GỢI Ý CHO BẠN</span>
      <div><div style="font-size:17px;font-weight:600">Nghe và chọn chữ Hiragana</div><div style="font-size:13px;color:#5F6962;margin-top:2px">10 câu · khoảng 4 phút</div></div>
      '''+btn('PracticeMode.dc.html','Bắt đầu luyện',48)+'''
    </section>
    <h2 style="margin:4px 0 0;font-size:16px;font-weight:600">Chọn kỹ năng</h2>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
      <sc-for list="{{cats}}" as="c" hint-placeholder-count="6">
        <a href="{{c.href}}" aria-disabled="{{c.dis}}" style="min-height:116px;box-sizing:border-box;background:{{c.bg}};border:1px solid #E7E5DD;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:6px;color:#333D38">
          <div style="display:flex;align-items:center;justify-content:space-between"><span lang="ja" aria-hidden="true" style="width:40px;height:40px;border-radius:12px;background:{{c.tile}};display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:22px">{{c.glyph}}</span>
            <sc-if value="{{c.locked}}" hint-placeholder-val="{{ false }}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5F6962" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z"></path></svg></sc-if></div>
          <div style="font-size:15px;font-weight:600">{{c.title}}</div>
          <div style="font-size:12px;line-height:1.4;color:#5F6962">{{c.note}}</div>
        </a>
      </sc-for>
    </div>
  </main>
  <dc-import name="BottomNav" active="practice" hint-size="390px,72px"></dc-import>
</div>'''
sc="""const g = (glyph, title, note, on) => ({ glyph, title, note, locked: !on, dis: on ? 'false' : 'true', href: on ? 'PracticeMode.dc.html' : '#', bg: on ? '#fff' : '#F2F1EB', tile: on ? '#DCEBDD' : '#E7E5DD' });
    return { cats: [g('あ','Kana','Đã thuộc 0 / 5 chữ',true), g('聞','Nghe','Nghe âm, chọn chữ',true), g('語','Từ vựng','Mở ở Phase 3',false), g('文','Ngữ pháp','Mở ở Phase 4',false), g('漢','Kanji','Mở ở Phase 5',false), g('読','Đọc','Mở khi đọc được Hiragana',false)] };"""
files['PracticeMobile']=page('Practice Center – Mobile',pc,script=sc)

# --- Mode select
mode_main=head('Kana','Chọn kiểu luyện và số câu.').replace('<h1','<h1',1)+'\n'+radiolist('Kiểu luyện')+'''
    <div><div style="font-size:14px;font-weight:600;margin-bottom:8px">Số câu</div>
      <div role="radiogroup" aria-label="Số câu" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">
        <sc-for list="{{sizes}}" as="s" hint-placeholder-count="3">
          <button type="button" role="radio" aria-checked="{{s.chk}}" style="height:56px;border-radius:12px;border:2px solid {{s.bd}};background:{{s.bg}};color:#333D38;display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:16px;font-weight:600">{{s.n}} câu</span><span style="font-size:11px;color:#5F6962">{{s.t}}</span></button>
        </sc-for>
      </div>
    </div>
    <p style="margin:0;font-size:12px;line-height:1.5;color:#5F6962">Câu hỏi chỉ lấy từ 5 chữ bạn đã học. Chữ sai sẽ tự vào hàng ôn tập.</p>'''
mode_html=f'''<div style="{ROOT}">
  {topbar('PracticeMobile.dc.html',CHEV,'Luyện tập')}
  <main style="flex:1;min-height:0;overflow:hidden;padding:12px 20px 8px;display:flex;flex-direction:column;gap:16px">
{mode_main}
  </main>
  <footer style="padding:12px 16px 24px">{btn('PracticeQuestion.dc.html','Bắt đầu · 10 câu')}</footer>
</div>'''
sc=opts_js([('Nghe và chọn chữ','Nghe âm thanh, chọn chữ Hiragana đúng.',True),('Nhìn chữ, chọn cách đọc','Xem chữ, chọn âm đọc phù hợp.',False),('Ghép chữ với âm','Nối từng chữ với cách đọc tương ứng.',False)])
sc=sc.rstrip().rstrip(';')
sc=sc.replace("return { opts:","return { sizes: [[5,'~2 phút',false],[10,'~4 phút',true],[20,'~8 phút',false]].map(([n,t,on]) => ({ n, t, chk: on ? 'true' : 'false', bd: on ? '#587A62' : '#E7E5DD', bg: on ? '#EEF4EE' : '#fff' })), opts:")+';'
files['PracticeMode']=page('Practice – Chọn kiểu luyện',mode_html,script=sc)

# --- Question (mobile)
q=f'''<div style="{ROOT}">
  <header style="padding:8px 16px 8px 8px;display:flex;align-items:center;gap:8px">
    <a href="PracticeMobile.dc.html" aria-label="Thoát phiên luyện" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#5F6962">{CLOSE}</a>
    <div role="progressbar" aria-valuenow="4" aria-valuemin="0" aria-valuemax="10" aria-label="Tiến độ phiên luyện" style="flex:1;height:8px;border-radius:999px;background:#E7E5DD;overflow:hidden"><div style="width:40%;height:100%;background:#789B83"></div></div>
    <span style="font-size:13px;color:#5F6962;min-width:36px;text-align:right">4 / 10</span>
  </header>
  <main style="flex:1;min-height:0;overflow:hidden;padding:8px 16px;display:flex;flex-direction:column;gap:16px">
    <div><div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">NGHE VÀ CHỌN CHỮ</div><h1 style="margin:4px 0 0;font-size:20px;font-weight:600">Bạn nghe thấy chữ nào?</h1></div>
    <div style="display:flex;justify-content:center"><button type="button" aria-label="Phát lại âm thanh" style="width:80px;height:80px;border-radius:999px;border:0;background:#587A62;color:#fff;display:flex;align-items:center;justify-content:center">{SPK.format(s=34)}</button></div>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
      <sc-for list="{{{{options}}}}" as="o" hint-placeholder-count="4">
        <button type="button" style="min-height:104px;border-radius:16px;border:2px solid {{{{o.bd}}}};background:{{{{o.bg}}}};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#333D38"><span lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-size:48px;line-height:1.1">{{{{o.ch}}}}</span><span style="font-size:12px;font-weight:600;color:{{{{o.tc}}}};min-height:16px">{{{{o.tag}}}}</span></button>
      </sc-for>
    </div>
    <div role="status" style="background:#F8ECEB;border-radius:16px;padding:14px 16px;display:flex;gap:12px;align-items:flex-start">
      <span style="flex:0 0 26px;height:26px;border-radius:999px;background:#A84C48;display:flex;align-items:center;justify-content:center" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></span>
      <div><div style="font-size:15px;font-weight:600;color:#8A3A36">Chưa đúng. Đáp án là か (ka).</div><p style="margin:3px 0 0;font-size:13px;line-height:1.5;color:#4A3A39">き đọc là "ki". Chữ này sẽ vào hàng ôn tập.</p></div>
    </div>
  </main>
  <footer style="padding:12px 16px 24px">{btn('PracticeResult.dc.html','Tiếp tục')}</footer>
</div>'''
sc="""return { options: [
      { ch: 'き', bd: '#A84C48', bg: '#F8ECEB', tag: '✗ Bạn chọn', tc: '#8A3A36' },
      { ch: 'か', bd: '#3F6A4E', bg: '#EAF2EB', tag: '✓ Đáp án đúng', tc: '#2F5A3E' },
      { ch: 'け', bd: '#E7E5DD', bg: '#fff', tag: '', tc: '#5F6962' },
      { ch: 'こ', bd: '#E7E5DD', bg: '#fff', tag: '', tc: '#5F6962' } ] };"""
files['PracticeQuestion']=page('Practice – Câu hỏi',q,script=sc)

# --- Result (mobile)
res=f'''<div style="{ROOT}">
  <main style="flex:1;min-height:0;overflow:hidden;padding:32px 20px 8px;display:flex;flex-direction:column;gap:18px">
    <div style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center">
      <div style="width:120px;height:120px;border-radius:999px;background:#EEF4EE;border:6px solid #789B83;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:36px;font-weight:700;line-height:1">8/10</span><span style="font-size:12px;color:#5F6962;margin-top:2px">câu đúng</span></div>
      <h1 style="margin:10px 0 0;font-size:24px;font-weight:700">Làm tốt lắm!</h1>
      <p style="margin:0;font-size:14px;color:#5F6962">Bạn nhận diện chính xác 80% chữ trong phiên này.</p>
      <span style="margin-top:6px;font-size:13px;font-weight:600;padding:5px 12px;border-radius:999px;background:#F7F1DF;color:#5E4818">+20 XP</span>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">
      <sc-for list="{{{{stats}}}}" as="s" hint-placeholder-count="3"><div style="background:#fff;border:1px solid #E7E5DD;border-radius:14px;padding:12px 8px;text-align:center"><div style="font-size:18px;font-weight:600">{{{{s.v}}}}</div><div style="font-size:11px;color:#5F6962;margin-top:2px">{{{{s.l}}}}</div></div></sc-for>
    </div>
    <section aria-label="Chữ cần ôn" style="background:#fff;border:1px solid #E7E5DD;border-radius:16px;padding:14px 16px">
      <div style="font-size:14px;font-weight:600">Cần ôn lại</div><div style="font-size:12px;color:#5F6962;margin:2px 0 8px">Đã tự thêm vào hàng ôn tập</div>
      <div style="display:flex;gap:10px">
        <sc-for list="{{{{wrong}}}}" as="w" hint-placeholder-count="2"><div style="flex:1;display:flex;align-items:center;gap:10px;background:#F8ECEB;border-radius:12px;padding:8px 12px"><span lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-size:28px">{{{{w.ch}}}}</span><span style="font-size:13px;color:#4A3A39">{{{{w.ro}}}}</span></div></sc-for>
      </div>
    </section>
  </main>
  <footer style="padding:8px 16px 16px;display:flex;flex-direction:column;gap:4px">
    {btn('PracticeMobile.dc.html','Ôn 2 chữ ngay',52)}
    <a href="PracticeMode.dc.html" style="display:flex;align-items:center;justify-content:center;height:46px;font-size:14px;font-weight:600;color:#2F4A39">Luyện thêm một phiên</a>
    <a href="PracticeMobile.dc.html" style="display:flex;align-items:center;justify-content:center;height:40px;font-size:13px;color:#5F6962">Về trang Luyện tập</a>
  </footer>
</div>'''
sc="return { stats: [{ v: '80%', l: 'Chính xác' }, { v: '3:42', l: 'Thời gian' }, { v: '2', l: 'Chữ cần ôn' }], wrong: [{ ch: 'き', ro: 'ki' }, { ch: 'お', ro: 'o' }] };"
files['PracticeResult']=page('Practice – Kết quả',res,script=sc)

# --- Desktop session
D="display:flex;flex-direction:column;background:#F7F5EF;min-height:800px;font-family:Inter,'Noto Sans JP',system-ui,sans-serif;color:#333D38"
dq=f'''<div style="{D}">
  <header style="display:flex;align-items:center;gap:16px;padding:16px 32px;flex-wrap:wrap">
    <a href="#" aria-label="Thoát phiên luyện" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#5F6962">{CLOSE}</a>
    <div role="progressbar" aria-valuenow="4" aria-valuemin="0" aria-valuemax="10" aria-label="Tiến độ phiên luyện" style="flex:1 1 240px;max-width:640px;margin:0 auto;height:10px;border-radius:999px;background:#E7E5DD;overflow:hidden"><div style="width:40%;height:100%;background:#789B83"></div></div>
    <span style="font-size:14px;color:#5F6962">Câu 4 / 10</span>
  </header>
  <main style="flex:1;width:100%;max-width:720px;box-sizing:border-box;margin:0 auto;padding:16px 24px 32px;display:flex;flex-direction:column;gap:24px">
    <section style="background:#fff;border:1px solid #E7E5DD;border-radius:24px;padding:32px;display:flex;flex-direction:column;align-items:center;gap:20px">
      <div style="font-size:12px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">NGHE VÀ CHỌN CHỮ</div>
      <h1 style="margin:0;font-size:26px;font-weight:600">Bạn nghe thấy chữ nào?</h1>
      <button type="button" aria-label="Phát lại âm thanh" style="width:80px;height:80px;border-radius:999px;border:0;background:#587A62;color:#fff;display:flex;align-items:center;justify-content:center">{SPK.format(s=34)}</button>
      <div style="width:100%;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px">
        <sc-for list="{{{{options}}}}" as="o" hint-placeholder-count="4">
          <button type="button" style="min-height:120px;border-radius:18px;border:2px solid {{{{o.bd}}}};background:{{{{o.bg}}}};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#333D38"><span lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-size:56px;line-height:1.1">{{{{o.ch}}}}</span><span style="font-size:12px;font-weight:600;color:{{{{o.tc}}}};min-height:16px">{{{{o.tag}}}}</span></button>
        </sc-for>
      </div>
    </section>
    <div role="status" style="background:#F8ECEB;border-radius:18px;padding:18px 22px;display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between">
      <div style="display:flex;gap:14px;align-items:flex-start;flex:1 1 320px"><span style="flex:0 0 28px;height:28px;border-radius:999px;background:#A84C48;display:flex;align-items:center;justify-content:center" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></span>
      <div><div style="font-size:16px;font-weight:600;color:#8A3A36">Chưa đúng. Đáp án là か (ka).</div><p style="margin:4px 0 0;font-size:14px;line-height:1.55;color:#4A3A39">き đọc là "ki", dễ nhầm vì cùng hàng K. Chữ này sẽ vào hàng ôn tập.</p></div></div>
      <a href="#" style="display:inline-flex;align-items:center;justify-content:center;height:52px;padding:0 36px;border-radius:12px;background:#587A62;color:#fff;font-size:16px;font-weight:600">Tiếp tục</a>
    </div>
  </main>
</div>'''
sc="""return { options: [
      { ch: 'き', bd: '#A84C48', bg: '#F8ECEB', tag: '✗ Bạn chọn', tc: '#8A3A36' },
      { ch: 'か', bd: '#3F6A4E', bg: '#EAF2EB', tag: '✓ Đáp án đúng', tc: '#2F5A3E' },
      { ch: 'け', bd: '#E7E5DD', bg: '#fff', tag: '', tc: '#5F6962' },
      { ch: 'こ', bd: '#E7E5DD', bg: '#fff', tag: '', tc: '#5F6962' } ] };"""
files['PracticeSessionDesktop']=page('Practice – Phiên luyện (Desktop)',dq,script=sc,preview='"$preview":{"width":1280,"height":800}')

for k,v in files.items(): open(OUT+k+'.dc.html','w',encoding='utf-8').write(v)
c=json.load(open(OUT+'canvas.json')); b=c['boards']
yc=b['Sidebar.dc.html']['y']          # components row currently here
yp=yc                                 # practice row takes this slot
names=[('PracticeMobile','P1 Practice Center'),('PracticeMode','P2 Chọn kiểu luyện'),('PracticeQuestion','P3 Câu hỏi'),('PracticeResult','P4 Kết quả')]
for i,(f,t) in enumerate(names):
    d={"x":i*470,"y":yp,"w":390,"h":844,"title":t+' – Mobile'}
    if f!='PracticeResult': d["is_interactive"]=True
    b[f+'.dc.html']=d
b['PracticeSessionDesktop.dc.html']={"x":1880,"y":yp,"w":1280,"h":800,"title":"P3 Câu hỏi – Desktop","expand":"fill"}
c['notes']['t4']={"x":0,"y":yp-250,"text":"Practice · luyện tập","kind":"title1","maxW":3200}
ycn=yp+844+120
b['Sidebar.dc.html']['y']=ycn; b['BottomNav.dc.html']['y']=ycn
for k in b:
    if k not in c['order']: c['order'].append(k)
for k in ['Sidebar.dc.html','BottomNav.dc.html']:
    c['order'].remove(k); c['order'].append(k)
json.dump(c,open(OUT+'canvas.json','w'),ensure_ascii=False)
print(yp,ycn)
