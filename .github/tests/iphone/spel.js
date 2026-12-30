/* Speelt een hele avond op twee iPhones tegelijk: n nodigt uit, d komt via de link. Volgt dezelfde stappen als een echt stel. */
const { execFileSync } = require('child_process'), { iphone, slaap, fout, klaar, T, BASIS } = require('./lib');
const sql = q => execFileSync('mariadb', ['-uroot', '-S', T + '/s.sock', 't', '-N', '-e', q], { encoding: 'utf8' }).trim();
(async () => {
  const [a, b] = process.argv.slice(2), n = await iphone('n', a, 8101), d = await iphone('d', b, 8102), beide = [n, d];
  const st = p => p.js(() => document.querySelector('#tel').dataset.st); let nr = 10, toestand = '';
  const foto = async w => { nr++; await Promise.all(beide.map(async p => { await p.foto(nr + '-' + w); const r = await p.keur(w); const laag = await p.js(() => [...document.querySelectorAll('button')].filter(x => x.checkVisibility({ visibilityProperty: true }) && x.getBoundingClientRect().bottom > innerHeight + 1).map(x => x.innerText)); if (laag.length) fout(p.naam, w, 'knop onder het scherm:', laag.join('/')); })); };
  const ga = async (x, wie = beide) => { for (const p of wie) { let s; for (let i = 0; i < 25 && (s = await st(p)) !== x; i++) await slaap(600); if (s !== x) throw Error(`${p.naam} niet in ${x} maar ${s}`); } toestand = x; await slaap(500); };
  const zet = q => sql(`UPDATE las_avonden SET stand=JSON_SET(stand,${q}),rev=rev+1 ORDER BY created_at DESC LIMIT 1`);
  const K = 'button';
  try {
    await Promise.all(beide.map(p => p.draai(false)));
    await n.naar('samen.html'); await n.foto('01-18'); if (await n.vak('[data-age=yes]')) await n.tik('[data-age=yes]'); await slaap(1500); if (await n.vak('.cookies button')) { await n.foto('01b-cookie'); await n.tik('.cookies button', 'alleen|weiger|nee|noodzakelijk'); } await n.foto('02-start'); await n.keur('start');
    await n.tik('#naam'); await slaap(1500); await n.foto('03-toetsenbord'); await n.keur('toetsenbord'); const vk = await n.vak(K, 'nodig mijn partner'), vi = await n.vak('#naam'); console.log('knop bij toetsenbord', JSON.stringify(vk)); if (!vi || vi.y > vi.vh || vi.y < 0) fout('naamveld achter het toetsenbord', JSON.stringify(vi));
    const typ = async (p, t) => { if (!await p.js(() => document.activeElement?.id === 'naam')) { fout(p.naam, 'tik op het naamveld geeft geen invoer', await p.js(() => document.activeElement?.outerHTML.slice(0, 120))); await p.js(() => document.querySelector('#naam').focus()); } await p.typ(await p.actief(), t); }; await typ(n, 'Robin'); await n.foto('04-getypt'); await n.tik(K, 'nodig mijn partner'); await slaap(2000); await n.foto('05-uitnodiging'); await n.keur('uitnodiging');
    const link = await n.js(() => JSON.parse(localStorage.getItem('las-samen-tafel')).link); await d.naar(BASIS + 'samen.html' + link.slice(link.indexOf('#'))); if (await d.vak('[data-age=yes]')) await d.tik('[data-age=yes]'); await slaap(1000); if (await d.vak('.cookies button')) await d.tik('.cookies button', 'alleen|weiger|nee|noodzakelijk'); await d.foto('02-start');
    await d.tik('#naam'); await slaap(1200); await typ(d, 'Sam'); await d.foto('03-toetsenbord'); await d.tik(K, 'kom erbij'); await slaap(3500); await foto('klopt');
    await n.tik(K, 'Laat binnen'); await slaap(3000); await foto('plagen');
    await Promise.all(beide.map(p => p.houd('.kaart', 2.2, '12b-vast'))); for (const p of beide) await p.tik(K, 'Gedaan'); await ga('stemmen'); await foto('stemmen'); await n.tik(K, 'Robin'); await d.tik(K, 'Sam'); await ga('winnaar'); await slaap(2500); await foto('winnaar'); await n.tik(K, 'Verder'); await ga('kassa'); await slaap(1500); await foto('kassa');
    sql('UPDATE las_avonden SET betaald=1 ORDER BY created_at DESC LIMIT 1'); zet("'$.st','kies','$.sid',900"); await ga('kies'); await foto('kies');
    const kies = async i => { for (const p of beide) await p.tik('.lijst button', '', i); };
    await kies(0); await ga('tod'); const r = await n.vak(K, 'waarheid') ? n : d; await foto('todkeus'); await r.tik(K, 'waarheid'); await slaap(2500); await foto('tod');
    zet("'$.st','kies','$.sid',910,'$.keus',JSON_OBJECT()"); await ga('kies'); await kies(1); await ga('rand'); await foto('rand'); for (const p of beide) { await p.houd('.kaart', 1.5); await p.tik(K, 'Start de tijd'); } await ga('kaars'); await slaap(1000); await foto('tijd'); await n.tik(K, 'Verder');
    await ga('kies'); await kies(2); await ga('plekken'); await foto('plekken');
    for (const p of beide) { const c = await p.js(() => document.querySelectorAll('.plekken button').length); for (let i = 0; i < c; i++) await p.tik('.plekken button', '', i); const g = await p.js(() => document.querySelectorAll('.plekken [aria-pressed=true]').length); console.log(p.naam, 'gekozen', g, 'van', c); await p.foto('30-gekozen'); await p.tik(K, 'Klaar'); }
    await ga('half'); await slaap(1500); await foto('half'); await n.houd('.kaart', 1.5); await n.tik(K, 'Hoe dan'); await foto('hoe'); await n.tik(K, 'Terug'); await d.tik(K, 'Pauze'); await slaap(2500); await foto('pauze'); for (const p of beide) await p.tik(K, 'Verder'); await slaap(2500);
    await Promise.all(beide.map(p => p.draai(true))); await foto('liggend'); await Promise.all(beide.map(p => p.draai(false))); await foto('terugstaand');
    await d.mob('backgroundApp', { seconds: 5 }).catch(e => console.log('achtergrond', e.message.slice(0, 120))); await slaap(3000); await foto('terug-in-safari');
    await n.tik(K, 'Hoe dan'); await n.tik(K, 'Klaar met'); await ga('kies'); await kies(3); await ga('afscheid'); await foto('afscheid'); for (const p of beide) await p.tik(K, 'licht uit'); await ga('donker'); await slaap(3000); await foto('donker'); console.log('HELE AVOND GESPEELD');
  } catch (e) { fout('na', toestand, e.message.slice(0, 400)); await foto('stop').catch(() => {}); }
  await n.stop(); await d.stop(); klaar();
})().catch(e => { console.log('STOP', e.stack.slice(0, 1500)); process.exit(1); });
