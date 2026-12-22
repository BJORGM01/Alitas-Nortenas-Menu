import { useRef, useState } from "react";
import { comboContents, money, type ItemType, type Menu, type MenuItem } from "../../domain/menu";
import {
  availableSauces,
  emptyPortions,
  MAX_NOTES,
  toLine,
  validateLine,
  type LineDraft,
  type OrderLine,
  type PortionDraft,
  type Spice,
} from "../../domain/order";
import { Chile } from "./motifs";
import { ConfirmSauce, type AskProps } from "./SauceOfTheMonth";
import { CloseButton, Dialog, FoodPhoto, primaryButton, Stepper, type Photo } from "./ui";

type Props = AskProps & {
  menu: Menu;
  item: MenuItem;
  itemType: ItemType;
  editing?: OrderLine;
  photo?: Photo;
  onSave: (line: OrderLine) => void;
  onClose: () => void;
};

const MISSING: Record<string, string> = {
  protein: "Falta elegir alitas o boneless.",
  sauceId: "Falta elegir la salsa.",
  spice: "Falta elegir el nivel de picante.",
};
const SPICES: Spice[] = [1, 2, 3, 4, 5];

const option =
  "relative flex cursor-pointer rounded-md border border-control has-checked:border-salsa has-checked:bg-salsa has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ribbon";
const radio = "absolute inset-0 size-full cursor-pointer opacity-0";

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function ItemSheet({ menu, item, itemType, editing, phone, demoNote, photo, onSave, onClose }: Props) {
  const special = menu.sauceOfTheMonth.id;
  const [portions, setPortions] = useState<PortionDraft[]>(editing?.portions ?? emptyPortions(item));
  /** Orden que espera confirmar la salsa del mes. */
  const [asking, setAsking] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(portions.some((p) => p.sauceId === special));
  const [qty, setQty] = useState(editing?.qty ?? 1);
  const [notes, setNotes] = useState(editing?.notes ?? "");
  const [missing, setMissing] = useState<string[]>([]);
  const form = useRef<HTMLFormElement>(null);
  const sauces = availableSauces(menu);

  const choose = (index: number, change: PortionDraft) => {
    setPortions((all) => all.map((p, i) => (i === index ? { ...p, ...change } : p)));
    setMissing((all) => all.filter((key) => key !== `${index}.${Object.keys(change)[0]}`));
  };

  const chooseSauce = (index: number, sauceId: string) => {
    if (sauceId === special && !confirmed) setAsking(index);
    else choose(index, { sauceId });
  };

  const submit = () => {
    const draft: LineDraft = {
      lineId: editing?.lineId ?? newId(),
      itemType,
      itemId: item.id,
      qty,
      portions,
      notes,
    };
    const check = validateLine(draft, menu);
    if (check.ok) return onSave(toLine(draft));
    setMissing(check.missing);
    form.current?.querySelector<HTMLInputElement>(`input[name="${check.missing[0]}"]`)?.focus();
  };

  const group = (key: string, title: string, children: React.ReactNode, layout: string) => {
    const error = missing.includes(key);
    return (
      <fieldset aria-describedby={error ? `${key}-error` : undefined} className="mt-6">
        <legend className="text-lg font-bold">{title}</legend>
        {error && (
          <p id={`${key}-error`} className="mt-1 font-medium text-error">
            {MISSING[key.split(".")[1]]}
          </p>
        )}
        <div className={`mt-3 ${layout}`}>{children}</div>
      </fieldset>
    );
  };

  const description =
    "items" in item ? comboContents(item, menu.products).join(", ") : item.description;

  return (
    <Dialog label={item.name} onClose={onClose}>
      <form
        ref={form}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="relative">
          <FoodPhoto photo={photo} name={item.name} className="aspect-[4/3] w-full" />
          <div className="absolute top-3 right-3">
            <CloseButton onClick={onClose} />
          </div>
          <p className="absolute bottom-0 left-0 bg-ink px-2 py-1 text-sm">Imagen ilustrativa</p>
        </div>

        <div className="px-4 pt-5 pb-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-[40px] leading-none font-extrabold text-ribbon">{item.name}</h2>
            <p className="text-[22px] font-bold text-salsa">{money(item.price)}</p>
          </div>
          {description && <p className="mt-2 text-text-muted">{description}</p>}

          {portions.map((portion, i) => (
            <section key={i} aria-label={portions.length > 1 ? `Orden ${i + 1}` : undefined}>
              {portions.length > 1 && (
                <h3 className="mt-8 border-t border-line pt-6 font-display text-[28px] leading-none font-extrabold text-ribbon">
                  Orden {i + 1}
                </h3>
              )}
              {item.proteinChoice &&
                group(
                  `${i}.protein`,
                  "¿Alitas o boneless?",
                  (["alitas", "boneless"] as const).map((value) => (
                    <label key={value} className={`${option} min-h-12 items-center justify-center font-bold`}>
                      <input
                        type="radio"
                        className={radio}
                        name={`${i}.protein`}
                        checked={portion.protein === value}
                        onChange={() => choose(i, { protein: value })}
                      />
                      {value === "alitas" ? "Alitas" : "Boneless"}
                    </label>
                  )),
                  "grid grid-cols-2 gap-3",
                )}
              {group(
                `${i}.sauceId`,
                "Elige tu salsa",
                sauces.map((sauce) => (
                  <label key={sauce.id} className={`${option} group flex-col px-4 py-3`}>
                    <input
                      type="radio"
                      className={radio}
                      name={`${i}.sauceId`}
                      checked={portion.sauceId === sauce.id}
                      onChange={() => chooseSauce(i, sauce.id)}
                    />
                    <span className="font-bold">{sauce.name}</span>
                    <span className="text-text-muted group-has-checked:text-ink">{sauce.description}</span>
                  </label>
                )),
                "grid gap-2",
              )}
              {group(
                `${i}.spice`,
                "Nivel de picante",
                <>
                  {SPICES.map((level) => (
                    <label key={level} className={`${option} group min-h-18 flex-col items-center justify-center gap-1 text-[22px] leading-none font-bold`}>
                      <input
                        type="radio"
                        className={radio}
                        name={`${i}.spice`}
                        checked={portion.spice === level}
                        onChange={() => choose(i, { spice: level })}
                      />
                      <Chile level={level} />
                      {level}
                    </label>
                  ))}
                  <p className="col-span-5 text-text-muted">1 es el más suave y 5 el más picante.</p>
                </>,
                "grid grid-cols-5 gap-2",
              )}
            </section>
          ))}

          <label className="mt-6 block">
            <span className="text-lg font-bold">Notas (opcional)</span>
            <textarea
              value={notes}
              maxLength={MAX_NOTES}
              rows={2}
              aria-describedby="nota-ayuda"
              onChange={(e) => setNotes(e.target.value)}
              className="mt-2 block w-full rounded-md border border-control bg-ink px-3 py-2"
            />
          </label>
          <p id="nota-ayuda" className="mt-2 text-sm text-text-muted">
            Se guarda en este teléfono. No escribas aquí tu nombre ni tu dirección.
          </p>
        </div>

        <div className="sticky bottom-0 flex items-center gap-3 border-t border-line bg-ink-raised p-4">
          <Stepper value={qty} onChange={setQty} name={item.name} />
          <button type="submit" className={`${primaryButton} flex-1`}>
            {editing ? "Guardar" : "Agregar"} {money(item.price * qty)}
          </button>
        </div>
      </form>
      {asking !== null && (
        <ConfirmSauce
          phone={phone}
          demoNote={demoNote}
          onConfirm={() => {
            setConfirmed(true);
            choose(asking, { sauceId: special });
            setAsking(null);
          }}
          onClose={() => setAsking(null)}
        />
      )}
    </Dialog>
  );
}
