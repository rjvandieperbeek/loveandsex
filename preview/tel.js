/* Telt een stap op weg naar de kassa. Er gaat alleen mee welke stap het is en of het om vonken of een avond gaat; er wordt niets op het apparaat bewaard. Zie api/tellen.php. */
window.LAS_TEL = (() => {
  const gehad = new Set();
  return (stap, wat = "vonken") => {
    if (gehad.has(stap + wat)) return;
    gehad.add(stap + wat);
    fetch("api/index.php?do=tel", { method: "POST", keepalive: true, credentials: "omit", headers: { "Content-Type": "application/json", "X-LAS": "1" }, body: JSON.stringify({ stap, wat }) }).catch(() => {});
  };
})();
