import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  MOUNT_ATHOS,
  calculateAthoniteTime,
  calculateGreatFeasts,
  calculateImportantMovableDates,
  calculateOfficeSchedule,
  calculateSurroundingSolarEvents,
  calculateTemporalHour,
  exportScheduleToIcs,
  parseBasicIcsImport,
  type LocationProfile
} from "@byzantine-hours/core";
import "./styles.css";

const disclaimer =
  "Calculated office times are configurable suggestions. Monastic and parish practice varies by typikon, jurisdiction, feast, calendar, and local custom. Follow the guidance and timetable of your parish, monastery, or spiritual father where applicable.";

const copy = {
  en: { today: "Today", privacy: "Privacy", import: "Import .ics", export: "Export .ics" },
  el: { today: "Σήμερα", privacy: "Απόρρητο", import: "Εισαγωγή .ics", export: "Εξαγωγή .ics" },
  ru: { today: "Сегодня", privacy: "Конфиденциальность", import: "Импорт .ics", export: "Экспорт .ics" },
  fr: { today: "Aujourd'hui", privacy: "Confidentialité", import: "Importer .ics", export: "Exporter .ics" }
};

type Locale = keyof typeof copy;

function App() {
  const [locale, setLocale] = useState<Locale>("en");
  const [manual, setManual] = useState<LocationProfile>(MOUNT_ATHOS);
  const [icsText, setIcsText] = useState("");
  const [now] = useState(() => new Date("2026-06-25T12:00:00Z"));
  const data = useMemo(() => buildViewModel(manual, now, locale), [manual, now, locale]);
  const imported = useMemo(() => parseBasicIcsImport(icsText), [icsText]);

  return (
    <main>
      <header className="masthead">
        <div>
          <p className="eyebrow">Local-first reconstructed MVP</p>
          <h1>Byzantine Hours / Ὧραι</h1>
          <p className="disclaimer">{disclaimer}</p>
        </div>
        <label className="language">
          <span>Language</span>
          <select value={locale} onChange={(event) => setLocale(event.target.value as Locale)}>
            <option value="en">EN</option>
            <option value="el">EL</option>
            <option value="ru">RU</option>
            <option value="fr">FR</option>
          </select>
        </label>
      </header>

      <section className="workspace" aria-labelledby="today-heading">
        <div className="primary">
          <h2 id="today-heading">{copy[locale].today}</h2>
          <p className="place">{manual.name} · {manual.timeZone}</p>
          <div className="clock-grid">
            <Metric label="Civil time" value={new Intl.DateTimeFormat(locale, { timeZone: manual.timeZone, timeStyle: "medium", dateStyle: "medium" }).format(now)} />
            <Metric label="Athonite time" value={`${pad(data.athonite.displayedHour)}:${pad(data.athonite.displayedMinute)}`} />
            <Metric label="Temporal hour" value={`${data.temporal.phase} ${data.temporal.hourNumber} of 12`} />
            <Metric label="Next office" value={`${data.nextOffice.label} · ${formatTime(data.nextOffice.instant, manual.timeZone, locale)}`} />
          </div>
          <div className="solar-strip" aria-label="Solar events">
            <span>Sunrise {formatOptional(data.events.sunrise.instant, manual.timeZone, locale)}</span>
            <span>Solar noon {formatOptional(data.events.solarNoon.instant, manual.timeZone, locale)}</span>
            <span>Sunset {formatOptional(data.events.sunset.instant, manual.timeZone, locale)}</span>
          </div>
        </div>

        <aside className="controls" aria-label="Location controls">
          <h2>Mount Athos sample mode</h2>
          <button type="button" onClick={() => setManual(MOUNT_ATHOS)}>Use Mount Athos sample</button>
          <label>
            Latitude
            <input type="number" step="0.0001" value={manual.coordinates.latitude} onChange={(event) => setManual(updateLocation(manual, { latitude: Number(event.target.value) }))} />
          </label>
          <label>
            Longitude
            <input type="number" step="0.0001" value={manual.coordinates.longitude} onChange={(event) => setManual(updateLocation(manual, { longitude: Number(event.target.value) }))} />
          </label>
          <label>
            IANA timezone
            <input value={manual.timeZone} onChange={(event) => setManual({ ...manual, timeZone: event.target.value, name: "Manual location", source: "manual" })} />
          </label>
        </aside>
      </section>

      <section className="timeline" aria-labelledby="timeline-heading">
        <h2 id="timeline-heading">Today&apos;s office timeline</h2>
        <ol>
          {data.schedule.occurrences.map((office) => (
            <li key={office.id}>
              <time>{formatTime(office.instant, manual.timeZone, locale)}</time>
              <span>{office.label}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="calendar" aria-labelledby="calendar-heading">
        <h2 id="calendar-heading">Calendar Lite summary</h2>
        <p>Pascha: {data.pascha}</p>
        <ul>
          {data.feasts.map((feast) => (
            <li key={feast.id}>{feast.date} · {feast.name}</li>
          ))}
        </ul>
      </section>

      <section className="details" aria-labelledby="details-heading">
        <h2 id="details-heading">Calculation details</h2>
        <dl>
          <div><dt>Algorithm</dt><dd>{data.events.date.algorithm}</dd></div>
          <div><dt>Zenith</dt><dd>{data.events.date.zenithDegrees} degrees</dd></div>
          <div><dt>Coordinates</dt><dd>{manual.coordinates.latitude.toFixed(4)}, {manual.coordinates.longitude.toFixed(4)}</dd></div>
          <div><dt>High latitude state</dt><dd>{data.events.date.fallbackNeeded ? "Fallback needed" : "Solar events available"}</dd></div>
        </dl>
      </section>

      <section className="privacy" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">{copy[locale].privacy}</h2>
        <p>No account, analytics, tracking, or location transmission is enabled by default. Browser reminders are not reliable when the page is closed; Web Push is optional and receives only precomputed UTC reminders after explicit consent.</p>
      </section>

      <section className="exchange" aria-labelledby="exchange-heading">
        <h2 id="exchange-heading">Import and export</h2>
        <button type="button" onClick={() => downloadIcs(exportScheduleToIcs(data.schedule))}>{copy[locale].export}</button>
        <label>
          {copy[locale].import}
          <textarea value={icsText} onChange={(event) => setIcsText(event.target.value)} rows={5} />
        </label>
        <p>{imported.length} imported event(s)</p>
      </section>
    </main>
  );
}

function buildViewModel(location: LocationProfile, now: Date, locale: Locale) {
  const events = calculateSurroundingSolarEvents(now, location.coordinates, location.timeZone);
  const athonite = calculateAthoniteTime(now, events, { policy: "STRICT_EQUAL_HOURS" });
  const temporal = calculateTemporalHour(now, events);
  const schedule = calculateOfficeSchedule("2026-06-25", events, locale);
  const nextOffice = schedule.occurrences.find((office) => office.instant > now) ?? schedule.occurrences[0];
  return {
    events,
    athonite,
    temporal,
    schedule,
    nextOffice,
    pascha: calculateImportantMovableDates(2026)[0].date,
    feasts: calculateGreatFeasts(2026).slice(0, 6)
  };
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function updateLocation(location: LocationProfile, coordinates: Partial<LocationProfile["coordinates"]>): LocationProfile {
  return {
    ...location,
    id: "manual",
    name: "Manual location",
    source: "manual",
    coordinates: { ...location.coordinates, ...coordinates }
  };
}

function formatOptional(date: Date | null, timeZone: string, locale: Locale) {
  return date ? formatTime(date, timeZone, locale) : "missing";
}

function formatTime(date: Date, timeZone: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale, { timeZone, hour: "2-digit", minute: "2-digit" }).format(date);
}

function pad(value: number) {
  return value.toString().padStart(2, "0");
}

function downloadIcs(ics: string) {
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "byzantine-hours-schedule.ics";
  link.click();
  URL.revokeObjectURL(url);
}

createRoot(document.getElementById("root")!).render(<App />);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => undefined);
}
