import { useState } from "react";
import type { AppMode } from "../../config/mode";
import type { Hours } from "../../domain/hours";
import { findItem, money, type Menu } from "../../domain/menu";
import { describePortions, type Customer } from "../../domain/message";
import { orderTotal, type OrderLine } from "../../domain/order";
import { DeliveryForm } from "./DeliveryForm";
import { Horseshoe } from "./motifs";
import { CloseButton, Dialog, primaryButton, secondaryButton, Stepper, textButton } from "./ui";

type SheetProps = {
  menu: Menu;
  phone: string | null;
  demoNote: string | null;
  hours: Hours;
  lines: OrderLine[];
  customer: Customer;
  onCustomer: (customer: Customer) => void;
  onQty: (lineId: string, qty: number) => void;
  onRemove: (lineId: string) => void;
  onEdit: (line: OrderLine) => void;
  onTicket: () => void;
  /** Sin onClose se muestra fijo junto al menú, en computadora. */
  onClose?: () => void;
};

export function OrderSheet(props: SheetProps & { onClose: () => void }) {
  return (
    <Dialog label="Mi pedido" onClose={props.onClose}>
      <OrderContent {...props} />
    </Dialog>
  );
}

export function OrderContent(props: SheetProps) {
  const { menu, lines, onQty, onRemove, onEdit, onTicket, onClose } = props;
  const [delivery, setDelivery] = useState(false);
  return (
      <div className="p-4 pb-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[40px] leading-none font-extrabold text-ribbon">Mi pedido</h2>
          {onClose && <CloseButton onClick={onClose} />}
        </div>

        {lines.length === 0 ? (
          <div className="py-8">
            <Horseshoe className="mb-5 w-20 text-control" />
            <p className="text-lg font-bold">Tu pedido está vacío</p>
            <p className="mt-1 text-text-muted">Elige algo del menú y aquí lo vas viendo.</p>
            {onClose && (
              <button type="button" onClick={onClose} className={`${primaryButton} mt-5`}>
                Ver menú
              </button>
            )}
          </div>
        ) : (
          <>
            <ul className="mt-4">
              {lines.map((line) => {
                const item = findItem(menu, line.itemType, line.itemId)!;
                return (
                  <li key={line.lineId} className="border-b border-line py-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-lg font-bold">{item.name}</h3>
                      <p className="text-lg font-bold text-salsa">{money(item.price * line.qty)}</p>
                    </div>
                    {describePortions(line.portions, menu, item.proteinChoice).map((d, i) => (
                      <p key={i}>{d}</p>
                    ))}
                    {line.notes && <p className="break-words whitespace-pre-line text-text-muted">Nota: {line.notes}</p>}
                    <div className="mt-3 flex items-center gap-3">
                      <Stepper value={line.qty} onChange={(qty) => onQty(line.lineId, qty)} name={item.name} />
                      <button type="button" className={textButton} onClick={() => onEdit(line)} aria-label={`Editar ${item.name}`}>
                        Editar
                      </button>
                      <button type="button" className={textButton} onClick={() => onRemove(line.lineId)} aria-label={`Quitar ${item.name}`}>
                        Quitar
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="mt-5 flex items-baseline justify-between text-[22px] font-bold">
              <span>Total</span>
              <span data-testid="total">{money(orderTotal(lines, menu))}</span>
            </p>
            {delivery && <p className="mt-1 text-text-muted">Envío: por confirmar con el negocio</p>}

            <div className={`mt-5 grid gap-3 ${onClose ? "sm:grid-cols-2" : ""}`}>
              <button type="button" onClick={onTicket} className={primaryButton}>
                Mostrar en el local
              </button>
              <button type="button" onClick={() => setDelivery(!delivery)} aria-expanded={delivery} className={secondaryButton}>
                Pedir a domicilio
              </button>
            </div>
            {delivery && <DeliveryForm {...props} />}
          </>
        )}
      </div>
  );
}

type TicketProps = { menu: Menu; mode: AppMode; lines: OrderLine[]; time: string; onClose: () => void };

export function Ticket({ menu, mode, lines, time, onClose }: TicketProps) {
  return (
    <Dialog label="Comanda para mostrar en el local" onClose={onClose} className="ticket-screen">
      <div className="mx-auto max-w-xl p-4 pb-10">
        <article className="ticket bg-ribbon px-5 pt-6 pb-10 text-ink">
          {mode === "demo" && <p className="mb-3 font-bold">Demostración: este pedido no es real</p>}
          <div className="flex items-end justify-between gap-4 border-b-2 border-ink pb-3">
            <h2 className="font-display text-[40px] leading-none font-extrabold">Comanda</h2>
            <p className="text-lg font-bold">{time}</p>
          </div>
          <ul>
            {lines.map((line) => {
              const item = findItem(menu, line.itemType, line.itemId)!;
              return (
                <li key={line.lineId} className="flex gap-3 border-b border-ink/40 py-4">
                  <span className="font-display text-[40px] leading-none font-extrabold tabular-nums">{line.qty}</span>
                  <div className="min-w-0 flex-1 text-lg">
                    <p className="flex items-baseline justify-between gap-3 text-[22px] leading-tight font-bold">
                      <span>{item.name}</span>
                      <span>{money(item.price * line.qty)}</span>
                    </p>
                    {describePortions(line.portions, menu, item.proteinChoice).map((d, i) => (
                      <p key={i} className="mt-1">{d}</p>
                    ))}
                    {line.notes && <p className="mt-1 font-medium break-words whitespace-pre-line">Nota: {line.notes}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="flex items-baseline justify-between pt-5 font-display text-[40px] leading-none font-extrabold">
            <span>Total</span>
            <span>{money(orderTotal(lines, menu))}</span>
          </p>
          <p className="mt-5 text-lg">Muéstrale esta pantalla a quien te atiende para que tome tu pedido.</p>
        </article>
        <button type="button" onClick={onClose} className={`${secondaryButton} mt-6 w-full`}>
          Volver al pedido
        </button>
      </div>
    </Dialog>
  );
}
