import type { Hours } from "../domain/hours";
import type { AppMode } from "./mode";

export type Business = {
  name: string;
  address: string;
  /** 10 dígitos, sin lada internacional */
  phone: string;
  whatsappVerified: boolean;
  hours: Hours;
  hoursConfirmed: boolean;
  privacyContact: string | null;
  instagram: string;
};

/** Detiene la compilación si se intenta activar sin los datos confirmados. */
export function assertCanBuild(mode: AppMode, business: Business): void {
  if (mode !== "active") return;
  const missing = [
    !business.whatsappVerified && "WhatsApp verificado (whatsappVerified)",
    !business.hoursConfirmed && "horario confirmado (hoursConfirmed)",
    !business.privacyContact?.trim() && "contacto de privacidad (privacyContact)",
  ].filter(Boolean);
  if (missing.length) throw new Error(`No se puede activar la app. Falta: ${missing.join(", ")}`);
}

/** En demo nunca devuelve el número del negocio: si falta el de prueba, devuelve null. */
export function orderPhone(mode: AppMode, business: Business, demoPhone: unknown): string | null {
  if (mode === "active") return `52${business.phone}`;
  if (typeof demoPhone !== "string" || !/^52\d{10}$/.test(demoPhone)) return null;
  return demoPhone.endsWith(business.phone) ? null : demoPhone;
}
