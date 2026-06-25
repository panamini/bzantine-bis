# Sources

Access date for PR #2 fixture work: 2026-06-25.

## Solar And Timezone

- U.S. Naval Observatory Astronomical Applications API documentation: `https://aa.usno.navy.mil/data/api`
  - Used for API parameter semantics and `rstt/oneday` fixture metadata.
- U.S. Naval Observatory `rstt/oneday` API fixture URLs embedded in `test-data/solar/fixtures.json`
  - Used for stored sunrise, solar noon, sunset, and high-latitude state values.
- NOAA Solar Calculation Details: `https://gml.noaa.gov/grad/solcalc/calcdetails.html`
  - Used for documenting the NOAA/Meeus-style approximation and expected tolerance framing.
- NOAA General Solar Position Calculations PDF: `https://gml.noaa.gov/grad/solcalc/solareqns.PDF`
  - Used for the `90.833` degree sunrise/sunset zenith reference.
- U.S. Naval Observatory Daylight Saving Time API: `https://aa.usno.navy.mil/api/daylightsaving?year=2026`
  - Used for U.S. DST transition fixture metadata.
- ECMAScript Internationalization API DateTimeFormat: `https://tc39.es/ecma402/#datetimeformat-objects`
  - Used for IANA timezone local-date formatting behavior in tests.

## Calendar

- Archived implementation prompt: `archived-report-bundle/Texte collé.txt`
  - Used for the original 2026-2030 Orthodox Pascha golden fixtures.
- Orthodox Christian Faith Pascha date table: `https://orthodoxchristian.info/pages/Pascha_dates.htm`
  - Used for stored 2000, 2010, and 2016 Pascha fixtures.
- Orthodox Paschalion table 1900-2100: `https://words-of-doom.livejournal.com/22223.html`
  - Used for stored 2037 and 2038 Pascha fixtures.
- U.S. Naval Observatory Julian Date Converter documentation: `https://aa.usno.navy.mil/data/api#julian-date-converter`
  - Used for Julian/Gregorian conversion fixture metadata and valid date-range framing.

No tests perform live network calls.
