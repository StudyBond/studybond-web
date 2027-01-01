/* The credit payment this tab is still waiting on, so a reload can go on
   checking it. */

const KEY = "studybond:spark-payment";

export type UnfinishedPayment = {
  reference: string;
  /** Paystack told us it was paid. False when the checkout was only opened. */
  paid: boolean;
};

export function isPackReference(value: unknown): value is string {
  return typeof value === "string" && value.length <= 120 && /^SBSPK-[A-Za-z0-9._-]+$/.test(value);
}

export function rememberPayment(payment: UnfinishedPayment) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(payment));
  } catch {
    /* Storage is blocked: the server still adds the credits by itself. */
  }
}

export function rememberedPayment(): UnfinishedPayment | null {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null") as Partial<UnfinishedPayment> | null;
    return saved && isPackReference(saved.reference) ? { reference: saved.reference, paid: saved.paid === true } : null;
  } catch {
    return null;
  }
}

/** Forgets the payment, or only this one when a reference is given. */
export function forgetPayment(reference?: string) {
  try {
    if (reference && rememberedPayment()?.reference !== reference) return;
    window.sessionStorage.removeItem(KEY);
  } catch {
    /* Nothing was saved. */
  }
}
