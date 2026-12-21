"use strict";
/* Loads settings from a .env file next to server.js (KEY=value per line, # for comments).
   Values already set in the real environment win. No dependencies. */
const fs = require("fs");
const path = require("path");

function loadEnv(file) {
  let text;
  try {
    text = fs.readFileSync(file || path.join(__dirname, "..", ".env"), "utf8");
  } catch (e) {
    return; /* no .env file: nothing to load */
  }
  text.split(/\r?\n/).forEach((line) => {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
    if (!m || line.trim().startsWith("#")) return;
    let value = m[2];
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[m[1]] === undefined) process.env[m[1]] = value;
  });
}

module.exports = { loadEnv };
