export type AppMode = "demo" | "active";

/** Cualquier valor ausente o desconocido se trata como demo. */
export function resolveMode(value: unknown): AppMode {
  return value === "active" ? "active" : "demo";
}

export const appMode = resolveMode(import.meta.env.PUBLIC_APP_MODE);
