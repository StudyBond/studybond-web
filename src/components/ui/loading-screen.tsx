"use client";

import { Logo } from "@/components/ui/logo";

/* The full-page "Loading..." screen. Used by the app, sign-in and invite routes
   only (their loading.tsx). Never put a loading.tsx at src/app or in
   (marketing): it makes Next send this screen first and keep the public page
   hidden until the scripts run, for students and for crawlers. */
export default function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090b]">
      <div className="sb-enter flex flex-col items-center gap-4">
        <div className="animate-pulse">
          <Logo responsiveSize={{ mobile: "xl", tablet: "2xl", desktop: "3xl" }} priority />
        </div>
        <p className="text-xs font-medium text-white/25 tracking-wide">
          Loading...
        </p>
      </div>
    </main>
  );
}
