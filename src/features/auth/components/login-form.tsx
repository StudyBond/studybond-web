"use client";

import { useKeepAccountMutation, useLoginMutation } from "@/features/auth/hooks/use-auth-mutations";
import { buildWebDeviceContext } from "@/features/auth/lib/device-context";
import { buildVerifyOtpUrl } from "@/features/auth/lib/build-verify-otp-url";
import { safeNext } from "@/features/auth/lib/safe-next";
import { ApiError } from "@/lib/api/client";
import { runningExamsFromError, type RunningExamElsewhere } from "@/lib/api/auth";
import { describeRunningExam, RUNNING_EXAM_CONSEQUENCE } from "@/features/auth/lib/running-exam-text";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Route } from "next";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthFrame, AuthHead, PhoneClaim } from "./auth-frame";
import { AuthAlert, AuthField, AuthSubmit, CheckIcon, PasswordField, PhoneIcon, SignOutIcon } from "./auth-fields";
import { DeletionCard, deletionPendingDate } from "./deletion-card";
import { longDay } from "@/features/auth/lib/deletion-days";

const schema = z.object({
  email: z.string().email("Enter a valid email."),
  password: z.string().min(1, "Enter your password."),
});

type LoginFormValues = z.infer<typeof schema>;

/* Why the student is on the login page, from ?reason= (set by the signed-out
   notice and by the reset-password page). */
const NOTES: Record<string, { band: string; title: string; body: string; good?: boolean; passwordLink?: boolean }> = {
  replaced: {
    band: "Signed out on this device",
    title: "You were signed out here",
    body: "Your account was opened on another device, so we closed it on this one. Premium works on one device at a time.",
    passwordLink: true,
  },
  reset: {
    band: "Password changed",
    title: "Your new password is set",
    body: "Log in with it below. We signed you out on your other devices.",
    good: true,
  },
};

function errorCode(error: unknown) {
  if (!(error instanceof ApiError) || !error.payload || typeof error.payload !== "object") return null;
  const code = (error.payload as { code?: unknown }).code;
  return typeof code === "string" ? code : null;
}

function safeErrorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const note = NOTES[searchParams.get("reason") ?? ""] ?? null;
  const mutation = useLoginMutation();
  const keep = useKeepAccountMutation();
  /* The right password, on an account waiting to be deleted (409
     ACCOUNT_DELETION_PENDING): offer "Keep my account" with the same details. */
  const [pending, setPending] = useState<{ values: LoginFormValues; scheduledFor: string } | null>(null);
  /* The right password, but the device that would be paused is mid-exam (409
     EXAM_RUNNING_ELSEWHERE): say so, and let the student choose. `keep` is
     true when it came from "Keep my account". */
  const [interrupt, setInterrupt] = useState<{ values: LoginFormValues; exams: RunningExamElsewhere[]; keep: boolean } | null>(null);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    /* Sign-up's "Log in to keep it" passes the email along. */
    defaultValues: { email: searchParams.get("email") ?? "", password: "" },
  });
  const errors = form.formState.errors;
  const tooManyDevices = mutation.isError && errorCode(mutation.error) === "MAX_DEVICES_REACHED";

  function loginBody(values: LoginFormValues, confirmExamTakeover = false) {
    const device = buildWebDeviceContext();
    return { ...values, deviceName: device.deviceName, device, ...(confirmExamTakeover ? { confirmExamTakeover: true } : {}) };
  }

  function carryOn(email: string, response: Awaited<ReturnType<typeof mutation.mutateAsync>>) {
    if (response.requiresOTP) {
      router.push(buildVerifyOtpUrl(email, response, next));
      return;
    }
    router.push(safeNext(next));
  }

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      carryOn(values.email, await mutation.mutateAsync(loginBody(values)));
    } catch (error) {
      const scheduledFor = deletionPendingDate(error);
      const exams = runningExamsFromError(error);
      if (scheduledFor) {
        mutation.reset();
        setPending({ values, scheduledFor });
      } else if (exams) {
        mutation.reset();
        setInterrupt({ values, exams, keep: false });
      }
      /* Anything else shows above the form from the mutation state. */
    }
  });

  async function keepMyAccount() {
    if (!pending) return;
    try {
      carryOn(pending.values.email, await keep.mutateAsync(loginBody(pending.values)));
    } catch (error) {
      const exams = runningExamsFromError(error);
      if (exams) {
        keep.reset();
        setInterrupt({ values: pending.values, exams, keep: true });
      }
      /* Anything else is shown under the button from the mutation state. */
    }
  }

  async function logInAnyway() {
    if (!interrupt) return;
    const run = interrupt.keep ? keep : mutation;
    try {
      carryOn(interrupt.values.email, await run.mutateAsync(loginBody(interrupt.values, true)));
    } catch {
      /* Shown under the buttons from the mutation state. */
    }
  }

  function cancelInterrupt() {
    setInterrupt(null);
    mutation.reset();
    keep.reset();
  }

  function useAnotherAccount() {
    setPending(null);
    keep.reset();
    form.reset({ email: "", password: "" });
  }

  const signupHref = next ? `/signup?next=${encodeURIComponent(next)}` : "/signup";

  if (interrupt) {
    const run = interrupt.keep ? keep : mutation;
    return (
      <AuthFrame topQuestion="Not you?" topLabel="Use another account" topHref="/login" onTopClick={cancelInterrupt}>
        <PhoneClaim />
        <AuthHead title="You have an exam running on another device">
          <p>Premium works on one device at a time.</p>
        </AuthHead>

        <div className="au-note" role="status">
          <div className="au-note-band">
            <PhoneIcon />
            <span>Exam in progress</span>
          </div>
          <div className="au-note-main">
            {interrupt.exams.length > 0 ? (
              interrupt.exams.map((exam) => <p key={exam.examId}>{describeRunningExam(exam)}</p>)
            ) : (
              <p>Your other device is in the middle of an exam.</p>
            )}
            <p>{RUNNING_EXAM_CONSEQUENCE}</p>
          </div>
        </div>

        <div className="au-stack">
          {run.isError ? <AuthAlert>{safeErrorMessage(run.error)}</AuthAlert> : null}
          <button type="button" className="au-btn" onClick={() => void logInAnyway()} disabled={run.isPending} aria-busy={run.isPending || undefined}>
            Log in here anyway
            {run.isPending ? <span className="au-spin" aria-hidden="true" /> : null}
          </button>
          <button type="button" className="au-btn au-btn-s" onClick={cancelInterrupt} disabled={run.isPending}>
            Cancel, let it finish there
          </button>
        </div>
      </AuthFrame>
    );
  }

  if (pending) {
    const keepDevices = keep.isError && errorCode(keep.error) === "MAX_DEVICES_REACHED";
    return (
      <AuthFrame topQuestion="Not you?" topLabel="Use another account" topHref="/login" onTopClick={useAnotherAccount}>
        <PhoneClaim />
        <AuthHead title="Your account is set to be deleted">
          <p>
            On <b>{longDay(pending.scheduledFor)}</b>. Until then, nothing is gone.
          </p>
        </AuthHead>

        <DeletionCard scheduledFor={pending.scheduledFor} showLeft>
          <p>Keep it and you&apos;re back to your papers, report card, saved questions and plan, as you left them.</p>
        </DeletionCard>

        <div className="au-stack">
          {keep.isError ? (
            <AuthAlert>
              {keepDevices
                ? "Your premium account already has 2 devices. Log in on one of them, or email studybondapp@gmail.com from your account's address and tell us which device to remove."
                : safeErrorMessage(keep.error)}
            </AuthAlert>
          ) : null}
          <button type="button" className="au-btn" onClick={() => void keepMyAccount()} disabled={keep.isPending} aria-busy={keep.isPending || undefined}>
            Keep my account
            {keep.isPending ? <span className="au-spin" aria-hidden="true" /> : null}
          </button>
          <Link className="au-btn au-btn-s" href="/">
            No, delete it as planned
          </Link>
          <p className="au-small-note">On a new device we may send a code to your email first.</p>
        </div>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame topQuestion="New here?" topLabel="Create a free account" topHref={signupHref}>
      <PhoneClaim />

      {note ? (
        <div className={note.good ? "au-note good" : "au-note"} role="status">
          <div className="au-note-band">
            {note.good ? <CheckIcon /> : <SignOutIcon />}
            <span>{note.band}</span>
          </div>
          <div className="au-note-main">
            <h2>{note.title}</h2>
            <p>{note.body}</p>
            {note.passwordLink ? (
              <Link className="au-link" href="/forgot-password">
                Wasn&apos;t you? Change your password
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}

      <AuthHead title="Welcome back">
        <p>Log in to carry on where you stopped.</p>
      </AuthHead>

      <form className="au-form" onSubmit={onSubmit} noValidate>
        {tooManyDevices ? (
          <div className="au-note" role="alert">
            <div className="au-note-band">
              <PhoneIcon />
              <span>Not logged in</span>
            </div>
            <div className="au-note-main">
              <h2>Your premium account already has 2 devices</h2>
              <p>
                Log in on one of them, or email studybondapp@gmail.com from your account&apos;s address and tell us which device to remove.
              </p>
            </div>
          </div>
        ) : mutation.isError ? (
          <AuthAlert>{safeErrorMessage(mutation.error)}</AuthAlert>
        ) : null}

        <AuthField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...form.register("email")}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          placeholder="Your password"
          labelExtra={<Link href={"/forgot-password" as Route}>Forgot password?</Link>}
          error={errors.password?.message}
          {...form.register("password")}
        />
        <AuthSubmit busy={mutation.isPending}>Log in</AuthSubmit>
        <p className="au-alt">
          New here? <Link href={signupHref as Route}>Create a free account</Link>
        </p>
      </form>
    </AuthFrame>
  );
}
