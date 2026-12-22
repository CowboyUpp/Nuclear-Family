# Nuclear Family Backend

Cloudflare Worker + D1 backend for the Nuclear Family Torn racing userscript.

## Existing league API

The original starter routes remain unchanged:

- `GET /health`
- `POST /ingest-race` — requires `Authorization: Bearer STEWARD_TOKEN`
- `GET /standings`

## Shared Christmas 2026 tournament

This release adds a completely separate dataset. It does not write to, calculate from, or alter the regular league tables.

- `GET /christmas-2026/races` — public read; returns all shared race metadata and classified driver results.
- `POST /christmas-2026/races` — steward-only write; uses the existing `STEWARD_TOKEN`.

The POST endpoint validates the payload and race rows. Re-submitting an identical race is idempotent and can fill in missing racing-skill display values. A conflicting submission for an existing race ID is rejected; the stored race is not overwritten.

The userscript calculates the overall attendance-adjusted ranking from the shared race records. The server stores each race independently, including driver IDs, positions, total times, fastest laps, winner, track and display-only racing skill.

### D1 migration

Before deploying the updated Worker, apply:

`migrations/0002_christmas_2026.sql`

In Cloudflare Dashboard:

1. Open **Workers & Pages → D1 SQL database** used by the `DB` binding.
2. Open its **Console**.
3. Paste and execute the complete contents of `migrations/0002_christmas_2026.sql`.
4. Confirm that `christmas_2026_races` and `christmas_2026_results` exist.

This is additive. It creates two new tables and indexes; it does not drop or modify the existing `races` or `race_results` tables.

### Deploy

Deploy the updated `worker.js` to the existing `nuclear-family` Worker. Keep the existing D1 binding named `DB` and existing `STEWARD_TOKEN` secret. No new secret is required.

After deployment, check:

- `GET https://nuclear-family.selbaer.workers.dev/health` should report `v6.2-step2-christmas`.
- `GET https://nuclear-family.selbaer.workers.dev/christmas-2026/races` should return `{ "ok": true, "races": [], "count": 0 }` before the first shared race is published.

## Userscript 6.9.3

The matching Hyper-Drive source adds:

- Automatic public download of shared Christmas races when the Christmas tab opens.
- Steward-authenticated publishing using the existing locally stored steward token.
- A **Publish local captures** control to migrate races already captured in the steward's local browser.
- Local fallback: captures remain stored locally if the backend is unavailable.
- Racing skill updates can be re-published without changing race positions or times.

Ordinary users do not need a steward token to view shared tournament results. The server-wide token is never embedded in the userscript source.

## Scope note

This Worker update adds the Christmas tournament routes to the deployed v6.2 starter API. It does not implement the other admin, competition or championship routes referenced by later Hyper-Drive versions; those remain a separate backend-alignment task.
