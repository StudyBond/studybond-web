import type { Metadata } from "next";
import { Suspense } from "react";

import { CreditsPage } from "@/features/spark/components/credits-page";

/* Paystack sends students back to this address, which is fixed on the server. */
export const metadata: Metadata = {
  title: { absolute: "Spark credits | StudyBond" },
};

export default function SparkCreditsRoute() {
  return (
    <Suspense>
      <CreditsPage />
    </Suspense>
  );
}
