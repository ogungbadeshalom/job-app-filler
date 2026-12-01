# Job App Filler

Open-source Chrome extension that autofills job application forms on
**Workday**, **Greenhouse**, **iCIMS** and other ATS platforms — so you stop
typing the same 40 fields on every single application.

## Features

- **One-click autofill** — saves your answers per field, fills them across
  applications
- **Works on ATS forms** — Workday, Greenhouse, iCIMS and similar systems
- **100% local** — your data is stored in your browser only. It is never
  sent anywhere. No login, no account, no cloud.
- **Free forever** — no subscriptions, no paid tiers

## Install

### From source (unpacked extension)

```bash
git clone https://github.com/ogungbadeshalom/job-app-filler.git
cd job-app-filler
npm i
npm run build   # or `npm start` for watch mode
```

This creates a **dist** folder in the project root.

1. Open `chrome://extensions/` in Chrome
2. Enable **Developer mode** (toggle, top right)
3. Click **Load unpacked** and select the `dist` folder
4. Done — open any Workday/Greenhouse application form to see the widgets

## How it works

- **Content script** — injected into ATS pages; manages storage
- **Injected script** — runs inside the page so it can drive React-controlled
  form fields (which block isolated content scripts)
- **Per-field widgets** — each fillable input gets a small toolbar with
  Autofill and Save-current-value buttons
- **Field discovery** — every form's fields are mapped with XPath selectors
  (see `src/inject/app/services/formFields/`)

## Supported platforms

| Platform | Status |
| --- | --- |
| Greenhouse (`job-boards.greenhouse.io`, `boards.greenhouse.io`) | ✅ works |
| Workday (`*.myworkdayjobs.com`) | ⚠️ partial — see below |
| iCIMS | work in progress |

### Workday shadow-DOM gap

Workday 2026 renders application forms inside **closed shadow roots**.
The current field discovery uses XPath over the light DOM, so it cannot yet
see those fields. See
[`src/inject/app/services/formFields/workday/`](src/inject/app/services/formFields/workday/)
for the existing selectors.

## Project layout

```
src/
  contentScript/   # runs in the extension's isolated context; owns storage
  inject/          # injected into the page; manipulates forms, renders widgets
    app/
      FieldWidget/ # per-field React UI (Autofill button, save button)
      services/
        formFields/
          greenhouse/       # XPath maps for Greenhouse forms
          greenhouseReact/  # Greenhouse React SPA maps
          workday/          # Workday maps
  popup/           # extension popup UI
  shared/          # cross-context communication + types
```

## How autofill works under the hood

The extension uses a **content script** and an **injected script** pair to
bypass the browser's context isolation:

- The content script owns storage and the answer database.
- The injected script runs directly in the page context, which is required to
  fill React-controlled form fields. It discovers fields, renders the per-field
  UI, and sends answers back to storage.
- The two communicate via DOM events, mimicking classic request/response.

Fields are discovered with **XPath selectors** (`autoDiscover` per form
system). A `MutationObserver` watches the DOM and registers new fields as they
appear, so multi-step forms are handled automatically.

Answers are stored locally in the extension's `chrome.storage.local`,
keyed by page → section → field type → field name, so the same answer follows
you across applications for the same field.

## Contributing

PRs welcome. Run `npm run build` and test against a live application form
before submitting.

## License

BSD-3-Clause — see [LICENSE.md](LICENSE.md).