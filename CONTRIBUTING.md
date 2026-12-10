# Contributing to Tehran Thesis (`university-of-tehran-thesis-generator`)

Thank you for your interest in contributing to **Tehran Thesis**! Contributions from students, researchers, and engineers are warmly welcomed.

## Development Workflow

1. **Fork & Clone** the repository:
   ```bash
   git clone https://github.com/<your-username>/university-of-tehran-thesis-generator.git
   cd university-of-tehran-thesis-generator
   ```
2. **Create a Feature Branch** from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. **Install Dependencies & Run Locally**:
   ```bash
   cd generator && npm install && npm run build && cd ..
   node scripts/sync-web-assets.mjs
   cd web && npm install && npm run dev
   ```
4. **Run Verification Before Opening a PR**:
   ```bash
   cd web && npm run build
   # Optional: run full headless browser E2E suite
   node scripts/e2e-browser-test.mjs
   ```
5. **Open a Pull Request** targeting `main` and fill out the PR checklist. Every PR is automatically analyzed by our **PR & Code Review Assistant** (`pr-review-assistant.yml`).
