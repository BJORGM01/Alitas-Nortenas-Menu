import { useRef, useState } from "react";
import type { AppMode } from "../../config/mode";
import { formatNextOpening, getOpenStatus, type Hours } from "../../domain/hours";
import type { Menu } from "../../domain/menu";
import { buildOrderMessage, buildWhatsAppUrl, customerSchema, type Customer } from "../../domain/message";
import type { OrderLine } from "../../domain/order";
import { primaryButton, secondaryButton, textButton } from "./ui";

type Props = {
  menu: Menu;
  mode: AppMode;
  phone: string | null;
  hours: Hours;
  lines: OrderLine[];
  customer: Customer;
  onCustomer: (customer: Customer) => void;
};

const FIELDS = [
  { key: "name", label: "Nombre", autoComplete: "name", max: 60 },
  { key: "address", label: "Calle, número y colonia", autoComplete: "street-address", max: 160 },
  { key: "reference", label: "Referencia para encontrarte (opcional)", autoComplete: "off", max: 160 },
] as const;

type Errors = Partial<Record<keyof Customer, string>>;

export function DeliveryForm({ menu, mode, phone, hours, lines, customer, onCustomer }: Props) {
  const now = new Date();
  const { open, nextOpening } = getOpenStatus(now, hours);
  const [errors, setErrors] = useState<Errors>({});
  const [handoff, setHandoff] = useState<{ message: string; url: string | null } | null>(null);
  const [copied, setCopied] = useState<"yes" | "manual" | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const submit = () => {
    const parsed = customerSchema.safeParse(customer);
    if (!parsed.success) {
      const found: Errors = {};
      for (const issue of parsed.error.issues) found[issue.path[0] as keyof Customer] ??= issue.message;
      setErrors(found);
      const first = FIELDS.find((f) => found[f.key]);
      form.current?.querySelector<HTMLInputElement>(`[name="${first?.key}"]`)?.focus();
      return;
    }
    setErrors({});
    setCopied(null);
    const message = buildOrderMessage(lines, menu, parsed.data, mode);
    const url = phone ? buildWhatsAppUrl(message, phone) : null;
    setHandoff({ message, url });
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  const copy = async (message: string) => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied("yes");
    } catch {
      setCopied("manual");
    }
  };

  return (
    <form
      ref={form}
      noValidate
      aria-label="Datos para el domicilio"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="mt-6 border-t border-line pt-6"
    >
      <h3 className="font-display text-[28px] leading-none font-extrabold text-ribbon">¿A dónde lo llevamos?</h3>
      {mode === "demo" && (
        <p className="mt-2 text-text-muted">
          Es una demostración: usa datos ficticios. El mensaje le llega a quien presenta la propuesta, no al restaurante.
        </p>
      )}

      {FIELDS.map(({ key, label, autoComplete, max }) => (
        <div key={key} className="mt-4">
          <label htmlFor={`c-${key}`} className="font-bold">
            {label}
          </label>
          <input
            id={`c-${key}`}
            name={key}
            type="text"
            value={customer[key]}
            autoComplete={autoComplete}
            maxLength={max}
            aria-invalid={Boolean(errors[key])}
            aria-describedby={errors[key] ? `c-${key}-error` : undefined}
            onChange={(e) => {
              onCustomer({ ...customer, [key]: e.target.value });
              setHandoff(null);
            }}
            className="mt-1 block min-h-12 w-full rounded-md border border-control bg-ink px-3 aria-invalid:border-error"
          />
          {errors[key] && (
            <p id={`c-${key}-error`} className="mt-1 font-medium text-error">
              {errors[key]}
            </p>
          )}
        </div>
      ))}

      <p className="mt-4 text-sm text-text-muted">
        Aviso de privacidad: usamos tu nombre y dirección solo para escribir el mensaje de este pedido. La app no
        los guarda. Al enviarlo, los recibe quien atiende el pedido por WhatsApp.
      </p>

      {!open && (
        <p className="mt-4 rounded-md border border-ribbon p-4">
          <strong className="text-ribbon">Ahora está cerrado.</strong> Abre {formatNextOpening(now, nextOpening)}{" "}
          Puedes mandar tu mensaje, pero quizá no te contesten antes.
        </p>
      )}

      <button type="submit" className={`${primaryButton} mt-4 w-full`}>
        Continuar en WhatsApp
      </button>

      {handoff && (
        <div role="status" className="mt-4 rounded-md border border-ribbon p-4">
          <p className="text-lg font-bold text-ribbon">
            {handoff.url ? "Termina de enviarlo en WhatsApp" : "Falta el WhatsApp de prueba"}
          </p>
          <p className="mt-1">
            {handoff.url
              ? `El pedido sale cuando tocas enviar allá. Si no se abrió, copia el pedido y mándalo al +${phone}.`
              : "Esta demostración todavía no tiene un número configurado. Puedes copiar el pedido para ver cómo queda."}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => copy(handoff.message)} className={secondaryButton}>
              Copiar pedido
            </button>
            {handoff.url && (
              <a href={handoff.url} target="_blank" rel="noopener noreferrer" className={`${textButton} inline-flex items-center`}>
                Abrir WhatsApp otra vez
              </a>
            )}
          </div>
          {copied === "yes" && <p className="mt-2 font-medium text-celery">Pedido copiado</p>}
          {copied === "manual" && (
            <label className="mt-3 block">
              <span>Selecciona el texto y cópialo:</span>
              <textarea
                readOnly
                rows={8}
                value={handoff.message}
                onFocus={(e) => e.currentTarget.select()}
                className="mt-1 block w-full rounded-md border border-control bg-ink p-3"
              />
            </label>
          )}
        </div>
      )}
    </form>
  );
}
