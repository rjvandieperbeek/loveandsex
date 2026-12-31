/* Romy schudt, deelt, raapt en geeft: legt de 3D-kaarten precies op de knoppen die samen.js al heeft neergezet. Verandert niets aan het spel. */
import { maakKaarten } from "./kaarten.js";

export function maakTafel(tel, vloer) {
  const doek = document.createElement("canvas");
  doek.className = "tafel3d"; doek.setAttribute("aria-hidden", "true"); tel.append(doek);
  const K = maakKaarten(doek);

  const vak = (r, t) => ({ x: r.left - t.left, y: r.top - t.top, b: r.width, h: r.height, straal: 16 });
  /* Waar elke lijn van de tekening en elke tekstregel staat, zodat 3D en pagina precies gelijk zijn. Kaarten die nog onder de rand van de lijst zitten, doen niet mee. */
  const vakken = () => {
    const t = tel.getBoundingClientRect(), lijst = vloer.querySelector(".plekken").getBoundingClientRect();
    return [...vloer.querySelectorAll(".plekken button")].map((k) => [k, k.getBoundingClientRect()]).filter(([, r]) => r.top > lijst.top - 6 && r.bottom < lijst.bottom + 6).slice(0, 12).map(([k, r]) => {
      const n = k.querySelector("span"), c = getComputedStyle(n), rg = document.createRange(), regels = [], v = vak(r, t);
      let nu = null, pos = 0;
      for (const x of n.textContent.split(" ")) {
        rg.setStart(n.firstChild, pos); rg.setEnd(n.firstChild, pos + x.length); pos += x.length + 1;
        const b = rg.getBoundingClientRect();
        if (!nu || Math.abs(b.top - nu.top) > 4) { nu = { top: b.top, h: b.height, t: x }; regels.push(nu); } else nu.t += " " + x;
      }
      const naam = { font: `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`, x: r.width / 2, regels: regels.map((l) => [l.t, l.top - r.top + l.h / 2 + parseFloat(c.fontSize) * .355]) };
      const s = k.querySelector("svg"), q = s?.getBoundingClientRect(), a = (e, w) => +e.getAttribute(w);
      const vormen = s ? [...s.querySelectorAll("path,circle,ellipse")].map((e) => { const dik = parseFloat(getComputedStyle(e).strokeWidth) || 2; return e.tagName === "path" ? { d: e.getAttribute("d"), dik } : { cx: a(e, "cx"), cy: a(e, "cy"), rx: a(e, e.tagName === "circle" ? "r" : "rx"), ry: a(e, e.tagName === "circle" ? "r" : "ry"), dik }; }) : [];
      return { ...v, svg: { vormen, vak: s ? { x: q.left - r.left, y: q.top - r.top, w: q.width, h: q.height } : { x: 0, y: 0, w: 1, h: 1 } }, naam };
    });
  };
  const leg = () => { const v = vakken(); if (!v.length) return false; K.leg(v, { tx: (Math.min(...v.map((q) => q.x)) + Math.max(...v.map((q) => q.x + q.b))) / 2 / tel.clientWidth, ty: (Math.min(...v.map((q) => q.y)) + Math.max(...v.map((q) => q.y + q.h))) / 2 / tel.clientHeight + .02 }); return true; };
  const toon = (aan) => { doek.style.opacity = aan ? 1 : 0; };
  let beurt = 0, gelegd = false;

  return {
    toon, sla: () => K.sla(),
    stop() { const b = ++beurt; gelegd = false; toon(false); setTimeout(() => b === beurt && K.weg(), 260); },
    async deel() { const b = ++beurt; if (!(gelegd = leg())) return; toon(true); await K.binnen(); if (b === beurt) await K.schud(); if (b === beurt) await K.deel(); },
    async raap() { ++beurt; if (!(gelegd = leg())) return; toon(true); await K.raap(); },
    /* Eén grote dichte kaart. Ligt er geen stapel meer, dan komt die eerst weer op tafel. */
    async geef() {
      const b = ++beurt, d = vak(vloer.querySelector(".kaart").getBoundingClientRect(), tel.getBoundingClientRect());
      if (!gelegd) { const w = Math.min(120, d.b * .34); K.leg([{ x: d.x + d.b / 2 - w / 2, y: d.y, b: w, h: w * 1.02 }], { tx: (d.x + d.b / 2) / tel.clientWidth, ty: (d.y + d.h * .62) / tel.clientHeight }); toon(true); await K.binnen(); if (b !== beurt) return; }
      gelegd = false; toon(true); await K.geef(d);
    },
  };
}
