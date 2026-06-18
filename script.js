const supportedLanguages = ["fr", "en"];
const defaultLanguage = "fr";
const localeCache = new Map();

const header = document.querySelector("[data-header]");
const menuGrid = document.querySelector("[data-menu-grid]");
const tabButtons = document.querySelectorAll("[data-menu-tab]");
const languageButtons = document.querySelectorAll("[data-language]");
const bookingForm = document.querySelector("[data-booking-form]");
const formStatus = document.querySelector("[data-form-status]");
const metaDescription = document.querySelector('meta[name="description"]');
const requestedLanguage = new URLSearchParams(window.location.search).get("lang");
const savedLanguage = localStorage.getItem("crabe-language");

let currentLanguage = resolveLanguage(requestedLanguage || savedLanguage || defaultLanguage);
let currentLocale = null;

function resolveLanguage(language) {
  return supportedLanguages.includes(language) ? language : defaultLanguage;
}

async function loadLocale(language) {
  const resolvedLanguage = resolveLanguage(language);

  if (localeCache.has(resolvedLanguage)) {
    return {
      language: resolvedLanguage,
      locale: localeCache.get(resolvedLanguage)
    };
  }

  try {
    const response = await fetch(`locales/${resolvedLanguage}.json`);
    if (!response.ok) throw new Error(`Unable to load locale: ${resolvedLanguage}`);

    const locale = await response.json();
    localeCache.set(resolvedLanguage, locale);

    return {
      language: resolvedLanguage,
      locale
    };
  } catch (error) {
    if (resolvedLanguage !== defaultLanguage) return loadLocale(defaultLanguage);
    throw error;
  }
}

function setHeaderState() {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
}

function translatePage(text, language) {
  document.documentElement.lang = language;
  document.title = text.pageTitle;
  metaDescription?.setAttribute("content", text.pageDescription);

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (text[key]) element.textContent = text[key];
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const key = element.dataset.i18nPlaceholder;
    if (text[key]) element.setAttribute("placeholder", text[key]);
  });

  document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
    const key = element.dataset.i18nAlt;
    if (text[key]) element.setAttribute("alt", text[key]);
  });

  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    const key = element.dataset.i18nAriaLabel;
    if (text[key]) element.setAttribute("aria-label", text[key]);
  });

  languageButtons.forEach((button) => {
    const isActive = button.dataset.language === language;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function renderMenu(category) {
  if (!currentLocale) return;

  const items = currentLocale.menu[category] || currentLocale.menu.mixes;
  menuGrid.innerHTML = items
    .map(
      (item) => `
        <article class="menu-card">
          <div class="menu-card-top">
            <h3>${item.name}</h3>
            <span class="price">${item.price}</span>
          </div>
          <p>${item.description}</p>
        </article>
      `
    )
    .join("");
}

function activeMenuCategory() {
  const active = document.querySelector("[data-menu-tab].is-active");
  return active?.dataset.menuTab || "mixes";
}

function setActiveTab(activeButton) {
  tabButtons.forEach((button) => {
    const isActive = button === activeButton;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });
  renderMenu(activeButton.dataset.menuTab);
}

function updateLanguageUrl(language) {
  const url = new URL(window.location.href);
  url.searchParams.set("lang", language);
  window.history.replaceState({}, "", url);
}

async function setLanguage(language, options = {}) {
  const { persist = true, updateUrl = true } = options;

  languageButtons.forEach((button) => {
    button.disabled = true;
  });

  try {
    const loaded = await loadLocale(language);
    currentLanguage = loaded.language;
    currentLocale = loaded.locale;

    if (persist) localStorage.setItem("crabe-language", currentLanguage);
    if (updateUrl) updateLanguageUrl(currentLanguage);

    translatePage(currentLocale.translations, currentLanguage);
    renderMenu(activeMenuCategory());
  } catch (error) {
    console.error(error);
  } finally {
    languageButtons.forEach((button) => {
      button.disabled = false;
    });
  }
}

function setMinimumReservationDate() {
  const dateInput = bookingForm?.querySelector('input[name="date"]');
  if (!dateInput) return;

  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  dateInput.min = `${yyyy}-${mm}-${dd}`;
}

function handleBookingSubmit(event) {
  event.preventDefault();
  const text = currentLocale?.translations;
  if (!text) return;

  const data = new FormData(bookingForm);
  const details = {
    name: data.get("name"),
    contact: data.get("contact"),
    date: data.get("date"),
    time: data.get("time"),
    guests: data.get("guests"),
    notes: data.get("notes") || text.mailNoNotes
  };

  const subject = `${text.mailSubject} ${details.name}`;
  const body = [
    text.mailIntro,
    "",
    `${text.mailName}: ${details.name}`,
    `${text.mailContact}: ${details.contact}`,
    `${text.mailDate}: ${details.date}`,
    `${text.mailTime}: ${details.time}`,
    `${text.mailGuests}: ${details.guests}`,
    `${text.mailNotes}: ${details.notes}`,
    "",
    text.mailConfirm
  ].join("\n");

  const mailto = `mailto:lecraberoyal@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  formStatus.textContent = text.formStatus;
  window.location.href = mailto;
}

window.addEventListener("scroll", setHeaderState, { passive: true });
tabButtons.forEach((button) => button.addEventListener("click", () => setActiveTab(button)));
languageButtons.forEach((button) => button.addEventListener("click", () => setLanguage(button.dataset.language)));
bookingForm?.addEventListener("submit", handleBookingSubmit);

setHeaderState();
setMinimumReservationDate();
setLanguage(currentLanguage, { persist: false, updateUrl: false });
