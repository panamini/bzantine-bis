# Solar Fixtures

Fixtures in `fixtures.json` store derived sunrise, sunset, and solar-noon reference values. Values were sampled from the U.S. Naval Observatory Astronomical Applications Department `rstt/oneday` API and are stored locally so tests do not perform live network calls.

The core remains a NOAA-style approximation. Normal-location assertions use explicit minute tolerances; high-latitude fixtures assert missing-event behavior rather than fabricated events.
