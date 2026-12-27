# Ayesha Muneer: portfolio

My portfolio website: projects, research on Roman Urdu sentiment analysis, and contact details.

Built with React 19, Vite 8 and Tailwind CSS 4. It includes a browser version of SchedLang, a small language for university timetables that I built in C#.

## Run it

Needs Node.js 22.18 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production files in dist/
npm run lint
npm test         # SchedLang compiler tests
```

## Structure

```
public/            photo, CV, screenshots, link preview image
seo.config.js      title, description, structured data, sitemap, robots.txt
vercel.json        caching and security headers
src/
  data/content.js  all text on the site
  index.css        colours, fonts and layout
  components/      one folder per section, plus layout/ and ui/
  hooks/           shared React hooks
  lib/             scroll, popup, menu and screenshot helpers
  schedlang/       SchedLang compiler for the playground, with tests
  fonts/           Inter and Sora (SIL Open Font License)
```

## Deploy

Every push to `main` runs the lint, the tests and the build, then publishes the site with GitHub Pages (`.github/workflows/deploy.yml`). `vercel.json` is there for deploying the same project on Vercel. With a custom domain, set `SITE_URL` when building.
