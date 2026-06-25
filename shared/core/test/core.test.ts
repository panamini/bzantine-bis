import { describe, expect, it } from "vitest";
import {
  MOUNT_ATHOS,
  calculateAthoniteTime,
  calculateGreatFeasts,
  calculateOfficeSchedule,
  calculateSolarEvents,
  calculateSurroundingSolarEvents,
  calculateTemporalHour,
  exportScheduleToIcs,
  gregorianToJulian,
  julianToGregorian,
  orthodoxPaschaJulian,
  parseBasicIcsImport
} from "../src/index";

describe("calendar core", () => {
  it("matches traditional Orthodox Pascha fixtures", () => {
    expect(orthodoxPaschaJulian(2026)).toBe("2026-04-12");
    expect(orthodoxPaschaJulian(2027)).toBe("2027-05-02");
    expect(orthodoxPaschaJulian(2028)).toBe("2028-04-16");
    expect(orthodoxPaschaJulian(2029)).toBe("2029-04-08");
    expect(orthodoxPaschaJulian(2030)).toBe("2030-04-28");
  });

  it("converts Julian and Gregorian dates without fixed-offset shortcuts", () => {
    expect(julianToGregorian({ year: 2026, month: 3, day: 30 })).toBe("2026-04-12");
    expect(gregorianToJulian({ year: 2026, month: 4, day: 12 })).toBe("2026-03-30");
    expect(julianToGregorian({ year: 2100, month: 3, day: 1 })).toBe("2100-03-15");
  });

  it("includes Great Feasts and movable dates", () => {
    const feasts = calculateGreatFeasts(2026);
    expect(feasts.find((feast) => feast.id === "theophany")?.date).toBe("2026-01-06");
    expect(feasts.find((feast) => feast.id === "pentecost")?.date).toBe("2026-05-31");
  });
});

describe("solar and time modes", () => {
  it("calculates Mount Athos sample sunrise and sunset in a sane range", () => {
    const events = calculateSolarEvents("2026-06-25", MOUNT_ATHOS.coordinates, MOUNT_ATHOS.timeZone);
    expect(events.fallbackNeeded).toBe(false);
    expect(events.sunrise.instant?.getUTCHours()).toBeGreaterThanOrEqual(2);
    expect(events.sunset.instant?.getUTCHours()).toBeGreaterThanOrEqual(16);
  });

  it("calculates Athens, Moscow, New York, and Kiritimati samples", () => {
    expect(calculateSolarEvents("2026-03-20", { latitude: 37.9838, longitude: 23.7275 }, "Europe/Athens").fallbackNeeded).toBe(false);
    expect(calculateSolarEvents("2026-03-20", { latitude: 55.7558, longitude: 37.6173 }, "Europe/Moscow").fallbackNeeded).toBe(false);
    expect(calculateSolarEvents("2026-03-20", { latitude: 40.7128, longitude: -74.006 }, "America/New_York").fallbackNeeded).toBe(false);
    expect(calculateSolarEvents("2026-01-01", { latitude: 1.8721, longitude: -157.4278 }, "Pacific/Kiritimati").fallbackNeeded).toBe(false);
  });

  it("returns explicit missing solar behavior for Tromso polar day", () => {
    const events = calculateSolarEvents("2026-06-25", { latitude: 69.6492, longitude: 18.9553 }, "Europe/Oslo");
    expect(events.fallbackNeeded).toBe(true);
    expect(events.sunrise.status).toBe("missing");
  });

  it("keeps Athonite equal hours separate from temporal hours", () => {
    const surrounding = calculateSurroundingSolarEvents(new Date("2026-06-25T18:00:00Z"), MOUNT_ATHOS.coordinates, MOUNT_ATHOS.timeZone);
    const sunset = surrounding.sunset.instant!;
    const exact = calculateAthoniteTime(sunset, surrounding, { policy: "STRICT_EQUAL_HOURS" });
    const oneHour = calculateAthoniteTime(new Date(sunset.getTime() + 3_600_000), surrounding, { policy: "STRICT_EQUAL_HOURS" });
    const wrapped = calculateAthoniteTime(new Date(sunset.getTime() + 25 * 3_600_000), surrounding, { policy: "WRAPPED_CLOCK" });
    expect(exact.displayedHour).toBe(0);
    expect(oneHour.displayedHour).toBe(1);
    expect(wrapped.displayedHour).toBe(1);
  });

  it("temporal daylight and night hours are bounded and gapless by construction", () => {
    const surrounding = calculateSurroundingSolarEvents(new Date("2026-06-25T12:00:00Z"), MOUNT_ATHOS.coordinates, MOUNT_ATHOS.timeZone);
    const day = calculateTemporalHour(new Date("2026-06-25T12:00:00Z"), surrounding);
    const night = calculateTemporalHour(new Date("2026-06-25T20:00:00Z"), surrounding);
    expect(day.phase).toBe("day");
    expect(day.hourNumber).toBeGreaterThanOrEqual(1);
    expect(day.end.getTime()).toBeGreaterThan(day.start.getTime());
    expect(night.phase).toBe("night");
    expect(night.progress).toBeGreaterThanOrEqual(0);
    expect(night.progress).toBeLessThanOrEqual(1);
  });
});

describe("schedule and iCalendar", () => {
  it("orders office schedule and does not auto-schedule Divine Liturgy", () => {
    const surrounding = calculateSurroundingSolarEvents(new Date("2026-06-25T12:00:00Z"), MOUNT_ATHOS.coordinates, MOUNT_ATHOS.timeZone);
    const schedule = calculateOfficeSchedule("2026-06-25", surrounding);
    expect(schedule.occurrences.map((item) => item.officeId)).not.toContain("divine_liturgy");
    expect([...schedule.occurrences].sort((a, b) => a.instant.getTime() - b.instant.getTime())).toEqual(schedule.occurrences);
  });

  it("exports Byzantine metadata and imports basic VEVENT fields", () => {
    const surrounding = calculateSurroundingSolarEvents(new Date("2026-06-25T12:00:00Z"), MOUNT_ATHOS.coordinates, MOUNT_ATHOS.timeZone);
    const schedule = calculateOfficeSchedule("2026-06-25", surrounding);
    const ics = exportScheduleToIcs(schedule);
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("X-BYZANTINE-OFFICE-ID");
    const imported = parseBasicIcsImport("BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:abc\nSUMMARY:Parish Vespers\nDTSTART:20260625T170000Z\nEND:VEVENT\nEND:VCALENDAR");
    expect(imported[0]).toMatchObject({ uid: "abc", summary: "Parish Vespers" });
  });
});
