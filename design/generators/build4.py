import json
from build import page, ROOT, OUT
CLOSE='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>'
SPK='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"></path></svg>'
def audio(label='Phát âm'): return f'<button type="button" aria-label="{label}" style="flex:0 0 44px;width:44px;height:44px;border-radius:999px;border:1px solid #9BBCA5;background:#fff;color:#2F4A39;display:flex;align-items:center;justify-content:center">{SPK}</button>'
def btn(href,label,h=52): return f'<a href="{href}" style="display:flex;align-items:center;justify-content:center;height:{h}px;border-radius:12px;background:#587A62;color:#fff;font-size:16px;font-weight:600">{label}</a>'
CARD='background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:20px;display:flex;flex-direction:column;gap:14px;min-width:0'
LBL=lambda t:f'<span style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">{t}</span>'
def frame(step,sub,title,main,footer):
    bars=''.join(f'<li style="flex:1 1 0;height:5px;border-radius:999px;background:{"#587A62" if i<step else ("#9BBCA5" if i==step else "#E7E5DD")}"></li>' for i in range(5))
    return f'''<div style="{ROOT}">
  <header style="background:#fff;border-bottom:1px solid #E7E5DD;padding:8px 8px 12px;display:flex;flex-direction:column;gap:8px">
    <div style="display:flex;align-items:center;gap:4px"><a href="#" aria-label="Thoát bài" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#5F6962">{CLOSE}</a><div style="flex:1;min-width:0"><div style="font-size:11px;color:#5F6962">{sub}</div><div style="font-size:15px;font-weight:600">{title}</div></div></div>
    <ol aria-label="Các bước của bài học" style="list-style:none;margin:0;padding:0 8px;display:flex;gap:4px">{bars}</ol>
  </header>
  <main style="flex:1;min-height:0;overflow:hidden;padding:16px;display:flex;flex-direction:column;gap:12px">{main}</main>
  <footer style="background:#fff;border-top:1px solid #E7E5DD;padding:12px 16px 24px;display:flex;gap:12px"><a href="#" style="flex:0 0 auto;display:flex;align-items:center;justify-content:center;height:48px;padding:0 20px;border-radius:10px;border:1px solid #E7E5DD;font-size:14px;font-weight:500;color:#5F6962">Quay lại</a><a href="#" style="flex:1;display:flex;align-items:center;justify-content:center;height:48px;border-radius:10px;background:#587A62;color:#fff;font-size:15px;font-weight:600">{footer}</a></footer>
</div>'''

# ---------- blocks (markup + js data)
vocab=(f'''<section aria-label="Từ vựng" style="{CARD}">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px">{LBL('TỪ VỰNG · CHÀO HỎI CƠ BẢN')}<span style="font-size:12px;color:#5F6962">3 từ mới</span></div>
  <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px">
    <sc-for list="{{{{words}}}}" as="w" hint-placeholder-count="3">
      <li style="border-radius:16px;border:{{{{w.bd}}}};background:{{{{w.bg}}}};padding:12px 14px;display:flex;flex-direction:column;gap:8px">
        <div style="display:flex;align-items:center;gap:12px"><div style="flex:1;min-width:0"><div lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-size:22px;font-weight:600;line-height:1.3">{{{{w.jp}}}}</div><div style="font-size:12px;color:#5F6962">{{{{w.ro}}}}</div><div style="font-size:14px;margin-top:2px">{{{{w.vi}}}}</div></div>{audio()}</div>
        <sc-if value="{{{{w.ex}}}}" hint-placeholder-val="{{{{ false }}}}"><div style="border-top:1px solid #E7E5DD;padding-top:8px"><div lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-size:16px">{{{{w.exjp}}}}</div><div style="font-size:13px;color:#5F6962;margin-top:2px">{{{{w.exvi}}}}</div></div></sc-if>
      </li>
    </sc-for>
  </ul>
</section>''',"""words: [
      { jp: 'こんにちは', ro: 'konnichiwa', vi: 'Xin chào (ban ngày)', ex: false, bd: '1px solid #E7E5DD', bg: '#fff' },
      { jp: 'ありがとうございます', ro: 'arigatou gozaimasu', vi: 'Cảm ơn (lịch sự)', ex: true, exjp: 'どうも ありがとうございます。', exvi: 'Cảm ơn bạn rất nhiều.', bd: '2px solid #587A62', bg: '#EEF4EE' },
      { jp: 'すみません', ro: 'sumimasen', vi: 'Xin lỗi / Xin phép cho hỏi', ex: false, bd: '1px solid #E7E5DD', bg: '#fff' } ]""")
parts=lambda items:''.join(f'<span lang="ja" style="display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border-radius:10px;background:{bg};color:{c};font-family:\'Noto Sans JP\',sans-serif;font-size:17px;font-weight:600">{t}</span>' for t,bg,c in items)
pat=parts([('N1','#DCEBDD','#2F4A39'),('は','#F8ECEE','#6A3F46'),('N2','#E5EDF2','#2F4C5E'),('です','#F7F1DF','#5E4818')])
grammar=(f'''<section aria-label="Ngữ pháp" style="{CARD}">
  {LBL('NGỮ PHÁP · CÂU DANH TỪ')}
  <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">{pat}</div>
  <p style="margin:0;font-size:15px;line-height:1.55"><strong>Nghĩa:</strong> N1 là N2. Dùng để giới thiệu hoặc nói về ai, cái gì.</p>
  <div style="display:flex;flex-direction:column;gap:8px">
    <sc-for list="{{{{examples}}}}" as="e" hint-placeholder-count="2"><div style="background:#F7F5EF;border-radius:14px;padding:10px 14px;display:flex;align-items:center;gap:10px"><div style="flex:1;min-width:0"><div lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-size:18px;font-weight:500">{{{{e.jp}}}}</div><div style="font-size:13px;color:#5F6962;margin-top:2px">{{{{e.vi}}}}</div></div>{audio()}</div></sc-for>
  </div>
  <div style="background:#F7F1E5;border-radius:14px;padding:12px 14px;font-size:13px;line-height:1.55;color:#4A3F25"><strong style="color:#7A5A1E">Lỗi thường gặp:</strong> trợ từ <span lang="ja">は</span> đọc là "wa", không phải "ha".</div>
</section>''',"""examples: [
      { jp: 'わたしは がくせいです。', vi: 'Tôi là sinh viên.' },
      { jp: 'たなかさんは せんせいです。', vi: 'Anh Tanaka là giáo viên.' } ]""")
kanji=(f'''<section aria-label="Kanji" style="{CARD}">
  {LBL('KANJI · 日')}
  <div style="display:flex;gap:16px;align-items:center">
    <div lang="ja" style="flex:0 0 112px;height:112px;border-radius:22px;background:#F7F1DF;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:80px;font-weight:500;color:#333D38">日</div>
    <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px"><div style="font-size:18px;font-weight:600">Ngày; mặt trời</div><div style="font-size:13px;color:#5F6962">4 nét</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px"><span style="font-size:12px;padding:3px 10px;border-radius:999px;background:#EEF4EE;color:#2F4A39"><b>On</b> ニチ・ジツ</span><span style="font-size:12px;padding:3px 10px;border-radius:999px;background:#F8ECEE;color:#6A3F46"><b>Kun</b> ひ・か</span></div></div>
  </div>
  <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px">
    <sc-for list="{{{{kwords}}}}" as="k" hint-placeholder-count="3"><li style="display:flex;align-items:center;gap:12px;padding:6px 0;border-top:1px solid #E7E5DD"><span lang="ja" style="flex:0 0 96px;font-family:'Noto Sans JP',sans-serif;font-size:20px;font-weight:500">{{{{k.w}}}}</span><span lang="ja" style="flex:0 0 96px;font-size:14px;color:#5F6962">{{{{k.r}}}}</span><span style="flex:1;font-size:14px">{{{{k.m}}}}</span></li></sc-for>
  </ul>
  <div data-picture-slot style="width:100%;height:72px;border-radius:14px;background:#F2F1EB;border:1px dashed #9AA19B;display:flex;align-items:center;justify-content:center;font-size:12px;color:#5F6962">Hình thứ tự nét (từ dữ liệu CMS)</div>
</section>''',"""kwords: [
      { w: '日本', r: 'にほん', m: 'Nhật Bản' },
      { w: '毎日', r: 'まいにち', m: 'Mỗi ngày' },
      { w: '日曜日', r: 'にちようび', m: 'Chủ nhật' } ]""")
conv=(f'''<section aria-label="Hội thoại" style="{CARD}">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">{LBL('HỘI THOẠI · GIỚI THIỆU')}<div style="display:flex;gap:6px"><span style="font-size:12px;font-weight:600;padding:6px 10px;border-radius:999px;background:#EEF4EE;color:#2F4A39">Dịch: Bật</span><span style="font-size:12px;font-weight:600;padding:6px 10px;border-radius:999px;border:1px solid #E7E5DD;color:#5F6962">Romaji: Tắt</span></div></div>
  <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px">
    <sc-for list="{{{{lines}}}}" as="l" hint-placeholder-count="3"><li style="display:flex;gap:10px;align-items:flex-start"><span style="flex:0 0 36px;height:36px;border-radius:999px;background:{{{{l.bg}}}};color:#333D38;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700" aria-label="{{{{l.who}}}}">{{{{l.init}}}}</span><div style="flex:1;min-width:0;background:{{{{l.bubble}}}};border-radius:16px;padding:10px 14px"><div lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-size:17px;line-height:1.5">{{{{l.jp}}}}</div><div style="font-size:13px;color:#5F6962;margin-top:2px">{{{{l.vi}}}}</div></div>{audio()}</li></sc-for>
  </ul>
</section>''',"""lines: [
      { who: 'Tanaka', init: 'T', bg: '#DCEBDD', bubble: '#F7F5EF', jp: 'はじめまして。たなかです。', vi: 'Rất vui được gặp bạn. Tôi là Tanaka.' },
      { who: 'Linh', init: 'L', bg: '#F8ECEE', bubble: '#EEF4EE', jp: 'はじめまして。リンです。ベトナムから きました。', vi: 'Rất vui được gặp bạn. Tôi là Linh. Tôi đến từ Việt Nam.' },
      { who: 'Tanaka', init: 'T', bg: '#DCEBDD', bubble: '#F7F5EF', jp: 'よろしく おねがいします。', vi: 'Rất mong được giúp đỡ.' } ]""")
files={}
def mob(name,title,sub,ttl,blk,step,footer='Tiếp tục'):
    html,js=blk
    files[name]=page(title,frame(step,sub,ttl,html,footer),script='return { '+js+' };')
mob('VocabMobile','Lesson – Từ vựng (Mobile)','Phase 03 · Unit 01 – Chào hỏi','Chào hỏi cơ bản',vocab,1)
mob('GrammarMobile','Lesson – Ngữ pháp (Mobile)','Phase 04 · Unit 02 – Câu danh từ','N1 は N2 です',grammar,1)
mob('KanjiMobile','Lesson – Kanji (Mobile)','Phase 05 · Unit 02 – Thời gian','Kanji 日',kanji,1)
mob('ConvMobile','Lesson – Hội thoại (Mobile)','Phase 03 · Unit 02 – Tự giới thiệu','Giới thiệu bản thân',conv,1)

# lesson question mobile (correct state)
qmain='''
    <div><div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">LUYỆN TẬP · CÂU 2 / 3</div><h1 style="margin:4px 0 0;font-size:20px;font-weight:600">Chữ nào đọc là "ku"?</h1></div>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:4px">
      <sc-for list="{{options}}" as="o" hint-placeholder-count="4"><button type="button" style="min-height:104px;border-radius:16px;border:2px solid {{o.bd}};background:{{o.bg}};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#333D38"><span lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-size:48px;line-height:1.1">{{o.ch}}</span><span style="font-size:12px;font-weight:600;color:#2F5A3E;min-height:16px">{{o.tag}}</span></button></sc-for>
    </div>
    <div role="status" style="background:#EAF2EB;border-radius:16px;padding:14px 16px;display:flex;gap:12px;align-items:flex-start;margin-top:4px"><span style="flex:0 0 26px;height:26px;border-radius:999px;background:#3F6A4E;display:flex;align-items:center;justify-content:center" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span><div><div style="font-size:15px;font-weight:600;color:#2F5A3E">Chính xác!</div><p style="margin:3px 0 0;font-size:13px;line-height:1.5;color:#2F4A39">く đọc là "ku". Phụ âm k ghép với nguyên âm u.</p></div></div>'''
files['LessonQuestionMobile']=page('Lesson – Câu hỏi (Mobile)',frame(1,'Unit 03 – Hàng K và S · Bước 2/5','か・き・く・け・こ',qmain,'Tiếp tục'),script="""return { options: [
      { ch: 'か', bd: '#E7E5DD', bg: '#fff', tag: '' }, { ch: 'く', bd: '#3F6A4E', bg: '#EAF2EB', tag: '✓ Bạn chọn đúng' },
      { ch: 'け', bd: '#E7E5DD', bg: '#fff', tag: '' }, { ch: 'こ', bd: '#E7E5DD', bg: '#fff', tag: '' } ] };""")

# completion (mobile + desktop share inner)
def complete(desktop):
    pad='32px 20px 8px' if not desktop else '40px 32px'
    inner=f'''<div style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center">
      <div style="width:72px;height:72px;border-radius:999px;background:#587A62;display:flex;align-items:center;justify-content:center"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></div>
      <h1 style="margin:10px 0 0;font-size:{'32px' if desktop else '26px'};font-weight:700">Hoàn thành bài học!</h1>
      <p lang="ja" style="margin:0;font-size:15px;color:#5F6962;font-family:'Noto Sans JP',sans-serif">か・き・く・け・こ</p>
      <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;justify-content:center"><span style="font-size:13px;font-weight:600;padding:6px 14px;border-radius:999px;background:#F7F1DF;color:#5E4818">+30 XP</span><span style="font-size:13px;font-weight:600;padding:6px 14px;border-radius:999px;background:#DCEBDD;color:#2F4A39">Chuỗi 8 ngày</span></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">
      <sc-for list="{{{{stats}}}}" as="s" hint-placeholder-count="3"><div style="background:#fff;border:1px solid #E7E5DD;border-radius:14px;padding:12px 8px;text-align:center"><div style="font-size:20px;font-weight:600">{{{{s.v}}}}</div><div style="font-size:12px;color:#5F6962;margin-top:2px">{{{{s.l}}}}</div></div></sc-for>
    </div>
    <section aria-label="Kiến thức vừa học" style="background:#fff;border:1px solid #E7E5DD;border-radius:16px;padding:14px 16px;display:flex;flex-direction:column;gap:10px">
      <div style="font-size:14px;font-weight:600">Bạn vừa học</div>
      <div style="display:flex;gap:8px"><sc-for list="{{{{kana}}}}" as="k" hint-placeholder-count="5"><span lang="ja" style="flex:1;height:48px;border-radius:12px;background:#EEF4EE;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:24px;color:#2F4A39">{{{{k}}}}</span></sc-for></div>
      <p style="margin:0;font-size:13px;line-height:1.5;color:#5F6962">Đã thêm 2 chữ (き, け) vào hàng ôn tập. Hoàn thành bài chưa có nghĩa là đã thuộc, hệ thống sẽ nhắc bạn ôn lại sau 1 ngày.</p>
    </section>
    <section aria-label="Bài tiếp theo" style="background:#EEF4EE;border-radius:16px;padding:14px 16px;display:flex;align-items:center;gap:12px"><div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">BÀI TIẾP THEO</div><div lang="ja" style="font-size:18px;font-weight:700;font-family:'Noto Sans JP',sans-serif;margin-top:2px">さ・し・す・せ・そ</div></div><span style="font-size:12px;color:#5F6962">7 phút</span></section>'''
    foot=f'''<div style="display:flex;flex-direction:column;gap:4px">{btn('#','Học bài tiếp theo')}<a href="#" style="display:flex;align-items:center;justify-content:center;height:46px;font-size:14px;font-weight:600;color:#2F4A39">Về lộ trình</a></div>'''
    return inner,foot
inner,foot=complete(False)
files['CompleteMobile']=page('Lesson – Hoàn thành (Mobile)',f'''<div style="{ROOT}"><main style="flex:1;min-height:0;overflow:hidden;padding:32px 20px 8px;display:flex;flex-direction:column;gap:16px">{inner}</main><footer style="padding:8px 16px 16px">{foot}</footer></div>''',script="return { stats: [{ v: '4/5', l: 'Câu đúng' }, { v: '6 phút', l: 'Thời gian' }, { v: '270', l: 'XP / 300' }], kana: ['か','き','く','け','こ'] };")
inner,foot=complete(True)
files['CompleteDesktop']=page('Lesson – Hoàn thành (Desktop)',f'''<div style="display:flex;flex-direction:column;background:#F7F5EF;min-height:860px;font-family:Inter,'Noto Sans JP',system-ui,sans-serif;color:#333D38"><main style="flex:1;width:100%;max-width:640px;box-sizing:border-box;margin:0 auto;padding:48px 24px;display:flex;flex-direction:column;gap:20px">{inner}<div style="margin-top:8px">{foot}</div></main></div>''',script="return { stats: [{ v: '4/5', l: 'Câu đúng' }, { v: '6 phút', l: 'Thời gian' }, { v: '270 / 300', l: 'XP lên cấp 4' }], kana: ['か','き','く','け','こ'] };",preview='"$preview":{"width":1280,"height":860}')

# blocks desktop library
html_v,js_v=vocab; html_g,js_g=grammar; html_k,js_k=kanji; html_c,js_c=conv
files['BlocksDesktop']=page('Lesson – Thư viện khối nội dung (Desktop)',f'''<div style="display:flex;flex-direction:column;background:#F7F5EF;min-height:1180px;font-family:Inter,'Noto Sans JP',system-ui,sans-serif;color:#333D38;padding:32px 48px 48px;gap:24px;box-sizing:border-box">
  <header><h1 style="margin:0;font-size:26px;font-weight:600">Các khối nội dung của bài học</h1><p style="margin:6px 0 0;font-size:14px;color:#5F6962;max-width:720px;line-height:1.55">Mỗi bài học được ghép từ các khối này, lấy dữ liệu từ CMS. Thêm bài mới không cần sửa giao diện, miễn dùng các khối đã hỗ trợ.</p></header>
  <div style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start">
    <div style="flex:1 1 480px;min-width:0;display:flex;flex-direction:column;gap:24px">{html_v}{html_g}</div>
    <div style="flex:1 1 480px;min-width:0;display:flex;flex-direction:column;gap:24px">{html_k}{html_c}</div>
  </div>
</div>''',script='return { '+', '.join([js_v,js_g,js_k,js_c])+' };',preview='"$preview":{"width":1280,"height":1180}')

# states board
def dlg(title,body,b1,b2): return f'<div style="background:rgba(30,40,32,.5);border-radius:16px;padding:32px 24px;display:flex;justify-content:center"><div role="dialog" aria-label="{title}" style="width:100%;max-width:360px;background:#fff;border-radius:20px;padding:22px;display:flex;flex-direction:column;gap:10px"><h3 style="margin:0;font-size:18px;font-weight:600">{title}</h3><p style="margin:0;font-size:14px;line-height:1.55;color:#5F6962">{body}</p><div style="display:flex;flex-direction:column;gap:8px;margin-top:6px"><a href="#" style="display:flex;align-items:center;justify-content:center;height:46px;border-radius:10px;background:#587A62;color:#fff;font-size:15px;font-weight:600">{b1}</a><a href="#" style="display:flex;align-items:center;justify-content:center;height:46px;border-radius:10px;border:1px solid #E7E5DD;font-size:14px;font-weight:500;color:#5F6962">{b2}</a></div></div></div>'
P='background:#fff;border:1px solid #E7E5DD;border-radius:24px;padding:20px;display:flex;flex-direction:column;gap:12px;min-width:0'
cap=lambda t,s:f'<div><h2 style="margin:0;font-size:16px;font-weight:600">{t}</h2><p style="margin:2px 0 0;font-size:13px;color:#5F6962">{s}</p></div>'
files['LearnStates']=page('Learn – Các trạng thái (Desktop)',f'''<div style="display:flex;flex-direction:column;background:#F7F5EF;min-height:880px;font-family:Inter,'Noto Sans JP',system-ui,sans-serif;color:#333D38;padding:32px 48px 48px;gap:24px;box-sizing:border-box">
  <h1 style="margin:0;font-size:26px;font-weight:600">Trạng thái của phần Học</h1>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px">
    <section style="{P}">{cap('Bấm vào bài đã khóa','Giải thích lý do và chỉ đường tới bài cần học.')}{dlg('Bài này chưa mở','Hoàn thành bài か・き・く・け・こ để mở さ・し・す・せ・そ. Các bài đã học luôn xem lại được.','Về bài cần học','Đóng')}</section>
    <section style="{P}">{cap('Thoát bài giữa chừng','Tiến độ không bị mất, người học yên tâm thoát.')}{dlg('Thoát bài học?','Các bước đã xong được lưu. Lần sau bạn tiếp tục từ bước 2: Ghi nhớ.','Tiếp tục học','Thoát')}</section>
    <section style="{P}">{cap('Không lưu được tiến độ','Không báo "đã lưu" khi lưu thất bại. Người học vẫn học tiếp.')}
      <div role="alert" style="background:#F7F1E5;border:1px solid #E8D7A8;border-radius:16px;padding:14px 16px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between"><div style="flex:1 1 220px;font-size:14px;line-height:1.5;color:#4A3F25"><strong style="color:#7A5A1E">Chưa lưu được tiến độ.</strong> Bạn vẫn học tiếp được, mình sẽ thử lưu lại.</div><a href="#" style="display:inline-flex;align-items:center;height:44px;padding:0 20px;border-radius:10px;border:1.5px solid #587A62;color:#2F4A39;font-size:14px;font-weight:600;background:#fff">Thử lại</a></div>
      <p style="margin:0;font-size:13px;color:#5F6962;line-height:1.5">Nếu vẫn lỗi, gợi ý xuất bản sao lưu từ mục Hành trình.</p></section>
    <section style="{P}">{cap('Trạng thái của một bài','Mỗi trạng thái có nhãn chữ, không chỉ dựa vào màu.')}
      <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px">
        <sc-for list="{{{{rows}}}}" as="r" hint-placeholder-count="5"><li style="display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:14px;background:#F7F5EF"><span style="flex:0 0 28px;height:28px;border-radius:999px;background:{{{{r.cb}}}};color:{{{{r.cc}}}};display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700">{{{{r.ic}}}}</span><span lang="ja" style="flex:1;font-size:15px;font-weight:600;font-family:'Noto Sans JP',sans-serif">{{{{r.t}}}}</span><span style="font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:{{{{r.bb}}}};color:{{{{r.bc}}}}">{{{{r.l}}}}</span></li></sc-for>
      </ul></section>
  </div>
</div>''',script="""const R = (ic, t, l, cb, cc, bb, bc) => ({ ic, t, l, cb, cc, bb, bc });
    return { rows: [R('✓','あ・い・う・え・お','Hoàn thành','#587A62','#fff','#DCEBDD','#2F4A39'), R('★','Giới thiệu chữ viết','Đã thuộc','#E8D7A8','#5E4818','#F7F1DF','#5E4818'), R('▶','か・き・く・け・こ','Đang học 40%','#9BBCA5','#fff','#DCEBDD','#2F4A39'), R('○','Luyện đọc hàng K','Sẵn sàng','#fff','#2F4A39','#EEF4EE','#2F4A39'), R('🔒'.slice(0,0)+'–','さ・し・す・せ・そ','Đã khóa','#F2F1EB','#5F6962','#F2F1EB','#5F6962')] };""",preview='"$preview":{"width":1280,"height":880}')

for k,v in files.items(): open(OUT+k+'.dc.html','w',encoding='utf-8').write(v)
c=json.load(open(OUT+'canvas.json')); b=c['boards']
yL=6968+844+300
mobs=[('VocabMobile','L1 Từ vựng',True),('GrammarMobile','L2 Ngữ pháp',True),('KanjiMobile','L3 Kanji',True),('ConvMobile','L4 Hội thoại',True),('LessonQuestionMobile','L5 Câu hỏi (đúng)',True),('CompleteMobile','L6 Hoàn thành',False)]
for i,(f,t,_) in enumerate(mobs): b[f+'.dc.html']={"x":i*470,"y":yL,"w":390,"h":844,"title":t+' – Mobile'}
yD=yL+844+120
b['CompleteDesktop.dc.html']={"x":0,"y":yD,"w":1280,"h":860,"title":"L6 Hoàn thành – Desktop","expand":"fill"}
b['BlocksDesktop.dc.html']={"x":1360,"y":yD,"w":1280,"h":1180,"title":"L1–L4 Khối nội dung – Desktop","expand":"fill"}
b['LearnStates.dc.html']={"x":2720,"y":yD,"w":1280,"h":880,"title":"L7 Trạng thái – Desktop","expand":"fill"}
c['notes']['t5']={"x":0,"y":yL-250,"text":"Learn · bổ sung các khối nội dung, hoàn thành bài và trạng thái","kind":"title1","maxW":3200}
ycn=yD+1180+120
b['Sidebar.dc.html']['y']=ycn; b['BottomNav.dc.html']['y']=ycn
for k in b:
    if k not in c['order']: c['order'].append(k)
for k in ['Sidebar.dc.html','BottomNav.dc.html']:
    c['order'].remove(k); c['order'].append(k)
json.dump(c,open(OUT+'canvas.json','w'),ensure_ascii=False)
print(yL,yD,ycn,list(files))
