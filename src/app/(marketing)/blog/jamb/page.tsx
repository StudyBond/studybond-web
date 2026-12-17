import { ExamGuidesPage, examGuidesMetadata } from "@/features/blog/exam-guides-page";

export function generateMetadata() {
  return examGuidesMetadata("JAMB");
}

export default function JambGuidesPage() {
  return <ExamGuidesPage exam="JAMB" />;
}
