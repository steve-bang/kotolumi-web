import re,json,glob
P='/home/claude/nj/project/'
def conv(src,dst,title,h,sidebar,narrow=640):
    s=open(P+src+'.dc.html',encoding='utf-8').read()
    s=re.sub(r'<title>.*?</title>','<title>%s</title>'%title,s)
    # root
    s,n=re.subn(r'<div style="width:390px;height:844px;box-sizing:border-box;display:flex;flex-direction:column;background:#F7F5EF;overflow:hidden;',
      '<div style="width:100%%;max-width:%dpx;min-height:%dpx;margin:0 auto;box-sizing:border-box;display:flex;flex-direction:column;background:transparent;'%(narrow,h),s,count=1)
    assert n==1,src
    s,n=re.subn(r'<main style="flex:1;min-height:0;overflow:hidden;padding:[^;]*;','<main style="flex:1;padding:40px 24px;',s,count=1)
    assert n==1,src
    s=s.replace('AccountMobile.dc.html','AccountDesktop.dc.html')
    s=s.replace('<x-dc>','<x-dc>',1)
    body_start=s.index('<div style="width:100%;max-width')
    end=s.index('</x-dc>')
    inner=s[body_start:end]
    if sidebar:
        wrapped='<div style="display:flex;min-height:%dpx;background:#F7F5EF;font-family:Inter,\'Noto Sans JP\',system-ui,sans-serif"><dc-import name="Sidebar" active="%s" h="%dpx" hint-size="240px,%dpx"></dc-import><div style="flex:1;min-width:0">%s</div></div>\n'%(h,sidebar,h,h,inner)
    else:
        wrapped='<div style="display:flex;flex-direction:column;justify-content:center;min-height:%dpx;background:#F7F5EF;font-family:Inter,\'Noto Sans JP\',system-ui,sans-serif">%s</div>\n'%(h,inner)
    s=s[:body_start]+wrapped+s[end:]
    s=re.sub(r'"\$preview":\{"width":390,"height":844\}','"$preview":{"width":1280,"height":%d}'%h,s)
    open(P+dst+'.dc.html','w',encoding='utf-8').write(s)
items=[('JourneyCanDoMobile','JourneyCanDoDesktop','E1 Bạn đã làm được gì (Desktop)',1000,'journey'),
('HabitSettingsMobile','HabitSettingsDesktop','E4 Thói quen & nhắc học (Desktop)',1100,'journey'),
('RestorePreviewMobile','RestorePreviewDesktop','S3 Xem trước khôi phục (Desktop)',900,'journey'),
('RestoreErrorMobile','RestoreErrorDesktop','S4 Lỗi khôi phục (Desktop)',800,'journey'),
('ComebackMobile','ComebackDesktop','E2 Quay lại sau khi nghỉ (Desktop)',800,None),
('WeeklyRecapMobile','WeeklyRecapDesktop','E3 Tổng kết tuần (Desktop)',900,None),
('LogoutConfirmMobile','LogoutConfirmDesktop','A8 Xác nhận đăng xuất (Desktop)',800,None)]
for a,b,t,h,sb in items: conv(a,b,t,h,sb,narrow=560 if not sb else 640)
c=json.load(open(P+'canvas.json',encoding='utf-8'));B=c['boards']
y=max(v['y']+v['h'] for v in B.values())+120
x=0
for a,b,t,h,sb in items:
    k=b+'.dc.html'
    ttl=B.get(a+'.dc.html',{}).get('title',t).replace('Mobile','Desktop').replace('– Mobile','')
    B[k]={'x':x,'y':y,'w':1280,'h':h,'title':t.replace(' (Desktop)',' – Desktop'),'expand':'fill'}
    c['order'].append(k); x+=1360
    if x>=1360*4: x=0;y+=1100
json.dump(c,open(P+'canvas.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(B))
