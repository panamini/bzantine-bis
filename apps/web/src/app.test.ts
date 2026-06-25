import { describe, expect, it } from "vitest";
import { MOUNT_ATHOS, calculateSurroundingSolarEvents } from "@byzantine-hours/core";

describe("web app dependencies", () => {
  it("can calculate the Mount Athos sample used by the visible UI", () => {
    const events = calculateSurroundingSolarEvents(new Date("2026-06-25T12:00:00Z"), MOUNT_ATHOS.coordinates, MOUNT_ATHOS.timeZone);
    expect(events.sunrise.instant).toBeInstanceOf(Date);
    expect(events.sunset.instant).toBeInstanceOf(Date);
  });
});
