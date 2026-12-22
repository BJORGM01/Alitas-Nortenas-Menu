/** Colores de los chiles del menú impreso, del más suave al más picante. */
const CHILE = ["#a3d912", "#f2c318", "#f08c1a", "#e03a22", "#b3202a"];

export function Chile({ level }: { level: number }) {
  return (
    <svg viewBox="0 0 24 36" width="16" height="24" aria-hidden="true" style={{ color: CHILE[level - 1] }} className="group-has-checked:text-ink!">
      <path d="M15 8c4 7 1 19-11 27 5-8 4-13 4-19 0-6 5-9 7-8z" fill="currentColor" />
      <path d="M13 9c0-4 2-6 6-7" fill="none" stroke="#7f9a3a" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** Herradura grabada, como las del fondo de su menú. Solo decora. */
export function Horseshoe({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 120 128" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M20 122C4 94 4 62 14 40 23 17 41 6 60 6s37 11 46 34c10 22 10 54-6 82l-22-5c11-24 13-47 6-65-5-13-14-19-24-19s-19 6-24 19c-7 18-5 41 6 65z" />
      <path d="M28 113C16 88 15 63 23 44c8-18 22-27 37-27s29 9 37 27c8 19 7 44-5 69" strokeDasharray="7 4" />
      <path d="M20 80l6-1M18 66l7 0M20 51l7 3M28 37l5 5M41 26l3 6M100 80l-6-1M102 66l-7 0M100 51l-7 3M92 37l-5 5M79 26l-3 6" strokeWidth="4" />
    </svg>
  );
}
