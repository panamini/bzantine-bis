# Security

No production secrets are required for the MVP. `.env` files are ignored, and `.env.example` documents push-service variables.

External calendar import is intentionally bounded. Do not render imported HTML in future UI work without sanitization.
