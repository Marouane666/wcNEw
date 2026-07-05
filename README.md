# Bracketeer — World Cup 2026 Bracket Predictor (Next.js)

Live-updating bracket predictor with the Bracketeer identity. Real results lock in
automatically; visitors predict what's still to come, download a branded PNG poster,
and share prediction links.

## Run

```
npm install
npm run dev       # http://localhost:3700
npm run build && npm start
```

## How the "live" parts work — zero manual content

- **Results** (`lib/live.js`): every 60s the server merges finished-match winners from
  ESPN's public scoreboard on top of `BASE_RESULTS` (`lib/tournament.js`). The client
  also polls `/api/results` each minute, so open tabs update by themselves. If the feed
  is down, the baseline still serves — the site never breaks.
- **News** (`lib/news.js`): World Cup stories are pulled from BBC Sport, Sky Sports and
  ESPN RSS feeds every 15 minutes, filtered, deduped by source, and rendered as cards
  with the article's own thumbnail. Fallback list in `lib/tournament.js`.
- `BASE_RESULTS` is only a safety net; update it occasionally (e.g. after each round)
  so cold starts are correct even with no network.

## Deploy

Built for **Vercel** (free tier is fine): `vercel` in this folder, point
`bracketeer.online` at it. Netlify also works. ISR (`revalidate`) handles the
refresh cadence in production.

## Customizing

- Brand tokens live at the top of `app/globals.css`; the mark is `components/Logo.jsx`.
- Donate links: search `YOUR-HANDLE` in `app/page.js`.
- Ad slots: the two `.ad-slot` divs in `app/page.js` — paste AdSense units inside.
- Future competitions: swap `TEAMS` / `MATCHES` / `BASE_RESULTS` in `lib/tournament.js`
  (any single-elimination format works) and update copy in `app/layout.js` + `app/page.js`.

## Bracket behavior

- Decided matches are **locked** and show an FT chip; your pre-match pick is scored
  gold ✓ / red ✗ automatically.
- Click a team to advance it; **click again to deselect**. Changing an earlier pick
  cascades away any downstream picks it invalidated.
- **Reset** clears only your predictions — real results stay.
- Share links encode all 32 picks (`?p=…`); the PNG poster includes the logo, podium,
  bracketeer.online and the @bracketeer social call-out.
