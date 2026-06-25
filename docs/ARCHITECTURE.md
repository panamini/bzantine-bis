# Architecture

The reconstructed MVP uses npm workspaces:

- `shared/core`: deterministic TypeScript domain functions.
- `apps/web`: React/Vite PWA consuming the core.
- `services/web-push`: optional Node HTTP skeleton for explicit push enrollment.
- `packages/schemas`: versioned JSON Schemas.

The core keeps UTC instants internally and uses IANA timezone identifiers at presentation boundaries.
