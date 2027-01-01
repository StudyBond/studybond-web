import { thousands } from "@/features/home/format";

import s from "./credits.module.css";

/** A price with its ₦ in Plus Jakarta Sans: Outfit and Satoshi don't have one. */
export function Naira({ amount }: { amount: number | string }) {
  return (
    <>
      <span className={s.naira}>₦</span>
      {typeof amount === "number" ? thousands(amount) : amount}
    </>
  );
}
