# iCalendar

The MVP exports schedule occurrences as `VEVENT` entries with `X-BYZANTINE-OFFICE-ID` metadata.

The importer handles a bounded subset: `UID`, `SUMMARY`, and `DTSTART`. Full recurrence expansion, custom `VTIMEZONE`, modified recurrence, and provider subscription refresh are not implemented.
