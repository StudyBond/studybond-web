"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils/cn";
import s from "./practice.module.css";

/**
 * A sheet from the bottom of the phone, or a box in the middle of a laptop.
 * It is a <dialog>, so the browser keeps the keyboard inside it, closes it
 * on Escape and gives the focus back.
 */
export function Sheet({ label, onClose, className, children }: {
  label: string;
  onClose: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={s.sheet}
      aria-label={label}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className={cn(s.sheetBody, className)}>{children}</div>
    </dialog>
  );
}
