# Maakt het losse voorbeeld van slot, dashboard, kamer en Avond voor drie uit de echte pagina's, zodat "Vóór" altijd precies het bestaande is.
# Gebruik: python3 bron/bouw-onderdelen.py <lege map>
import re,sys,os,shutil
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=os.path.dirname(H);U=sys.argv[1]
shutil.rmtree(U,ignore_errors=True);os.makedirs(U+'/onderdelen')
EXTRA={'account':'diepte.js','dashboard':'diepte.js profiel.js','kamer':'na-kamer.js','samen':None}
for p,js in EXTRA.items():
  s=open(f'{P}/{p}.html',encoding='utf-8').read()
  s=re.sub(r'\s*<meta http-equiv="Content-Security-Policy"[^>]+>','',s);s=re.sub(r'<(link|script)[^>]+\.\./cookies[^>]+>(</script>)?\n?','',s)
  assert s.count('<html lang="nl">')==1 and s.count('</head>')==1 and s.count('</body>')==1,p
  s=s.replace('<html lang="nl">',f'<html lang="nl" data-pagina="{p}">').replace('<head>','<head>\n<script src="onderdelen/voorbeeld.js"></script>')
  s=s.replace('</head>',f'<style>.dl,.lh,.pf{{display:none}}</style>\n<link rel="stylesheet" href="onderdelen/na-{p}.css" id="na">\n</head>')
  for j in (js or '').split():s=s.replace('</body>',f'<script src="onderdelen/{j}"></script>\n</body>')
  open(f'{U}/{p}.html','w',encoding='utf-8').write(s)
  for f in re.findall(r'(?:src|href)="([\w-]+\.(?:js|css))',s):shutil.copy(f'{P}/{f}',U)
O=H+'/onderdelen'
for f in os.listdir(O):shutil.copy(f'{O}/{f}',U if f=='index.html' else U+'/onderdelen')
# Alleen wat het voorbeeld kan tonen: alles van Sophie, en van de anderen de deur, het verhaal en de kleine foto's
DEUR='sophie|[a-z]+-(lijf|ruimte)|malik-zaal|amara-lift|ravi-backstage|mateo-boot|samira-tafel'
def weg(d,x):
  m=os.path.basename(d)
  return x.endswith('.jpg') or x=='kaarslicht.webp' or m=='kamers' and bool(re.match('deur|tafel',x)) or m=='avond' and not re.match(DEUR,x) or m=='galerij' and '1086' in x and not re.match('sophie|romy-kaart|malik-zaal|amara-atelier|ravi-backstage|yuna-studio|mateo-boot',x)
os.makedirs(U+'/beeld')
for f in ['slot','beugel','stam','schotel','vlam','blad']:shutil.copy(f'{H}/beeld/{f}.webp',U+'/beeld')
os.makedirs(U+'/avond');shutil.copy(P+'/avond/sophie.json',U+'/avond');shutil.copytree(P+'/fonts',U+'/fonts')
shutil.copytree(P+'/images',U+'/images',ignore=lambda d,n:[x for x in n if weg(d,x)])
