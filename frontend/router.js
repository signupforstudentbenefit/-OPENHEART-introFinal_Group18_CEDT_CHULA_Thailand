export function mountRouter(routes) {
  function apply() {
    const hash = location.hash || "#/";
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    const view = routes[hash] || "#/";
    const el = document.querySelector(view);
    if (el) el.classList.add("active");
  }
  window.addEventListener("hashchange", apply);
  window.addEventListener("load", apply);
}
