import type { Metadata } from "next";
import { Suspense } from "react";

import { AccountDeleted } from "@/features/auth/components/account-deleted";

export const metadata: Metadata = { title: "Account set to be deleted" };

export default function AccountDeletedPage() {
  return (
    <Suspense>
      <AccountDeleted />
    </Suspense>
  );
}
