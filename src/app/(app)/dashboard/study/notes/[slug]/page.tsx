"use client";

import { useParams } from "next/navigation";

import { StudyShell } from "@/features/study/components/study-shell";
import { NoteReader } from "@/features/study/notes/note-reader";

/* A Study Mode note: /dashboard/study/notes/<slug>. */
export default function StudyNotePage() {
  const { slug } = useParams<{ slug: string }>();
  return <StudyShell fullScreenOnPhone><NoteReader slug={slug} /></StudyShell>;
}
