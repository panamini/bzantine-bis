# Byzantine Hours / Ὧραι

A local-first, privacy-preserving monorepo for civil time, sunset-anchored Athonite equal-hour time, seasonal temporal hours, configurable Orthodox office suggestions, solar events, Orthodox Calendar Lite, gentle reminders, native watches, widgets, and an installable PWA.

> Calculated office times are configurable suggestions. Monastic and parish practice varies by typikon, jurisdiction, feast, calendar, and local custom. Follow the guidance and timetable of your parish, monastery, or spiritual father where applicable.

No ecclesiastical endorsement is implied. No prayer books, icons, saints’ lives, readings, chants, or copyrighted liturgical artwork are bundled.

## Verification snapshot — 2026-06-25

| Area | Status |
|---|---|
| Deterministic Kotlin calculation/calendar/schedule runners | **Verified passing — 57/57** |
| Swift reference-domain package | **Verified passing — 7 tests / 11 executed cases** |
| React PWA unit/domain suite | **Verified passing — 16/16** |
| React PWA production build and service worker | **Verified passing** |
| Optional Web Push suite and TypeScript build | **Verified passing — 9/9** |
| Web/push lint, format, npm production audit | **Verified passing — 0 vulnerabilities reported** |
| Android phone/tablet, widget, Wear OS, Tile, complication | **Generated but not verified** — Android SDK/Gradle distribution unavailable on this host |
| iPhone/iPad, widgets, watchOS, complications | **Generated but not verified** — Xcode unavailable on Linux |
| KMP Gradle JVM/JS/Android/Apple target builds | **Generated but not verified** — Gradle 9.5.0 download blocked by host DNS |
| Browser E2E | **Generated but not verified** — managed Chromium blocks loopback with `ERR_BLOCKED_BY_ADMINISTRATOR` |

See [`docs/FINAL_COMPLETION_REPORT.md`](docs/FINAL_COMPLETION_REPORT.md) and the machine-readable logs in `reports/verification/`.

## Repository map

```text
shared/                 Kotlin Multiplatform solar, calendar, and schedule cores
apps/web/               React/TypeScript installable PWA
apps/android/mobile/    Android phone/tablet application
apps/android/widgets/   Android Glance home-screen widget
apps/android/wear/      Wear OS app, Tile, and complication source
apps/apple/             iOS/iPadOS, watchOS, widgets, complications, workspace
services/web-push/      Optional minimal Web Push API and scheduler
packages/core-web/      TypeScript behavior-compatible PWA domain adapter
packages/localization/  Four V1 shared catalogs and future-locale structure
packages/schemas/       Versioned external JSON Schemas
test-data/              Deterministic solar and Pascha fixtures
docs/                   Architecture, methods, privacy, operations, and release docs
reports/                 Verification logs, dependency graphs, and CycloneDX SBOM
```

## First commands

```bash
make bootstrap
make test
make validate
make web
make push-service
```

Native build commands require their official hosts:

```bash
make android
make wear
make apple-simulator
make watch-simulator
```

The wrapper points to Gradle 9.5.0 and pins its official distribution SHA-256. The committed bootstrap JAR is an authenticated official Gradle 5.6.x wrapper; regenerate it with Gradle 9.5.0 on the first connected build host, then generate dependency locks with `make locks`.

## Calculation contract

The normative domain implementation is Kotlin Multiplatform. Arithmetic uses UTC instants; platform IANA timezone adapters map civil dates and schedule boundaries. The NOAA/Meeus-style solar engine uses a default 90.833° apparent-horizon zenith, searches adjacent UTC dates for the requested local date, detects absent polar events, and never fabricates an event without an explicit policy.

Athonite time and temporal hours are separate models:

- Athonite equal-hour time measures ordinary SI hours from the latest selected sunset or opt-in sunrise anchor and exposes the next-anchor correction.
- Temporal hours split daylight and night independently into twelve half-open intervals and report their actual duration and progress.

The bundled “Solar Canonical Hours — Suggested” preset is editable and explicitly non-universal. Divine Liturgy remains manual, imported, or copied from a parish preset.

## Privacy baseline

The default configuration has no account, analytics, advertising, tracking, cloud synchronization, location transmission, calendar provider, push enrollment, or notification permission. Coordinates remain local unless a user-owned paired watch receives an offline snapshot. The optional push API accepts only precomputed UTC reminders and rejects coordinate-shaped fields recursively.

## Licensing and release ownership

Application-source licensing has intentionally not been selected; see `LICENSE_DECISION.md`. Replace the centralized `.invalid` support/privacy URLs, obtain product-owner legal approval, regenerate Gradle locks, run native simulator/device tests, review translations with native speakers, and configure signing before distribution.
