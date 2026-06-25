# Known Limitations

- Reconstructed, not restored.
- No native targets.
- No KMP shared core.
- No complete iCalendar recurrence engine.
- No production push storage or delivery.
- No generated dependency SBOM for the reconstructed package set yet.
- No browser screenshot is committed unless verification tooling captures one.
- Solar values are checked against stored USNO-derived fixtures, but the algorithm remains a lightweight NOAA-style approximation.
- High-latitude fallback policy selection is not fully implemented; missing events are explicit and scheduling requires a policy first.
- Revised Julian calendar support remains a documented limitation.
