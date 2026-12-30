# Prospera Capital And Risk Solutions

One-page 3D website. The logo stands as a sculpture, and as you scroll each part of it explains one service.

- `npm install`, then `npm run dev` to work on it
- `npm run build` writes the site to `dist/`
- Every push to `main` deploys to GitHub Pages

Where things are:

- Text, phone, email and address: `index.html`
- WhatsApp number and the "Where are you now?" choices: `src/main.js`
- 3D scene and the pose for each section: `src/sculpture.js`
- Logo shapes, redrawn from the client's letterhead: `src/emblem.js`

If the site moves to its own domain, update the two `og:` addresses at the top of `index.html`.
