document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const chat = document.getElementById("chat-typing");
  if (chat) {
    const lines = ["Hey... 😊\\nFijn dat je er bent.\\nZullen we elkaar beter leren kennen?","Ik was benieuwd hoe jouw dag was... ✨","Vertel me eens waar je van droomt? 💫"];
    let line = 0, pos = 0, deleting = false;
    const type = () => {
      const current = lines[line];
      chat.textContent = current.slice(0, pos);
      if (!deleting && pos < current.length) { pos++; setTimeout(type, current[pos-1] === " " ? 65 :  thirtyFive()); }
      else if (!deleting) { deleting = true; setTimeout(type, 2400); }
      else if (pos > 0) { pos--; setTimeout(type, 24); }
      else { deleting = false; line = (line + 1) % lines.length; setTimeout(type, 450); }
    };
    const thirtyFive = () => 35 + Math.random() * 45;
    setTimeout(type, 900);
  }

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