import { apiClient } from "@/lib/api/client";
import type { SuccessEnvelope } from "@/lib/api/types";

/* Written by hand, only what the credits page uses. */

export type SparkStatus = {
  board: string;
  isPremium: boolean;
  packsOnSale: boolean;
  credits: {
    dailyLeft: number;
    dailyAllowance: number;
    bought: number;
    total: number;
    extraUsedToday: number;
    dailyResetsAt: string;
    offTopicFreeLeft: number;
  };
  rules: { longChatFrom: number; chatFullAt: number };
};

export type SparkPack = {
  id: number;
  credits: number;
  priceNaira: number;
  pricePerCredit: number;
  bestValue: boolean;
};

export type SparkPackList = { onSale: boolean; packs: SparkPack[]; bought: number };

export type SparkPackCheckout = {
  reference: string;
  checkoutUrl: string;
  accessCode: string;
  amountNaira: number;
  credits: number;
};

export type SparkPackVerify = {
  added: boolean;
  status: "PENDING" | "SUCCESS" | "FAILED" | "ABANDONED" | "REVERSED" | "HELD";
  message: string;
  bought: number;
};

export async function getSparkStatus() {
  return (await apiClient<SuccessEnvelope<SparkStatus>>("/api/spark/status")).data;
}

export async function getSparkPacks() {
  return (await apiClient<SuccessEnvelope<SparkPackList>>("/api/spark/packs")).data;
}

export async function openSparkPackCheckout(packId: number) {
  const response = await apiClient<SuccessEnvelope<SparkPackCheckout>>("/api/spark/packs/checkout", {
    method: "POST",
    headers: { "Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ packId }),
  });
  return response.data;
}

export async function verifySparkPack(reference: string) {
  const response = await apiClient<SuccessEnvelope<SparkPackVerify>>("/api/spark/packs/verify", {
    method: "POST",
    body: JSON.stringify({ reference }),
  });
  return response.data;
}
