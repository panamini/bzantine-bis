import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { assertNoRawCoordinates } from "./privacy.js";

interface InstallationRecord {
  id: string;
  subscription?: unknown;
  schedule?: unknown;
}

const installations = new Map<string, InstallationRecord>();

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function send(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

export function createPushServer() {
  return createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? "/", "http://localhost");
      if (request.method === "GET" && url.pathname === "/health") {
        send(response, 200, { ok: true, service: "byzantine-hours-web-push" });
        return;
      }
      if (request.method === "POST" && url.pathname === "/subscribe") {
        const body = await readJson(request);
        assertNoRawCoordinates(body);
        const id = crypto.randomUUID();
        installations.set(id, { id, subscription: body });
        send(response, 201, { installationId: id });
        return;
      }
      const scheduleMatch = url.pathname.match(/^\/installations\/([^/]+)\/schedule$/);
      if (request.method === "PUT" && scheduleMatch) {
        const body = await readJson(request);
        assertNoRawCoordinates(body);
        const record = installations.get(scheduleMatch[1]);
        if (!record) {
          send(response, 404, { error: "installation_not_found" });
          return;
        }
        record.schedule = body;
        send(response, 200, { ok: true });
        return;
      }
      const deleteMatch = url.pathname.match(/^\/installations\/([^/]+)$/);
      if (request.method === "DELETE" && deleteMatch) {
        installations.delete(deleteMatch[1]);
        send(response, 200, { ok: true });
        return;
      }
      send(response, 404, { error: "not_found" });
    } catch (error) {
      send(response, 400, { error: error instanceof Error ? error.message : "bad_request" });
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT ?? 8787);
  createPushServer().listen(port, () => {
    console.log(`Byzantine Hours web-push service listening on http://localhost:${port}`);
  });
}
