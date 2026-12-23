document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const gate = document.getElementById("age-gate");
  const confirm = document.getElementById("age-confirm");
  const leave = document.getElementById("age-leave");
  // The confirmation is intentionally session-only; no age or identity data is stored.
  if (gate && !sessionStorage.getItem("las-adult-confirmed")) gate.hidden = false;
  confirm?.addEventListener("click", () => {
    sessionStorage.setItem("las-adult-confirmed", "yes");
    gate.hidden = true;
  });
  leave?.addEventListener("click", () => {
    window.location.replace("https://www.google.com/");
  });

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  toggle?.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    if (nav) {
      nav.style.display = open ? "" : "flex";
      nav.style.position = open ? "" : "absolute";
      nav.style.top = open ? "" : "72px";
      nav.style.left = open ? "" : "0";
      nav.style.right = open ? "" : "0";
      nav.style.padding = open ? "" : "24px 7%";
      nav.style.background = open ? "" : "#171312";
      nav.style.flexDirection = open ? "" : "column";
      nav.style.alignItems = open ? "" : "flex-start";
    }
  });
});