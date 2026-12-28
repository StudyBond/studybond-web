import { StudyShell } from "@/features/study/components/study-shell";
import { TopicScreen } from "@/features/study/practice/topic-screen";

/* One topic: /dashboard/study/topic?subject=Biology&topic=Heredity */
export default function StudyTopicPage() {
  return <StudyShell fullScreenOnPhone><TopicScreen /></StudyShell>;
}
