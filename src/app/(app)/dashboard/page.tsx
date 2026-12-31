import { NewYearFireworks } from "@/components/ui/new-year-fireworks";
import { HomePage } from "@/features/home/home-page";

/* The new Home (design canvas boards 16a-16p). The old dashboard components
   in features/dashboard stay in place, unused, until this has settled. */
export default function DashboardRoute() {
  return (
    <>
      <HomePage />
      <NewYearFireworks />
    </>
  );
}
