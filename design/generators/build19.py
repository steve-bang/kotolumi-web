import json,re
P='/home/claude/nj/project/'
def rd(n): return open(P+n+'.dc.html',encoding='utf-8').read()
def wr(n,s): open(P+n+'.dc.html','w',encoding='utf-8').write(s)
def sub(n,pairs,count=1):
    s=rd(n)
    for a,b in pairs:
        assert a in s,(n,a)
        s=s.replace(a,b)
    wr(n,s)
# 1 level-check variants
for suf,nxt,intro in [('','OnbScripts','PlaceIntroMobile'),('Desktop','OnbScriptsDesktop','PlaceIntroDesktop')]:
    s=rd('OnbLevel'+suf)
    s=s.replace('const sel = 0;','const sel = 2;')
    s=s.replace('href="%s.dc.html"'%nxt,'href="%s.dc.html"'%intro,1)
    s=re.sub(r'(<a href="%s\.dc\.html"[^>]*>)Tiếp tục</a>'%intro,r'\1Làm bài kiểm tra ngắn</a>',s,count=1)
    s=re.sub(r'<title>(.*?)</title>',lambda m:'<title>%s – chọn đã học một ít</title>'%m.group(1),s,count=1)
    wr('OnbLevelCheck'+suf,s)
# welcome "đã biết một ít" -> level check
sub('OnbWelcome',[('href="OnbLevel.dc.html"','href="OnbLevel.dc.html"')])
s=rd('OnbWelcome'); i=s.index('Mình đã biết một ít'); j=s.rfind('href="OnbLevel.dc.html"',0,i)
if j>0: s=s[:j]+'href="OnbLevelCheck.dc.html"'+s[j+len('href="OnbLevel.dc.html"'):]; wr('OnbWelcome',s)
s=rd('OnbWelcomeDesktop'); i=s.index('Mình đã biết một ít'); j=s.rfind('href="OnbLevelDesktop.dc.html"',0,i)
print('welcome desktop link idx',j)
if j>0: s=s[:j]+'href="OnbLevelCheckDesktop.dc.html"'+s[j+len('href="OnbLevelDesktop.dc.html"'):]; wr('OnbWelcomeDesktop',s)
# 2 place flow targets for onboarding
for suf,lv,lvc,scr,goal in [('Mobile','OnbLevel','OnbLevelCheck','OnbScripts','OnbGoal'),('Desktop','OnbLevelDesktop','OnbLevelCheckDesktop','OnbScriptsDesktop','OnbGoalDesktop')]:
    ro='RoadmapMobile' if suf=='Mobile' else 'Roadmap'; ls='LessonMobile' if suf=='Mobile' else 'Lesson'; hm='HomeMobile' if suf=='Mobile' else 'Main'
    sub('PlaceIntro'+suf,[('href="%s.dc.html"'%ro,'href="%s.dc.html"'%scr)])
    s=rd('PlaceIntro'+suf)
    if suf=='Mobile': s=s.replace('href="OnbLevel.dc.html"','href="%s.dc.html"'%lvc)
    wr('PlaceIntro'+suf,s)
    sub('PlaceExit'+suf,[('href="%s.dc.html"'%hm,'href="%s.dc.html"'%lvc),('href="%s.dc.html"'%ro,'href="%s.dc.html"'%scr)])
    sub('PlaceResult'+suf,[('href="%s.dc.html"'%ls,'href="%s.dc.html"'%goal),('href="%s.dc.html"'%ro,'href="%s.dc.html"'%lv)])
    sub('PlaceResult'+suf,[('Bắt đầu từ Phase 3','Đồng ý, bắt đầu từ Phase 3')])
    # low variant
    s=rd('PlaceResult'+suf)
    s=s.replace('Phase 3 · Từ vựng đầu tiên','Phase 1 · Hiragana từ đầu')
    s=s.replace('Đồng ý, bắt đầu từ Phase 3','Đồng ý, bắt đầu từ Phase 1')
    s=s.replace('href="%s.dc.html"'%goal,'href="%s.dc.html"'%scr)
    s=re.sub(r'Bạn đã đọc được Hiragana và Katakana\. Phase 1–2 sẽ được đánh dấu là đã học, vẫn xem lại được bất cứ lúc nào\.','Bạn mới quen một vài chữ Hiragana, nên bắt đầu từ đầu sẽ chắc hơn. Chữ nào bạn đã biết sẽ được bỏ qua nhanh.',s)
    for w,v in zip(re.findall(r'width:(\d+)%;height:100%;background:#789B83',s),[40,10,5,0]): pass
    it=iter([40,10,5,0]); s=re.sub(r'width:\d+%;height:100%;background:#789B83',lambda m:'width:%d%%;height:100%%;background:#789B83'%next(it),s)
    it=iter([40,10,5,0]); s=re.sub(r'>(\d+)%</span>',lambda m:'>%d%%</span>'%next(it),s)
    s=re.sub(r'<title>.*?</title>','<title>P4 Kết quả – mức mới bắt đầu (%s)</title>'%suf,s,count=1)
    wr('PlaceResultLow'+suf,s)
    sub('PlaceQuestion'+suf,[('href="PlaceResult%s.dc.html" style="display'%suf if False else 'PlaceResult%s.dc.html'%suf,'PlaceResult%s.dc.html'%suf)])
# "Mình chưa biết" -> low result
for suf in ['Mobile','Desktop']:
    s=rd('PlaceQuestion'+suf)
    k=s.index('Mình chưa biết'); j=s.rfind('PlaceResult%s.dc.html'%suf,0,k)
    s=s[:j]+'PlaceResultLow%s.dc.html'%suf+s[j+len('PlaceResult%s.dc.html'%suf):]; wr('PlaceQuestion'+suf,s)
# canvas
c=json.load(open(P+'canvas.json',encoding='utf-8'));B=c['boards']
def put(k,ref,dx,w,h,title,**kw):
    r=B[ref+'.dc.html']; B[k+'.dc.html']=dict(x=r['x']+dx,y=r['y'],w=w,h=h,title=title,**kw); c['order'].append(k+'.dc.html')
put('OnbLevelCheck','OnbReady',470,390,844,'O2b Trình độ: đã học một ít – Mobile',is_interactive=True)
put('OnbLevelCheckDesktop','OnbLevelDesktop',1360*6,1280,880,'O2b Trình độ: đã học một ít – Desktop',expand='fill')
put('PlaceResultLowMobile','PlaceResultMobile',470,390,844,'P4b Kết quả mức mới bắt đầu – Mobile',is_interactive=True)
put('PlaceResultLowDesktop','PlaceResultDesktop',1360,1280,980,'P4b Kết quả mức mới bắt đầu – Desktop',expand='fill')
bs=list(B.items());print('overlap',[(a,b) for i,(a,p) in enumerate(bs) for b,q in bs[i+1:] if p['x']<q['x']+q['w'] and q['x']<p['x']+p['w'] and p['y']<q['y']+q['h'] and q['y']<p['y']+p['h']])
json.dump(c,open(P+'canvas.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
