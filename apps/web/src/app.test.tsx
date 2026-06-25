import { describe, expect, it } from "vitest";
import { MOUNT_ATHOS, calculateSurroundingSolarEvents } from "@byzantine-hours/core";
import { renderToStaticMarkup } from "react-dom/server";
import { App } from "./App";
import { buildViewModel } from "./viewModel";

describe("web app dependencies", () => {
  it("can calculate the Mount Athos sample used by the visible UI", () => {
    const events = calculateSurroundingSolarEvents(new Date("2026-06-25T12:00:00Z"), MOUNT_ATHOS.coordinates, MOUNT_ATHOS.timeZone);
    expect(events.sunrise.instant).toBeInstanceOf(Date);
    expect(events.sunset.instant).toBeInstanceOf(Date);
  });

  it("renders with an injected current clock path", () => {
    const fixedNow = new Date("2026-06-25T12:00:00Z");
    const html = renderToStaticMarkup(<App clock={() => fixedNow} />);

    expect(html).toContain("Byzantine Hours / Ὧραι");
    expect(html).toContain("Civil time");
    expect(html).toContain("Mount Athos sample mode");
  });

  it("keeps the view model deterministic when passed a fixed Date", () => {
    const fixedNow = new Date("2026-06-25T12:00:00Z");
    const first = buildViewModel(MOUNT_ATHOS, fixedNow, "en");
    const second = buildViewModel(MOUNT_ATHOS, fixedNow, "en");

    expect(first.schedule.localDate).toBe("2026-06-25");
    expect(first.pascha).toBe("2026-04-12");
    expect(second.schedule.occurrences.map((office) => office.id)).toEqual(first.schedule.occurrences.map((office) => office.id));
  });

  it("uses the supplied Date for live calendar year calculations", () => {
    const view = buildViewModel(MOUNT_ATHOS, new Date("2027-04-20T12:00:00Z"), "en");

    expect(view.schedule.localDate).toBe("2027-04-20");
    expect(view.pascha).toBe("2027-05-02");
  });
});
