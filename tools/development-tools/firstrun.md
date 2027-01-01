# FirstRun

> Open-source browser-based GitHub setup checker that validates Node.js and Python README setup instructions without running any code.

1. **Official Website**: <a href="https://mr-zeek112.github.io/firstRun/" target="_blank" rel="noopener noreferrer">mr-zeek112.github.io/firstRun</a>
2. **Category**: [Development Tools](../../README.md#development-tools)
3. **Type**: GitHub Setup & Documentation Checker
4. **Pricing / License**: Open Source (MIT)

- **Tags**: `firstrun`, `github`, `setup-checker`, `readme`, `nodejs`, `python`, `documentation`, `static-analysis`, `open-source`, `beta`
---

## Overview

> [!NOTE]
> **Beta Release** — FirstRun (`v0.4.0 · Beta`) is an open-source (MIT) web tool hosted on GitHub Pages, with source code at [github.com/Mr-ZeeK112/firstRun](https://github.com/Mr-ZeeK112/firstRun).

**FirstRun** is a client-side GitHub setup checker designed to catch missing files, broken commands, and configuration issues in project setup guides before developers spend time troubleshooting. It inspects public GitHub repositories or locally selected project files directly in the browser without executing any code.

FirstRun supports both **Node.js** (`README.md` + `package.json`) and **Python** (`README.md`/`README.rst` + `pyproject.toml`/`requirements.txt`) projects, allowing you to edit files in-browser, test individual commands against project manifests, and export reports, JSON output, or status badges.

---

## Key Highlights & Features

1. **Zero-Execution Guide Verification**: Reads setup instructions and manifest files (`package.json`, `pyproject.toml`, `requirements.txt`, lockfiles) without running any code on your machine.
2. **Public GitHub & Local File Scanning**: Paste a public GitHub repository URL to fetch and analyze it via GitHub's API, or select local project files that stay entirely on your device.
3. **Interactive Command Checker**: Test individual commands (such as `npm run dev`) against the loaded project files and see immediate diagnostics.
4. **Built-in Examples & Offline Self-Test**: Includes built-in broken, fixed, and Python examples plus 100 saved offline test results to explore how checks behave.
5. **Report, JSON & Badge Export**: Export the setup report, download structured JSON results, or save a guide-check badge.
6. **No Account Required**: Runs completely client-side as a static GitHub Pages app with a strict Content Security Policy.

---

## How It Works with Static Websites

1. Open [FirstRun](https://mr-zeek112.github.io/firstRun/) and paste your public static-site GitHub repository URL (or click **Select files** to load `README.md`, `package.json`, and lockfiles locally).
2. Review the **Setup report** for missing referenced files, unverified package names, or broken setup commands.
3. Edit `README.md` or manifest files directly in the **Project files** pane and re-test commands in **Check a command** before committing your updated setup docs.

---

## When to Use It

1. Static website maintainers verifying that `README.md` quick-start instructions match `package.json` scripts and files in the repo.
2. Open-source contributors checking Node.js or Python setup guides before opening a pull request.
3. Developers who want a fast, account-free, browser-based sanity check on project documentation without cloning or running untrusted code.
