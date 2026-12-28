"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  Bookmark,
  ChevronDown,
  Clock,
  GraduationCap,
  Home,
  ListOrdered,
  Settings,
  Swords,
  User,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { ChristmasCap } from "@/components/ui/christmas-cap";
import { LogoLockup } from "@/components/ui/logo";
import { PageTransition } from "@/components/ui/page-transition";
import { Avatar } from "@/features/avatar/components/avatar";
import { useMyAvatar } from "@/features/avatar/hooks/use-my-avatar";
import { BoardSheet } from "@/features/home/board-sheet";
import { ChannelPrompt } from "@/features/home/channel-sheet";
import { boardLabel, shortName } from "@/features/home/format";
import { SignupSourceCard } from "@/features/home/signup-source-card";
import { useExamProfile } from "@/features/institution/hooks/use-exam-profile";
import { NewDeviceAsk } from "@/features/notifications/asks";
import { NotificationBell } from "@/features/notifications/bell";
import { getDuelHome } from "@/lib/api/duel";
import { getSubscriptionStatus } from "@/lib/api/subscriptions";
import type { SubscriptionStatus, UserProfile } from "@/lib/api/types";
import { cn } from "@/lib/utils/cn";

import s from "./learner-shell.module.css";

/* The app shell from the dashboard canvas: on a laptop the 232px sidebar
   (16e: logo, board switcher, Study and Compete, the name box that opens
   settings), with no top bar; on a phone the 5-tab bar (16a). The bell sits
   in the sidebar logo row and opens the notifications panel; on a phone it
   is in the Home top bar. */

function isRouteActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(href + "/");
}

type NavItem = { label: string; href: string; icon: typeof Home; match?: string[] };

const STUDY_MODE = "/dashboard/study";

const studyNav: NavItem[] = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Practice", href: "/dashboard/practice", icon: BookOpen },
  { label: "Study mode", href: STUDY_MODE, icon: GraduationCap },
  { label: "Past papers", href: "/dashboard/history", icon: Clock },
  { label: "Study vault", href: "/dashboard/bookmarks", icon: Bookmark },
];

const competeNav: NavItem[] = [
  { label: "Duel", href: "/dashboard/duel", icon: Swords },
  { label: "League", href: "/dashboard/leaderboard", icon: ListOrdered },
];

/** Phone tabs: Home / Practice / Duel / Board / Me. Settings and the vault are reached from Me. */
const bottomTabs: NavItem[] = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Practice", href: "/dashboard/practice", icon: BookOpen },
  { label: "Duel", href: "/dashboard/duel", icon: Swords },
  { label: "League", href: "/dashboard/leaderboard", icon: ListOrdered },
  { label: "Me", href: "/dashboard/me", icon: User, match: ["/dashboard/me", "/dashboard/settings", "/dashboard/streak"] },
];

/* Phone top bar title for pages outside the redesign: a plain page title,
   no logo strip. Longest prefix wins. Settings pages
   pass their own bar (back to Me + the section name). */
const PAGE_TITLES: Array<[string, string]> = [
  ["/dashboard/settings/avatar", "Your avatar"],
  ["/dashboard/practice", "Practice"],
  ["/dashboard/duel", "Duel"],
  ["/dashboard/leaderboard", "League"],
  ["/dashboard/history", "Past papers"],
  ["/dashboard/study", "Study mode"],
  ["/dashboard/bookmarks", "Study vault"],
  ["/dashboard/word-book", "Word book"],
  ["/dashboard/notifications", "Notifications"],
];

function pageTitle(pathname: string): string {
  const hit = PAGE_TITLES.find(([prefix]) => isRouteActive(pathname, prefix));
  return hit ? hit[1] : "StudyBond";
}

function isActive(pathname: string, item: NavItem) {
  return (item.match ?? [item.href]).some((href) => isRouteActive(pathname, href));
}

type LearnerShellProps = {
  children: React.ReactNode;
  isPremium?: boolean;
  /** Older pages still pass this; the shell reads the plan itself now. */
  subscriptionData?: SubscriptionStatus;
  profile?: UserProfile;
  /** Replaces the phone top strip. Home passes its own (board switcher,
   *  streak count, avatar); Me and the streak page pass their titles. */
  mobileTopBar?: React.ReactNode;
  /** The plan line under the name, when the page knows it better (Home). */
  planText?: string;
  /** Phones: no top strip, tab bar or page padding. The page brings its own
   *  way back (a study note). Laptops keep the sidebar. */
  fullScreenOnPhone?: boolean;
};

export function LearnerShell({
  children,
  isPremium = false,
  profile,
  mobileTopBar,
  planText,
  fullScreenOnPhone = false,
}: Readonly<LearnerShellProps>) {
  const pathname = usePathname();
  const avatar = useMyAvatar();
  const examProfile = useExamProfile();
  const [boardsOpen, setBoardsOpen] = useState(false);
  /* Study mode is switched on per board; hidden until we know it is on. */
  const studyLinks = studyNav.filter((item) => item.href !== STUDY_MODE || examProfile.data?.studyModeEnabled);

  const subscription = useQuery({
    queryKey: ["dashboard", "subscription-status"],
    queryFn: getSubscriptionStatus,
    enabled: isPremium && !planText,
    staleTime: 5 * 60_000,
  });
  /* The blue count on Duel: challenges waiting for you. Read now and then,
     not polled, so every page doesn't keep asking. */
  const duel = useQuery({
    queryKey: ["shell", "duel-waiting"],
    queryFn: getDuelHome,
    staleTime: 2 * 60_000,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const waiting = duel.data?.incomingChallenges.length ?? 0;

  const days = subscription.data?.currentSubscription?.daysRemaining;
  const plan = planText ?? (isPremium ? (days !== undefined ? `Premium · ${days} day${days === 1 ? "" : "s"} left` : "Premium") : "Free plan");
  const board = examProfile.data
    ? boardLabel({ code: examProfile.data.institution.code, examName: examProfile.data.trackName ?? "" })
    : "Your board";

  return (
    <div
      className="relative min-h-screen bg-[var(--sb-bg)]"
      style={{ "--sb-sidebar-width": "232px", "--sb-topbar-height": "0px" } as React.CSSProperties}
    >
      {/* Laptop sidebar (16e) */}
      <aside className={cn("sb-ui", s.side)} aria-label="StudyBond">
        <div className={s.logoRow}>
          <Link href={"/dashboard" as Route} aria-label="StudyBond home"><LogoLockup size="sm" /></Link>
          <NotificationBell />
        </div>
        <button type="button" className={s.board} onClick={() => setBoardsOpen(true)}>
          <span>{board}</span>
          <ChevronDown aria-hidden="true" />
        </button>
        <nav className={s.grp} aria-label="Study">
          <small>Study</small>
          {studyLinks.map((item) => (
            <SideLink key={item.href} item={item} active={isActive(pathname, item)} />
          ))}
        </nav>
        <nav className={s.grp} aria-label="Compete">
          <small>Compete</small>
          {competeNav.map((item) => (
            <SideLink key={item.href} item={item} active={isActive(pathname, item)} count={item.href === "/dashboard/duel" ? waiting : 0} />
          ))}
        </nav>
        <Link href={"/dashboard/me" as Route} className={s.me} aria-label="Me: your profile and settings">
          <span className={cn(s.ring, !isPremium && s.ringFree)}>
            <Avatar look={avatar.data?.avatar ?? null} size={34} />
          </span>
          <span className={s.meText}>
            <b>{shortName(profile?.fullName) || " "}</b>
            <span className={cn(s.pl, !isPremium && s.plFree)}>{plan}</span>
          </span>
          <Settings className={s.gear} aria-hidden="true" />
        </Link>
      </aside>

      {/* Phone top strip: the page's own bar, or a plain page title */}
      <div className={cn(s.strip, fullScreenOnPhone && s.stripOff)}>
        {mobileTopBar ? (
          <div className="flex h-14 items-center px-3.5">{mobileTopBar}</div>
        ) : (
          <div className={cn("sb-ui", s.titleBar)}>
            <h1>{pageTitle(pathname)}</h1>
          </div>
        )}
      </div>

      {/* Phone tab bar (16a) */}
      <nav className={cn("sb-ui", s.tabs, fullScreenOnPhone && s.tabsOff)} aria-label="Main">
        {bottomTabs.map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item);
          return (
            <Link key={item.href} href={item.href as Route} className={cn(s.tab, active && s.tabOn)} aria-current={active ? "page" : undefined}>
              <span style={{ position: "relative", display: "grid" }}>
                <Icon strokeWidth={1.9} aria-hidden="true" />
                {item.href === "/dashboard" ? <ChristmasCap on="home" /> : null}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <main className="min-w-0 w-full md:pl-[232px]">
        <div className={cn("mx-auto max-w-5xl md:px-8 md:pb-10 md:pt-7", !fullScreenOnPhone && "px-4 pb-24 pt-[60px] sm:px-5")}>
          <PageTransition key={pathname}>{children}</PageTransition>
        </div>
      </main>

      {/* New students, once, on Home: "How did you hear about StudyBond?" */}
      <SignupSourceCard />

      {/* The board's WhatsApp channel, asked once per board (links set in admin). */}
      <ChannelPrompt />

      {/* "Get alerts on this phone too?" when alerts are on on another device. */}
      <NewDeviceAsk userId={profile?.id ?? null} isPremium={isPremium} />

      {boardsOpen ? (
        <BoardSheet currentCode={examProfile.data?.institution.code ?? null} onClose={() => setBoardsOpen(false)} />
      ) : null}
    </div>
  );
}

function SideLink({ item, active, count = 0 }: { item: NavItem; active: boolean; count?: number }) {
  const Icon = item.icon;
  return (
    <Link href={item.href as Route} className={cn(s.nav, active && s.navOn)} aria-current={active ? "page" : undefined}>
      <Icon strokeWidth={1.9} aria-hidden="true" />
      {item.label}
      {count > 0 ? <span className={s.ct}>{count}</span> : null}
    </Link>
  );
}
