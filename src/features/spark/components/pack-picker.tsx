import type { SparkPack } from "@/lib/api/spark";
import { thousands } from "@/features/home/format";
import { cn } from "@/lib/utils/cn";

import { creditsText, perCredit } from "../lib/packs";
import { Naira } from "./naira";
import s from "./credits.module.css";

/** The packs, drawn like phone recharge cards. */
export function PackPicker({
  packs,
  chosenId,
  onChoose,
  locked,
}: {
  packs: SparkPack[];
  chosenId: number;
  onChoose: (id: number) => void;
  locked: boolean;
}) {
  return (
    <fieldset className={s.packs} disabled={locked}>
      <legend className={s.srOnly}>Choose a pack</legend>
      {packs.map((pack) => (
        <label key={pack.id} className={cn(s.pack, pack.id === chosenId && s.packOn)}>
          <input
            type="radio"
            name="spark-pack"
            className={s.radio}
            value={pack.id}
            checked={pack.id === chosenId}
            onChange={() => onChoose(pack.id)}
            aria-label={`${creditsText(pack.credits)} for ₦${thousands(pack.priceNaira)}, ₦${perCredit(pack.pricePerCredit)} a credit${pack.bestValue ? ", best value" : ""}`}
          />
          <span className={s.packTop}>
            <span>StudyBond · Spark credits</span>
            {pack.bestValue ? <span className={s.best}>Best value</span> : null}
          </span>
          <span className={s.packPrice}>
            <b><Naira amount={pack.priceNaira} /></b>
            <small><Naira amount={perCredit(pack.pricePerCredit)} /> a credit</small>
          </span>
          <span className={s.scratch}>
            <b>{thousands(pack.credits)}</b>
            <small>CREDITS</small>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
