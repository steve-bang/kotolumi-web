import json
from build import page, ROOT, OUT
CHK='<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg>'
LOCK='M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z'
PLAY='M8 5v14l11-7z'
def lesson_rows(): return '''<sc-for list="{{lessons}}" as="l" hint-placeholder-count="3">
          <div style="display:flex;align-items:center;gap:14px;padding:14px 16px;border-top:1px solid #E7E5DD">
            <span style="flex:0 0 32px;height:32px;border-radius:999px;display:flex;align-items:center;justify-content:center;background:{{l.circle}};color:{{l.ic}}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{l.d}}"></path></svg></span>
            <div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:600;line-height:1.35">{{l.title}}</div><div style="font-size:12px;color:#5F6962;margin-top:2px">{{l.meta}}</div></div>
            <span style="font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:{{l.bb}};color:{{l.bc}};white-space:nowrap">{{l.badge}}</span>
          </div></sc-for>'''
JS_LESSONS=f"""lessons: [
      {{ title: 'Katakana là gì?', meta: 'Bài học · 5 phút', d: '{PLAY}', circle: '#587A62', ic: '#fff', badge: 'Sẵn sàng', bb: '#DCEBDD', bc: '#2F4A39' }},
      {{ title: 'Sự khác biệt giữa Hiragana và Katakana', meta: 'Cần hoàn thành bài trước', d: '{LOCK}', circle: '#F2F1EB', ic: '#5F6962', badge: 'Đã khóa', bb: '#F2F1EB', bc: '#5F6962' }},
      {{ title: 'Khi nào sử dụng Katakana?', meta: 'Cần hoàn thành 2 bài trước', d: '{LOCK}', circle: '#F2F1EB', ic: '#5F6962', badge: 'Đã khóa', bb: '#F2F1EB', bc: '#5F6962' }} ]"""
def pill(t,bg,c): return f'<span style="font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:{bg};color:{c};white-space:nowrap">{t}</span>'
def banner(compact):
    return f'''<section aria-label="Chúc mừng hoàn thành Phase 1" style="background:#F7F1DF;border:1px solid #E8D7A8;border-radius:{'20px' if compact else '24px'};padding:{'16px' if compact else '24px 28px'};display:flex;flex-wrap:wrap;gap:16px;align-items:center">
  <div style="flex:0 0 {'44px' if compact else '56px'};height:{'44px' if compact else '56px'};border-radius:16px;background:#E8D7A8;color:#5E4818;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:{'24px' if compact else '30px'};font-weight:700" lang="ja" aria-hidden="true">あ</div>
  <div style="flex:1 1 {'180px' if compact else '320px'};min-width:0"><div style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#7A5A1E">THÀNH TỰU MỚI · HIRAGANA MASTER</div><h2 style="margin:4px 0 0;font-size:{'17px' if compact else '22px'};font-weight:600;line-height:1.3">Bạn đã hoàn thành Phase 1!</h2><p style="margin:4px 0 0;font-size:13px;line-height:1.5;color:#4A3F25">Đọc được toàn bộ Hiragana: 35 / 35 bài, đạt 94% bài kiểm tra cuối Phase.</p></div>
  {'' if compact else '<a href="#" style="display:inline-flex;align-items:center;height:48px;padding:0 24px;border-radius:10px;background:#587A62;color:#fff;font-size:15px;font-weight:600">Sang Phase 2</a>'}
</section>'''
P1_COLLAPSED=lambda compact:f'''<section aria-label="Phase 01 đã hoàn thành" style="background:#fff;border:1px solid #E7E5DD;border-radius:20px;padding:{'14px 16px' if compact else '20px 24px'};display:flex;gap:14px;align-items:center">
  <div style="flex:0 0 {'40px' if compact else '48px'};height:{'40px' if compact else '48px'};border-radius:14px;background:#587A62;color:#fff;display:flex;align-items:center;justify-content:center">{CHK.format(s=20)}</div>
  <div style="flex:1;min-width:0"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><h2 style="margin:0;font-size:{'15px' if compact else '17px'};font-weight:600">Hiragana Foundation</h2>{pill('Hoàn thành','#DCEBDD','#2F4A39')}{pill('★ Đã thuộc','#F7F1DF','#5E4818')}</div><div style="font-size:12px;color:#5F6962;margin-top:4px">35 / 35 bài · Xem lại bất cứ lúc nào</div></div>
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5F6962" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>
</section>'''
def p2_card(compact):
    pad='16px' if compact else '24px'
    return f'''<section aria-label="Phase 02" style="background:#fff;border:1.5px solid #9BBCA5;border-radius:{'20px' if compact else '24px'};padding:{pad};display:flex;flex-direction:column;gap:16px">
  <div style="display:flex;gap:14px;align-items:flex-start"><div style="flex:0 0 {'40px' if compact else '48px'};height:{'40px' if compact else '48px'};border-radius:14px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:600">02</div>
    <div style="flex:1;min-width:0"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><h2 style="margin:0;font-size:{'16px' if compact else '20px'};font-weight:600">Katakana &amp; Pronunciation</h2>{pill('Mới mở khóa','#F7F1DF','#5E4818')}</div>
    <p style="margin:6px 0 0;font-size:13px;line-height:1.5;color:#5F6962">Đọc Katakana, từ mượn và quy tắc phát âm. 0 / 25 bài.</p></div></div>
  <div style="border:1px solid #E7E5DD;border-radius:16px;overflow:hidden">
    <div style="padding:12px 16px;background:#EEF4EE"><div style="font-size:14px;font-weight:600">Unit 01 – Giới thiệu Katakana</div><div style="font-size:12px;color:#5F6962;margin-top:2px">0 / 3 bài hoàn thành</div></div>
    {lesson_rows()}
  </div>
  <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px">
    <sc-for list="{{{{units}}}}" as="u" hint-placeholder-count="4"><li style="display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:12px;background:#F7F5EF;font-size:13px;color:#5F6962"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{LOCK}"></path></svg><span style="flex:1">{{{{u.n}}}}</span><span>{{{{u.c}}}}</span></li></sc-for>
  </ul>
</section>'''
JS_UNITS="units: [{ n: 'Unit 02 – Katakana cơ bản', c: '8 bài' }, { n: 'Unit 03 – Biến thể Katakana', c: '4 bài' }, { n: 'Unit 04 – Từ vựng Katakana', c: '5 bài' }, { n: 'Unit 05 – Luyện phát âm', c: '5 bài' }]"
def phases(compact):
    return f'''<sc-for list="{{{{phases}}}}" as="p" hint-placeholder-count="2"><section style="background:#fff;border:1px solid #E7E5DD;border-radius:{'16px' if compact else '20px'};padding:{'14px 16px' if compact else '18px 24px'};display:flex;gap:14px;align-items:center"><div style="flex:0 0 {'36px' if compact else '44px'};height:{'36px' if compact else '44px'};border-radius:12px;background:#F2F1EB;color:#5F6962;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:600">{{{{p.n}}}}</div><div style="flex:1;min-width:0"><div style="font-size:{'14px' if compact else '16px'};font-weight:600">{{{{p.name}}}}</div><div style="font-size:12px;color:#5F6962;margin-top:2px">{{{{p.meta}}}}</div></div><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5F6962" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{LOCK}"></path></svg></section></sc-for>'''
JS_PH="phases: [{ n: '03', name: 'Basic Vocabulary', meta: 'Đã khóa · cần hoàn thành Phase 2 · 73 bài' }, { n: '04', name: 'Basic Grammar', meta: 'Đã khóa · 79 bài' }]"
files={}
# Desktop: Phase done
body=f'''<div style="display:flex;flex-wrap:wrap;background:#F7F5EF;min-height:1380px;font-family:Inter,'Noto Sans JP',system-ui,sans-serif;color:#333D38">
  <dc-import name="Sidebar" active="learn" h="1380px" hint-size="240px,1380px"></dc-import>
  <main style="flex:999 1 560px;min-width:0;box-sizing:border-box;padding:32px;display:flex;flex-direction:column;gap:20px;max-width:960px">
    <header style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px"><div><h1 style="margin:0;font-size:30px;font-weight:600;line-height:1.2">Lộ trình học</h1><p style="margin:6px 0 0;font-size:14px;color:#5F6962">Lộ trình chinh phục JLPT N5</p></div><div style="min-width:220px;display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;font-size:13px"><span style="color:#5F6962">Tiến độ N5</span><strong>Phase 2 / 7</strong></div><div role="progressbar" aria-valuenow="14" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ N5" style="height:8px;border-radius:999px;background:#EEF4EE;overflow:hidden"><div style="width:14%;height:100%;background:#789B83"></div></div></div></header>
    {banner(False)}
    {P1_COLLAPSED(False)}
    {p2_card(False)}
    {phases(False)}
  </main>
</div>'''
files['RoadmapPhaseDone']=page('Roadmap – Phase hoàn thành (Desktop)',body,script='return { '+JS_LESSONS+', '+JS_UNITS+', '+JS_PH+' };',preview='"$preview":{"width":1280,"height":1380}')
# Mobile: Phase done
mb=f'''<div style="{ROOT}">
  <main style="flex:1;min-height:0;overflow:hidden;padding:16px;display:flex;flex-direction:column;gap:12px">
    <header><h1 style="margin:0;font-size:22px;font-weight:600">Lộ trình học</h1><div style="display:flex;align-items:center;gap:10px;margin-top:8px"><div role="progressbar" aria-valuenow="14" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ N5" style="flex:1;height:8px;border-radius:999px;background:#EEF4EE;overflow:hidden"><div style="width:14%;height:100%;background:#789B83"></div></div><span style="font-size:12px;color:#5F6962">Phase 2 / 7</span></div></header>
    {banner(True)}
    {P1_COLLAPSED(True)}
    <section aria-label="Phase 02" style="background:#fff;border:1.5px solid #9BBCA5;border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;gap:12px;align-items:center"><div style="flex:0 0 40px;height:40px;border-radius:12px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center;font-weight:600">02</div><div style="flex:1;min-width:0"><h2 style="margin:0;font-size:16px;font-weight:600">Katakana &amp; Pronunciation</h2><div style="font-size:12px;color:#5F6962;margin-top:2px">Mới mở khóa · 0 / 25 bài</div></div></div>
      <div style="border:1px solid #E7E5DD;border-radius:14px;overflow:hidden"><div style="padding:10px 14px;background:#EEF4EE;font-size:14px;font-weight:600">Unit 01 – Giới thiệu Katakana</div>
        <sc-for list="{{{{lessons}}}}" as="l" hint-placeholder-count="2"><div style="display:flex;align-items:center;gap:12px;padding:10px 14px;border-top:1px solid #E7E5DD;min-height:44px"><span style="flex:0 0 28px;height:28px;border-radius:999px;display:flex;align-items:center;justify-content:center;background:{{{{l.circle}}}};color:{{{{l.ic}}}}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{{{l.d}}}}"></path></svg></span><div style="flex:1;min-width:0;font-size:14px;font-weight:600;line-height:1.3">{{{{l.title}}}}</div><span style="font-size:11px;font-weight:600;padding:3px 8px;border-radius:999px;background:{{{{l.bb}}}};color:{{{{l.bc}}}};white-space:nowrap">{{{{l.badge}}}}</span></div></sc-for></div></section>
  </main>
  <dc-import name="BottomNav" active="learn" hint-size="390px,72px"></dc-import>
</div>'''
files['RoadmapPhaseDoneMobile']=page('Roadmap – Phase hoàn thành (Mobile)',mb,script='return { '+JS_LESSONS.replace("'Sự khác biệt giữa Hiragana và Katakana'","'Hiragana và Katakana khác nhau'")+' };')
# Tablet
RAIL_ITEMS=[('Trang chủ','M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',0),('Học','M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z',1),('Luyện tập','M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',0),('Ôn tập','M21 12a9 9 0 1 1-3-6.7M21 4v5h-5',0),('Hành trình','M4 22V4M4 4h13l-2 4 2 4H4',0)]
rail=''.join(f'<a href="#" aria-current="{"page" if on else "false"}" style="width:56px;height:56px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:10px;font-weight:{600 if on else 500};background:{"#DCEBDD" if on else "transparent"};color:{"#2F4A39" if on else "#5F6962"}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{d}"></path></svg>{n}</a>' for n,d,on in RAIL_ITEMS)
tb=f'''<div style="display:flex;background:#F7F5EF;min-height:1240px;font-family:Inter,'Noto Sans JP',system-ui,sans-serif;color:#333D38">
  <nav aria-label="Điều hướng chính" style="flex:0 0 72px;box-sizing:border-box;background:#fff;border-right:1px solid #E7E5DD;padding:16px 8px;display:flex;flex-direction:column;align-items:center;gap:8px"><div lang="ja" style="width:40px;height:40px;border-radius:12px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:22px;font-weight:700;margin-bottom:12px">あ</div>{rail}</nav>
  <main style="flex:1;min-width:0;box-sizing:border-box;padding:24px;display:flex;flex-direction:column;gap:16px">
    <header><h1 style="margin:0;font-size:26px;font-weight:600">Lộ trình học</h1><div style="display:flex;align-items:center;gap:10px;margin-top:8px"><div role="progressbar" aria-valuenow="3" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ N5" style="flex:1;height:8px;border-radius:999px;background:#EEF4EE;overflow:hidden"><div style="width:3%;min-width:8px;height:100%;background:#789B83"></div></div><span style="font-size:13px;color:#5F6962">Phase 1 / 7</span></div></header>
    <section aria-label="Phase 01" style="background:#fff;border:1.5px solid #9BBCA5;border-radius:24px;padding:20px;display:flex;flex-direction:column;gap:16px">
      <div style="display:flex;gap:14px;align-items:flex-start"><div style="flex:0 0 44px;height:44px;border-radius:14px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:600">01</div><div style="flex:1;min-width:0"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><h2 style="margin:0;font-size:18px;font-weight:600">Hiragana Foundation</h2>{pill('Đang học','#DCEBDD','#2F4A39')}</div><p style="margin:6px 0 0;font-size:13px;line-height:1.5;color:#5F6962">Cần đạt 90% bài kiểm tra cuối Phase để mở Phase 2. 7 / 35 bài.</p></div></div>
      <div style="display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:12px;background:#F7F5EF;font-size:13px">{CHK.format(s=16).replace('currentColor','#3F6A4E')}<span style="flex:1">Unit 01–02</span><span style="font-size:12px;color:#5F6962">7 / 7 bài</span></div>
      <div style="border:1px solid #E7E5DD;border-radius:16px;overflow:hidden"><div style="padding:12px 16px;background:#EEF4EE;font-size:14px;font-weight:600">Unit 03 – Hàng K và S</div>
        <sc-for list="{{{{t3}}}}" as="l" hint-placeholder-count="3"><div style="display:flex;align-items:center;gap:12px;padding:12px 16px;border-top:1px solid #E7E5DD;min-height:56px"><span style="flex:0 0 32px;height:32px;border-radius:999px;display:flex;align-items:center;justify-content:center;background:{{{{l.circle}}}};color:{{{{l.ic}}}}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{{{l.d}}}}"></path></svg></span><div style="flex:1;min-width:0"><div lang="ja" style="font-size:15px;font-weight:600;font-family:'Noto Sans JP',sans-serif">{{{{l.title}}}}</div><div style="font-size:12px;color:#5F6962">{{{{l.meta}}}}</div></div><span style="font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:{{{{l.bb}}}};color:{{{{l.bc}}}};white-space:nowrap">{{{{l.badge}}}}</span></div></sc-for></div>
    </section>
    <sc-for list="{{{{tp}}}}" as="p" hint-placeholder-count="5"><section style="background:#fff;border:1px solid #E7E5DD;border-radius:18px;padding:16px 20px;display:flex;gap:14px;align-items:center"><div style="flex:0 0 40px;height:40px;border-radius:12px;background:#F2F1EB;color:#5F6962;display:flex;align-items:center;justify-content:center;font-weight:600">{{{{p.n}}}}</div><div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:600">{{{{p.name}}}}</div><div style="font-size:12px;color:#5F6962;margin-top:2px">Đã khóa · {{{{p.c}}}}</div></div><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5F6962" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{LOCK}"></path></svg></section></sc-for>
  </main>
</div>'''
tjs=f"""t3: [
      {{ title: 'か・き・く・け・こ', meta: 'Bài học · 7 phút', d: '{PLAY}', circle: '#587A62', ic: '#fff', badge: 'Đang học 40%', bb: '#DCEBDD', bc: '#2F4A39' }},
      {{ title: 'さ・し・す・せ・そ', meta: 'Cần hoàn thành bài trước', d: '{LOCK}', circle: '#F2F1EB', ic: '#5F6962', badge: 'Đã khóa', bb: '#F2F1EB', bc: '#5F6962' }},
      {{ title: 'Luyện đọc hàng K và S', meta: 'Cần hoàn thành 2 bài trước', d: '{LOCK}', circle: '#F2F1EB', ic: '#5F6962', badge: 'Đã khóa', bb: '#F2F1EB', bc: '#5F6962' }} ],
    tp: [{{ n: '02', name: 'Katakana & Pronunciation', c: '25 bài' }}, {{ n: '03', name: 'Basic Vocabulary', c: '73 bài' }}, {{ n: '04', name: 'Basic Grammar', c: '79 bài' }}, {{ n: '05', name: 'Kanji Foundation', c: 'Đang biên soạn' }}, {{ n: '06', name: 'Reading & Listening', c: 'Đang biên soạn' }}, {{ n: '07', name: 'N5 Comprehensive Preparation', c: 'Đang biên soạn' }}]"""
files['RoadmapTablet']=page('Roadmap – Tablet',tb,script='return { '+tjs+' };',preview='"$preview":{"width":768,"height":1240}')
for k,v in files.items(): open(OUT+k+'.dc.html','w',encoding='utf-8').write(v)
c=json.load(open(OUT+'canvas.json')); b=c['boards']
# place in Learn row area: desktop row (yD) has x 0,1360,2720 (w1280) -> add below
yD=9076; yT=yD+1180+120
b['RoadmapPhaseDone.dc.html']={"x":0,"y":yT,"w":1280,"h":1380,"title":"L8 Lộ trình – Phase hoàn thành – Desktop","expand":"fill"}
b['RoadmapTablet.dc.html']={"x":1360,"y":yT,"w":768,"h":1240,"title":"L9 Lộ trình – Tablet","expand":"fill"}
b['RoadmapPhaseDoneMobile.dc.html']={"x":2208,"y":yT,"w":390,"h":844,"title":"L8 Lộ trình – Phase hoàn thành – Mobile"}
yc=yT+1380+120
b['Sidebar.dc.html']['y']=yc; b['BottomNav.dc.html']['y']=yc
for k in b:
    if k not in c['order']: c['order'].append(k)
for k in ['Sidebar.dc.html','BottomNav.dc.html']:
    c['order'].remove(k); c['order'].append(k)
json.dump(c,open(OUT+'canvas.json','w'),ensure_ascii=False)
print(yT,yc)
