import { StudyShell } from "@/features/study/components/study-shell";
import { SetScreen } from "@/features/study/practice/set-screen";

/* The set being answered, from a topic or from a note. */
export default function StudySetPage() {
  return <StudyShell fullScreenOnPhone><SetScreen /></StudyShell>;
}
