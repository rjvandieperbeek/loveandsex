/* Cookiemelding en Google Analytics, gedeeld door de openbare pagina's en /preview.
   Analytics wordt pas opgehaald na toestemming. De keuze staat in localStorage en geldt 180 dagen.
   Knoppen met data-cookie-settings openen de melding opnieuw. */
(() => {
  const GA_ID = "G-ER3WSZDN9T";
  const KEY = "las-cookies";
  const DAYS = 180;
  const PRIVACY = new URL("../privacy.html", document.currentScript.src).href;
  /* De titel uit de HTML: companions.js zet er later de naam van een personage in. */
  const pageTitle = document.title;

  const readChoice = () => {
    try {
      const { choice, at } = JSON.parse(localStorage.getItem(KEY)) || {};
      return Date.now() - at < DAYS * 864e5 ? choice : null;
    } catch { return null; }
  };
  const saveChoice = (choice) => {
    try { localStorage.setItem(KEY, JSON.stringify({ choice, at: Date.now() })); } catch { /* opslag uit: volgende keer opnieuw vragen */ }
  };

  /* Zonder ?profile= en #: welk personage iemand bekijkt, kan iets zeggen over seksuele voorkeur. */
  const bare = (url) => url.split(/[?#]/)[0];

  let loaded = false;
  const startAnalytics = () => {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted",
    });
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, {
      page_location: bare(location.href),
      page_referrer: bare(document.referrer),
      page_title: pageTitle,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: DAYS * 86400,
      cookie_update: false,
    });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.append(s);
  };

  const removeAnalyticsCookies = () => {
    const host = location.hostname.replace(/^www\./, "");
    document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => /^_ga(_|$)/.test(n)).forEach((n) => {
      ["", `;domain=${host}`, `;domain=.${host}`, `;domain=${location.hostname}`].forEach((d) => {
        document.cookie = `${n}=;path=/;max-age=0${d}`;
      });
    });
  };

  let banner = null;
  const choose = (choice) => {
    saveChoice(choice);
    banner.remove();
    banner = null;
    if (choice === "yes") { startAnalytics(); return; }
    window[`ga-disable-${GA_ID}`] = true;
    removeAnalyticsCookies();
    /* Een al geladen script is alleen met een verse pagina echt weg. */
    if (loaded) location.reload();
  };

  const showBanner = (focus) => {
    if (!banner) {
      const current = readChoice();
      banner = document.createElement("section");
      banner.className = "cookies";
      banner.tabIndex = -1;
      banner.setAttribute("aria-labelledby", "cookies-title");
      banner.innerHTML = `<h2 id="cookies-title">Mogen we meetellen?</h2>
        <p>Met Google Analytics zien we hoeveel mensen langskomen en welke pagina's ze bekijken. Daarvoor zijn cookies nodig. We gebruiken ze niet voor advertenties. <a href="${PRIVACY}#cookies">Lees meer</a></p>
        ${current ? `<p class="cookies-now">Je keuze nu: ${current === "yes" ? "toegestaan" : "geweigerd"}.</p>` : ""}
        <div><button type="button" data-choice="no">Weigeren</button><button type="button" data-choice="yes">Toestaan</button></div>`;
      banner.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => choose(b.dataset.choice)));
      document.body.append(banner);
    }
    if (focus) banner.focus();
  };

  document.addEventListener("click", (e) => { if (e.target.closest("[data-cookie-settings]")) showBanner(true); });

  const choice = readChoice();
  if (choice === "yes") startAnalytics();
  else if (choice !== "no") showBanner(false);
})();
