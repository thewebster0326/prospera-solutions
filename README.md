# Prospera Capital And Risk Solutions

Multi-page 3D website. The logo stands as a sculpture, and each part of it explains one service.

- `npm install`, then `npm run dev` to work on it
- `npm run build` writes the site to `dist/`
- Every push to `main` deploys to GitHub Pages

Where things are:

- Services, their descriptions, questions and the "Where are you now?" choices: `src/services.js`. The menu and all service pages are built from it.
- Header, footer, head tags and closing call shared by every page: `partials/`
- Home, about and contact text: `index.html`, `about/`, `contact/`
- Phone, email and address: `partials/header.html`, `partials/footer.html`, `partials/cta.html`, `contact/` and the home page's structured data
- WhatsApp number: `src/main.js`
- The logo sculpture and its pose for each section: `src/sculpture.js`
- The turntable, temple and coin: `src/scenes.js`. Materials, lighting and the render loop they share: `src/kit.js`
- Logo shapes, redrawn from the client's letterhead: `src/emblem.js`

For the client's own hosting, build with the environment variable `SITE=https://www.prospera-solutions.co.za/` and put the contents of `dist/` in `public_html`.
