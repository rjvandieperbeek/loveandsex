# Maakt index.html van de echte ../../index.html, zodat "Vóór" altijd precies de bestaande homepage is. Gebruik: python3 bron/bouw.py [map voor losse kopie]
import re,sys,os,shutil
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=os.path.dirname(H)
s=open(P+'/index.html',encoding='utf-8').read();D='ontwerp-3d/'
def r(a,b):
  global s
  assert s.count(a)==1,a;s=s.replace(a,b)
r('<title>LoveAndSex.nl: een persoonlijke wereld van AI-companions</title>','<title>Voorbeeld 3D-homepage</title>\n<meta name="claude:search" content="Besloten voorbeeld van de homepage van LoveAndSex.nl met 3D-diepte, een gouden hart, een tafel met kaarslicht en een chatvenster dat als een echt gesprek werkt. Met een schakelaar tussen de huidige en de nieuwe vormgeving.">')
s=re.sub(r'<link rel="stylesheet" href="\.\./cookies[^>]+>\n','',s);s=re.sub(r'<script src="\.\./cookies[^>]+></script>\n','',s)
r('</head>',f'<style>.diep,.gesprek2,.tafel-m{{display:none}}</style>\n<link rel="stylesheet" href="{D}na.css" id="na">\n<link rel="stylesheet" href="{D}schakel.css">\n</head>')
r('<body>',f'<body data-no-age-gate data-d3="{D}">')
r('  <div class="hero-in">',f'''  <div class="diep">
    <div class="d-kamer"></div>
    <img class="d-lijf" src="images/avond/sophie-lijf.webp" width="1086" height="1448" alt="Sophie, een vrouw met lang blond haar, blauwe ogen en sproetjes, glimlacht bij warm kaarslicht">
    <div class="d-gloed"></div>
    <div class="d-hart" aria-hidden="true"><div class="zweef"><img src="{D}beeld/hart.webp" width="560" height="560" alt=""></div><i class="vonk"></i><i class="vonk"></i><i class="vonk"></i></div>
    <div class="d-tafel" aria-hidden="true"><img src="{D}beeld/tafel.webp" width="1900" height="627" alt="" loading="lazy"><i class="vlam een"></i><i class="vlam twee"></i><i class="damp"></i></div>
  </div>
  <div class="hero-in">''')
r('    <div class="chat" id="chat">',f'''    <section class="gesprek2" aria-label="Voorbeeldgesprek met Sophie">
      <div class="g-kop" id="g-kop"><img src="images/companions/sophie-klein.webp" width="46" height="46" alt=""><p><strong>Sophie</strong><span class="rust">AI-companion, 27. Voorbeeldgesprek</span><span class="typt">Sophie typt</span></p></div>
      <div class="g-log" id="g-log" role="log" aria-live="polite" tabindex="0"></div>
      <div class="g-keus" id="g-keus"></div>
      <div class="g-balk" aria-hidden="true"><div class="g-veld" id="g-veld"></div><span class="g-stuur"><svg viewBox="0 0 24 24"><path d="M12 20V5M5.500 11.500 12 5l6.500 6.500"/></svg></span></div>
    </section>
    <div class="tafel-m" aria-hidden="true"><img src="{D}beeld/tafel-smal.webp" width="900" height="504" alt="" loading="lazy"><i class="vlam"></i><i class="damp"></i></div>
    <div class="chat" id="chat">''')
r('</body>',f'''<div class="wissel" role="group" aria-label="Vergelijk het ontwerp"><button type="button" data-na="0">Vóór</button><button type="button" data-na="1">Na</button></div>
<p class="melding" role="status"></p>
<script src="{D}schakel.js"></script>
<script src="{D}lagen.js"></script>
<script src="{D}gesprek.js"></script>
</body>''')
if len(sys.argv)>1:
  U=sys.argv[1];shutil.rmtree(U,ignore_errors=True);os.makedirs(U);open(U+'/index.html','w',encoding='utf-8').write(s)
  for f in ['home.css','prijzen.css','merk.css','companions-data.js','gesprekken.js','verhalen.js','app.js','prijzen.js','home.js']:shutil.copy(P+'/'+f,U)
  nodig=lambda d,ns:[n for n in ns if n.endswith('.jpg') or (d.endswith('avond') and not re.match('sophie-(lijf|ruimte)|romy-sleutel|deur',n)) or (d.endswith('galerij') and not re.match('sophie-(cafe|gracht|vinyl)|mateo-boot|romy-kaart|malik-zaal|amara-lift|samira-tafel',n)) or n in('sleutel.webp','blad.webp','blad-klopper.webp')]
  for f in ['images','fonts']:shutil.copytree(P+'/'+f,U+'/'+f,ignore=nodig)
  shutil.copytree(H,U+'/'+D,ignore=shutil.ignore_patterns('bron','index.html','LEESMIJ.md'))
else:open(H+'/index.html','w',encoding='utf-8').write(s.replace('<head>','<head>\n<base href="../">'))
