import type { AppMode } from "../../config/mode";
import { buildSauceQuestion, buildWhatsAppUrl } from "../../domain/message";
import { Dialog, FoodPhoto, primaryButton, secondaryButton, textButton, type Photo } from "./ui";

/** A quién se le pregunta: en demo, a quien presenta la propuesta; nunca al negocio. */
export type AskProps = { mode: AppMode; phone: string | null };

function AskButton({ mode, phone, label, className }: AskProps & { label: string; className: string }) {
  if (!phone) {
    return <p className="text-text-muted">Esta demostración todavía no tiene un WhatsApp para preguntar.</p>;
  }
  return (
    <div>
      <a
        href={buildWhatsAppUrl(buildSauceQuestion(mode), phone)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${className} inline-flex items-center justify-center text-center`}
      >
        {label}
      </a>
      {mode === "demo" && (
        <p className="mt-2 text-sm text-text-muted">
          Demostración: el mensaje le llega a quien presenta la propuesta, no al restaurante.
        </p>
      )}
    </div>
  );
}

export function SauceOfTheMonth({ photo, ...ask }: AskProps & { photo?: Photo }) {
  return (
    <section aria-labelledby="salsa-del-mes" className="mx-auto max-w-6xl md:grid md:grid-cols-2 md:items-center md:gap-10 md:px-4 md:py-12">
      <FoodPhoto photo={photo} name="Salsa del mes" className="aspect-[4/3] w-full md:rounded-[10px]" />
      <div className="px-4 pt-6 pb-10 md:p-0">
        <h2 id="salsa-del-mes" className="font-display text-[40px] leading-none font-extrabold text-ribbon">
          Pregunta por la salsa del mes
        </h2>
        <p className="mt-3 mb-5 text-lg">
          Cada mes hay un sabor diferente. Mándanos un mensaje y te decimos cuál toca.
        </p>
        <AskButton {...ask} label="Preguntar por WhatsApp" className={primaryButton} />
      </div>
    </section>
  );
}

type ConfirmProps = AskProps & { onConfirm: () => void; onClose: () => void };

/** Sigue abierta después de preguntar, para confirmar al regresar de WhatsApp. */
export function ConfirmSauce({ onConfirm, onClose, ...ask }: ConfirmProps) {
  return (
    <Dialog label="Confirmar salsa del mes" onClose={onClose}>
      <div className="p-5 pb-6">
        <h2 className="font-display text-[32px] leading-none font-extrabold text-ribbon">
          ¿Ya preguntaste cuál es la salsa del mes?
        </h2>
        <p className="mt-3 text-lg">
          El sabor cambia cada mes. Si estás en el local, pregúntale a quien te atiende. Si no, manda un mensaje y
          regresa aquí a confirmarla.
        </p>
        <div className="mt-5 grid gap-3">
          <button type="button" onClick={onConfirm} className={primaryButton}>
            Ya pregunté, confirmar salsa
          </button>
          <AskButton {...ask} label="Preguntar por WhatsApp" className={`${secondaryButton} w-full`} />
          <button type="button" onClick={onClose} className={textButton}>
            Elegir otra salsa
          </button>
        </div>
      </div>
    </Dialog>
  );
}
