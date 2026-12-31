/* The days the site is dressed for the New Year, in Nigerian time. */
export const NEW_YEAR_FIRST_DAY = "2027-01-01";
export const NEW_YEAR_LAST_DAY = "2027-01-03";

/** `day` is a Nigerian date, "2027-01-01". */
export function isNewYearDay(day: string): boolean {
  return day >= NEW_YEAR_FIRST_DAY && day <= NEW_YEAR_LAST_DAY;
}
