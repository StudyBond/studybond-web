import type { Metadata } from "next";

import { PayPage } from "@/features/pay/components/pay-page";

/* The mobile app tells students to come to this address. */
export const metadata: Metadata = {
  title: { absolute: "Premium and Spark credits | StudyBond" },
};

export default function PayRoute() {
  return <PayPage />;
}
