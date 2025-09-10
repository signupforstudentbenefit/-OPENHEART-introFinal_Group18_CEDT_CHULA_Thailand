import { getStats, getEntries } from "../api.js";

const COLORS = {
  Happy:  "#22c55e",
  Sad:    "#3b82f6",
  Angry:  "#ef4444",
  Worried:"#f59e0b",
  Excited:"#a855f7",
  Calm:   "#94a3b8"
};

export async function renderAnalytics() {
  const host = document.getElementById("analytics");
  host.innerHTML = "<p>Loading…</p>";

  host.innerHTML = `
    <div class="analytic-toolbar">
      <label>
        Emotion:
        <select id="flt-emotion">
          <option value="">All</option>
          ${Object.keys(COLORS).map(k => `<option value="${k}">${k}</option>`).join("")}
        </select>
      </label>
      <label>
        Sort:
        <select id="flt-sort">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </label>
      <button id="btn-refresh">Refresh</button>
    </div>
    <div class="analytic-grid">
      <div id="donut-wrap"></div>
      <div class="analytic-side">
        <div class="totals" id="totals"></div>
        <div class="legend" id="legend"></div>
      </div>
    </div>
    <h3 style="margin-top:16px">Entries</h3>
    <div id="entries-analytic-list" class="list"></div>
  `;

  const elEmotion = host.querySelector("#flt-emotion");
  const elSort = host.querySelector("#flt-sort");
  const elRefresh = host.querySelector("#btn-refresh");

  elRefresh.addEventListener("click", draw);
  elEmotion.addEventListener("change", draw);
  elSort.addEventListener("change", draw);

  await draw();

  async function draw() {
    try {
      const [s, all] = await Promise.all([getStats(), getEntries()]);
      let items = all.slice();

      // filters
      const emotion = elEmotion.value;
      if (emotion) items = items.filter(e => e.label === emotion);

      items.sort((a,b) => elSort.value === "oldest"
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt));

      buildDonut(s);
      const total = s.total || 0;
      host.querySelector("#totals").innerHTML = `<div><strong>Total entries:</strong> ${total}</div>`;
      host.querySelector("#legend").innerHTML = Object.keys(COLORS).map(k => `
        <div class="legend-item">
          <span class="swatch" style="background:${COLORS[k]}"></span>
          <span class="legend-key">${k}</span>
          <span class="legend-val">${s[k] || 0}</span>
        </div>
      `).join("");

      // entries list
      const listHost = host.querySelector("#entries-analytic-list");
      if (!items.length) {
        listHost.innerHTML = `<p class="muted">No entries${emotion ? ` for “${emotion}”` : ""}.</p>`;
      } else {
        listHost.innerHTML = items.map(card).join("");
      }
    } catch (err) {
      console.error("Analytics load failed", err);
      host.innerHTML = `<p style="color:#c00">Analytics failed to load. Check server routes.</p>`;
    }
  }

  function buildDonut(s) {
    const data = [
      { key: "Happy",   value: s.Happy   || 0 },
      { key: "Sad",     value: s.Sad     || 0 },
      { key: "Angry",   value: s.Angry   || 0 },
      { key: "Worried", value: s.Worried || 0 },
      { key: "Excited", value: s.Excited || 0 },
      { key: "Calm",    value: s.Calm    || 0 },
    ];
    const total = data.reduce((a, b) => a + b.value, 0);

    const wrap = document.getElementById("donut-wrap");
    if (!total) {
      wrap.innerHTML = `
        <div class="donut-wrap">
          <svg viewBox="0 0 220 220" width="220" height="220">
            <circle r="90" cx="110" cy="110" fill="transparent" stroke="#e5e7eb" stroke-width="28" />
            <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" class="donut-center">0</text>
          </svg>
        </div>
      `;
      return;
    }

    const size = 220, radius = 90, stroke = 28;
    const C = 2 * Math.PI * radius;
    let offset = 0;

    const segments = data
      .filter(d => d.value > 0)
      .map(d => {
        const frac = d.value / total;
        const dash = frac * C;
        const gap = C - dash;
        const seg = `
          <circle class="donut-seg" r="${radius}" cx="${size/2}" cy="${size/2}"
            fill="transparent" stroke="${COLORS[d.key]}" stroke-width="${stroke}"
            stroke-dasharray="${dash} ${gap}" stroke-dashoffset="${-offset * C}"
            transform="rotate(-90 ${size/2} ${size/2})" />
        `;
        offset += frac;
        return seg;
      }).join("");

    wrap.innerHTML = `
      <div class="donut-wrap">
        <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
          <circle r="${radius}" cx="${size/2}" cy="${size/2}"
            fill="transparent" stroke="#e5e7eb" stroke-width="${stroke}" />
          ${segments}
          <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" class="donut-center">${total}</text>
        </svg>
      </div>
    `;
  }

  function card(e) {
    const color = COLORS[e.label] || "#e5e7eb";
    const when = new Date(e.createdAt).toLocaleString();
    return `
      <article class="card entry-card">
        <header class="entry-head">
          <span class="swatch" style="background:${color}"></span>
          <span class="badge">${e.label}</span>
          <span class="muted">· ${Math.round(e.confidence)}%</span>
          <span class="muted" style="margin-left:auto">${when}</span>
        </header>
        <p>${escapeHtml(e.text)}</p>
      </article>
    `;
  }

  function escapeHtml(s) {
    return (s||"").replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
  }
}
