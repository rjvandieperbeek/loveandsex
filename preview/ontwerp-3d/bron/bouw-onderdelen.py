# Maakt het losse voorbeeld van slot, dashboard, kamer en Avond voor drie uit de echte pagina's, zodat "Vóór" altijd precies het bestaande is.
# Gebruik: python3 bron/bouw-onderdelen.py <lege map>
import re,sys,os,shutil
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=os.path.dirname(H);U=sys.argv[1]
shutil.rmtree(U,ignore_errors=True);os.makedirs(U+'/onderdelen')
EXTRA={'account':'diepte.js','dashboard':'diepte.js','kamer':'na-kamer.js','samen':None}
for p,js in EXTRA.items():
  s=open(f'{P}/{p}.html',encoding='utf-8').read()
  s=re.sub(r'\s*<meta http-equiv="Content-Security-Policy"[^>]+>','',s);s=re.sub(r'<(link|script)[^>]+\.\./cookies[^>]+>(</script>)?\n?','',s)
  assert s.count('<html lang="nl">')==1 and s.count('</head>')==1 and s.count('</body>')==1,p
  s=s.replace('<html lang="nl">',f'<html lang="nl" data-pagina="{p}">').replace('<head>','<head>\n<script src="onderdelen/voorbeeld.js"></script>')
  s=s.replace('</head>',f'<style>.dl,.lh{{display:none}}</style>\n<link rel="stylesheet" href="onderdelen/na-{p}.css" id="na">\n</head>')
  if js:s=s.replace('</body>',f'<script src="onderdelen/{js}"></script>\n</body>')
  open(f'{U}/{p}.html','w',encoding='utf-8').write(s)
  for f in re.findall(r'(?:src|href)="([\w-]+\.(?:js|css))',s):shutil.copy(f'{P}/{f}',U)
O=H+'/onderdelen'
for f in os.listdir(O):shutil.copy(f'{O}/{f}',U if f=='index.html' else U+'/onderdelen')
os.makedirs(U+'/beeld')
for f in ['slot','beugel','stam','schotel','vlam','blad','drie']:shutil.copy(f'{H}/beeld/{f}.webp',U+'/beeld')
shutil.copytree(P+'/avond',U+'/avond');shutil.copytree(P+'/fonts',U+'/fonts')
shutil.copytree(P+'/images',U+'/images',ignore=lambda d,n:[x for x in n if x.endswith('.jpg')])
