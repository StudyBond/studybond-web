import "@/features/exam-pages/exam-pages.css";
import "@/features/feature-pages/feature-pages.css";

/* Every /jamb page is drawn with the homepage's own pieces (.lp, see
   landing.css and exam-pages.css), full width like the homepage. Nothing
   on these pages links into UI material except where it names the UI
   Post-UTME as an example of a university screening. */
export default function JambLayout({ children }: { children: React.ReactNode }) {
  return <div className="lp">{children}</div>;
}
