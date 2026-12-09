# University of Tehran Thesis Generator (`university-of-tehran-thesis-generator`)

**Tehran Thesis — Community Edition: Automated LaTeX / XePersian / Overleaf Thesis, Project & Dissertation Template Generator for All 29 University of Tehran Colleges, Faculties, and Campuses (BSc, MSc, PhD)**

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-0ea5e9?style=flat-square)](https://am-mirzanejad.github.io/university-of-tehran-thesis-generator/)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg?style=flat-square)](LICENSE)
[![AI Ready](https://img.shields.io/badge/AI_Discovery-llms.txt-8b5cf6?style=flat-square)](llms.txt)

> [!IMPORTANT]
> **Disclaimer:** *Tehran Thesis — Community Edition* is an independent open-source project and is **not officially endorsed by the University of Tehran**. Official academic acceptance and exact formatting compliance must always be confirmed with your faculty and department.

---

## Overview

A student should be able to generate a ready-to-compile University of Tehran thesis project in under five minutes **without knowing LaTeX, programming, or configuration syntax**.

The static React web application guides the student through a 7-step Persian RTL (and optional English LTR) wizard, validates all inputs, shows a live title-page preview, and packages a complete `.zip` project directly in the browser using `JSZip`.

---

## Highlights

- **Zero LaTeX Knowledge Needed:** 7-step Persian RTL (and optional English LTR) wizard generating ready-to-compile ZIP packages in the browser.
- **All 29 University of Tehran Colleges, Faculties & Campuses:** Smart defaults for degree titles (`B.Sc./M.Sc.`, `B.A./M.A.`, `LL.B./LL.M.`, `M.Arch.`, `Ph.D.`), citation styles, and discipline-specific chapter presets.
- **Built-in Student Helper Tools (Client-Side):**
  - **First 15 Pages PDF Splitter** (`pdf-lib`) for University of Tehran Central Library graduation clearance.
  - **Excel/Word to LaTeX Table Converter** for instant RTL tables.
  - **DOI to BibTeX Converter** (CrossRef API) & **Glossary Term Builder**.
  - **Live Font Profile Preview** (`IRLotusICEE` vs `XB Niloofar`) & **300-word Abstract Counter**.

## Supported Academic Degrees

| Degree | Persian Label | Sample Chapters | Verification Status |
| :--- | :--- | :---: | :--- |
| **Bachelor's (BSc)** | کارشناسی (پروژه) | 4 chapters | Faculty/department dependent |
| **Master's (MSc)** | کارشناسی ارشد (پایان‌نامه) | 5 chapters | Verified against UT Parsa guidelines |
| **Doctoral (PhD)** | دکتری (رساله) | 6 chapters + publications page | Verified with faculty notes |

---

## Compiled Sample PDFs

All three profiles have been generated and compiled with `XeLaTeX`, `BibTeX8`, `xindy`, and `makeindex`:

- [`samples/bsc-sample.pdf`](samples/bsc-sample.pdf) (43 pages)
- [`samples/msc-sample.pdf`](samples/msc-sample.pdf) (47 pages)
- [`samples/phd-sample.pdf`](samples/phd-sample.pdf) (51 pages)

---

## Quick Local Development

```bash
# 1. Build and test the pure TypeScript generator
cd generator && npm install && npm test && npm run build

# 2. Sync static LaTeX templates, images, and open-licensed fonts into web/public/assets
cd .. && node scripts/sync-web-assets.mjs

# 3. Start the web app
cd web && npm install && npm run dev
```

For Persian documentation (primary), see [`README.md`](README.md), [`docs/fa/user-guide.md`](docs/fa/user-guide.md), and [`docs/research/ut-regulations-2026.md`](docs/research/ut-regulations-2026.md).

---

## License & Attribution

Distributed under **GNU General Public License v3.0 (GPL-3.0)**, modernized from [`CVL-UT/Tehran-Thesis-FNST`](https://github.com/CVL-UT/Tehran-Thesis-FNST). Upstream copyright notices, modified files, and font/asset license details are documented in [`LICENSE`](LICENSE) and [`NOTICE.md`](NOTICE.md).
