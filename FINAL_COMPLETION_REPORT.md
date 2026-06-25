# Final Completion Report

**Project:** Byzantine Hours / Ὧραι  
**Branch scope:** reconstructed web/core MVP  
**Status vocabulary:** Verified passing, Verified failing, Generated but not verified, Not implemented

## Summary

This branch reconstructs a runnable foundation from the report bundle. It does not restore original hidden source code.

## Verified Passing

- `npm install` completed and created `package-lock.json`.
- `npm test` passed: web 1/1, core 10/10, web-push 3/3.
- `npm run build` passed for all workspaces.
- `npm --workspace shared/core test` passed: 10/10.
- `npm --workspace apps/web test` passed: 1/1.
- `npm --workspace apps/web run build` passed.
- `npm --workspace services/web-push test` passed: 3/3.
- `npm --workspace services/web-push run build` passed.
- `make test` passed.
- `make web-build` passed.
- `make validate` passed.
- `npm audit --audit-level=moderate` passed after upgrading to Vite 8.1.0 and Vitest 4.1.9.
- `npm audit --omit=dev` passed with 0 vulnerabilities.

## Verified Failing

- `npm --workspace apps/web build` failed because npm requires `run build`; the valid command `npm --workspace apps/web run build` passed.
- `npm --workspace services/web-push build` was not rerun with invalid shorthand after the web shorthand failure; the valid command `npm --workspace services/web-push run build` passed.

## Generated But Not Verified

- PWA service worker and web manifest were built, and the Vite dev server returned HTTP 200 locally. A rendered browser screenshot was not captured because no screenshot automation tool was available in this session.
- GitHub Actions CI until the pushed branch runs on GitHub.

## Not Implemented

- Native iOS/iPadOS app.
- watchOS app, widgets, and complications.
- Android phone/tablet app.
- Wear OS app, Tile, and complications.
- Kotlin Multiplatform shared core.
- Production Web Push delivery, persistence, VAPID rotation, and deployment.
- Complete RFC 5545 recurrence and custom `VTIMEZONE` support.
- Native accessibility and localization audits.
- Store signing and release workflows.

## Remaining Release Risks

- The solar calculation is an offline NOAA-style approximation and needs comparison against authoritative fixtures before release use.
- High-latitude handling is explicit but does not yet implement every fallback policy.
- The TypeScript core is normative only for this MVP; there are no native bindings yet.
- The existing root `sbom.cdx.json` is an archived artifact from the prior report bundle and should be regenerated for the reconstructed package set in a later PR.
