/* node uitleg.js <naam> <toestel>: de uitleg voor stellen met de vinger doorlopen, staand en liggend */
const { iphone, slaap, fout, klaar } = require('./lib');
(async () => {
  const [naam, soort] = process.argv.slice(2), p = await iphone(naam, soort, 8101); await p.draai(false);
  const probeer = async (w, f) => { try { await f(); } catch (e) { fout(naam, w, e.message.slice(0, 300)); await p.foto('stop-' + w); } };
  for (const l of [false, true]) {
    const k = l ? 'lig' : 'sta';
    await probeer(k + '-open', async () => { await p.draai(l); await p.naar('voor-stellen.html'); if (!l) { await p.foto('sta-18'); await p.tik('[data-age=yes]'); await slaap(1200); await p.foto('sta-cookie'); if (await p.vak('.cookies button')) await p.tik('.cookies button', 'alleen|weiger|nee|noodzakelijk'); }
      await slaap(3500); await p.foto(k + '-01-rits'); await p.keur(k + ' rits'); });
    await probeer(k + '-rits', async () => { const v = await p.vak('.trekker'); if (!v) return fout(naam, k, 'geen rits'); const y0 = await p.js(() => scrollY);
      await p.sleep(v.x, v.y, v.x, v.y - 60, { houd: 2, snel: 200, foto: k + '-02-ritshoog' }); const m = await p.vak('.trekker'); await p.sleep(m.x, m.y, m.x, Math.min(m.vh - 90, m.y + 170), { houd: 2, snel: 300, foto: k + '-03-ritslaag', na: 2500 });
      await p.foto(k + '-04-ritsopen'); const e = await p.js(() => [scrollY, +getComputedStyle(document.querySelector('.zeg')).opacity, +getComputedStyle(document.querySelector('.kom')).opacity]); console.log(naam, k, 'na slepen', y0, e.join()); if (Math.abs(e[0] - y0) > 5) fout(naam, k, 'pagina schuift mee met de rits', e[0] - y0); if (e[2] < .9) fout(naam, k, 'rits niet open na slepen', e.join());
      await p.naar('voor-stellen.html'); await slaap(3500); await p.tik('.trekker'); await slaap(2500); if (await p.js(() => +getComputedStyle(document.querySelector('.kom')).opacity) < .9) fout(naam, k, 'rits niet open na tik'); });
    await probeer(k + '-vegen', async () => { await p.naar('voor-stellen.html'); await slaap(3000); let vorig = -1; const gezien = new Set();
      for (let i = 0; i < 40; i++) { const m = await p.js(() => [innerWidth, innerHeight, scrollY, +document.querySelector('.film').dataset.s, document.querySelector('.film').getBoundingClientRect().bottom < innerHeight * .9, document.querySelector('.film').getBoundingClientRect().top]);
        if (m[4]) break; if (m[5] < 120 && !gezien.has(m[3])) { gezien.add(m[3]); await slaap(1800); await p.foto(`${k}-1${m[3]}-stap`); await p.keur(k + ' stap ' + m[3]); const a = await p.vak('.film h3,.film h2'); }
        if (m[2] === vorig) { fout(naam, k, 'vegen doet niets op', m.join()); break; } vorig = m[2]; await p.sleep(m[0] * .5, m[1] * .72, m[0] * .5, m[1] * .36, { snel: 700, druk: 0, na: 900 }); } console.log(naam, k, 'stappen gezien', [...gezien].join()); });
    await probeer(k + '-knoppen', async () => { await p.naar('voor-stellen.html'); await slaap(2000); await p.tik('.zeg a,.zeg button'); await slaap(2500); await p.foto(k + '-20-begin'); await p.keur(k + ' na knop');
      for (let i = 0; i < 2; i++) { await p.tik('.bediening button', 'Verder'); await slaap(2500); } await p.foto(k + '-21-plagen');
      const kaarten = await p.js(() => [...document.querySelectorAll('.film .t .kaart')].map(x => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; })); console.log(naam, k, 'stap', await p.js(() => document.querySelector('.film').dataset.s), 'kaarten', JSON.stringify(kaarten.map(x => x.map(Math.round))));
      if (kaarten[0]) { const q = p.mob('touchAndHold', { ...await p.punt(kaarten[0][0], kaarten[0][1]), duration: 2.2 }); await slaap(1900); await p.foto(k + '-22-kaarthouden'); await q; await slaap(1200); await p.foto(k + '-23-kaartlos'); if (!await p.js(() => !!document.querySelector('.film .kaart.gelezen'))) fout(naam, k, 'kaart vasthouden werkt niet'); if (await p.js(() => String(getSelection()).length)) fout(naam, k, 'tekst geselecteerd bij vasthouden'); } });
    await probeer(k + '-ring', async () => { await p.js(() => document.querySelector('#speel').scrollIntoView({ block: 'center', behavior: 'instant' })); await slaap(2500); await p.foto(k + '-30-ring'); const v = await p.vak('.plekken'), voor = () => p.js(() => document.querySelector('.plekken .voor')?.dataset.plek), a = await voor(), y = await p.js(() => scrollY);
      await p.sleep(v.vw * .5 + 60, v.y, v.vw * .5 - 90, v.y, { snel: 500, na: 1800 }); const b = await voor(); await p.foto(k + '-31-gedraaid'); console.log(naam, k, 'ring', a, b, 'schuif', await p.js(() => scrollY) - y); if (a === b) fout(naam, k, 'ring draait niet');
      const t = await p.vak('.plekken .voor'); await p.mob('tap', await p.punt(t.x, t.y)); await slaap(1500); await p.foto(k + '-32-gekozen'); if (!await p.js(() => !!document.querySelector('.plekken [aria-pressed=true],.plekken .aan,.plekken .ja'))) fout(naam, k, 'kaart kiezen werkt niet');
      await p.js(() => document.querySelector('[data-klaar]').scrollIntoView({ block: 'center', behavior: 'instant' })); await slaap(600); await p.tik('[data-klaar]'); await slaap(700); await p.foto(k + '-33-helften'); await slaap(3000); await p.foto(k + '-34-samen'); await p.keur(k + ' ring'); });
    await probeer(k + '-rest', async () => { for (const [i, q] of ['geheim', 'waarom', 'regels', 'prijs'].entries()) { await p.js(q => document.querySelector('.' + q).scrollIntoView({ behavior: 'instant' }), q); await slaap(1800); await p.foto(`${k}-4${i}-${q}`); } await p.js(() => scrollTo({ top: 1e6, behavior: 'instant' })); await slaap(1200); await p.foto(k + '-45-einde'); await p.keur(k + ' einde'); });
  }
  await p.stop(); klaar();
})().catch(e => { console.log('STOP', e.stack.slice(0, 1500)); process.exit(1); });
