import "@/features/exam-pages/exam-pages.css";
import "@/features/feature-pages/feature-pages.css";
import "@/features/feature-pages/study.css";

export default function FeaturePagesLayout({ children }: { children: React.ReactNode }) {
  return <div className="lp">{children}</div>;
}
