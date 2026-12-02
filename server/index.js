import fs from "node:fs";
import path from "node:path";
import express from "express";
import app from "./app.js";

// After `npm run build`, the same server also serves the Angular app.
const browser = path.join(import.meta.dirname, "../dist/muzekit-angular-image-editor/browser");
if (fs.existsSync(path.join(browser, "index.html"))) {
  app.use(express.static(browser));
  app.get("/{*path}", (req, res) => res.sendFile(path.join(browser, "index.html")));
}

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => console.log(`Server on http://localhost:${port}`));
