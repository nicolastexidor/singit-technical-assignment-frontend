# SingIt – Frontend

Next.js frontend for the SingIt music-based English vocabulary practice app. It lets users review words they have encountered in songs, track their vocabulary progress, and practice through interactive exercises — including translation, reverse translation, and image-matching questions.

## Requirements

- Node.js 18+
- The [backend API](../assignment-part-2) running on `http://localhost:8080`

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Start the dev server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

> **Backend must be running first.** The frontend talks exclusively to `http://localhost:8080`. If the backend is not up, the dashboard and practice pages will fail to load data. See `../assignment-part-2/README.md` for instructions on starting it.

## Other commands

| Command | Description |
|---------|-------------|
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Environment

The API base URL defaults to `http://localhost:8080`. To override it, create a `.env.local` file:

```
NEXT_PUBLIC_API_URL=http://your-host:8080
```
