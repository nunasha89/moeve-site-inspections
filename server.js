const express = require("express");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");
const _ = require("lodash");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// SEEDED ISSUE 1: hardcoded credential (fake value, for the secret scanner to find)
const INTERNAL_API_KEY = "a3f9c2e17b8d4a6f90e1c5d7b2a48f13c9e6d0b5";

const inspections = [
  { id: 1, site: "Station 014 Madrid", inspector: "A. Ruiz", status: "open", note: "Pump 3 pressure check" },
  { id: 2, site: "Station 102 Sevilla", inspector: "L. Gomez", status: "closed", note: "Signage replaced" },
];

app.get("/health", (_req, res) => res.json({ ok: true }));

app.get("/api/inspections", (req, res) => {
  const status = req.query.status;
  const list = status ? inspections.filter((i) => i.status === status) : inspections;
  res.json(_.sortBy(list, "id"));
});

app.post("/api/inspections", (req, res) => {
  const { site, inspector, note } = req.body || {};
  if (!site || !inspector) return res.status(400).json({ error: "site and inspector are required" });
  const item = { id: inspections.length + 1, site, inspector, status: "open", note: note || "" };
  inspections.push(item);
  res.status(201).json(item);
});

// SEEDED ISSUE 2: command injection (user input goes straight into a shell command)
app.get("/api/ping", (req, res) => {
  exec("ping -c 1 " + req.query.host, (err, stdout) => {
    res.type("text").send(err ? "unreachable" : stdout);
  });
});

// SEEDED ISSUE 3: path traversal (user controls the file path)
app.get("/api/report", (req, res) => {
  const name = req.query.name;
  if (typeof name !== "string" || name === "" || name.includes("\0")) {
    return res.status(400).json({ error: "invalid report name" });
  }
  const reportsDir = path.resolve(__dirname, "reports");
  const file = path.resolve(reportsDir, name);
  if (path.isAbsolute(name) || !file.startsWith(reportsDir + path.sep)) {
    return res.status(400).json({ error: "invalid report name" });
  }
  fs.readFile(file, "utf8", (err, data) => {
    if (err) return res.status(404).json({ error: "not found" });
    res.type("text").send(data);
  });
});

app.get("/api/key-check", (req, res) => {
  res.json({ valid: req.get("x-api-key") === INTERNAL_API_KEY });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log("Site inspection tracker on " + port));
}

module.exports = app;
