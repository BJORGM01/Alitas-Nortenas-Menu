const TIME_ZONE = "America/Mexico_City";
const DAY_MS = 86_400_000;

export type Hours = {
  /** 0 = domingo ... 6 = sábado */
  days: number[];
  open: string;
  close: string;
};

/** La hora de Fresnillo expresada como si fuera UTC, para leerla con getUTC*. */
function localClock(now: Date): Date {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: TIME_ZONE,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })
      .formatToParts(now)
      .map((p) => [p.type, Number(p.value)]),
  );
  return new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second),
  );
}

const minutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export function getOpenStatus(now: Date, hours: Hours): { open: boolean; nextOpening: Date } {
  const local = localClock(now);
  const offset = local.getTime() - Math.floor(now.getTime() / 1000) * 1000;
  const minuteOfDay = local.getUTCHours() * 60 + local.getUTCMinutes();
  const open =
    hours.days.includes(local.getUTCDay()) &&
    minuteOfDay >= minutes(hours.open) &&
    minuteOfDay < minutes(hours.close);

  const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  for (let day = 0; day <= 7; day++) {
    const candidate = midnight + day * DAY_MS + minutes(hours.open) * 60_000;
    if (candidate > local.getTime() && hours.days.includes(new Date(candidate).getUTCDay())) {
      return { open, nextOpening: new Date(candidate - offset) };
    }
  }
  throw new Error("El horario no tiene días de apertura");
}

const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

/** "19:00" pasa a "7:00 p.m." */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "a.m." : "p.m."}`;
}

/** Por ejemplo "hoy a las 7:00 p.m." o "el jueves a las 7:00 p.m." */
export function formatNextOpening(now: Date, next: Date): string {
  const from = localClock(now);
  const to = localClock(next);
  const midnight = (d: Date) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const days = (midnight(to) - midnight(from)) / DAY_MS;
  const day = days === 0 ? "hoy" : days === 1 ? "mañana" : `el ${DAYS[to.getUTCDay()]}`;
  return `${day} a las ${formatTime(`${to.getUTCHours()}:${to.getUTCMinutes()}`)}`;
}

/** Días y horas en texto, por ejemplo "Todos los días menos miércoles". */
export function describeHours(hours: Hours): { days: string; time: string } {
  const closed = DAYS.filter((_, i) => !hours.days.includes(i));
  return {
    days: closed.length ? `Todos los días menos ${closed.join(" y ")}` : "Todos los días",
    time: `De ${formatTime(hours.open)} a ${formatTime(hours.close)}`,
  };
}

/** "2026-12" pasa a "diciembre". */
export function monthName(month: string): string {
  return new Intl.DateTimeFormat("es-MX", { month: "long", timeZone: "UTC" }).format(
    new Date(`${month}-01T00:00:00Z`),
  );
}

/** Mes local en formato AAAA-MM. */
export function currentMonth(now: Date): string {
  return localClock(now).toISOString().slice(0, 7);
}
