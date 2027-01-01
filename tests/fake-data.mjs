/* Made-up students and credits for the tests. */

export function homeData({ plan = {}, nextUp = "WEAKEST", date = "2026-12-30", board = {}, challenge = "OPEN" } = {}) {
  return {
    serverNow: `${date}T09:00:00.000Z`,
    clock: { date, hour: 10, dayEndsAt: `${date}T23:00:00.000Z`, rescueFrom: `${date}T20:00:00.000Z`, nextChangeAt: `${date}T20:00:00.000Z` },
    student: { fullName: "Test Student", firstName: "Test", weeklySp: 120 },
    board: { code: "JAMB", name: "JAMB", examName: "UTME", maxSubjects: 4, ...board },
    plan: {
      isPremium: false, endsAt: null, daysLeft: null, endingSoon: false, endedAt: null,
      priceNaira: 4000, durationMonths: 6, freeSubjectsTotal: 4, freeSubjectsLeft: 2, ...plan,
    },
    streak: { count: 3, longest: 9, status: "ACTIVE", studiedToday: true, freezes: 0, freezeMissedDate: null, rescue: false },
    broken: null,
    nextUp: { kind: nextUp, weakest: null },
    challenge: { state: challenge, examId: null, right: null, total: null, spEarned: null, subjects: [] },
    report: { waecGrades: true, subjects: [], emptySubjects: [], remark: null },
    examDate: { year: 2027, startsOn: null, endsOn: null, note: null },
    recentPapers: [],
    month: { month: date.slice(0, 7), today: date, studied: [], frozen: [], hasEarlier: false, hasLater: false },
    vault: { saved: 0 },
  };
}

export const PLANS = {
  free: {},
  soon: { isPremium: true, endsAt: "2027-01-02T12:00:00.000Z", daysLeft: 3, endingSoon: true, freeSubjectsLeft: null },
  ended: { endedAt: "2026-12-29T12:00:00.000Z" },
  active: { isPremium: true, endsAt: "2027-04-21T12:00:00.000Z", daysLeft: 112, freeSubjectsLeft: null },
};

export function sparkStatus({ total = 5, isPremium = false, packsOnSale = true } = {}) {
  return {
    board: "JAMB", isPremium, packsOnSale,
    credits: { dailyLeft: total, dailyAllowance: 5, bought: 0, total, extraUsedToday: 0, dailyResetsAt: "2026-12-30T23:00:00.000Z", offTopicFreeLeft: 0 },
    rules: { longChatFrom: 10, chatFullAt: 20 },
  };
}

export const PACKS = {
  onSale: true,
  bought: 0,
  packs: [
    { id: 2, credits: 60, priceNaira: 500, pricePerCredit: 8.33, bestValue: false },
    { id: 1, credits: 20, priceNaira: 200, pricePerCredit: 10, bestValue: false },
    { id: 3, credits: 150, priceNaira: 1000, pricePerCredit: 6.67, bestValue: true },
  ],
};
