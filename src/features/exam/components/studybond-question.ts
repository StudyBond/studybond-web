/**
 * The quiet label on a question StudyBond wrote (our own set-book questions),
 * so the promise that everything else is a real past question still holds.
 */
export function studyBondLabel(question: { isStudyBondQuestion?: boolean; topic: string | null }): string | null {
  if (!question.isStudyBondQuestion) return null;
  return (question.topic ?? "").trim().toLowerCase() === "reading text"
    ? "StudyBond question on the set book"
    : "StudyBond practice question";
}
