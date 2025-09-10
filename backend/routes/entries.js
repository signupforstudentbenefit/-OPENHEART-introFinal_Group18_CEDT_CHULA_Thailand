import { Router } from "express";
import * as DB from "../db.js";
import { classifyEmotion } from "../services/llm.js";

const r = Router();

// CREATE
r.post("/", async (req, res) => {
  const text = (req.body.text || "").trim();
  if (!text || text.length > 2000) {
    return res.status(400).json({ error: "text must be 1..2000 chars" });
  }
  const { label, confidence } = await classifyEmotion(text);
  const entry = await DB.create({ text, label, confidence });
  res.status(201).json(entry);
});

// READ (optional filters)
r.get("/", async (req, res) => {
  const { emotion, from, to } = req.query;
  const items = await DB.list({ emotion, from, to });
  res.json(items);
});

// UPDATE (e.g., user clarification)
r.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const updated = await DB.update(id, req.body);
  if (!updated) return res.status(404).json({ error: "not found" });
  res.json(updated);
});

// DELETE
r.delete("/:id", async (req, res) => {
  const ok = await DB.remove(req.params.id);
  res.status(ok ? 204 : 404).send();
});

// STATS (counts by emotion)
r.get("/stats", async (_req, res) => {
  const items = await DB.list();
  const counts = { Happy:0, Sad:0, Angry:0, Worried:0, Excited:0, Calm:0, total: items.length };
  for (const e of items) if (counts[e.label] !== undefined) counts[e.label]++;
  res.json(counts);
});

export default r;
