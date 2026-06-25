import {
  calculateAthoniteTime,
  calculateGreatFeasts,
  calculateImportantMovableDates,
  calculateOfficeSchedule,
  calculateSurroundingSolarEvents,
  calculateTemporalHour,
  formatDateInZone,
  type LocationProfile
} from "@byzantine-hours/core";

export type Locale = "en" | "el" | "ru" | "fr";

export function buildViewModel(location: LocationProfile, now: Date, locale: Locale) {
  const localDate = formatDateInZone(now, location.timeZone);
  const localYear = Number(localDate.slice(0, 4));
  const events = calculateSurroundingSolarEvents(now, location.coordinates, location.timeZone);
  const athonite = calculateAthoniteTime(now, events, { policy: "STRICT_EQUAL_HOURS" });
  const temporal = calculateTemporalHour(now, events);
  const schedule = calculateOfficeSchedule(localDate, events, locale);
  const nextOffice = schedule.occurrences.find((office) => office.instant > now) ?? schedule.occurrences[0];

  return {
    events,
    athonite,
    temporal,
    schedule,
    nextOffice,
    pascha: calculateImportantMovableDates(localYear)[0].date,
    feasts: calculateGreatFeasts(localYear).slice(0, 6)
  };
}
