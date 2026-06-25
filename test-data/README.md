# Test Data

Deterministic fixture JSON lives under:

- `solar/fixtures.json`
- `calendar/pascha-fixtures.json`
- `calendar/julian-gregorian-fixtures.json`
- `timezone/date-line-fixtures.json`
- `timezone/dst-fixtures.json`

Each fixture records source name, source URL or reference note, access date, tolerance where applicable, and local notes. Tests read these files locally and do not perform live network calls.
