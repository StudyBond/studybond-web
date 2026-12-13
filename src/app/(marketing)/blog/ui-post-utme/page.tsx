import { ExamGuidesPage, examGuidesMetadata } from "@/features/blog/exam-guides-page";

export function generateMetadata() {
  return examGuidesMetadata("UI");
}

export default function UiPostUtmeGuidesPage() {
  return <ExamGuidesPage exam="UI" />;
}
