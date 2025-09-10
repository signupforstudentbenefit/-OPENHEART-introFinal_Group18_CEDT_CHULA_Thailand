import { createEntry } from "../api.js";
import { openClarifyDialog } from "./ClarifyDialog.js";
import { renderEntries } from "./EntryList.js";

const THRESHOLD = 70;

export function mountEntryForm(el) {
  el.innerHTML = `
    <textarea id="entry-text" placeholder="How are you feeling?" style="width:100%;min-height:100px"></textarea>
    <button id="btn-save">Save</button>
  `;
  const input = el.querySelector("#entry-text");
  const btn = el.querySelector("#btn-save");

  btn.addEventListener("click", async () => {
    const text = input.value.trim();
    if (!text) return;
    btn.disabled = true;
    try {
      const entry = await createEntry(text);
      input.value = "";
      if (entry.confidence < THRESHOLD) {
        openClarifyDialog(entry);
      }
      renderEntries();
      window.dispatchEvent(new Event("entries-changed"));
    } catch (e) {
      alert("Failed to save. Is the server running?");
      console.error(e);
    } finally {
      btn.disabled = false;
    }
  });
}
