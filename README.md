# Byzantine Hours / Ὧραι

This branch is a reconstructed web/core MVP. It was generated from the archived report bundle and master prompt because the GitHub repository initially contained reports only, not runnable source.

The MVP provides:

- deterministic TypeScript core calculations for solar events, Athonite equal-hour time, temporal hours, office schedules, Pascha, Great Feasts, and basic iCalendar import/export;
- a runnable React + TypeScript + Vite PWA;
- a minimal privacy-safe web-push service skeleton;
- Vitest coverage for the core, web dependency path, and push privacy behavior;
- Node-only GitHub Actions CI.

Native iOS, Android, watchOS, Wear OS, KMP, Gradle, widgets, signing, and store workflows are explicitly not implemented in this branch.

## Run

```bash
npm install
npm test
npm run build
npm run validate
npm --workspace apps/web run dev
```

Or:

```bash
make bootstrap
make test
make web-build
make validate
make web
```

## Privacy Baseline

The web app does not create accounts, add analytics, transmit location by default, or scrape Orthodox calendar providers. The optional push service rejects raw coordinate-shaped fields and is not required for the PWA to run.

## Disclaimer

Calculated office times are configurable suggestions. Monastic and parish practice varies by typikon, jurisdiction, feast, calendar, and local custom. Follow the guidance and timetable of your parish, monastery, or spiritual father where applicable.

## Provenance

The original five-file report bundle is preserved under `archived-report-bundle/`. Root-level legacy files that predate this reconstruction remain for continuity, but the runnable source of truth for this branch is the TypeScript web/core MVP added here.
