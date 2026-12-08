# PyPath

A personal Python tutor for complete beginners: React + TypeScript + Tailwind, with real Python running in the browser through Pyodide.

```bash
npm install
npm run dev      # local development
npm run build    # type check, build, and copy Pyodide into dist/
```

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.
Progress is stored in the browser's localStorage. The AI tutor runs in an honest demo mode until a server-side AI provider is connected.
