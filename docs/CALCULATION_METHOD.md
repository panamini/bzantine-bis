# Calculation Method

Solar events use an offline NOAA-style sunrise/sunset approximation with default zenith `90.833` degrees. The implementation detects missing sunrise/sunset states and requires an explicit fallback before Athonite or temporal calculations continue.

This MVP is suitable for deterministic development tests. It still needs comparison against authoritative solar fixtures before release.
