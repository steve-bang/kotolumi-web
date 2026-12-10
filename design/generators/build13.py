import json,re
from build import OUT
P=OUT
# ---- RailNav component
S=open(P+'Sidebar.dc.html',encoding='utf-8').read()
head=S[:S.index('<nav ')]
rail='''<nav aria-label="Điều hướng chính" style="width:72px;box-sizing:border-box;min-height:{{minH}};background:#FFFFFF;border-right:1px solid #E7E5DD;padding:16px 8px;display:flex;flex-direction:column;align-items:center;gap:8px;font-family:Inter,'Noto Sans JP',system-ui,sans-serif">
  <div lang="ja" style="width:40px;height:40px;border-radius:12px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:22px;font-weight:700;margin-bottom:12px">あ</div>
  <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;flex:1;align-items:center">
    <sc-for list="{{items}}" as="item" hint-placeholder-count="5">
      <li>
        <a href="#" aria-current="{{item.current}}" style="width:56px;height:56px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:10px;font-weight:{{item.weight}};background:{{item.bg}};color:{{item.color}}">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{item.d}}"></path></svg>
          <span>{{item.label}}</span>
        </a>
      </li>
    </sc-for>
  </ul>
  <a href="#" aria-current="{{setCurrent}}" aria-label="Cài đặt" style="width:56px;height:56px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:10px;font-weight:{{setWeight}};background:{{setBg}};color:{{setColor}}">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"></path></svg><span>Cài đặt</span>
  </a>
</nav>
</x-dc>
'''
script=S[S.index('<script type="text/x-dc"'):]
script=script.replace('"$preview":{"width":240,"height":900}','"$preview":{"width":72,"height":900}')
script=re.sub(r'      \.\.\.\(\(\{guest:.*?\)\[this\.props\.account \?\? \'guest\'\]\),\n','',script,flags=re.S)
script=script.replace(',"account":{"editor":"enum","options":["guest","synced","syncing","offline","error"],"default":"guest"}','')
head=head.replace('<title>Sidebar</title>','<title>RailNav</title>')
open(P+'RailNav.dc.html','w',encoding='utf-8').write(head+rail+script)
# ---- tablet copies
def tab(src,dst,h,extra=()):
    s=open(P+src+'.dc.html',encoding='utf-8').read()
    s=re.sub(r'<dc-import name="Sidebar" active="(\w+)"[^>]*>',lambda m:'<dc-import name="RailNav" active="%s" h="%dpx" hint-size="72px,%dpx">'%(m.group(1),h,h),s)
    s=re.sub(r'"\$preview":\{"width":1280,"height":\d+\}','"$preview":{"width":768,"height":%d}'%h,s)
    s=re.sub(r'min-height:\d{3,4}px','min-height:%dpx'%h,s,count=1)
    for a,b in extra: s=s.replace(a,b)
    open(P+dst+'.dc.html','w',encoding='utf-8').write(s)
tab('Main','HomeTablet',1800); tab('Practice','PracticeTablet',1300); tab('Review','ReviewTablet',1400); tab('Journey','JourneyTablet',1600)
# lesson: no sidebar
s=open(P+'Lesson.dc.html',encoding='utf-8').read()
s=re.sub(r'"\$preview":\{"width":1280,"height":\d+\}','"$preview":{"width":768,"height":1100}',s); s=re.sub(r'min-height:\d{3,4}px','min-height:1100px',s,count=1)
open(P+'LessonTablet.dc.html','w',encoding='utf-8').write(s)
# auth tablet: drop left promo panel, add logo to form
LOGO='<div style="display:flex;align-items:center;gap:10px"><div lang="ja" style="width:40px;height:40px;border-radius:12px;background:#DCEBDD;color:#2F4A39;display:flex;align-items:center;justify-content:center;font-family:\'Noto Sans JP\',sans-serif;font-size:22px;font-weight:700">あ</div><span style="font-size:17px;font-weight:600">Nihongo Journey</span></div>'
for src,dst in (('AuthLoginDesktop','AuthLoginTablet'),('AuthRegisterDesktop','AuthRegisterTablet')):
    s=open(P+src+'.dc.html',encoding='utf-8').read()
    i=s.index('<section style="flex:1 1 440px'); j=s.index('</section>',i)+len('</section>')
    s=s[:i]+s[j:]
    s=s.replace('max-width:400px;display:flex;flex-direction:column;gap:14px">','max-width:400px;display:flex;flex-direction:column;gap:14px">'+LOGO,1)
    s=s.replace('"width":1280,"height":800','"width":768,"height":900').replace('min-height:800px','min-height:900px')
    s=s.replace('AuthRegisterDesktop.dc.html','AuthRegisterTablet.dc.html').replace('AuthLoginDesktop.dc.html','AuthLoginTablet.dc.html')
    open(P+dst+'.dc.html','w',encoding='utf-8').write(s)
c=json.load(open(P+'canvas.json')); b=c['boards']
y0=23004+120; xs=[0,848,1696,2544,3392]
T=[('HomeTablet','T1 Home – Tablet',1800),('PracticeTablet','T2 Luyện tập – Tablet',1300),('ReviewTablet','T3 Ôn tập – Tablet',1400),('JourneyTablet','T4 Hành trình – Tablet',1600),('LessonTablet','T5 Bài học – Tablet',1100)]
for (n,t,h),x in zip(T,xs): b[n+'.dc.html']={"x":x,"y":y0,"w":768,"h":h,"title":t,"expand":"fill"}
y1=y0+1800+120
b['AuthLoginTablet.dc.html']={"x":0,"y":y1,"w":768,"h":900,"title":"T6 Đăng nhập – Tablet","expand":"fill"}
b['AuthRegisterTablet.dc.html']={"x":848,"y":y1,"w":768,"h":900,"title":"T7 Đăng ký – Tablet","expand":"fill"}
b['RailNav.dc.html']={"x":1696,"y":y1,"w":72,"h":900,"title":"Component – Rail Navigation"}
c['notes']['t12']={"kind":"title1","maxW":4400,"text":"Tablet · 768px · điều hướng dạng cột biểu tượng","w":240,"x":0,"y":y0-250}
yc=y1+900+120; b['Sidebar.dc.html']['y']=yc; b['BottomNav.dc.html']['y']=yc
for n in [x[0] for x in T]+['AuthLoginTablet','AuthRegisterTablet','RailNav']:
    if n+'.dc.html' not in c['order']: c['order'].append(n+'.dc.html')
for k in ['Sidebar.dc.html','BottomNav.dc.html']: c['order'].remove(k); c['order'].append(k)
json.dump(c,open(P+'canvas.json','w'),ensure_ascii=False); print('ok',y0)
