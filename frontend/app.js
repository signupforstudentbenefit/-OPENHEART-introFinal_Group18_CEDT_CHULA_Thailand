import { mountRouter } from "./router.js";
import { mountEntryForm } from "./components/EntryForm.js";
import { renderEntries } from "./components/EntryList.js";
import { renderAnalytics } from "./components/Analytics.js";

// Router mapping
mountRouter({
  "#/": "#view-home",
  "#/journal": "#view-journal",
  "#/analytics": "#view-analytics",
});

window.addEventListener("hashchange", () => {
  if (location.hash === "#/journal") renderEntries();
  if (location.hash === "#/analytics") renderAnalytics();
  updateNavActive();
  updateDocumentTitle();
});

window.addEventListener("load", () => {
  mountEntryForm(document.getElementById("entry-form"));
  if (location.hash === "#/journal") renderEntries();
  if (location.hash === "#/analytics") renderAnalytics();

    // Disclaimer banner (timed re-show)
  const banner = document.getElementById("disclaimer-banner");
  const dismissBtn = document.getElementById("dismiss-disclaimer");

  if (banner && dismissBtn) {
    const DAYS = 7; 
    const key = "disclaimerDismissedAt";
    const now = Date.now();
    const last = parseInt(localStorage.getItem(key) || "0", 10);
    const show = !last || (now - last) > DAYS*24*60*60*1000;

    if (show) {
      banner.classList.remove("hidden");
    }

    dismissBtn.addEventListener("click", () => {
      banner.classList.add("hidden");
      localStorage.setItem(key, String(Date.now()));
    });
  }


  updateNavActive();
  updateDocumentTitle();
});

// Refresh active views if entries changed
window.addEventListener("entries-changed", () => {
  if (location.hash === "#/journal") renderEntries();
  if (location.hash === "#/analytics") renderAnalytics();
});

// Active nav state
function updateNavActive() {
  const hash = location.hash || "#/";
  document.querySelectorAll(".nav-link").forEach(a => {
    const isActive = a.getAttribute("href") === hash;
    a.classList.toggle("is-active", isActive);
    a.setAttribute("aria-current", isActive ? "page" : "false");
  });
}

// Dynamic title
function updateDocumentTitle() {
  const map = {
    "#/": "OpenHeart — Home",
    "#/journal": "OpenHeart — Journal",
    "#/analytics": "OpenHeart — Analytics",
  };
  document.title = map[location.hash] || "OpenHeart — Emotion Journal";
}
