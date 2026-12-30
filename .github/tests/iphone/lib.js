/* Bestuurt echte Safari in de iPhone-simulator. Tikken en vegen gaan via iOS zelf, niet via JavaScript. */
const { execFileSync, spawnSync } = require('child_process'), fs = require('fs'), http = require('http');
const T = '/tmp/t', BASIS = 'http://127.0.0.1:8099/preview/';
const t0 = Date.now(), log = console.log; console.log = (...a) => log(`[${Math.round((Date.now() - t0) / 1000)}s]`, ...a);
const slaap = ms => new Promise(r => setTimeout(r, ms));
const sim = (...a) => execFileSync('xcrun', ['simctl', ...a], { encoding: 'utf8' }).trim();
const fouten = [];
const fout = (...a) => { const t = a.join(' '); fouten.push(t); console.log('FOUT ' + t); };
async function vraag(m, pad, body) {
  const van = Date.now(), r = await new Promise((ok, nee) => { const q = http.request('http://127.0.0.1:4723' + pad, { method: m, headers: { 'content-type': 'application/json' }, timeout: pad === '/session' ? 900000 : 240000 }, a => { let t = ''; a.on('data', d => t += d); a.on('end', () => ok(t)); }); q.on('timeout', () => q.destroy(Error('geen antwoord ' + pad.slice(-20)))); q.on('error', nee); q.end(body && JSON.stringify(body)); });
  if (Date.now() - van > 8000) console.log('traag', Math.round((Date.now() - van) / 1000) + 's', pad.slice(38, 60), JSON.stringify(body || '').slice(0, 90));
  const j = JSON.parse(r); if (j.value?.error) throw Error(pad.slice(-20) + ' ' + String(j.value.message).slice(0, 400)); return j.value;
}
async function iphone(naam, soort, poort) {
  const run = JSON.parse(sim('list', 'runtimes', '-j')).runtimes.filter(r => r.isAvailable && r.platform === 'iOS').pop();
  const udid = sim('create', 'test-' + naam, 'com.apple.CoreSimulator.SimDeviceType.' + soort, run.identifier);
  sim('boot', udid); sim('bootstatus', udid, '-b');
  console.log(naam, 'gestart'); await slaap(15000);
  const wda = `${T}/wda/` + fs.readdirSync(`${T}/wda`).find(x => x.endsWith('.app'));
  const s = await vraag('POST', '/session', { capabilities: { alwaysMatch: { platformName: 'iOS', browserName: 'Safari', 'appium:automationName': 'XCUITest', 'appium:udid': udid, 'appium:wdaLocalPort': poort,
    'appium:usePreinstalledWDA': true, 'appium:connectHardwareKeyboard': false, 'appium:forceSimulatorSoftwareKeyboardPresence': true, 'appium:prebuiltWDAPath': wda, 'appium:wdaLaunchTimeout': 600000, 'appium:wdaConnectionTimeout': 600000, 'appium:simulatorStartupTimeout': 800000, 'appium:newCommandTimeout': 900, 'appium:webviewConnectTimeout': 180000, 'appium:safariInitialUrl': BASIS + 'privacy.html' } } });
  const P = '/session/' + s.sessionId; let dy = null, dx = 0, merk = '';
  /* De pagina's bewegen altijd; zonder dit wacht iOS na elke tik tot alles stilstaat */
  await vraag('POST', P + '/appium/settings', { settings: { waitForIdleTimeout: 0, animationCoolOffTimeout: 0 } });
  console.log(naam, soort, run.name);
  const p = {
    naam, udid, slaap,
    js: (f, ...args) => vraag('POST', P + '/execute/sync', { script: `return (${f}).apply(null,arguments)`, args }),
    mob: (n, o = {}) => vraag('POST', P + '/execute/sync', { script: 'mobile: ' + n, args: [o] }),
    naar: async u => { merk = ''; await vraag('POST', P + '/url', { url: u.startsWith('http') ? u : BASIS + u }); await slaap(1500);
      await p.js(() => { window.__f = []; addEventListener('error', e => __f.push(e.message || 'laadfout ' + (e.target.src || e.target.href)), true); addEventListener('unhandledrejection', e => __f.push(String(e.reason))); }); },
    draai: async liggend => { merk = ''; await vraag('POST', P + '/orientation', { orientation: liggend ? 'LANDSCAPE' : 'PORTRAIT' }); await slaap(2500); },
    foto: async w => { const f = `${T}/foto/${naam}-${w}`; spawnSync('xcrun', ['simctl', 'io', udid, 'screenshot', f + '.png']); spawnSync('sips', ['-Z', '900', '-s', 'format', 'jpeg', '-s', 'formatOptions', '55', f + '.png', '--out', f + '.jpg']); fs.rmSync(f + '.png', { force: true }); },
    /* Waar begint de pagina op het scherm? Verschuift als Safari zijn balken klein maakt, dus steeds opnieuw meten. */
    meet: async () => { const nu = await p.js(() => [innerWidth, innerHeight, Math.round(visualViewport.height), Math.round(visualViewport.offsetTop), scrollY > 40].join()); if (nu === merk) return;
      const [w, h] = nu.split(',').map(Number); await p.js(() => { const d = document.createElement('div'); d.id = '__m'; d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;touch-action:none'; d.addEventListener('touchstart', e => { e.preventDefault(); window.__p = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: false }); (document.querySelector('dialog[open]') || document.body).append(d); window.__p = null; });
      const X = Math.round(w / 2), Y = Math.round(Math.min(h, +nu.split(',')[2]) / 2) + 30; let q; for (let i = 0; i < 3 && !q; i++) { await p.mob('tap', { x: X, y: Y }); await slaap(250); q = await p.js(() => window.__p); }
      await p.js(() => document.getElementById('__m')?.remove()); if (!q) throw Error(naam + ': meten lukt niet ' + nu); dx = X - q[0]; dy = Y - q[1]; merk = nu; },
    vak: (sel, tekst, i = 0) => p.js((sel, tekst, i) => { const e = [...document.querySelectorAll(sel)].filter(x => x.checkVisibility({ visibilityProperty: true }) && !x.disabled && (!tekst || new RegExp(tekst, 'i').test(x.innerText)))[i]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, b: r.width, h: r.height, o: r.bottom, vh: visualViewport.height + visualViewport.offsetTop, vw: innerWidth }; }, sel, tekst || '', i),
    punt: async (x, y) => { await p.meet(); return { x: Math.round(x + dx), y: Math.round(y + dy) }; },
    tik: async (sel, tekst, i) => { const w = `${naam}: ${sel} ${tekst || ''}`; let v; for (let n = 0; n < 12 && !(v = await p.vak(sel, tekst, i)); n++) await slaap(600); if (!v) throw Error(w + ' niet gevonden');
      if (v.y > v.vh || v.y < 0) { fout(w, 'buiten beeld', JSON.stringify(v)); await p.js((sel, t) => [...document.querySelectorAll(sel)].find(x => !t || new RegExp(t, 'i').test(x.innerText))?.scrollIntoView({ block: 'center', behavior: 'instant' }), sel, tekst || ''); await slaap(500); v = await p.vak(sel, tekst, i); }
      if (v.h < 40) console.log('klein', w, Math.round(v.b) + 'x' + Math.round(v.h)); await p.mob('tap', await p.punt(v.x, v.y)); await slaap(700); },
    houd: async (sel, sec, w) => { const v = await p.vak(sel); if (!v) throw Error(naam + ': ' + sel + ' niet gevonden'); const q = p.mob('touchAndHold', { ...await p.punt(v.x, v.y), duration: sec }); await slaap(sec * 1000 - 500); if (w) await p.foto(w); await q; await slaap(500); },
    sleep: async (x, y, x2, y2, o = {}) => { const a = await p.punt(x, y), b = await p.punt(x2, y2); const q = p.mob('dragFromToWithVelocity', { pressDuration: o.druk ?? .02, holdDuration: o.houd ?? 0, velocity: o.snel ?? 900, fromX: a.x, fromY: a.y, toX: b.x, toY: b.y }); if (o.foto) { await slaap((o.houd * 1000) * .75 + 900); await p.foto(o.foto); } await q; await slaap(o.na ?? 700); },
    keur: async w => { const r = await p.js(() => { const b = document.documentElement, vh = visualViewport.height, uit = [...document.querySelectorAll('button,a,input')].filter(x => x.checkVisibility({ visibilityProperty: true, opacityProperty: true })).map(x => [x, x.getBoundingClientRect()]).filter(([, r]) => r.width && (r.left < -2 || r.right > innerWidth + 2)).map(([x]) => (x.innerText || x.id || x.className).slice(0, 25)); return { breed: b.scrollWidth - innerWidth, zoom: +visualViewport.scale.toFixed(2), maat: [innerWidth, innerHeight, Math.round(vh)].join('x'), y: Math.round(scrollY), uit, fouten: (window.__f || []).splice(0) }; });
      console.log(naam, w, JSON.stringify(r)); if (r.breed > 0) fout(naam, w, 'te breed', r.breed); if (r.zoom !== 1) fout(naam, w, 'ingezoomd', r.zoom); if (r.fouten.length) fout(naam, w, r.fouten.join(' | ')); return r; },
    /* Safari toont eerst een tip die de eerste tik opslokt; daarna de vraag naar 18+ met een echte tik beantwoorden */
    klaarzetten: async () => { await p.mob('tap', { x: 100, y: 120 }); await slaap(1500); await p.naar('voor-stellen.html'); await p.foto('0-18'); for (let i = 0; i < 3 && await p.vak('[data-age=yes]'); i++) { await p.tik('[data-age=yes]'); await slaap(1500); } if (await p.vak('[data-age=yes]')) fout('18+ knop werkt niet met een tik'); },
    elem: async sel => Object.values(await vraag('POST', P + '/element', { using: 'css selector', value: sel }))[0],
    actief: async () => Object.values(await vraag('GET', P + '/element/active'))[0],
    typ: async (e, t) => { await vraag('POST', `${P}/element/${e}/value`, { text: t }); await slaap(600); },
    stop: () => vraag('DELETE', P).catch(() => {})
  };
  return p;
}
const klaar = () => { console.log(fouten.length ? `\n${fouten.length} FOUTEN\n` + fouten.join('\n') : '\nALLES GOED'); process.exit(fouten.length ? 1 : 0); };
module.exports = { iphone, slaap, fout, klaar, T, BASIS };
