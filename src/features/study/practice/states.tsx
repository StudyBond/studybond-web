import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils/cn";
import s from "./practice.module.css";

export function Loading({ label }: { label: string }) {
  return (
    <div className={s.loading} role="status" aria-label={label}>
      <Loader2 className="animate-spin" aria-hidden="true" />
    </div>
  );
}

export function Problem({ title, text = "Check your connection, then try again.", onRetry }: {
  title: string;
  text?: string;
  onRetry?: () => void;
}) {
  return (
    <div className={cn(s.panel, s.problem)} role="alert">
      <h2>{title}</h2>
      <p>{text}</p>
      {onRetry ? <button type="button" className={cn(s.btn, s.quiet)} onClick={onRetry}>Try again</button> : null}
    </div>
  );
}
