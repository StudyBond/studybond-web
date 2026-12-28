import { StudyShell } from "@/features/study/components/study-shell";
import { TopicsScreen } from "@/features/study/practice/topics-screen";

/* Study Mode: a subject's topics. /dashboard/study?subject=Biology */
export default function StudyPage() {
  return <StudyShell><TopicsScreen /></StudyShell>;
}
