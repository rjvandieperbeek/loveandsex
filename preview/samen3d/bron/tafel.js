/* Romy schudt, deelt, raapt en geeft: legt de 3D-kaarten precies op de knoppen en kaarten die samen.js al heeft neergezet. Verandert niets aan het spel. */
import { maakKaarten } from "./kaarten.js";

export function maakTafel(tel, vloer) {
  const doek = document.createElement("canvas");
  doek.className = "tafel3d"; doek.setAttribute("aria-hidden", "true"); tel.append(doek);
  const K = maakKaarten(doek);

  const vak = (r, t) => ({ x: r.left - t.left, y: r.top - t.top, b: r.width, h: r.height, straal: 16 });
  /* Waar elke lijn van de tekening en elke tekstregel staat, zodat 3D en pagina precies gelijk zijn. */
  const meet = (k) => {
    const oud = k.style.rotate; k.style.rotate = "0deg";
    const r = k.getBoundingClientRect(), n = k.querySelector("span"), c = getComputedStyle(n), rg = document.createRange(), regels = [];
    let nu = null, pos = 0;
    for (const x of n.textContent.split(" ")) {
      rg.setStart(n.firstChild, pos); rg.setEnd(n.firstChild, pos + x.length); pos += x.length + 1;
      const b = rg.getBoundingClientRect();
      if (!nu || Math.abs(b.top - nu.top) > 4) { nu = { top: b.top, h: b.height, t: x }; regels.push(nu); } else nu.t += " " + x;
    }
    rg.setStart(n.firstChild, 0); rg.setEnd(n.firstChild, n.textContent.length);
    const w = rg.getBoundingClientRect(), s = k.querySelector("svg"), q = s?.getBoundingClientRect(), a = (e, x) => +e.getAttribute(x);
    const naam = { font: `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`, x: w.left + w.width / 2 - r.left, regels: regels.map((l) => [l.t, l.top - r.top + l.h / 2 + parseFloat(c.fontSize) * .355]) };
    const vormen = s ? [...s.querySelectorAll("path,circle,ellipse")].map((e) => { const dik = parseFloat(getComputedStyle(e).strokeWidth) || 2; return e.tagName === "path" ? { d: e.getAttribute("d"), dik } : { cx: a(e, "cx"), cy: a(e, "cy"), rx: a(e, e.tagName === "circle" ? "r" : "rx"), ry: a(e, e.tagName === "circle" ? "r" : "ry"), dik }; }) : [];
    k.style.rotate = oud;
    return { ...vak(r, tel.getBoundingClientRect()), papier: k.classList.contains("papier"), wijn: k.classList.contains("wijn"), van: k.dataset.van, naam, svg: { vormen, vak: s ? { x: q.left - r.left, y: q.top - r.top, w: q.width, h: q.height } : { x: 0, y: 0, w: 1, h: 1 } } };
  };
  /* Kaarten die nog onder de rand van de lijst zitten, doen niet mee. */
  const vakken = () => {
    const lijst = vloer.querySelector(".plekken").getBoundingClientRect();
    return [...vloer.querySelectorAll(".plekken button")].filter((k) => { const r = k.getBoundingClientRect(); return r.top > lijst.top - 6 && r.bottom < lijst.bottom + 6; }).slice(0, 12).map(meet);
  };
  const leg = () => { const v = vakken(); if (!v.length) return false; K.leg(v, { tx: (Math.min(...v.map((q) => q.x)) + Math.max(...v.map((q) => q.x + q.b))) / 2 / tel.clientWidth, ty: (Math.min(...v.map((q) => q.y)) + Math.max(...v.map((q) => q.y + q.h))) / 2 / tel.clientHeight + .02 }); return true; };
  const toon = (aan) => { doek.style.opacity = aan ? 1 : 0; };
  let beurt = 0, gelegd = false;

  return {
    sla: () => K.sla(),
    stop() { const b = ++beurt; gelegd = false; toon(false); setTimeout(() => b === beurt && K.weg(), 260); },
    async deel() { const b = ++beurt; if (!(gelegd = leg())) return; toon(true); await K.binnen(); if (b === beurt) await K.schud(); if (b === beurt) await K.deel(); },
    async raap() { ++beurt; if (!(gelegd = leg())) return; toon(true); await K.raap(); },
    /* Eén grote dichte kaart. Ligt er geen stapel meer, dan komt die eerst weer op tafel. Met naar (1 of -1) vliegt er eerst een naar de partner. */
    async geef({ schud = false, naar = 0 } = {}) {
      const b = ++beurt, kaart = vloer.querySelector(".kaart"), wijn = kaart.classList.contains("wijn"), d = vak(kaart.getBoundingClientRect(), tel.getBoundingClientRect());
      if (!gelegd) { const w = Math.min(120, d.b * .35); K.leg([{ x: d.x + d.b / 2 - w / 2, y: d.y, b: w, h: w * 1.02, wijn: wijn && !naar }], { tx: (d.x + d.b / 2) / tel.clientWidth, ty: (d.y + d.h * .62) / tel.clientHeight }); toon(true); await K.binnen(); if (b !== beurt) return; }
      if (schud) { await K.schud(); if (b !== beurt) return; }
      gelegd = false; toon(true); await (naar ? K.geefTwee(d, naar, wijn) : K.geef(d));
    },
    /* Open kaarten die van een rand komen aanvliegen. */
    async kom() { ++beurt; gelegd = false; const m = [...vloer.querySelectorAll(".vliegt")].map(meet); if (!m.length) return; toon(true); await K.komen(m); },
    /* De gekozen kaart vliegt weg, de andere zakt terug. */
    async keur(i, naar) { ++beurt; if (!leg()) return; gelegd = false; toon(true); await K.keur(i, naar); },
  };
}
