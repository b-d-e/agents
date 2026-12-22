---
name: paper-report
description: >-
  Build a self-contained, single-page ICML/NeurIPS-styled interactive HTML report for
  intermediate ML research results. Use when the user asks for an HTML report, visual
  briefing, paper-style summary, or presentation-ready interactive figures and tables
  of experimental findings.
---

# Paper-Style Intermediate Results Report

Produce a single-page, offline-ready HTML report (`results/reports/<name>_report.html`) styled like an ICML/NeurIPS paper, designed as a visual companion for a live presenter talking to an ML PhD with zero familiarity with the project.

## Core Principles

1. **Less is more.** Keep prose minimal: a 2-sentence abstract, 1-sentence figure/table captions, and 0–1 line connectors. Never dump every experimental variable or metric dropdown onto every plot — pick the single cleanest slice per figure.
2. **Plain ML terminology.** Replace internal repo/config codenames with standard ML names an ML PhD immediately understands.
3. **Clickable hover glossary with paper citations.** Put a subtle dotted underline (`.term`) on technical terms and bind hover tooltips to axis labels, legend chips, and method names. Every tooltip gives a 1-sentence plain-ML definition plus a clickable paper link (arXiv/DOI, `target="_blank" rel="noopener"`). Keep the tooltip interactive (`pointer-events: auto`, ~240 ms delayed hide) so the reader can move onto it and click the link. End the paper with a compact 2-column **References** section.
4. **Interactive / animated vanilla SVG where it illuminates.** Use embedded rounded JSON and vanilla SVG/JS (zero external CDN deps, print-ready via `@media print`):
   - `▶ Play` / slider sweeps over a natural axis (layer depth, training step, compute budget, radius ε).
   - Hover path tracing (highlighting one model/run across tiers with exact value + CI tooltip).
   - Synchronised cursors updating a live ordered CI staircase alongside trajectory curves.
   - Click-to-inspect detail drawers and clickable legend spotlighting across small-multiples grids.
5. **Statistical & visual rigour.** Colourblind-safe palette; show uncertainty (bootstrap CIs or IQR) alongside point estimates; strictly monotonic `Figure 1..N` and `Table 1..M` numbering; LaTeX `booktabs` tables (`tabular-nums`, zero vertical borders).

## Procedure

1. **Separate data from template.** Write a thin Python builder (`scripts/analysis/build_<name>_report.py`) that extracts a compact, precision-rounded JSON payload from cached `results/` artefacts and injects it into a sibling HTML template (`scripts/analysis/<name>_report_template.html`).
2. **Start from the bundled shell.** Copy [resources/report_shell.html](./resources/report_shell.html) as the CSS/tooltip/SVG-helper starting point.
3. **Verify every citation.** Never invent arXiv IDs or DOIs; verify them from the repo or primary sources before embedding.
4. **Lint & verify before delivery.**
   - Run `ruff format` and `ruff check` on the Python builder.
   - Run [scripts/verify_report.mjs](./scripts/verify_report.mjs) on the generated HTML to confirm zero JS syntax/runtime errors and zero `NaN`/`undefined` attributes or table cells:
     ```bash
     node ~/.dotfiles/agents/skills/paper-report/scripts/verify_report.mjs results/reports/<name>_report.html
     ```
5. **Deliver cleanly.** Put the bare absolute path to the generated HTML on its own line (so terminals such as Ghostty can open it with one click), followed by a brief bullet list of the figures and tables included.
