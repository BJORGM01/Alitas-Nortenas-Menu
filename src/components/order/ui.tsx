import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { MAX_QTY } from "../../domain/order";

export type Photo = { src: string; width: number; height: number };

export const primaryButton =
  "min-h-12 rounded-md bg-salsa px-5 py-3 text-lg font-bold text-ink hover:bg-[#ff8638] active:translate-y-px";
export const secondaryButton =
  "min-h-12 rounded-md border border-control px-5 py-3 text-lg font-bold text-text hover:border-ribbon hover:text-ribbon";
export const textButton =
  "min-h-11 px-2 font-medium text-text underline decoration-control underline-offset-4 hover:decoration-salsa";

export function FoodPhoto({ photo, name, className }: { photo?: Photo; name: string; className: string }) {
  const [failed, setFailed] = useState(false);
  if (!photo || failed) {
    return (
      <span className={`flex items-center justify-center bg-line p-3 text-center text-sm ${className}`}>
        {name}
      </span>
    );
  }
  return (
    <img
      {...photo}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

type DialogProps = { label: string; onClose: () => void; className?: string; children: ReactNode };

/** Ventana modal nativa: el navegador se encarga del foco y de la tecla Escape. */
export function Dialog({ label, onClose, className = "", children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        // React propaga el evento: sin esto, Escape cerraría también la ventana de abajo.
        e.stopPropagation();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={`sheet ${className}`}
    >
      {children}
    </dialog>
  );
}

export function CloseButton({ onClick, label = "Cerrar" }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex size-11 shrink-0 items-center justify-center rounded-md bg-ink text-text hover:text-salsa"
    >
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M5 5l14 14M19 5L5 19" />
      </svg>
    </button>
  );
}

type StepperProps = { value: number; onChange: (value: number) => void; name: string };

export function Stepper({ value, onChange, name }: StepperProps) {
  const button =
    "flex size-11 items-center justify-center text-2xl font-bold hover:text-salsa disabled:opacity-40 disabled:hover:text-text";
  return (
    <div className="inline-flex items-center rounded-md border border-control" role="group" aria-label={`Cantidad de ${name}`}>
      <button type="button" className={button} disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="Quitar uno">
        −
      </button>
      <output className="w-8 text-center text-lg font-bold tabular-nums">{value}</output>
      <button type="button" className={button} disabled={value >= MAX_QTY} onClick={() => onChange(value + 1)} aria-label="Agregar uno">
        +
      </button>
    </div>
  );
}
