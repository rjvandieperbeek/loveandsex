/* De lamp over het logo in de voet, en het licht dat de kleur aanneemt van de naam die je aanwijst. Mag ontbreken. */
{
  const v = document.querySelector(".las-voet"), m = v?.querySelector(".lv-merk");
  /* Ingelogd: geen "Inloggen", maar je eigen plek */
  if (v && window.LAS?.signedIn) for (const a of v.querySelectorAll("[data-las]")) { a.href = a.dataset.las; a.textContent = a.dataset.t; }
  if (v && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    v.classList.add("lv-lamp");
    let x = .1, y = .5, dx = .1, dy = .5, hand = 0, zicht = false, loopt = false;
    const lus = (t) => {
      loopt = zicht && !document.hidden; if (!loopt) return; requestAnimationFrame(lus);
      if (t - hand > 1600) { dx = .5 + .46 * Math.sin(t * .00055); dy = .5; }
      if (Math.abs(dx - x) + Math.abs(dy - y) < .0005) return;
      x += (dx - x) * .07; y += (dy - y) * .07;
      v.style.setProperty("--lx", `${(x * 100).toFixed(2)}%`); v.style.setProperty("--ly", `${(y * 100).toFixed(1)}%`);
    };
    const wek = () => { if (!loopt) { loopt = true; requestAnimationFrame(lus); } };
    new IntersectionObserver((e) => { zicht = e[0].isIntersecting; wek(); }).observe(v); document.addEventListener("visibilitychange", wek);
    v.addEventListener("pointermove", (e) => { const r = m.getBoundingClientRect(); hand = performance.now(); dx = (e.clientX - r.left) / r.width; dy = Math.min(1.2, Math.max(-.2, (e.clientY - r.top) / r.height)); });
    for (const a of v.querySelectorAll(".lv-acht a")) for (const [n, k] of [["pointerenter", 1], ["focus", 1], ["pointerleave", 0], ["blur", 0]]) a.addEventListener(n, () => k ? v.style.setProperty("--lv-licht", a.style.getPropertyValue("--k")) : v.style.removeProperty("--lv-licht"));
  }
}
