# DevKit

A fast, privacy-first collection of free developer utilities. The first release includes JSON formatting and validation, JWT decoding, Base64 conversion, and URL encoding/decoding.

## Stack

- React + Vite
- Plain CSS (no runtime UI dependencies)
- Browser-only processing for the included utilities
- Netlify-ready static deployment

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deployment

Connect this GitHub repository to Netlify. Build command: `npm run build`. Publish directory: `dist`.

All current tools run locally in your browser. Do not paste secrets into third-party services; JWT decoding is not signature verification.
