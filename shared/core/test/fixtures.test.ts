import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { SolarEvent, SurroundingSolarEvents } from "../src/index";
import {
  OFFICE_DEFINITIONS,
  calculateAthoniteTime,
  calculateGreatFeasts,
  calculateOfficeSchedule,
  calculateSolarEvents,
  calculateSurroundingSolarEvents,
  calculateTemporalHour,
  formatDateInZone,
  gregorianToJulian,
  julianToGregorian,
  orthodoxPaschaJulian
} from "../src/index";

interface SolarFixture {
  id: string;
  locationName: string;
  latitude: number;
  longitude: number;
  timeZone: string;
  civilDate: string;
  expected: { sunrise?: string; solarNoon?: string; sunset?: string; state?: "polar_day" | "polar_night" };
  toleranceMinutes: number;
}

interface PaschaFixture {
  year: number;
  expectedGregorian: string;
}

interface ConversionFixture {
  id: string;
  gregorian?: { year: number; month: number; day: number };
  julian?: { year: number; month: number; day: number };
  expectedJulian?: string;
  expectedGregorian?: string;
}

interface ZoneFixture {
  id: string;
  instant: string;
  timeZone: string;
  expectedLocalDate: string;
}

const solarFixtures = readJson<SolarFixture[]>("../../../test-data/solar/fixtures.json");
const paschaFixtures = readJson<PaschaFixture[]>("../../../test-data/calendar/pascha-fixtures.json");
const conversionFixtures = readJson<ConversionFixture[]>("../../../test-data/calendar/julian-gregorian-fixtures.json");
const dateLineFixtures = readJson<ZoneFixture[]>("../../../test-data/timezone/date-line-fixtures.json");
const dstFixtures = readJson<ZoneFixture[]>("../../../test-data/timezone/dst-fixtures.json");

function readJson<T>(relativePath: string): T {
  return JSON.parse(readFileSync(new URL(relativePath, import.meta.url), "utf8")) as T;
}

const HOUR_MS = 3_600_000;

function okSolarEvent(instant: Date): SolarEvent {
  return { instant, status: "ok" };
}

function makeExactTemporalEvents(sunriseMs: number): SurroundingSolarEvents {
  const previousSunset = new Date(sunriseMs - 12 * HOUR_MS);
  const sunrise = new Date(sunriseMs);
  const solarNoon = new Date(sunriseMs + 6 * HOUR_MS);
  const sunset = new Date(sunriseMs + 12 * HOUR_MS);
  const nextSunrise = new Date(sunriseMs + 24 * HOUR_MS);
  const followingSunset = new Date(sunriseMs + 36 * HOUR_MS);

  return {
    previousSunset: okSolarEvent(previousSunset),
    sunrise: okSolarEvent(sunrise),
    solarNoon: okSolarEvent(solarNoon),
    sunset: okSolarEvent(sunset),
    nextSunrise: okSolarEvent(nextSunrise),
    followingSunset: okSolarEvent(followingSunset),
    date: {
      localDate: "2026-01-01",
      timeZone: "UTC",
      coordinates: { latitude: 0, longitude: 0 },
      sunrise: okSolarEvent(sunrise),
      solarNoon: okSolarEvent(solarNoon),
      sunset: okSolarEvent(sunset),
      daylightMinutes: 12 * 60,
      missingEvent: false,
      fallbackNeeded: false,
      algorithm: "NOAA_APPROX_V1",
      zenithDegrees: 90.833
    }
  };
}

function localMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(date);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return value("hour") * 60 + value("minute");
}

function clockMinutes(value: string): number {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

function circularMinuteDelta(actual: number, expected: number): number {
  const raw = Math.abs(actual - expected);
  return Math.min(raw, 1440 - raw);
}

function expectLocalTimeWithin(date: Date | null, timeZone: string, expected: string, toleranceMinutes: number) {
  expect(date).toBeInstanceOf(Date);
  const actual = localMinutes(date!, timeZone);
  expect(circularMinuteDelta(actual, clockMinutes(expected))).toBeLessThanOrEqual(toleranceMinutes);
}

describe("authoritative solar fixtures", () => {
  it("matches USNO sunrise, solar noon, and sunset values within tolerance", () => {
    const normalFixtures = solarFixtures.filter((fixture) => !fixture.expected.state);

    for (const fixture of normalFixtures) {
      const events = calculateSolarEvents(
        fixture.civilDate,
        { latitude: fixture.latitude, longitude: fixture.longitude },
        fixture.timeZone
      );

      expect(events.fallbackNeeded, fixture.id).toBe(false);
      expect(formatDateInZone(events.sunrise.instant!, fixture.timeZone), `${fixture.id} sunrise local date`).toBe(
        fixture.civilDate
      );
      expect(formatDateInZone(events.sunset.instant!, fixture.timeZone), `${fixture.id} sunset local date`).toBe(
        fixture.civilDate
      );
      expect(events.daylightMinutes, `${fixture.id} daylight duration`).toBeGreaterThan(0);
      expectLocalTimeWithin(events.sunrise.instant, fixture.timeZone, fixture.expected.sunrise!, fixture.toleranceMinutes);
      expectLocalTimeWithin(events.solarNoon.instant, fixture.timeZone, fixture.expected.solarNoon!, fixture.toleranceMinutes);
      expectLocalTimeWithin(events.sunset.instant, fixture.timeZone, fixture.expected.sunset!, fixture.toleranceMinutes);
    }
  });

  it("keeps high-latitude missing solar events explicit", () => {
    const polarFixtures = solarFixtures.filter((fixture) => fixture.expected.state);

    for (const fixture of polarFixtures) {
      const events = calculateSolarEvents(
        fixture.civilDate,
        { latitude: fixture.latitude, longitude: fixture.longitude },
        fixture.timeZone
      );

      expect(events.fallbackNeeded, fixture.id).toBe(true);
      expect(events.sunrise.status, fixture.id).toBe("missing");
      expect(events.sunset.status, fixture.id).toBe("missing");
      expect(events.sunrise.reason, fixture.id).toBe(fixture.expected.state);
    }
  });
});

describe("timezone and date-line fixtures", () => {
  it("uses IANA timezone rules to derive local dates", () => {
    for (const fixture of [...dateLineFixtures, ...dstFixtures]) {
      expect(formatDateInZone(new Date(fixture.instant), fixture.timeZone), fixture.id).toBe(fixture.expectedLocalDate);
    }
  });

  it("generates schedules through DST transition dates without fixed-offset assumptions", () => {
    for (const fixture of solarFixtures.filter((item) => item.id.startsWith("new-york-dst"))) {
      const now = new Date(`${fixture.civilDate}T16:00:00Z`);
      const events = calculateSurroundingSolarEvents(now, { latitude: fixture.latitude, longitude: fixture.longitude }, fixture.timeZone);
      const schedule = calculateOfficeSchedule(fixture.civilDate, events);

      expect(schedule.localDate).toBe(fixture.civilDate);
      expect(schedule.occurrences).toHaveLength(8);
      expect(schedule.occurrences.every((office) => Number.isFinite(office.instant.getTime()))).toBe(true);
    }
  });
});

describe("Athonite clock edge cases", () => {
  it("anchors exact sunset to zero and advances in ordinary SI hours", () => {
    const events = calculateSurroundingSolarEvents(new Date("2026-06-21T18:00:00Z"), { latitude: 40.1571, longitude: 24.3263 }, "Europe/Athens");
    const sunset = events.sunset.instant!;
    const atSunset = calculateAthoniteTime(sunset, events, { display: "zero_at_anchor" });
    const oneHourLater = calculateAthoniteTime(new Date(sunset.getTime() + 3_600_000), events, {
      display: "zero_at_anchor"
    });

    expect(atSunset.displayedHour).toBe(0);
    expect(atSunset.displayedMinute).toBe(0);
    expect(oneHourLater.elapsedSeconds).toBe(3600);
    expect(oneHourLater.displayedHour).toBe(1);
  });

  it("exposes daily correction and supports explicit sunrise-start", () => {
    const events = calculateSurroundingSolarEvents(new Date("2026-06-21T10:00:00Z"), { latitude: 40.1571, longitude: 24.3263 }, "Europe/Athens");
    const sunsetState = calculateAthoniteTime(events.sunset.instant!, events);
    const sunriseState = calculateAthoniteTime(events.sunrise.instant!, events, { anchor: "sunrise" });

    expect(Math.abs(sunsetState.dailyCorrectionSeconds)).toBeGreaterThan(1);
    expect(sunriseState.displayedHour).toBe(0);
    expect(sunriseState.anchorInstant.toISOString()).toBe(events.sunrise.instant!.toISOString());
  });
});

describe("temporal hour boundaries", () => {
  it("preserves half-open intervals at exact millisecond boundaries", () => {
    const events = makeExactTemporalEvents(Date.UTC(2026, 0, 1, 6));
    const sunrise = events.sunrise.instant!;
    const sunset = events.sunset.instant!;
    const nextSunrise = events.nextSunrise.instant!;
    const firstDayBoundary = new Date(sunrise.getTime() + HOUR_MS);
    const firstNightBoundary = new Date(sunset.getTime() + HOUR_MS);

    expect(calculateTemporalHour(sunrise, events)).toMatchObject({ phase: "day", hourNumber: 1 });
    expect(calculateTemporalHour(new Date(firstDayBoundary.getTime() - 1), events)).toMatchObject({
      phase: "day",
      hourNumber: 1
    });
    expect(calculateTemporalHour(firstDayBoundary, events)).toMatchObject({ phase: "day", hourNumber: 2 });
    expect(calculateTemporalHour(new Date(sunset.getTime() - 1), events)).toMatchObject({
      phase: "day",
      hourNumber: 12
    });
    expect(calculateTemporalHour(sunset, events)).toMatchObject({ phase: "night", hourNumber: 1 });
    expect(calculateTemporalHour(new Date(firstNightBoundary.getTime() - 1), events)).toMatchObject({
      phase: "night",
      hourNumber: 1
    });
    expect(calculateTemporalHour(firstNightBoundary, events)).toMatchObject({ phase: "night", hourNumber: 2 });
    expect(calculateTemporalHour(new Date(nextSunrise.getTime() - 1), events)).toMatchObject({
      phase: "night",
      hourNumber: 12
    });

    const nextEvents = makeExactTemporalEvents(nextSunrise.getTime());
    expect(calculateTemporalHour(nextSunrise, nextEvents)).toMatchObject({ phase: "day", hourNumber: 1 });
  });

  it("covers daylight and nighttime with twelve monotonic half-open sections", () => {
    const events = calculateSurroundingSolarEvents(new Date("2026-06-21T12:00:00Z"), { latitude: 40.1571, longitude: 24.3263 }, "Europe/Athens");
    const sunrise = events.sunrise.instant!;
    const sunset = events.sunset.instant!;
    const nextSunrise = events.nextSunrise.instant!;
    const dayStep = (sunset.getTime() - sunrise.getTime()) / 12;
    const nightStep = (nextSunrise.getTime() - sunset.getTime()) / 12;

    for (let index = 0; index < 12; index += 1) {
      const dayState = calculateTemporalHour(new Date(sunrise.getTime() + index * dayStep), events);
      expect(dayState.phase).toBe("day");
      expect(dayState.hourNumber).toBe(index + 1);
      expect(dayState.end.getTime()).toBeGreaterThan(dayState.start.getTime());

      const nightState = calculateTemporalHour(new Date(sunset.getTime() + index * nightStep), events);
      expect(nightState.phase).toBe("night");
      expect(nightState.hourNumber).toBe(index + 1);
      expect(nightState.end.getTime()).toBeGreaterThan(nightState.start.getTime());
    }

    expect(Math.abs(dayStep * 12 - (sunset.getTime() - sunrise.getTime()))).toBeLessThan(1);
    expect(Math.abs(nightStep * 12 - (nextSunrise.getTime() - sunset.getTime()))).toBeLessThan(1);
  });

  it("handles southern hemisphere seasonal inversion", () => {
    const events = calculateSurroundingSolarEvents(new Date("2026-12-21T01:00:00Z"), { latitude: -33.8688, longitude: 151.2093 }, "Australia/Sydney");

    expect(events.date.daylightMinutes).toBeGreaterThan(14 * 60);
  });
});

describe("office schedule edge cases", () => {
  it("keeps offices chronological, stable, and scoped away from Divine Liturgy and Typika", () => {
    const events = calculateSurroundingSolarEvents(new Date("2026-06-21T12:00:00Z"), { latitude: 40.1571, longitude: 24.3263 }, "Europe/Athens");
    const schedule = calculateOfficeSchedule("2026-06-21", events);
    const officeIds = schedule.occurrences.map((office) => office.officeId);

    expect([...schedule.occurrences].sort((a, b) => a.instant.getTime() - b.instant.getTime())).toEqual(schedule.occurrences);
    expect(new Set(schedule.occurrences.map((office) => office.id)).size).toBe(schedule.occurrences.length);
    expect(officeIds).not.toContain("divine_liturgy");
    expect(officeIds).not.toContain("typika");
    expect(OFFICE_DEFINITIONS.find((office) => office.id === "typika")?.defaultEnabled).toBe(false);
    expect(OFFICE_DEFINITIONS.find((office) => office.id === "divine_liturgy")?.defaultEnabled).toBe(false);
  });

  it("requires explicit high-latitude policy before scheduling solar offices", () => {
    const events = calculateSurroundingSolarEvents(new Date("2026-06-21T12:00:00Z"), { latitude: 69.6492, longitude: 18.9553 }, "Europe/Oslo");

    expect(() => calculateOfficeSchedule("2026-06-21", events)).toThrow(/missing/);
  });
});

describe("calendar fixtures", () => {
  it("matches historical and future Orthodox Pascha fixtures", () => {
    for (const fixture of paschaFixtures) {
      expect(orthodoxPaschaJulian(fixture.year), String(fixture.year)).toBe(fixture.expectedGregorian);
    }
  });

  it("handles Julian/Gregorian century offset changes", () => {
    for (const fixture of conversionFixtures) {
      if (fixture.gregorian && fixture.expectedJulian) {
        expect(gregorianToJulian(fixture.gregorian), fixture.id).toBe(fixture.expectedJulian);
      }
      if (fixture.julian && fixture.expectedGregorian) {
        expect(julianToGregorian(fixture.julian), fixture.id).toBe(fixture.expectedGregorian);
      }
    }
  });

  it("keeps movable feast offsets tied to Pascha", () => {
    const feasts = calculateGreatFeasts(2037);

    expect(feasts.find((feast) => feast.id === "palm_sunday")?.date).toBe("2037-03-29");
    expect(feasts.find((feast) => feast.id === "ascension")?.date).toBe("2037-05-14");
    expect(feasts.find((feast) => feast.id === "pentecost")?.date).toBe("2037-05-24");
  });
});
