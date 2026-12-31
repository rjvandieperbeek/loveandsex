/* node test.js <deel> <toestel>: één kort onderdeel met echte aanrakingen in Safari op een nagebootste iPhone */
const { iphone, slaap, fout, klaar } = require('./lib');
const zoek = q => { const e = document.querySelector(q); e.scrollIntoView({ block: 'center', behavior: 'instant' }); };
const delen = {
  async thuis(p) {
    const B = '.banner ', wie = () => p.js(() => document.querySelector('.banner .tekst .goud').innerText), y = () => p.js(() => Math.round(scrollY));
    await p.naar('index.html'); await slaap(9000); await p.foto('1-start'); await p.keur('start');
    if (await p.vak('.cookies button', 'Weigeren')) await p.tik('.cookies button', 'Weigeren'); await slaap(1500); await p.foto('2-zonder-melding');
    const v = await p.vak('.banner'), a = await wie(); await p.sleep(v.vw * .72, v.vh * .3, v.vw * .22, v.vh * .31, { snel: 900, na: 7000 }); let b = await wie(); for (let i = 0; i < 10 && b === a; i++) { await slaap(1500); b = await wie(); } console.log('zwieper', a, 'wordt', b); await p.foto('3-zwieper'); if (a === b) fout('zwieper doet niets');
    await p.tik(B + '.tol'); await slaap(7000); console.log('verras me', await wie()); if (await wie() === b) fout('verras me doet niets');
    await p.sleep(v.vw * .5, v.vh * .6, v.vw * .5, v.vh * .2, { snel: 700, na: 1500 }); if (await y() < 40) fout('over de telefoon vegen schuift de pagina niet', await y()); await p.js(() => scrollTo({ top: 0, behavior: 'instant' })); await slaap(1500);
    await p.tik(B + '.tekst .goud'); for (let i = 0; i < 30 && !await p.vak(B + '.keus button'); i++) await slaap(700); await p.foto('4-gesprek'); await p.tik(B + '.keus button'); for (let i = 0; i < 40 && !await p.vak(B + '.keus a.goud'); i++) await slaap(700); await slaap(1200); await p.foto('5-hartje');
    if (await p.js(() => document.querySelectorAll('.banner .log .hart').length) !== 1) fout('geen hartje op het antwoord'); await p.keur('gesprek');
    for (const [q, n] of [['#companions', '6-acht'], ['.samen', '7-samen']]) { await p.js(zoek, q); await slaap(3000); await p.foto(n); await p.keur(n); }
    await p.js(() => scrollTo({ top: 0, behavior: 'instant' })); await slaap(1500); await p.tik(B + '.keus a.goud'); await slaap(5000); const u = await p.js(() => location.href); console.log('verder in', u); await p.foto('8-kamer'); if (!/kamer\.html#\w+/.test(u)) fout('verkeerde kamer', u);
  },
  async theater(p) {
    const S = '.stappen ', naam = () => p.js(() => document.querySelector('.stappen .wie b').textContent), staat = () => p.js(() => { const s = document.querySelector('.stappen'); return [s.dataset.stap, s.className, document.activeElement.id].join(' '); });
    const naar = async n => { await p.js(n => { const s = document.querySelector('.stappen'), r = s.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (n - .6) / 4, behavior: 'instant' }); }, n); await slaap(6000); if ((await staat())[0] !== String(n)) fout('stap', n, 'staat op', await staat()); };
    await p.naar('index.html'); await slaap(6000); if (await p.vak('.cookies button', 'Weigeren')) await p.tik('.cookies button', 'Weigeren'); await naar(1);
    for (let i = 0; i < 40 && !/klaar|zonder/.test(await staat()); i++) await slaap(1500); await slaap(7000); console.log('staat', await staat()); if (!/klaar/.test(await staat())) fout('theater start niet', await staat()); await p.foto('1-zaal'); await p.keur('zaal');
    const v = await p.vak(S + '.raak'), a = await naam(); await p.sleep(v.vw * .8, v.vh * .3, v.vw * .25, v.vh * .31, { snel: 700, na: 5000 }); const b = await naam(); console.log('draai', a, 'wordt', b); await p.foto('2-gedraaid'); if (a === b) fout('de zaal draait niet');
    /* de simulator tekent soms een paar seconden achter; daarom even blijven kijken, en vastleggen wat de pagina van de vinger merkt */
    await p.js(() => { window.__v = []; for (const e of ['pointerdown', 'pointercancel', 'pointerup', 'scroll']) addEventListener(e, x => __v.push([e, Math.round(performance.now()), x.target.className || x.target.nodeName, Math.round(scrollY)].join(' ')), { capture: true, passive: true }); });
    const y = await p.js(() => Math.round(scrollY)); let y2 = y; await p.sleep(v.vw * .5, v.vh * .6, v.vw * .5, v.vh * .3, { snel: 700, na: 1500 }); for (let i = 0; i < 12 && (y2 = await p.js(() => Math.round(scrollY))) <= y; i++) await slaap(1000);
    console.log('vegen', y, 'wordt', y2, JSON.stringify(await p.js(() => [performance.now() | 0, __v.length, ...__v.slice(0, 5), ...__v.slice(-2)]))); if (y2 <= y) fout('over de zaal vegen schuift de pagina niet');
    await naar(2); await p.tik(S + '.antwoorden button'); await slaap(2500); await p.foto('3-antwoord'); if (!await p.js(() => !!document.querySelector('.stappen .gekozen svg'))) fout('antwoord tikken werkt niet'); await p.keur('antwoord');
    await naar(3); await p.tik('#jouwnaam'); await slaap(2500); console.log('toetsenbord', await staat()); await p.typ(await p.elem('#jouwnaam'), 'Sam'); await slaap(3000); await p.foto('4-naam'); if (await staat() !== '3 stappen klaar jouwnaam') fout('naam typen', await staat()); await p.js(() => document.activeElement.blur()); await slaap(1500);
    await naar(4); await p.tik(S + '.nogeen'); await slaap(5000); await p.foto('5-morgen'); if (await p.js(() => document.querySelector('.stappen .avond').textContent) !== 'Morgenavond') fout('volgende avond werkt niet'); await p.keur('avond');
    await p.draai(true); await naar(2); await p.foto('6-liggend'); await p.keur('liggend'); const k = await p.vak(S + '.antwoorden button', '', 1); if (!k || k.o > k.vh) fout('liggend: antwoord buiten beeld', JSON.stringify(k)); await p.draai(false);
  },
  async rits(p) {
    await p.naar('voor-stellen.html'); await slaap(4000); await p.foto('1-dicht'); const v = await p.vak('.trekker'), y = await p.js(() => scrollY);
    await p.sleep(v.x, v.y, v.x, v.y + 170, { snel: 300, na: 3500 }); await p.foto('2-open');
    const e = await p.js(() => [scrollY, +getComputedStyle(document.querySelector('.kom')).opacity]); if (e[0] !== y) fout('pagina schuift mee', e[0]); if (e[1] < .9) fout('rits niet open', e[1]); await p.keur('rits');
  },
  async vegen(p) {
    await p.naar('voor-stellen.html'); const s = () => p.js(() => [scrollY, +document.querySelector('.film').dataset.s, innerWidth, innerHeight]); let a = await s();
    for (let i = 0; i < 4; i++) { await p.sleep(a[2] * .5, a[3] * .7, a[2] * .5, a[3] * .3, { snel: 800 }); const b = await s(); console.log('veeg', a.join(), 'wordt', b.join()); if (b[0] <= a[0]) fout('vegen doet niets'); a = b; }
    await p.foto('1-geveegd'); await p.keur('geveegd');
    await p.js(() => { const f = document.querySelector('.film'), r = document.querySelector('.weglengte').offsetHeight / 8; scrollTo({ top: f.getBoundingClientRect().top + scrollY - 66 + 2 * r, behavior: 'instant' }); }); await slaap(3500); await p.foto('2-plagen'); await p.keur('plagen');
    await p.houd('.film .ta .kaart', 3, '3-vast'); let los = false; for (let i = 0; i < 10 && !(los = await p.js(() => !!document.querySelector('.film .kaart.gelezen'))); i++) await slaap(500); await p.foto('4-los'); if (!los) fout('kaart vasthouden werkt niet'); if (await p.js(() => String(getSelection()).length)) fout('tekst geselecteerd');
    await p.tik('.bediening button', 'Verder'); await slaap(2500); console.log('na Verder', (await s()).join()); await p.foto('5-verder');
  },
  async ring(p) {
    await p.naar('voor-stellen.html'); await p.js(zoek, '.plekken'); await slaap(3500); await p.foto('1-ring'); const voor = () => p.js(() => document.querySelector('.plekken .voor')?.dataset.plek), v = await p.vak('.plekken'), a = await voor();
    await p.sleep(v.vw * .5 + 60, v.y, v.vw * .5 - 80, v.y, { snel: 500, na: 3000 }); const b = await voor(); console.log('ring', a, 'wordt', b); await p.foto('2-gedraaid'); if (a === b) fout('ring draait niet');
    const y = await p.js(() => scrollY); await p.sleep(v.vw * .5, v.y + 60, v.vw * .5, v.y - 60, { snel: 700 }); if (await p.js(() => scrollY) <= y) fout('over de ring vegen schuift de pagina niet');
    await p.js(zoek, '.plekken'); await slaap(800); await p.tik('.plekken .voor'); await slaap(1500); await p.foto('3-gekozen'); if (!await p.js(() => !!document.querySelector('.plekken [aria-pressed=true]'))) fout('kaart kiezen werkt niet');
    await p.js(zoek, '[data-klaar]'); await slaap(500); await p.tik('[data-klaar]'); await slaap(4000); await p.foto('4-klaar'); const kop = await p.vak('#speel .zegt'); if (kop.y - kop.h / 2 < 66) fout('uitslag staat onder de balk', kop.y); await p.keur('ring');
  },
  async toetsenbord(p) {
    for (const l of [false, true]) { const k = l ? 'lig' : 'sta'; if (l) await p.draai(true); await p.naar('samen.html'); await slaap(1500); await p.foto(k + '-1-start'); await p.keur(k + ' start');
      await p.tik('#naam'); await slaap(2500); await p.foto(k + '-2-toetsenbord'); await p.keur(k + ' toetsenbord'); const v = await p.vak('#naam'), g = await p.vak('form .goud'); console.log(k, 'veld', JSON.stringify(v), 'knop', JSON.stringify(g)); if (await p.js(() => document.activeElement?.id) !== 'naam') fout(k, 'veld krijgt geen invoer');
      /* Safari schuift de pagina zelf omhoog: de plek van het veld telt dan al vanaf de bovenrand */ const h = await p.js(() => visualViewport.height); if (v.o > h || v.y < 0) fout(k, 'naamveld achter het toetsenbord'); }
  },
  async liggend(p) {
    await p.draai(true); await p.naar('voor-stellen.html'); await slaap(1500); await p.foto('1-begin'); await p.keur('begin');
    for (const i of [0, 2, 7]) { await p.js(i => { const f = document.querySelector('.film'), r = document.querySelector('.weglengte').offsetHeight / 8; scrollTo({ top: f.getBoundingClientRect().top + scrollY - 66 + i * r, behavior: 'instant' }); }, i); await slaap(4000); await p.foto('2-stap' + i); await p.keur('stap ' + i); }
    await p.js(zoek, '.plekken'); await slaap(2500); await p.foto('3-ring'); await p.naar('samen.html'); await slaap(1500); await p.foto('4-spel'); await p.keur('spel');
  }
};
(async () => {
  const [deel, soort] = process.argv.slice(2), p = await iphone(deel, soort, 8101);
  try { await p.klaarzetten(); await delen[deel](p); } catch (e) { fout(deel, e.message.slice(0, 400)); await p.foto('stop'); }
  klaar();
})().catch(e => { console.log('STOP', e.stack.slice(0, 1500)); process.exit(1); });
