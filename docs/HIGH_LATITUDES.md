# High Latitudes

Missing sunrise/sunset is explicit. The core returns `fallbackNeeded` and does not silently fabricate solar events.

Fixture coverage now includes Tromso polar day and polar night dates. These tests assert missing-event state rather than substituting synthetic sunrise or sunset values.

Future fallback policies should implement fixed civil schedules, nearest valid dates, reference latitude, saved reference location, disabled solar reminders, and manual events.
