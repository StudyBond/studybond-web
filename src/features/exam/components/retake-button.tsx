"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import { useStartPaper } from "@/features/exam/hooks/use-start-paper";
import { retakeExam } from "@/lib/api/exams";
import { getUserProfile } from "@/lib/api/users";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";

import { RetakeSheet, type RetakePaper } from "./retake-sheet";

/* The server makes these with no retakes at all, on the free plan and on premium. */
const NO_RETAKE_TYPES = new Set(["ONE_V_ONE_DUEL", "GROUP_COLLAB", "GHOST_RACE", "DAILY_CHALLENGE", "BOOKMARK_EXAM", "STUDY"]);

export function canEverRetake(examType: string): boolean {
  return !NO_RETAKE_TYPES.has(examType);
}

type RetakeButtonProps = {
  examId: number;
  retakesRemaining?: number | null; // From API or Summary
  className?: string;
};

/**
 * Retakes this exam and opens the new one. Shared by every retake button.
 * An exam of two or more subjects asks which first: render `sheet` for that.
 */
export function useRetake(examId: number, papers: RetakePaper[] = [], retakesLeft?: number) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { start: startPaper, busy: isLoading } = useStartPaper();
  const [choosing, setChoosing] = useState(false);

  const start = async (subject?: string) => {
    try {
      await startPaper({
        send: async (endIds) => {
          const student = await queryClient.ensureQueryData({ queryKey: ["dashboard", "profile"], queryFn: getUserProfile });
          return retakeExam(student.id, examId, subject, endIds);
        },
        onStarted: (session) => {
          toast.success("Retake session initiated.");
          router.push(`/exams/${session.examId}`);
        },
      });
    } catch (err: unknown) {
      setChoosing(false);
      toast.error((err instanceof Error && err.message) || "Failed to initiate retake session.");
    }
  };

  const retake = () => (papers.length > 1 ? setChoosing(true) : void start());
  const sheet = choosing ? (
    <RetakeSheet
      papers={papers}
      retakesLeft={retakesLeft}
      isStarting={isLoading}
      onStart={start}
      onClose={() => setChoosing(false)}
    />
  ) : null;

  return { retake, isLoading, choosing, sheet };
}

export function RetakeButton({ examId, retakesRemaining, className }: RetakeButtonProps) {
  const { retake: handleRetake, isLoading } = useRetake(examId);

  // If we know there are no retakes, do not render or render disabled
  if (retakesRemaining === 0) {
    return null;
  }

  return (
    <Button 
      onClick={handleRetake} 
      isLoading={isLoading} 
      variant="secondary" 
      size="md"
      className={cn("border-[var(--sb-accent)]/30 text-[var(--sb-accent)] hover:bg-[var(--sb-accent)]/10 hover:border-[var(--sb-accent)]/50", className)}
    >
      <RotateCcw className="h-4 w-4" />
      Take Again
      {retakesRemaining && <span className="ml-1 opacity-50">({retakesRemaining} left)</span>}
    </Button>
  );
}
