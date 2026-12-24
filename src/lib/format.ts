const faNumber = new Intl.NumberFormat("fa-IR");

/** Number in Persian digits, e.g. 1234 → «۱٬۲۳۴». */
export function fa(n: number) {
  return faNumber.format(n);
}

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Number in Persian digits without grouping, for years and the like: 2011 → «۲۰۱۱». */
export function faDigits(value: number | string) {
  return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** Joins class names, skipping falsy values. */
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
