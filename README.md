# DevKit

A free, browser-based toolbox for everyday developer tasks. DevKit currently includes 21 utilities for working with JSON, text, URLs, dates, SQL, YAML, API requests, and message signatures.

## Stack

- React + Vite
- Plain CSS
- Browser-side processing for local tools; API Request Tester sends requests directly from your browser
- Static hosting on Netlify

## Run locally

```bash
npm install
npm run dev
```

## Build and preview

```bash
npm run build
npm run preview
```

## Development workflow

- `main` is the production branch.
- `develop` is the integration branch for ongoing work.
- Build and verify a complete batch on `develop`.
- Open a pull request from `develop` into `main` when the batch is ready.
- Merge only after the pull request checks pass. Production deployment should happen from `main` only.

GitHub Actions builds on pushes to `main` and `develop`, and on pull requests targeting `main`.

## Deployment

Netlify build command: `npm run build`. Publish directory: `dist`.

Most tools process input locally. The API Request Tester makes network requests to the URL entered by the visitor and is subject to the target server's CORS policy. JWT decoding does not verify token signatures. HMAC keys are used in the browser and are not sent to DevKit's server.
