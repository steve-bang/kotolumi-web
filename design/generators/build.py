import os
OUT='/home/claude/nj/project/'
FONT='''<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+JP:wght@400;500;700&display=swap" rel="stylesheet">'''
def page(title, body, props='{}', script='return {};', preview='"$preview":{"width":390,"height":844}'):
    return f'''<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONT}
<style>body{{margin:0}}a{{text-decoration:none}}button{{font-family:inherit}}</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{{preview}}}'>
class Component extends DCLogic {{
  renderVals() {{
    {script}
  }}
}}
</script>
</body>
</html>
'''
ROOT="width:390px;height:844px;box-sizing:border-box;display:flex;flex-direction:column;background:#F7F5EF;overflow:hidden;font-family:Inter,'Noto Sans JP',system-ui,sans-serif;color:#333D38"
def bar(step, back):
    segs=''.join(f'<li style="flex:1 1 0;height:6px;border-radius:999px;background:{"#587A62" if i<step else ("#9BBCA5" if i==step else "#E7E5DD")}"></li>' for i in range(5))
    return f'''<header style="padding:8px 8px 4px;display:flex;align-items:center;gap:6px">
    <a href="{back}" aria-label="Quay lại" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#5F6962"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg></a>
    <ol aria-label="Bước {step+1} trên 5" style="flex:1;list-style:none;margin:0;padding:0;display:flex;gap:4px">{segs}</ol>
    <a href="OnbReady.dc.html" style="height:44px;padding:0 10px;display:flex;align-items:center;font-size:14px;font-weight:500;color:#5F6962">Bỏ qua</a>
  </header>'''
def cta(href, label, extra=''):
    return f'''<footer style="padding:12px 16px 24px;display:flex;flex-direction:column;gap:8px">
    {extra}<a href="{href}" style="display:flex;align-items:center;justify-content:center;height:52px;border-radius:12px;background:#587A62;color:#fff;font-size:16px;font-weight:600">{label}</a>
  </footer>'''
def shell(bar_html, main, footer):
    return f'''<div style="{ROOT}">
  {bar_html}
  <main style="flex:1;min-height:0;overflow:hidden;padding:12px 20px 8px;display:flex;flex-direction:column;gap:16px">
{main}
  </main>
  {footer}
</div>'''
H1='margin:0;font-size:26px;font-weight:700;line-height:1.25;letter-spacing:-.01em'
SUB='margin:8px 0 0;font-size:15px;line-height:1.55;color:#5F6962'
def head(t,s): return f'<div><h1 style="{H1}">{t}</h1><p style="{SUB}">{s}</p></div>'

radio='''<button type="button" role="radio" aria-checked="{{o.chk}}" style="width:100%;text-align:left;box-sizing:border-box;display:flex;align-items:center;gap:14px;padding:16px;border-radius:16px;border:2px solid {{o.bd}};background:{{o.bg}};color:#333D38;min-height:72px">
          <span style="flex:0 0 24px;height:24px;border-radius:999px;box-sizing:border-box;border:2px solid {{o.rb}};display:flex;align-items:center;justify-content:center"><span style="width:12px;height:12px;border-radius:999px;background:{{o.dot}}"></span></span>
          <span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px">
            <span style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><span style="font-size:16px;font-weight:600">{{o.title}}</span><sc-if value="{{o.tag}}" hint-placeholder-val="{{ true }}"><span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:#F7F1DF;color:#5E4818">Đề xuất</span></sc-if></span>
            <span style="font-size:13px;line-height:1.5;color:#5F6962">{{o.desc}}</span>
          </span>
        </button>'''
def opts_js(items, sel=0):
    # items: list of (title, desc, tag)
    import json
    arr=json.dumps([dict(title=t,desc=d,tag=g) for t,d,g in items],ensure_ascii=False)
    return f'''const sel = {sel}; const items = {arr};
    return {{ opts: items.map((o, i) => ({{ ...o, chk: i === sel ? 'true' : 'false', bd: i === sel ? '#587A62' : '#E7E5DD', bg: i === sel ? '#EEF4EE' : '#fff', rb: i === sel ? '#587A62' : '#9AA19B', dot: i === sel ? '#587A62' : 'transparent' }})) }};'''
def radiolist(label):
    return f'''    <div role="radiogroup" aria-label="{label}" style="display:flex;flex-direction:column;gap:10px">
      <sc-for list="{{{{opts}}}}" as="o" hint-placeholder-count="3">
        {radio}
      </sc-for>
    </div>'''

files={}

# ---- O1 Welcome (mobile)
welcome_main=f'''    <div style="display:flex;align-items:center;gap:10px;margin-top:4px">
      <div lang="ja" style="width:36px;height:36px;border-radius:10px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:22px;font-weight:700">あ</div>
      <div style="font-size:16px;font-weight:600">Nihongo Journey</div>
    </div>
    <div aria-hidden="true" style="position:relative;height:184px;border-radius:28px;background:#EEF4EE;overflow:hidden">
      <div lang="ja" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:128px;height:128px;border-radius:32px;background:#fff;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:84px;font-weight:500;color:#2F4A39;border:1px solid #E7E5DD">あ</div>
      <div lang="ja" style="position:absolute;right:28px;top:22px;width:56px;height:56px;border-radius:16px;background:#F8ECEE;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:32px;color:#5F6962">ア</div>
      <div lang="ja" style="position:absolute;left:28px;bottom:22px;width:56px;height:56px;border-radius:16px;background:#F7F1DF;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:32px;color:#5E4818">日</div>
    </div>
    <div><h1 style="{H1};font-size:30px">Học tiếng Nhật từ số 0 đến N5</h1><p style="{SUB}">Mỗi ngày 15–20 phút. Học đúng thứ tự, không bỏ sót nền tảng.</p></div>
    <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px">
      <sc-for list="{{{{perks}}}}" as="p" hint-placeholder-count="3">
        <li style="display:flex;align-items:center;gap:10px;font-size:15px;font-weight:500"><span style="flex:0 0 22px;height:22px;border-radius:999px;background:#DCEBDD;display:flex;align-items:center;justify-content:center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#2F4A39" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span>{{{{p}}}}</li>
      </sc-for>
    </ul>'''
welcome_foot='''<footer style="padding:8px 16px 16px;display:flex;flex-direction:column;gap:4px">
    <a href="OnbLevel.dc.html" style="display:flex;align-items:center;justify-content:center;height:54px;border-radius:12px;background:#587A62;color:#fff;font-size:16px;font-weight:600">Bắt đầu học</a>
    <a href="OnbLevel.dc.html" style="display:flex;align-items:center;justify-content:center;height:44px;font-size:14px;font-weight:600;color:#2F4A39">Mình đã biết một ít tiếng Nhật</a>
    <a href="AuthLoginMobile.dc.html" style="display:flex;align-items:center;justify-content:center;height:44px;font-size:14px;color:#5F6962;text-decoration:underline">Đã có tài khoản? Đăng nhập</a>
  </footer>'''
files['OnbWelcome']=page('Onboarding 1 – Chào mừng', shell('<div style="height:8px"></div>',welcome_main,welcome_foot), script="return { perks: ['Miễn phí 100%, không quảng cáo', 'Học ngay, không cần đăng ký trước', 'Tạo tài khoản sau để học trên mọi thiết bị'] };")

# ---- O2 Level
files['OnbLevel']=page('Onboarding 2 – Trình độ', shell(bar(0,'OnbWelcome.dc.html'),
  head('Bạn đang ở đâu trên hành trình?','Chọn một mục. Bạn có thể đổi lại sau.')+'\n'+radiolist('Trình độ hiện tại')+'''
    <p style="margin:0;font-size:12px;line-height:1.5;color:#5F6962">Bài nâng cao chỉ mở khi bạn qua bài kiểm tra tương ứng. Bài đã qua luôn xem lại được.</p>''',
  cta('OnbScripts.dc.html','Tiếp tục')),
  script=opts_js([('Mình mới hoàn toàn','Bắt đầu từ chữ Hiragana, từng bước một.',True),('Mình đọc được Hiragana và Katakana','Làm bài kiểm tra ngắn để mở khóa các bài phù hợp.',False),('Mình đã học một ít','Làm bài kiểm tra xếp trình độ, mình sẽ gợi ý điểm bắt đầu.',False)]))

# ---- O3 Scripts
scripts_main=head('Tiếng Nhật có 3 loại chữ','Bạn học lần lượt, không phải học cùng lúc.')+'''
    <ol style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px">
      <sc-for list="{{items}}" as="s" hint-placeholder-count="3">
        <li style="display:flex;align-items:center;gap:14px;padding:14px;border-radius:18px;background:#fff;border:{{s.bd}}">
          <div lang="ja" aria-hidden="true" style="flex:0 0 64px;height:64px;border-radius:18px;background:{{s.tile}};display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:36px;font-weight:500;color:#333D38">{{s.glyph}}</div>
          <div style="flex:1;min-width:0">
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><span style="font-size:16px;font-weight:600">{{s.name}}</span><span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:{{s.tagBg}};color:{{s.tagC}}">{{s.tag}}</span></div>
            <div style="font-size:13px;line-height:1.5;color:#5F6962;margin-top:3px">{{s.desc}}</div>
          </div>
        </li>
      </sc-for>
    </ol>
    <p style="margin:0;font-size:14px;line-height:1.55;color:#333D38;background:#EEF4EE;border-radius:14px;padding:12px 14px">Hôm nay bạn chỉ cần làm quen với <strong>Hiragana</strong>. Phần còn lại sẽ mở dần theo tiến độ.</p>'''
files['OnbScripts']=page('Onboarding 3 – Ba loại chữ', shell(bar(1,'OnbLevel.dc.html'),scripts_main,cta('OnbGoal.dc.html','Tiếp tục')),
  script='''return { items: [
      { glyph: 'あ', name: 'Hiragana', tag: 'Học đầu tiên', desc: 'Chữ cơ bản, 46 chữ. Dùng cho hầu hết từ và ngữ pháp.', tile: '#DCEBDD', bd: '2px solid #587A62', tagBg: '#F7F1DF', tagC: '#5E4818' },
      { glyph: 'ア', name: 'Katakana', tag: 'Phase 2', desc: 'Dùng cho từ mượn, ví dụ コーヒー (cà phê).', tile: '#F8ECEE', bd: '1px solid #E7E5DD', tagBg: '#F2F1EB', tagC: '#5F6962' },
      { glyph: '日', name: 'Kanji', tag: 'Phase 5', desc: 'Chữ Hán, học song song với từ vựng và ví dụ.', tile: '#F7F1DF', bd: '1px solid #E7E5DD', tagBg: '#F2F1EB', tagC: '#5F6962' }
    ] };''')

# ---- O4 Goal
goal_note='<p style="margin:0;font-size:13px;line-height:1.5;color:#5F6962">Bỏ lỡ một ngày vẫn ổn, bạn chỉ cần quay lại.</p>'
files['OnbGoal']=page('Onboarding 4 – Mục tiêu ngày', shell(bar(2,'OnbScripts.dc.html'),
  head('Mỗi ngày bạn muốn học bao lâu?','Học đều mỗi ngày hiệu quả hơn học dồn.')+'\n'+radiolist('Mục tiêu mỗi ngày')+'\n    '+goal_note,
  cta('OnbDisplay.dc.html','Tiếp tục')),
  script=opts_js([('10 phút · Nhẹ nhàng','Phù hợp khi lịch trình bận rộn.',False),('15–20 phút · Cân bằng','Lộ trình tham khảo khoảng 26 tuần để hoàn thành N5.',True),('30 phút · Tăng tốc','Dành cho người muốn tiến nhanh hơn.',False)],1))

# ---- O5 Display
disp_main=head('Chọn cách hiển thị','Xem thử ngay bên dưới. Có thể đổi bất cứ lúc nào.')+'''
    <section aria-label="Xem trước" style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:6px">
      <span style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">XEM TRƯỚC</span>
      <div lang="ja" style="font-family:'Noto Sans JP',sans-serif;font-size:26px;line-height:2;color:#333D38"><ruby>私<rt style="font-size:11px;color:#5F6962">わたし</rt></ruby>は<ruby>学生<rt style="font-size:11px;color:#5F6962">がくせい</rt></ruby>です。</div>
      <div style="font-size:14px;color:#5F6962">watashi wa gakusei desu</div>
      <div style="font-size:14px">Tôi là sinh viên.</div>
    </section>
    <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px">
      <sc-for list="{{rows}}" as="r" hint-placeholder-count="3">
        <li style="display:flex;align-items:center;gap:12px;min-height:64px;border-top:1px solid #E7E5DD">
          <div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:600">{{r.name}}</div><div style="font-size:12px;line-height:1.45;color:#5F6962;margin-top:2px">{{r.desc}}</div></div>
          <button type="button" role="switch" aria-checked="{{r.chk}}" aria-label="{{r.name}}" style="flex:0 0 auto;width:52px;height:44px;border:0;background:transparent;padding:0;display:flex;align-items:center">
            <span style="width:52px;height:30px;border-radius:999px;background:{{r.track}};display:flex;align-items:center;justify-content:{{r.just}};padding:3px;box-sizing:border-box"><span style="width:24px;height:24px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(30,40,32,.25)"></span></span>
          </button>
        </li>
      </sc-for>
    </ul>'''
files['OnbDisplay']=page('Onboarding 5 – Hiển thị', shell(bar(3,'OnbGoal.dc.html'),disp_main,cta('OnbReady.dc.html','Tiếp tục')),
  script='''const raw = [['Romaji','Nên bật khi mới học. Sẽ giảm dần theo tiến độ.',true],['Furigana','Hiện cách đọc phía trên chữ Kanji.',true],['Tự phát âm','Tự đọc audio khi mở thẻ chữ mới.',false]];
    return { rows: raw.map(([name, desc, on]) => ({ name, desc, chk: on ? 'true' : 'false', track: on ? '#587A62' : '#9AA19B', just: on ? 'flex-end' : 'flex-start' })) };''')

# ---- O6 Ready
ready_main='''    <div style="display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding-top:4px">
      <div style="width:64px;height:64px;border-radius:999px;background:#587A62;display:flex;align-items:center;justify-content:center"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></div>
      <h1 style="'''+H1+'''">Bạn đã sẵn sàng!</h1>
      <p lang="ja" style="margin:0;font-size:14px;color:#3F6A4E;font-weight:500">さあ、はじめましょう</p>
    </div>
    <section aria-label="Kế hoạch của bạn" style="background:#fff;border:1px solid #E7E5DD;border-radius:18px;padding:4px 16px">
      <sc-for list="{{plan}}" as="p" hint-placeholder-count="3">
        <div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline;min-height:48px;padding:12px 0;box-sizing:border-box;border-top:{{p.bt}};font-size:14px"><span style="color:#5F6962">{{p.k}}</span><span style="font-weight:600;text-align:right">{{p.v}}</span></div>
      </sc-for>
    </section>
    <section aria-label="Bài đầu tiên" style="background:#EEF4EE;border-radius:18px;padding:14px 16px">
      <div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">BÀI ĐẦU TIÊN · 5 PHÚT</div>
      <div style="font-size:16px;font-weight:600;margin-top:4px">Giới thiệu hệ thống chữ viết tiếng Nhật</div>
    </section>
    <section aria-label="Lưu tiến độ" style="background:#F8ECEE;border-radius:18px;padding:14px 16px;font-size:13px;line-height:1.55;color:#4A4043">
      <strong style="font-size:14px;color:#333D38">Bạn đang học với tư cách khách.</strong><br>Tiến độ lưu trên máy này. Tạo tài khoản để không mất khi đổi máy.
      <a href="AuthRegisterMobile.dc.html" style="display:flex;align-items:center;min-height:44px;font-weight:600;color:#2F4A39;text-decoration:underline">Tạo tài khoản (không bắt buộc)</a>
    </section>'''
ready_foot='''<footer style="padding:8px 16px 16px;display:flex;flex-direction:column;gap:4px">
    <a href="LessonMobile.dc.html" style="display:flex;align-items:center;justify-content:center;height:54px;border-radius:12px;background:#587A62;color:#fff;font-size:16px;font-weight:600">Bắt đầu bài đầu tiên</a>
    <a href="HomeFirstRun.dc.html" style="display:flex;align-items:center;justify-content:center;height:44px;font-size:14px;font-weight:600;color:#2F4A39">Xem trang chủ trước</a>
  </footer>'''
files['OnbReady']=page('Onboarding 6 – Sẵn sàng', shell('<div style="height:8px"></div>',ready_main,ready_foot),
  script="""return { plan: [['Điểm bắt đầu','Hiragana, từ số 0'],['Mục tiêu','15–20 phút mỗi ngày'],['Hiển thị','Romaji bật · Furigana bật']].map(([k, v], i) => ({ k, v, bt: i ? '1px solid #E7E5DD' : 'none' })) };""")

# ---- Home first run with coach mark
home_main='''    <header style="padding-top:4px">
      <p lang="ja" style="margin:0;font-size:13px;font-weight:500;color:#3F6A4E">ようこそ</p>
      <h1 style="margin:2px 0 0;font-size:22px;font-weight:600;line-height:1.25">Chào mừng bạn đến Nihongo Journey</h1>
    </header>
    <section aria-label="Bước đầu tiên" style="position:relative;z-index:2;background:#fff;border:2px solid #587A62;border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:10px">
      <span style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#3F6A4E">BƯỚC ĐẦU TIÊN CỦA BẠN</span>
      <div><p style="margin:0;font-size:12px;color:#5F6962">Phase 01 › Unit 01 – Giới thiệu chữ viết</p><h2 style="margin:4px 0 2px;font-size:19px;font-weight:600;line-height:1.35">Giới thiệu hệ thống chữ viết tiếng Nhật</h2><p style="margin:0;font-size:13px;color:#5F6962">5 phút · không cần chuẩn bị gì</p></div>
      <a href="LessonMobile.dc.html" style="display:flex;align-items:center;justify-content:center;height:48px;border-radius:10px;background:#587A62;color:#fff;font-size:15px;font-weight:600">Bắt đầu học</a>
    </section>
    <div role="dialog" aria-label="Hướng dẫn 1 trên 3" style="position:relative;z-index:3;background:#333D38;color:#fff;border-radius:16px;padding:16px;margin-top:2px">
      <div style="position:absolute;top:-7px;left:40px;width:14px;height:14px;background:#333D38;transform:rotate(45deg)"></div>
      <div style="font-size:12px;color:#C9CFC9;margin-bottom:4px">1 / 3</div>
      <div style="font-size:15px;font-weight:600;line-height:1.4">Đây là bài học tiếp theo của bạn</div>
      <p style="margin:4px 0 12px;font-size:13px;line-height:1.5;color:#E7E5DD">Mỗi ngày, trang chủ luôn cho bạn biết nên học gì. Chỉ cần bấm một nút.</p>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <a href="#" style="height:44px;display:flex;align-items:center;padding:0 4px;font-size:14px;color:#E7E5DD">Bỏ qua hướng dẫn</a>
        <a href="#" style="height:44px;display:flex;align-items:center;padding:0 22px;border-radius:10px;background:#fff;color:#2F4A39;font-size:14px;font-weight:600">Tiếp theo</a>
      </div>
    </div>
    <section aria-label="Mục tiêu hôm nay" style="background:#fff;border:1px solid #E7E5DD;border-radius:16px;padding:14px 16px;display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="margin:0;font-size:15px;font-weight:600">Mục tiêu hôm nay</h2><span style="font-size:13px;color:#5F6962">0 / 20 phút</span></div>
      <div style="height:8px;border-radius:999px;background:#EEF4EE"></div>
    </section>
    <section aria-label="Ôn tập" style="background:#F8ECEE;border-radius:16px;padding:14px 16px;font-size:13px;line-height:1.5;color:#4A4043"><strong style="font-size:14px;color:#333D38">Chưa có gì cần ôn.</strong><br>Học bài đầu tiên để mở khóa ôn tập.</section>'''
files['HomeFirstRun']=page('Home – Lần đầu có hướng dẫn', f'''<div style="{ROOT};position:relative">
  <main style="flex:1;min-height:0;overflow:hidden;padding:16px;display:flex;flex-direction:column;gap:12px">
{home_main}
  </main>
  <dc-import name="BottomNav" active="home" hint-size="390px,72px"></dc-import>
  <div aria-hidden="true" style="position:absolute;left:0;top:0;right:0;bottom:0;background:rgba(30,40,32,.55);z-index:1"></div>
</div>''')

for k,v in files.items():
    from brand import brand
    open(OUT+k+'.dc.html','w',encoding='utf-8').write(brand(v))
print(list(files))
