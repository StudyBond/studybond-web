"use client";

import { useQuery } from "@tanstack/react-query";

import { sparkKeys } from "@/features/spark/keys";
import { getSparkPacks, getSparkStatus } from "@/lib/api/spark";

export function useSparkStatus() {
  return useQuery({ queryKey: sparkKeys.status, queryFn: getSparkStatus });
}

/** The packs are only asked for when they will be shown. */
export function useSparkPacks(enabled: boolean) {
  return useQuery({ queryKey: sparkKeys.packs, queryFn: getSparkPacks, enabled });
}
