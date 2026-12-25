/* De inhoud staat versleuteld in inhoud.bin (AES-256-GCM) en gaat alleen in de browser open, met de code uit de link (achter #) of uit het veld.
   Het deel achter # wordt nooit naar de server gestuurd. */
(() => {
  const $ = (id) => document.getElementById(id), bestand = document.currentScript.dataset.bestand;
  const schoon = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const open = async (code) => {
    const r = await fetch(bestand);
    if (!r.ok) throw new Error("net");
    const b = new Uint8Array(await r.arrayBuffer()), s = crypto.subtle;
    const basis = await s.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
    const key = await s.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: b.slice(0, 16), iterations: 600000 }, basis, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    let klaar;
    try { klaar = await s.decrypt({ name: "AES-GCM", iv: b.slice(16, 28) }, key, b.slice(28)); } catch { throw new Error("code"); }
    const { html, js } = JSON.parse(new TextDecoder().decode(klaar));
    $("inhoud").innerHTML = html; $("inhoud").hidden = false; $("slot").hidden = true;
    const x = document.createElement("script");
    x.src = URL.createObjectURL(new Blob([js], { type: "text/javascript" })); document.body.append(x);
    /* Links binnen de pagina mogen de code achter # niet vervangen, anders werkt vernieuwen niet meer. */
    $("inhoud").addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault(); $(a.hash.slice(1))?.scrollIntoView();
    });
  };
  const probeer = async (code, uitLink) => {
    const knop = $("deur").querySelector("button");
    knop.disabled = true; knop.textContent = "Even openen..."; $("melding").textContent = "";
    try { await open(code); if (!uitLink) history.replaceState(null, "", "#" + code.match(/.{1,4}/g).join("-")); }
    catch (e) { $("melding").textContent = e.message === "code" ? "Deze code klopt niet. Kijk hem nog eens na." : "Het laden lukt nu niet. Probeer het zo nog eens."; }
    knop.disabled = false; knop.textContent = "Open de pagina";
  };
  $("deur").addEventListener("submit", (e) => { e.preventDefault(); const c = schoon($("code").value); if (c) probeer(c); else $("melding").textContent = "Vul eerst de code in."; });
  const uitLink = () => { const c = schoon(location.hash); if (c && !$("slot").hidden) { $("code").value = location.hash.slice(1); probeer(c, true); } };
  addEventListener("hashchange", uitLink); uitLink();
})();
