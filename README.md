# StreamMap 99

A Next.js and TMDb powered movie and TV availability archive with a polished late 1990s catalogue interface.

## What changed in this version

The frontend has been redesigned into a classic 1999 style media archive with compact panels, beveled controls, catalogue tables, a randomized featured poster shelf, and a mobile friendly card layout. Backend TMDb routes and server side token handling were left unchanged.

## Environment variable

Create `.env.local` locally or add this variable in EdgeOne Pages:

```bash
TMDB_BEARER_TOKEN=your_long_tmdb_read_access_token_here
```

Do not put this token in client code.

## Local setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## EdgeOne Pages deployment

Use these settings:

```text
Framework: Next.js
Install command: npm install
Build command: npm run build
Output directory: .next
Node version: 20.x
```

After changing environment variables in EdgeOne, trigger a fresh deployment.

## Data source

Search uses TMDb `/search/multi`.
Availability uses TMDb watch provider endpoints:

```text
/movie/{id}/watch/providers
/tv/{id}/watch/providers
```

Provider listings are not invented by the app.

## 1999 pop update notes

- The top-right region control is now clickable and stays synced with the main country selector.
- The TMDb Live label is a passive status badge, not a fake button.
- Featured shelf titles are pulled from randomized TMDb trending pages and shuffled on each fresh page load.
