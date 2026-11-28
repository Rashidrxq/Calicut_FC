# Calicut Football Club

Independent supporter website built with React, Tailwind CSS and Vite. The production build prerenders clean-URL pages and hydrates them in the browser. Deploy at the domain root with clean-URL static hosting (configured for Vercel). Requires Node.js 22.12+ or 24.

## Run

```sh
npm ci
npm run dev
npm run validate:data
npm test
npm run build
npm run preview
```

Publish `dist/` to a root-level static host with clean URL resolution. No API keys, application database or backend server required. The build validates editorial JSON, runs tests and generates the sitemap. Account, tickets, store, votes, blog and scouting are frontend demonstrations only. See `docs/engineering/phase-1-baseline.md` for regression evidence and release procedure.

## Updating content

- `data/fixtures.json` holds the 2026–27 league results and next ties. Scores are in home–away order. League-phase counters are derived from those results. Add confirmed kickoff times as ISO timestamps with an explicit UTC offset, e.g. +05:30. Leave venue or kickoff null while pending. Remove postponed or completed entries from upcoming. Results and scores are editorial updates.
- `data/squad.json` is a season roster snapshot. Edit the number, name, position, country and optional portrait URL. GK, DEF, MID and FWD are the supported positions. Preserve each slug for shared profile URLs. Portraits in public/players and individual statistics come from the [SLK player directory](https://www.superleaguekerala.com/all-players/) and [season statistics](https://www.superleaguekerala.com/statistics/statsplayer/), checked 28 November 2026. Where a league identity could not be matched confidently, the profile uses a numbered kit and omits unconfirmed statistics.
- `data/news.json` contains dated stories and their original reports. `data/honours.json` holds the historical honours timeline.
- Club branding uses the supplied lighthouse crest and jersey-derived navy and teal palette. Partner names and roles follow the [2026 SLK sponsorship table](https://en.wikipedia.org/wiki/2026_Super_League_Kerala#Personnel_and_sponsorship). Replace portrait placeholders as images become available.
- Social embeds load when a visitor selects a network. Direct profile links remain available if the provider restricts embedding.

## Editorial sources

- [Super League Kerala](https://www.superleaguekerala.com/) and [official fixtures](https://superleaguekerala.com/Fixtures%26Results/)
- [Season fixture archive](https://www.proplayerpage.com/competitions/season/2026-27/super-league-kerala-s3/schedule)
- [Season roster](https://en.wikipedia.org/wiki/Calicut_FC) and [AIFF contact directory](https://www.the-aiff.com/club/calicut-fc-16381)
- [Semi-final pairing](https://footballkerala.com/2026/11/27/slk-result-thrissur-magic-0-3-thiruvananthapuram-kombans-semi-final/)
- Match and shield photographs from the Football Kerala articles linked in `data/news.json` (Super League Kerala photography); 2024 winners image from the [league archive](https://superleaguekerala.blr1.cdn.digitaloceanspaces.com/assets/season-3/images/season-1-winners.webp).
