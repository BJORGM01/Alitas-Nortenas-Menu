import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { AppMode } from "../../config/mode";
import { currentMonth, type Hours } from "../../domain/hours";
import { findItem, money, type ItemType, type Menu } from "../../domain/menu";
import type { Customer } from "../../domain/message";
import {
  addLine,
  orderCount,
  orderTotal,
  restoreOrder,
  serializeOrder,
  type OrderLine,
} from "../../domain/order";
import { ItemSheet } from "./ItemSheet";
import { MenuList } from "./MenuList";
import { OrderContent, OrderSheet, Ticket } from "./OrderPanels";
import { SauceOfTheMonth } from "./SauceOfTheMonth";
import { textButton, type Photo } from "./ui";

const ORDER_KEY = "an-order";
/** Solo sirve para avisar que cambió un precio; el total siempre sale del menú. */
const TOTAL_KEY = "an-total";

type View =
  | { name: "menu" }
  | { name: "item"; itemType: ItemType; itemId: string; lineId?: string; sauceId?: string }
  | { name: "order" }
  | { name: "ticket"; time: string };

type Props = {
  menu: Menu;
  photos: Record<string, Photo>;
  mode: AppMode;
  phone: string | null;
  hours: Hours;
  /** Valor inicial del HTML; el mes real se revisa al abrir la app. */
  sauceAtBuild: boolean;
};

/** El almacenamiento puede estar bloqueado; en ese caso el pedido vive solo en memoria. */
const storage = {
  get(key: string) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Sin almacenamiento: no se interrumpe el pedido.
    }
  },
};

const WIDE = "(min-width: 1024px)";
const watchWidth = (notify: () => void) => {
  const query = matchMedia(WIDE);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

export default function OrderApp({ menu, photos, mode, phone, hours, sauceAtBuild }: Props) {
  const [showSauce, setShowSauce] = useState(sauceAtBuild);
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [status, setStatus] = useState("");
  const [customer, setCustomer] = useState<Customer>({ name: "", address: "", reference: "" });
  const [view, setView] = useState<View>({ name: "menu" });
  const wide = useSyncExternalStore(watchWidth, () => matchMedia(WIDE).matches, () => false);
  const leaving = useRef(false);

  useEffect(() => {
    const restored = restoreOrder(storage.get(ORDER_KEY), menu, new Date());
    const before = Number(storage.get(TOTAL_KEY));
    const changed = before > 0 && before !== orderTotal(restored.lines, menu);
    // El HTML llega sin pedido; se recupera después para que coincida con el servidor.
    setLines(restored.lines);
    if (restored.removed) setNotice("Quitamos de tu pedido algo que ya no está disponible.");
    else if (changed && restored.lines.length) setNotice("Cambió un precio. Tu total ya está actualizado.");
    setShowSauce(menu.sauceOfTheMonth.month === currentMonth(new Date()));
    setReady(true);

    // El botón "atrás" del teléfono cierra la ventana abierta en vez de salir del menú.
    history.replaceState(null, "");
    const onPop = (e: PopStateEvent) => {
      leaving.current = false;
      setView((e.state?.view as View | undefined) ?? { name: "menu" });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [menu]);

  useEffect(() => {
    if (!ready) return;
    storage.set(ORDER_KEY, serializeOrder(lines));
    storage.set(TOTAL_KEY, String(orderTotal(lines, menu)));
  }, [lines, menu, ready]);

  const go = (next: View) => {
    history.pushState({ view: next }, "");
    setView(next);
  };
  const back = () => {
    if (leaving.current) return;
    leaving.current = true;
    history.back();
  };

  const count = orderCount(lines);
  const current = view.name === "item" ? findItem(menu, view.itemType, view.itemId) : undefined;
  const editing = view.name === "item" ? lines.find((l) => l.lineId === view.lineId) : undefined;

  const save = (line: OrderLine) => {
    setLines((all) =>
      editing ? all.map((l) => (l.lineId === line.lineId ? line : l)) : addLine(all, line),
    );
    setStatus(editing ? "Pedido actualizado" : `Agregado a tu pedido: ${current?.name}`);
    back();
  };

  const orderProps = {
    menu,
    mode,
    phone,
    hours,
    lines,
    customer,
    onCustomer: setCustomer,
    onQty: (lineId: string, qty: number) =>
      setLines((all) => all.map((l) => (l.lineId === lineId ? { ...l, qty } : l))),
    onRemove: (lineId: string) => setLines((all) => all.filter((l) => l.lineId !== lineId)),
    onEdit: (l: OrderLine) => go({ name: "item", itemType: l.itemType, itemId: l.itemId, lineId: l.lineId }),
    onTicket: () =>
      go({
        name: "ticket",
        time: new Date().toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" }),
      }),
  };

  return (
    <div data-ready={ready}>
      {notice && (
        <div role="status" className="mx-4 mb-4 flex items-center justify-between gap-3 rounded-md border border-ribbon p-3">
          <p>{notice}</p>
          <button type="button" className={textButton} onClick={() => setNotice("")}>
            Entendido
          </button>
        </div>
      )}
      <p role="status" className="sr-only">
        {status}
      </p>

      {showSauce && (
        <SauceOfTheMonth
          sauce={menu.sauceOfTheMonth}
          photo={photos[menu.sauceOfTheMonth.image]}
          onOrder={() =>
            go({ name: "item", itemType: "product", itemId: "alitas", sauceId: menu.sauceOfTheMonth.id })
          }
        />
      )}

      <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:gap-6 lg:px-4 lg:pb-16">
        <div>
          <MenuList menu={menu} photos={photos} onPick={(itemType, itemId) => go({ name: "item", itemType, itemId })} />
        </div>
        {wide && (
          <aside aria-label="Mi pedido" className="sticky top-4 max-h-[calc(100dvh-2rem)] self-start overflow-y-auto bg-ink-raised">
            <OrderContent {...orderProps} />
          </aside>
        )}
      </div>

      {!wide && count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ink p-3">
          <button
            type="button"
            onClick={() => go({ name: "order" })}
            className="mx-auto flex min-h-14 w-full max-w-xl items-center justify-between rounded-md bg-salsa px-5 text-lg font-bold text-ink hover:bg-[#ff8638]"
          >
            <span>Ver mi pedido ({count})</span>
            <span key={orderTotal(lines, menu)} className="bump">{money(orderTotal(lines, menu))}</span>
          </button>
        </div>
      )}

      {view.name === "item" && current && (
        <ItemSheet
          key={`${view.itemId}-${view.lineId ?? ""}`}
          menu={menu}
          item={current}
          itemType={view.itemType}
          editing={editing}
          sauceId={view.sauceId}
          photo={photos[current.image]}
          onSave={save}
          onClose={back}
        />
      )}
      {view.name === "order" && !wide && <OrderSheet {...orderProps} onClose={back} />}
      {view.name === "ticket" && <Ticket menu={menu} mode={mode} lines={lines} time={view.time} onClose={back} />}
    </div>
  );
}
