#!/usr/bin/env node
/**
 * Zero-dependency smoke verifier for single-page interactive HTML reports.
 *
 * Usage: node verify_report.mjs path/to/report.html
 *
 * Extracts the embedded <script> block, executes it against a minimal DOM/SVG mock,
 * and fails on any syntax/runtime error or any `NaN` / `undefined` SVG attribute or HTML.
 */
import fs from "node:fs";
import process from "node:process";

const target = process.argv[2];
if (!target) {
  console.error("Usage: node verify_report.mjs <path/to/report.html>");
  process.exit(2);
}

const html = fs.readFileSync(target, "utf8");
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!scripts.length) {
  console.error(`No <script> block found in ${target}`);
  process.exit(1);
}

const elems = new Map();
let attrChecks = 0;

function makeEl(tag, id = "") {
  const el = {
    tag,
    id,
    attrs: {},
    children: [],
    style: {},
    dataset: {},
    classList: { add() {}, remove() {}, toggle() {} },
    setAttribute(k, v) {
      attrChecks += 1;
      const s = String(v);
      if (s.includes("NaN") || s.includes("undefined")) {
        throw new Error(`Invalid SVG/DOM attr ${k}=${s} on <${tag}> (id=${id})`);
      }
      this.attrs[k] = v;
    },
    appendChild(c) {
      this.children.push(c);
      return c;
    },
    addEventListener() {},
    querySelectorAll() { return []; },
    querySelector() { return { textContent: "" }; },
    getBoundingClientRect() { return { left: 0, width: 100, height: 100 }; },
    _innerHTML: "",
    set innerHTML(v) {
      const s = String(v);
      if (s.includes("NaN") || s.includes("undefined")) {
        throw new Error(`Invalid innerHTML on ${id || tag}: ${s.slice(0, 180)}`);
      }
      this._innerHTML = s;
      this.children = [];
    },
    get innerHTML() { return this._innerHTML; },
    textContent: "",
    value: "50",
  };
  if (id) elems.set(id, el);
  return el;
}

globalThis.window = { innerWidth: 1200, innerHeight: 900 };
globalThis.document = {
  getElementById(id) { return elems.get(id) || makeEl("div", id); },
  createElement(tag) { return makeEl(tag); },
  createElementNS(_ns, tag) { return makeEl(tag); },
  querySelector() { return { textContent: "" }; },
  querySelectorAll() { return []; },
};

for (const code of scripts) {
  // Compile + execute in global scope
  new Function(code)();
}

const summary = {};
for (const [id, el] of elems) {
  if (id.startsWith("svg-") || id.startsWith("tbl-") || el.children.length > 0) {
    const count = el.children.length || (el._innerHTML.match(/<tr\b/g) || []).length;
    if (count > 0) summary[id] = count;
  }
}

console.log(`PASS: ${target} (${attrChecks} attrs checked, 0 errors, 0 NaNs)`);
console.log("Rendered containers:", summary);
