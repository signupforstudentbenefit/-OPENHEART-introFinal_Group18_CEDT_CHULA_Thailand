import { getEntries, deleteEntry, updateEntry } from "../api.js";

const EMOTIONS = ["Happy","Sad","Angry","Worried","Excited","Calm"];

export async function renderEntries() {
  const host = document.getElementById("entry-list");
  host.innerHTML = "<p>Loading…</p>";
  try {
    const items = await getEntries();
    if (!items.length) {
      host.innerHTML = "<p class='muted'>No entries yet.</p>";
      return;
    }
    host.innerHTML = `<div class="list">${items.map(card).join("")}</div>`;

    // Delete
    host.querySelectorAll("[data-del]").forEach(btn =>
      btn.addEventListener("click", async (ev) => {
        await deleteEntry(ev.currentTarget.dataset.del);
        renderEntries();
        window.dispatchEvent(new Event("entries-changed"));
      })
    );

    // Edit -> open inline chooser
    host.querySelectorAll("[data-edit]").forEach(btn =>
      btn.addEventListener("click", (ev) => {
        const id = ev.currentTarget.dataset.edit;
        openInlineChooser(id);
      })
    );

  } catch (err) {
    console.error("EntryList failed", err);
    host.innerHTML = "<p style='color:#c00'>Failed to load entries.</p>";
  }
}

function card(e) {
  return `
    <div class="card" id="card-${e.id}">
      <div class="entry-head">
        <span class="badge">${e.label}</span> · 
        <small>${Math.round(e.confidence)}%</small>
        <small class="muted" style="margin-left:auto">${new Date(e.createdAt).toLocaleString()}</small>
      </div>
      <p>${escapeHtml(e.text)}</p>
      <div class="entry-actions" style="margin-top:8px">
        <button data-del="${e.id}">Delete</button>
        <button data-edit="${e.id}">Edit</button>
      </div>
      <div class="chooser hidden" id="chooser-${e.id}" style="margin-top:8px">
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px">
          ${EMOTIONS.map(o => `<button class="opt" data-pick="${o}">${o}</button>`).join("")}
        </div>
        <button class="cancel">Cancel</button>
      </div>
    </div>`;
}

function openInlineChooser(id) {
  const card = document.getElementById(`card-${id}`);
  const actions = card.querySelector(".entry-actions");
  const chooser = card.querySelector(`#chooser-${id}`);
  actions.classList.add("hidden");
  chooser.classList.remove("hidden");

  // Choose new label
  chooser.querySelectorAll("[data-pick]").forEach(btn => {
    btn.addEventListener("click", async (ev) => {
      const label = ev.currentTarget.dataset.pick;
      try {
        await updateEntry(id, { label, confidence: 100 });
        // restore UI
        chooser.classList.add("hidden");
        actions.classList.remove("hidden");
        // refresh lists & analytics
        renderEntries();
        window.dispatchEvent(new Event("entries-changed"));
      } catch (e) {
        console.error(e);
        alert("Failed to update entry.");
      }
    });
  });

  // Cancel
  chooser.querySelector(".cancel").addEventListener("click", () => {
    chooser.classList.add("hidden");
    actions.classList.remove("hidden");
  });
}

function escapeHtml(s) {
  return (s||"").replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])
  );
}
