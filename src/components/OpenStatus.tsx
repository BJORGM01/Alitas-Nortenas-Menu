import { useEffect, useState } from "react";
import { formatNextOpening, formatTime, getOpenStatus, type Hours } from "../domain/hours";

/** Se calcula en el teléfono porque la página se genera antes de abrirse. */
export default function OpenStatus({ hours }: { hours: Hours }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = setInterval(update, 30_000);
    return () => clearInterval(timer);
  }, []);

  if (!now) return <p className="min-h-6">&nbsp;</p>;
  const { open, nextOpening } = getOpenStatus(now, hours);
  return (
    <p className="min-h-6" data-testid="status">
      <strong className={open ? "text-celery" : "text-ribbon"}>{open ? "Abierto" : "Cerrado"}</strong>
      <span className="text-text-muted">
        {open ? `, cierra a las ${formatTime(hours.close)}` : `, abre ${formatNextOpening(now, nextOpening)}`}
      </span>
    </p>
  );
}
