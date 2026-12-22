import { useEffect, useState } from "react";
import { comboContents, comboSavings, money, type ItemType, type Menu } from "../../domain/menu";
import { FoodPhoto, type Photo } from "./ui";

type Props = {
  menu: Menu;
  photos: Record<string, Photo>;
  onPick: (itemType: ItemType, itemId: string) => void;
};

const Star = () => (
  <>
    <svg viewBox="0 0 20 20" width="16" height="16" className="inline-block shrink-0 text-salsa" aria-hidden="true">
      <path fill="currentColor" d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8z" />
    </svg>
    <span className="sr-only">Favorito de la casa. </span>
  </>
);

const heading = "font-display text-[40px] leading-none font-extrabold text-ribbon";

export function MenuList({ menu, photos, onPick }: Props) {
  const [active, setActive] = useState("");

  // Marca en la barra la categoría que se está viendo.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-25% 0px -70% 0px" },
    );
    menu.categories.forEach((c) => {
      const section = document.getElementById(c.id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [menu]);

  return (
    <>
      <nav aria-label="Categorías" className="sticky top-0 z-10 border-b border-line bg-ink">
        <ul className="flex justify-between overflow-x-auto px-1.5 sm:justify-start sm:gap-2">
          {menu.categories.map((c) => (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                aria-current={active === c.id ? "location" : undefined}
                className="flex min-h-12 items-center border-b-3 border-transparent px-2 font-medium whitespace-nowrap hover:text-salsa aria-[current]:border-salsa aria-[current]:font-bold"
              >
                {c.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="px-4 pb-16 lg:px-0 lg:pb-0">
        {menu.categories.map((category) => {
          const products = menu.products.filter((p) => p.category === category.id);
          return (
            <section key={category.id} id={category.id} aria-labelledby={`t-${category.id}`} className="scroll-mt-16 pt-12">
              <h2 id={`t-${category.id}`} className={heading}>
                {category.name}
              </h2>

              {category.id === "combos" && (
                <ul className="mt-6 grid gap-6 md:grid-cols-2">
                  {[...menu.combos].reverse().map((combo) => (
                    <li key={combo.id}>
                      <button
                        type="button"
                        onClick={() => onPick("combo", combo.id)}
                        className="group flex h-full w-full flex-col overflow-hidden rounded-[10px] bg-ink-raised text-left"
                      >
                        <FoodPhoto photo={photos[combo.image]} name={combo.name} className="aspect-[4/3] w-full" />
                        <span className="flex flex-1 flex-col p-4">
                          <span className="flex items-baseline justify-between gap-3">
                            <span className="font-display text-[28px] leading-tight font-extrabold text-ribbon group-hover:text-salsa">
                              {combo.name}
                            </span>
                            <span className="text-[22px] font-bold text-salsa">{money(combo.price)}</span>
                          </span>
                          <span className="mt-1 text-text-muted">
                            {comboContents(combo, menu.products).join(", ")}
                          </span>
                          <span className="mt-3 font-bold text-celery">
                            Ahorras {money(comboSavings(combo, menu.products))}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {category.id === "bebidas" && (
                <ul className="mt-4 grid md:grid-cols-2 md:gap-x-8">
                  {products.map((p) => (
                    <li key={p.id} className="border-b border-line">
                      <button type="button" onClick={() => onPick("product", p.id)} className="group flex w-full items-center gap-4 py-3 text-left">
                        <FoodPhoto photo={photos[p.image]} name={p.name} className="size-18 rounded-md" />
                        <span className="flex-1">
                          <span className="text-lg font-bold group-hover:text-salsa">
                            {p.starred && <Star />} {p.name}
                          </span>
                          {p.description && <span className="block text-text-muted">{p.description}</span>}
                        </span>
                        <span className="text-lg font-bold text-salsa">{money(p.price)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {category.id !== "combos" && category.id !== "bebidas" && (
                <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
                  {products.map((p) => (
                    <li key={p.id}>
                      <button type="button" onClick={() => onPick("product", p.id)} className="group block w-full text-left">
                        <FoodPhoto photo={photos[p.image]} name={p.name} className="aspect-square w-full rounded-[10px]" />
                        <span className="mt-3 block text-lg leading-tight font-bold group-hover:text-salsa">
                          {p.starred && <Star />} {p.name}
                        </span>
                        {p.description && <span className="mt-1 block text-text-muted">{p.description}</span>}
                        <span className="mt-1 block text-lg font-bold text-salsa">{money(p.price)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
