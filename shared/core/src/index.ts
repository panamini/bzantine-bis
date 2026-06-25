export type IsoDate = `${number}-${number}-${number}`;

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationProfile {
  id: string;
  name: string;
  coordinates: Coordinates;
  timeZone: string;
  source: "sample" | "manual" | "device" | "imported";
}

export interface SolarOptions {
  zenithDegrees?: number;
  horizonOffsetMinutes?: number;
  highLatitudePolicy?: HighLatitudePolicy;
}

export type HighLatitudePolicy =
  | "FIXED_CIVIL_SCHEDULE"
  | "NEAREST_VALID_DATE"
  | "REFERENCE_LATITUDE_SAME_LONGITUDE"
  | "SAVED_REFERENCE_LOCATION"
  | "DISABLE_SOLAR_REMINDERS"
  | "MANUAL_SOLAR_EVENTS";

export interface SolarEvent {
  instant: Date | null;
  status: "ok" | "missing";
  reason?: "polar_day" | "polar_night" | "unstable";
}

export interface SolarEvents {
  localDate: IsoDate;
  timeZone: string;
  coordinates: Coordinates;
  sunrise: SolarEvent;
  solarNoon: SolarEvent;
  sunset: SolarEvent;
  daylightMinutes: number | null;
  missingEvent: boolean;
  fallbackNeeded: boolean;
  algorithm: "NOAA_APPROX_V1";
  zenithDegrees: number;
}

export interface SurroundingSolarEvents {
  previousSunset: SolarEvent;
  sunrise: SolarEvent;
  solarNoon: SolarEvent;
  sunset: SolarEvent;
  nextSunrise: SolarEvent;
  followingSunset: SolarEvent;
  date: SolarEvents;
}

export interface AthoniteOptions {
  anchor?: "sunset" | "sunrise";
  display?: "zero_at_anchor" | "twelve_at_anchor" | "repeated_12";
  policy?: "STRICT_EQUAL_HOURS" | "WRAPPED_CLOCK";
}

export interface AthoniteClockState {
  anchorInstant: Date;
  nextAnchorInstant: Date;
  elapsedSeconds: number;
  displayedHour: number;
  displayedMinute: number;
  policy: "STRICT_EQUAL_HOURS" | "WRAPPED_CLOCK";
  dailyCorrectionSeconds: number;
  fallbackUsed: boolean;
}

export interface TemporalHourState {
  phase: "day" | "night";
  hourNumber: number;
  start: Date;
  end: Date;
  durationMinutes: number;
  progress: number;
}

export interface OfficeDefinition {
  id: string;
  names: Record<"en" | "el" | "ru" | "fr", string>;
  defaultEnabled: boolean;
}

export interface OfficeRule {
  officeId: string;
  enabled: boolean;
  anchor: "sunrise" | "sunset" | "next_sunrise" | "night_midpoint" | "manual";
  offsetMinutes?: number;
  temporalOffset?: { phase: "day" | "night"; hours: number };
}

export interface OfficeOccurrence {
  id: string;
  officeId: string;
  label: string;
  instant: Date;
  source: "solar_preset" | "manual" | "imported";
  fallbackNeeded: boolean;
}

export interface DailyOfficeSchedule {
  localDate: IsoDate;
  presetName: "Solar Canonical Hours - Suggested";
  occurrences: OfficeOccurrence[];
}

export interface CalendarProfile {
  fixedCycleBasis: "GREGORIAN" | "JULIAN" | "REVISED_JULIAN" | "PROVIDER_DEFINED";
  paschalionBasis: "TRADITIONAL_ORTHODOX_JULIAN" | "GREGORIAN" | "PROVIDER_DEFINED";
  liturgicalDayBoundary: "SUNSET" | "CIVIL_MIDNIGHT" | "CUSTOM_FIXED_TIME";
}

export interface LiturgicalDate {
  civilDate: IsoDate;
  ecclesiasticalDate: IsoDate;
  boundary: CalendarProfile["liturgicalDayBoundary"];
}

export interface FeastDefinition {
  id: string;
  name: string;
  date: IsoDate;
  kind: "fixed" | "movable" | "pascha";
}

export interface CalendarEvent {
  uid: string;
  summary: string;
  startsAt: Date;
  source?: string;
}

export interface ScheduleSnapshot {
  version: 1;
  generatedAt: string;
  timeZone: string;
  schedule: DailyOfficeSchedule;
}

export const MOUNT_ATHOS: LocationProfile = {
  id: "mount-athos-sample",
  name: "Mount Athos sample",
  coordinates: { latitude: 40.1571, longitude: 24.3263 },
  timeZone: "Europe/Athens",
  source: "sample"
};

export const OFFICE_DEFINITIONS: OfficeDefinition[] = [
  ["vespers", "Vespers", "Ἑσπερινός", "Вечерня", "Vêpres", true],
  ["compline", "Compline", "Ἀπόδειπνον", "Повечерие", "Complies", true],
  ["midnight_office", "Midnight Office", "Μεσονυκτικόν", "Полунощница", "Office de minuit", true],
  ["matins", "Matins / Orthros", "Ὄρθρος", "Утреня", "Matines / Orthros", true],
  ["first_hour", "First Hour", "Πρώτη Ὥρα", "Первый час", "Première Heure", true],
  ["third_hour", "Third Hour", "Τρίτη Ὥρα", "Третий час", "Troisième Heure", true],
  ["sixth_hour", "Sixth Hour", "Ἕκτη Ὥρα", "Шестой час", "Sixième Heure", true],
  ["ninth_hour", "Ninth Hour", "Ἐνάτη Ὥρα", "Девятый час", "Neuvième Heure", true],
  ["typika", "Typika", "Τυπικά", "Изобразительны", "Typika", false],
  ["divine_liturgy", "Divine Liturgy", "Θεία Λειτουργία", "Божественная литургия", "Divine Liturgie", false]
].map(([id, en, el, ru, fr, defaultEnabled]) => ({
  id: id as string,
  names: { en: en as string, el: el as string, ru: ru as string, fr: fr as string },
  defaultEnabled: defaultEnabled as boolean
}));

const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;

function degToRad(value: number): number {
  return (value * Math.PI) / 180;
}

function radToDeg(value: number): number {
  return (value * 180) / Math.PI;
}

function normalizeDegrees(value: number): number {
  return ((value % 360) + 360) % 360;
}

function parseIsoDate(localDate: IsoDate): { year: number; month: number; day: number } {
  const [year, month, day] = localDate.split("-").map(Number);
  return { year, month, day };
}

function addDays(localDate: IsoDate, days: number): IsoDate {
  const { year, month, day } = parseIsoDate(localDate);
  const date = new Date(Date.UTC(year, month - 1, day + days, 12));
  return date.toISOString().slice(0, 10) as IsoDate;
}

function dayOfYear(localDate: IsoDate): number {
  const { year, month, day } = parseIsoDate(localDate);
  const start = Date.UTC(year, 0, 0);
  const current = Date.UTC(year, month - 1, day);
  return Math.floor((current - start) / DAY_MS);
}

function solarEventUtcForCandidateDate(
  localDate: IsoDate,
  coords: Coordinates,
  zenith: number,
  event: "sunrise" | "sunset"
): Date | "polar_day" | "polar_night" {
  const n = dayOfYear(localDate);
  const lngHour = coords.longitude / 15;
  const t = n + ((event === "sunrise" ? 6 : 18) - lngHour) / 24;
  const m = 0.9856 * t - 3.289;
  const l = normalizeDegrees(
    m + 1.916 * Math.sin(degToRad(m)) + 0.02 * Math.sin(2 * degToRad(m)) + 282.634
  );
  let ra = radToDeg(Math.atan(0.91764 * Math.tan(degToRad(l))));
  ra = normalizeDegrees(ra);
  const lQuadrant = Math.floor(l / 90) * 90;
  const raQuadrant = Math.floor(ra / 90) * 90;
  ra = (ra + lQuadrant - raQuadrant) / 15;
  const sinDec = 0.39782 * Math.sin(degToRad(l));
  const cosDec = Math.cos(Math.asin(sinDec));
  const cosH =
    (Math.cos(degToRad(zenith)) - sinDec * Math.sin(degToRad(coords.latitude))) /
    (cosDec * Math.cos(degToRad(coords.latitude)));
  if (cosH > 1) return "polar_night";
  if (cosH < -1) return "polar_day";
  const h = (event === "sunrise" ? 360 - radToDeg(Math.acos(cosH)) : radToDeg(Math.acos(cosH))) / 15;
  const localMeanTime = h + ra - 0.06571 * t - 6.622;
  const utHours = ((localMeanTime - lngHour) % 24 + 24) % 24;
  const { year, month, day } = parseIsoDate(localDate);
  return new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0) + utHours * 3_600_000);
}

function solarEventUtc(
  localDate: IsoDate,
  coords: Coordinates,
  zenith: number,
  event: "sunrise" | "sunset",
  timeZone: string
): Date | "polar_day" | "polar_night" {
  const candidateDates = [addDays(localDate, -1), localDate, addDays(localDate, 1)];
  let missingReason: "polar_day" | "polar_night" = "polar_night";

  for (const candidateDate of candidateDates) {
    const candidate = solarEventUtcForCandidateDate(candidateDate, coords, zenith, event);
    if (candidate instanceof Date) {
      if (formatDateInZone(candidate, timeZone) === localDate) return candidate;
    } else {
      missingReason = candidate;
    }
  }

  return missingReason;
}

export function calculateSolarEvents(
  localDate: IsoDate,
  coordinates: Coordinates,
  timeZone: string,
  options: SolarOptions = {}
): SolarEvents {
  const zenithDegrees = options.zenithDegrees ?? 90.833;
  const sunriseRaw = solarEventUtc(localDate, coordinates, zenithDegrees, "sunrise", timeZone);
  const sunsetRaw = solarEventUtc(localDate, coordinates, zenithDegrees, "sunset", timeZone);
  const offsetMs = (options.horizonOffsetMinutes ?? 0) * MINUTE_MS;
  const sunrise = eventFromRaw(sunriseRaw, offsetMs);
  const sunset = eventFromRaw(sunsetRaw, offsetMs);
  const solarNoon =
    sunrise.instant && sunset.instant
      ? { instant: new Date((sunrise.instant.getTime() + sunset.instant.getTime()) / 2), status: "ok" as const }
      : { instant: null, status: "missing" as const, reason: sunrise.reason ?? sunset.reason ?? "unstable" };
  const daylightMinutes =
    sunrise.instant && sunset.instant ? (sunset.instant.getTime() - sunrise.instant.getTime()) / MINUTE_MS : null;
  return {
    localDate,
    timeZone,
    coordinates,
    sunrise,
    solarNoon,
    sunset,
    daylightMinutes,
    missingEvent: !sunrise.instant || !sunset.instant,
    fallbackNeeded: !sunrise.instant || !sunset.instant,
    algorithm: "NOAA_APPROX_V1",
    zenithDegrees
  };
}

function eventFromRaw(raw: Date | "polar_day" | "polar_night", offsetMs: number): SolarEvent {
  if (raw instanceof Date) return { instant: new Date(raw.getTime() + offsetMs), status: "ok" };
  return { instant: null, status: "missing", reason: raw };
}

export function calculateSurroundingSolarEvents(
  now: Date,
  coordinates: Coordinates,
  timeZone: string,
  options: SolarOptions = {}
): SurroundingSolarEvents {
  const localDate = formatDateInZone(now, timeZone);
  const previous = calculateSolarEvents(addDays(localDate, -1), coordinates, timeZone, options);
  const today = calculateSolarEvents(localDate, coordinates, timeZone, options);
  const tomorrow = calculateSolarEvents(addDays(localDate, 1), coordinates, timeZone, options);
  return {
    previousSunset: previous.sunset,
    sunrise: today.sunrise,
    solarNoon: today.solarNoon,
    sunset: today.sunset,
    nextSunrise: tomorrow.sunrise,
    followingSunset: tomorrow.sunset,
    date: today
  };
}

export function calculateAthoniteTime(
  now: Date,
  events: SurroundingSolarEvents,
  options: AthoniteOptions = {}
): AthoniteClockState {
  const anchorType = options.anchor ?? "sunset";
  const policy = options.policy ?? "STRICT_EQUAL_HOURS";
  const previousAnchor = anchorType === "sunset" ? events.previousSunset : events.sunrise;
  const currentAnchor = anchorType === "sunset" ? events.sunset : events.nextSunrise;
  const nextAnchor = now >= (currentAnchor.instant ?? now) ? events.followingSunset : currentAnchor;
  const anchor = now >= (currentAnchor.instant ?? now) ? currentAnchor : previousAnchor;
  if (!anchor.instant || !nextAnchor.instant) {
    throw new Error("Athonite time requires explicit solar fallback before calculation.");
  }
  const elapsedSeconds = (now.getTime() - anchor.instant.getTime()) / 1000;
  const displayBase = options.display === "twelve_at_anchor" || options.display === "repeated_12" ? 12 : 0;
  const displayedSeconds = policy === "WRAPPED_CLOCK" ? ((elapsedSeconds % 86_400) + 86_400) % 86_400 : elapsedSeconds;
  const rawHours = displayedSeconds / 3600 + displayBase;
  const wrappedHours = options.display === "repeated_12" ? ((rawHours - 1) % 12) + 1 : ((rawHours % 24) + 24) % 24;
  return {
    anchorInstant: anchor.instant,
    nextAnchorInstant: nextAnchor.instant,
    elapsedSeconds,
    displayedHour: Math.floor(wrappedHours),
    displayedMinute: Math.floor((wrappedHours - Math.floor(wrappedHours)) * 60),
    policy,
    dailyCorrectionSeconds: (nextAnchor.instant.getTime() - anchor.instant.getTime()) / 1000 - 86_400,
    fallbackUsed: anchor.status !== "ok" || nextAnchor.status !== "ok"
  };
}

export function calculateTemporalHour(now: Date, events: SurroundingSolarEvents): TemporalHourState {
  const { sunrise, sunset, nextSunrise } = events;
  if (!sunrise.instant || !sunset.instant || !nextSunrise.instant) {
    throw new Error("Temporal hours require explicit solar fallback before calculation.");
  }
  const inDaylight = now >= sunrise.instant && now < sunset.instant;
  const startBound = inDaylight ? sunrise.instant : now < sunrise.instant ? events.previousSunset.instant : sunset.instant;
  const endBound = inDaylight ? sunset.instant : now < sunrise.instant ? sunrise.instant : nextSunrise.instant;
  if (!startBound || !endBound) throw new Error("Temporal hours require adjacent solar events.");
  const startBoundMs = startBound.getTime();
  const endBoundMs = endBound.getTime();
  const sectionMs = (endBoundMs - startBoundMs) / 12;
  const boundaries = Array.from({ length: 13 }, (_, index) => {
    if (index === 0) return startBoundMs;
    if (index === 12) return endBoundMs;
    return Math.trunc(startBoundMs + index * sectionMs);
  });
  const nowMs = Math.max(startBoundMs, Math.min(endBoundMs, now.getTime()));
  let index = 11;
  for (let candidate = 0; candidate < 12; candidate += 1) {
    if (nowMs >= boundaries[candidate] && nowMs < boundaries[candidate + 1]) {
      index = candidate;
      break;
    }
  }
  const start = new Date(boundaries[index]);
  const end = new Date(boundaries[index + 1]);
  const durationMs = end.getTime() - start.getTime();
  return {
    phase: inDaylight ? "day" : "night",
    hourNumber: index + 1,
    start,
    end,
    durationMinutes: durationMs / MINUTE_MS,
    progress: Math.max(0, Math.min(1, (now.getTime() - start.getTime()) / durationMs))
  };
}

export function calculateOfficeSchedule(
  localDate: IsoDate,
  events: SurroundingSolarEvents,
  locale: "en" | "el" | "ru" | "fr" = "en"
): DailyOfficeSchedule {
  const sunrise = requireInstant(events.sunrise, "sunrise");
  const sunset = requireInstant(events.sunset, "sunset");
  const nextSunrise = requireInstant(events.nextSunrise, "next sunrise");
  const dayHour = (sunset.getTime() - sunrise.getTime()) / 12;
  const nightHour = (nextSunrise.getTime() - sunset.getTime()) / 12;
  const midpoint = new Date((sunset.getTime() + nextSunrise.getTime()) / 2);
  const occurrence = (officeId: string, instant: Date): OfficeOccurrence => ({
    id: `${localDate}-${officeId}-${instant.toISOString()}`,
    officeId,
    label: OFFICE_DEFINITIONS.find((office) => office.id === officeId)?.names[locale] ?? officeId,
    instant,
    source: "solar_preset",
    fallbackNeeded: events.date.fallbackNeeded
  });
  const occurrences = [
    occurrence("first_hour", sunrise),
    occurrence("third_hour", new Date(sunrise.getTime() + 3 * dayHour)),
    occurrence("sixth_hour", new Date(sunrise.getTime() + 6 * dayHour)),
    occurrence("ninth_hour", new Date(sunrise.getTime() + 9 * dayHour)),
    occurrence("vespers", sunset),
    occurrence("compline", new Date(sunset.getTime() + 3 * nightHour)),
    occurrence("midnight_office", midpoint),
    occurrence("matins", new Date(nextSunrise.getTime() - 3 * nightHour))
  ].sort((a, b) => a.instant.getTime() - b.instant.getTime());
  return {
    localDate,
    presetName: "Solar Canonical Hours - Suggested",
    occurrences
  };
}

function requireInstant(event: SolarEvent, label: string): Date {
  if (!event.instant) throw new Error(`${label} is missing; select a high-latitude policy first.`);
  return event.instant;
}

export function orthodoxPaschaJulian(year: number): IsoDate {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  return julianToGregorian({ year, month, day });
}

export function julianToGregorian(date: { year: number; month: number; day: number }): IsoDate {
  return jdnToGregorian(julianToJdn(date.year, date.month, date.day));
}

export function gregorianToJulian(date: { year: number; month: number; day: number }): IsoDate {
  return jdnToJulian(gregorianToJdn(date.year, date.month, date.day));
}

function julianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
}

function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function jdnToGregorian(jdn: number): IsoDate {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return isoDate(year, month, day);
}

function jdnToJulian(jdn: number): IsoDate {
  const c = jdn + 32082;
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = d - 4800 + Math.floor(m / 10);
  return isoDate(year, month, day);
}

function isoDate(year: number, month: number, day: number): IsoDate {
  return `${year.toString().padStart(4, "0")}-${month.toString().padStart(2, "0")}-${day
    .toString()
    .padStart(2, "0")}` as IsoDate;
}

export function calculateGreatFeasts(year: number): FeastDefinition[] {
  const fixed: Array<[string, string, string]> = [
    ["nativity_theotokos", "Nativity of the Theotokos", "09-08"],
    ["exaltation_cross", "Exaltation of the Cross", "09-14"],
    ["entrance_theotokos", "Entrance of the Theotokos", "11-21"],
    ["nativity_christ", "Nativity of Christ", "12-25"],
    ["theophany", "Theophany", "01-06"],
    ["presentation_christ", "Presentation of Christ", "02-02"],
    ["annunciation", "Annunciation", "03-25"],
    ["transfiguration", "Transfiguration", "08-06"],
    ["dormition", "Dormition of the Theotokos", "08-15"]
  ];
  const movable = calculateImportantMovableDates(year).filter((feast) =>
    ["palm_sunday", "ascension", "pentecost"].includes(feast.id)
  );
  return [
    ...fixed.map(([id, name, md]) => ({ id, name, date: `${year}-${md}` as IsoDate, kind: "fixed" as const })),
    ...movable
  ];
}

export function calculateImportantMovableDates(year: number): FeastDefinition[] {
  const pascha = orthodoxPaschaJulian(year);
  const paschaDate = new Date(`${pascha}T00:00:00Z`);
  const rel = (id: string, name: string, days: number): FeastDefinition => ({
    id,
    name,
    date: new Date(paschaDate.getTime() + days * DAY_MS).toISOString().slice(0, 10) as IsoDate,
    kind: "movable"
  });
  return [
    { id: "pascha", name: "Pascha", date: pascha, kind: "pascha" },
    rel("great_lent_begins", "Great Lent begins", -48),
    rel("lazarus_saturday", "Lazarus Saturday", -8),
    rel("palm_sunday", "Palm Sunday", -7),
    rel("holy_friday", "Holy Friday", -2),
    rel("holy_saturday", "Holy Saturday", -1),
    rel("ascension", "Ascension", 39),
    rel("pentecost", "Pentecost", 49),
    rel("all_saints", "All Saints", 56)
  ];
}

export function exportScheduleToIcs(schedule: DailyOfficeSchedule): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Byzantine Hours//Reconstructed Web Core MVP//EN",
    "X-BYZANTINE-SCHEDULE-PRESET:" + schedule.presetName
  ];
  for (const occurrence of schedule.occurrences) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${escapeIcs(occurrence.id)}@byzantine-hours.local`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(occurrence.instant)}`,
      `SUMMARY:${escapeIcs(occurrence.label)}`,
      `X-BYZANTINE-OFFICE-ID:${occurrence.officeId}`,
      "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function parseBasicIcsImport(ics: string): CalendarEvent[] {
  return ics
    .split(/BEGIN:VEVENT/i)
    .slice(1)
    .map((chunk) => chunk.split(/END:VEVENT/i)[0])
    .map((event): CalendarEvent | null => {
      const uid = extractIcsField(event, "UID") ?? cryptoSafeId(event);
      const summary = extractIcsField(event, "SUMMARY") ?? "Imported event";
      const dtstart = extractIcsField(event, "DTSTART") ?? extractIcsField(event, "DTSTART;VALUE=DATE");
      if (!dtstart) return null;
      return { uid, summary: unescapeIcs(summary), startsAt: parseIcsDate(dtstart), source: "ics-import" };
    })
    .filter((event): event is CalendarEvent => event !== null);
}

function extractIcsField(chunk: string, field: string): string | null {
  const line = chunk.split(/\r?\n/).find((candidate) => candidate.toUpperCase().startsWith(`${field.toUpperCase()}:`));
  return line ? line.slice(line.indexOf(":") + 1).trim() : null;
}

function parseIcsDate(value: string): Date {
  if (/^\d{8}$/.test(value)) {
    return new Date(`${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}T00:00:00Z`);
  }
  return new Date(
    `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}T${value.slice(9, 11)}:${value.slice(
      11,
      13
    )}:${value.slice(13, 15)}Z`
  );
}

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcs(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");
}

function unescapeIcs(value: string): string {
  return value.replace(/\\n/g, "\n").replace(/\\,/g, ",").replace(/\\;/g, ";").replace(/\\\\/g, "\\");
}

function cryptoSafeId(value: string): string {
  let hash = 0;
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return `imported-${Math.abs(hash)}`;
}

export function formatDateInZone(date: Date, timeZone: string): IsoDate {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "01";
  return `${value("year")}-${value("month")}-${value("day")}` as IsoDate;
}
