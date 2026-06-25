import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Server } from "node:http";
import { containsRawCoordinates } from "../src/privacy.js";
import { createPushServer } from "../src/server.js";

let server: Server;
let baseUrl: string;

beforeEach(async () => {
  server = createPushServer();
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Expected TCP server address.");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterEach(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
});

describe("web push skeleton", () => {
  it("serves health", async () => {
    const response = await fetch(`${baseUrl}/health`);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ ok: true });
  });

  it("rejects raw coordinates recursively", async () => {
    expect(containsRawCoordinates({ schedule: [{ payload: { latitude: 40.1 } }] })).toBe(true);
    const response = await fetch(`${baseUrl}/subscribe`, {
      method: "POST",
      body: JSON.stringify({ endpoint: "https://example.test", latitude: 40.1 })
    });
    expect(response.status).toBe(400);
  });

  it("subscribes, replaces schedule, and deletes installation without coordinates", async () => {
    const created = await fetch(`${baseUrl}/subscribe`, {
      method: "POST",
      body: JSON.stringify({ endpoint: "https://example.test", keys: { p256dh: "x", auth: "y" } })
    });
    expect(created.status).toBe(201);
    const { installationId } = (await created.json()) as { installationId: string };
    const replaced = await fetch(`${baseUrl}/installations/${installationId}/schedule`, {
      method: "PUT",
      body: JSON.stringify({ reminders: [{ at: "2026-06-25T17:00:00Z", title: "Vespers" }] })
    });
    expect(replaced.status).toBe(200);
    const deleted = await fetch(`${baseUrl}/installations/${installationId}`, { method: "DELETE" });
    expect(deleted.status).toBe(200);
  });
});
