# Calculation Method

Solar events use an offline NOAA-style sunrise/sunset approximation with default zenith `90.833` degrees. The implementation detects missing sunrise/sunset states and requires an explicit fallback before Athonite or temporal calculations continue.

The implementation now searches adjacent UTC dates and accepts the candidate event whose IANA timezone conversion lands on the requested civil date. This prevents the common Date Line and far-east timezone failure where a local sunrise/sunset belongs to the previous UTC date.

PR #2 adds stored USNO-derived fixtures for Mount Athos, Athens, Moscow, New York DST transitions, Sydney, Quito, Kiritimati, Urumqi, and Tromso. Normal-location assertions use explicit minute tolerances. Tromso high-latitude fixtures assert that missing sunrise/sunset remains explicit.

This remains an MVP approximation rather than release-grade astronomical certification.
