import express from "express";
import cors from "cors";
import path from "path";
import url from "url";
import entriesRouter from "./routes/entries.js";

const app = express();
app.use(cors());
app.use(express.json());

// API
app.use("/api/entries", entriesRouter);

// Serve SPA statically (same-origin, no CORS headaches)
const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
app.use(express.static(path.join(__dirname, "..", "frontend")));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
