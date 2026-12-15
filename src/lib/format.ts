const faNumber = new Intl.NumberFormat("fa-IR");

/** Number in Persian digits, e.g. 1234 → «۱٬۲۳۴». */
export function fa(n: number) {
  return faNumber.format(n);
}

/** Joins class names, skipping falsy values. */
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
