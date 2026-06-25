const coordinateKeys = new Set(["latitude", "longitude", "lat", "lng", "lon", "coordinates"]);

export function containsRawCoordinates(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(containsRawCoordinates);
  if (!value || typeof value !== "object") return false;
  return Object.entries(value as Record<string, unknown>).some(([key, nested]) => {
    if (coordinateKeys.has(key.toLowerCase())) return true;
    return containsRawCoordinates(nested);
  });
}

export function assertNoRawCoordinates(value: unknown): void {
  if (containsRawCoordinates(value)) {
    throw new Error("Push payloads must not contain raw coordinates.");
  }
}
