import { monthName } from "../../domain/hours";
import type { Menu } from "../../domain/menu";
import { FoodPhoto, primaryButton, type Photo } from "./ui";

type Props = { sauce: Menu["sauceOfTheMonth"]; photo?: Photo; onOrder: () => void };

export function SauceOfTheMonth({ sauce, photo, onOrder }: Props) {
  return (
    <section aria-labelledby="salsa-del-mes" className="mx-auto max-w-6xl md:grid md:grid-cols-2 md:items-center md:gap-10 md:px-4 md:py-12">
      <FoodPhoto photo={photo} name={sauce.name} className="aspect-[4/3] w-full md:rounded-[10px]" />
      <div className="px-4 pt-6 pb-10 md:p-0">
        <h2 id="salsa-del-mes" className="font-display text-[40px] leading-none font-extrabold text-ribbon">
          {sauce.name}
        </h2>
        <p className="mt-3 text-lg">
          Es la salsa de {monthName(sauce.month)}. {sauce.description}.
        </p>
        <button type="button" onClick={onOrder} className={`${primaryButton} mt-5`}>
          Pedir alitas con esta salsa
        </button>
      </div>
    </section>
  );
}
