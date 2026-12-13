import re,base64,io,os
from PIL import Image
H=os.path.dirname(__file__)
def _uri(n,w):
    im=Image.open(os.path.join(H,'assets',n));im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS);b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
MK=_uri('mark.png',128);LK=_uri('lock.png',400)
def brand(s):
    s=re.sub(r'<div lang="ja" style="width:36px;height:36px;[^"]*">あ</div>\s*<div style="font-size:16px;font-weight:600;color:#333D38;line-height:1.1">Nihongo<br>Journey</div>','<img src="%s" alt="BoostJuku" style="height:30px;width:auto;display:block">'%LK,s)
    s=re.sub(r'<div lang="ja" style="width:40px;height:40px;border-radius:12px;background:#DCEBDD;[^"]*">あ</div><span style="font-size:17px;font-weight:600">Nihongo Journey</span>','<img src="%s" alt="BoostJuku" style="height:28px;width:auto;display:block">'%LK,s)
    s=re.sub(r'<div lang="ja" style="width:(?:40|36)px;height:(?:40|36)px;border-radius:\d+px;background:#DCEBDD;color:#2F4A39;[^"]*">あ</div>',lambda m:'<img src="%s" alt="BoostJuku" style="width:%spx;height:%spx;object-fit:contain;display:block">'%(MK,re.search(r'width:(\d+)',m.group(0)).group(1),re.search(r'width:(\d+)',m.group(0)).group(1)),s)
    s=re.sub(r'<div lang="ja" style="position:absolute;left:50%;top:50%;[^"]*">あ</div>','<img src="%s" alt="BoostJuku" style="position:absolute;left:50%%;top:50%%;transform:translate(-50%%,-50%%);width:128px;height:128px;box-sizing:border-box;padding:24px;border-radius:32px;background:#fff;object-fit:contain;border:1px solid #E7E5DD">'%MK,s)
    return s.replace('Nihongo Journey','BoostJuku')
