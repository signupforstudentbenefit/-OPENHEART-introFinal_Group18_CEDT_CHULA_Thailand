// Detect if we're running from file:// or backend is unreachable
const isFile = location.protocol === "file:";
const BASE = ""; // same-origin when served by Express

// --- LocalStorage adapter (for front-end only demo mode) ---
const LS_KEY = "openheart_entries_v1";
function lsRead() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || "[]"); } catch { return []; }
}
function lsWrite(arr) { localStorage.setItem(LS_KEY, JSON.stringify(arr)); }
function uid() { return crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()); }

const localAPI = {
  async createEntry(text) {
    const now = new Date().toISOString();
    const e = { id: uid(), text, label: "Calm", confidence: 65, createdAt: now, updatedAt: now };
    const all = lsRead(); all.unshift(e); lsWrite(all); return e;
  },
  async getEntries() { return lsRead(); },
  async updateEntry(id, patch) {
    const all = lsRead();
    const i = all.findIndex(x => x.id === id);
    if (i === -1) throw new Error("not found");
    all[i] = { ...all[i], ...patch, updatedAt: new Date().toISOString() };
    lsWrite(all);
    return all[i];
  },
  async deleteEntry(id) {
    const all = lsRead();
    const next = all.filter(x => x.id !== id);
    lsWrite(next);
  },
  async getStats() {
    const all = lsRead();
    const counts = { Happy:0, Sad:0, Angry:0, Worried:0, Excited:0, Calm:0, total: all.length };
    for (const e of all) if (counts[e.label] !== undefined) counts[e.label]++;
    return counts;
  }
};

// --- Backend adapter (real API) ---
const netAPI = {
  async createEntry(text) {
    const r = await fetch(`${BASE}/api/entries`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });
    if (!r.ok) throw new Error(await r.text());
    return r.json();
  },
  async getEntries(params = {}) {
    const q = new URLSearchParams(params).toString();
    const r = await fetch(`${BASE}/api/entries?${q}`);
    if (!r.ok) throw new Error(await r.text());
    return r.json();
  },
  async updateEntry(id, patch) {
    const r = await fetch(`${BASE}/api/entries/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!r.ok) throw new Error(await r.text());
    return r.json();
  },
  async deleteEntry(id) {
    const r = await fetch(`${BASE}/api/entries/${id}`, { method: "DELETE" });
    if (!r.ok && r.status !== 204) throw new Error(await r.text());
  },
  async getStats() {
    const r = await fetch(`${BASE}/api/entries/stats`);
    if (!r.ok) throw new Error(await r.text());
    return r.json();
  }
};

// --- Smart chooser: try backend; if it fails, fall back to local ---
let API = isFile ? localAPI : netAPI;

// Tiny probe when not file:// to decide if backend is up
(async () => {
  if (isFile) return;
  try {
    const r = await fetch(`${BASE}/api/entries`, { method: "GET" });
    if (!r.ok) throw new Error();
    // backend reachable -> keep netAPI
  } catch {
    console.warn("Backend not reachable; falling back to localStorage demo mode.");
    API = localAPI;
  }
})();

// Export unified functions
export const createEntry = (...a) => API.createEntry(...a);
export const getEntries  = (...a) => API.getEntries(...a);
export const updateEntry = (...a) => API.updateEntry(...a);
export const deleteEntry = (...a) => API.deleteEntry(...a);
export const getStats    = (...a) => API.getStats(...a);
