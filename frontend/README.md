# PradoTech Web — frontend

React + Vite SPA. See `../README.md` for the whole picture.

```bash
npm install
npm run dev      # http://localhost:5174, proxies /api to http://localhost:3100
npm run build    # tsc -b && vite build -> dist/
```

Config: see `.env.example`. Routes: `/` (filters in the URL: `?categoria=`, `?q=`) and `/producto/:productId`.
