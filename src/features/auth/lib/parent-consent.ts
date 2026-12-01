/* The parent or guardian tick box (decided 2026-11-30, canvas
   claude.ai/artifact/YWNKU91vxPVWWP7b5Uz9vq).

   The backend keeps the same sentence under the same version
   (studybond-backend src/modules/users/parent-consent.ts) and refuses any
   other version, so change both together. A new sentence = a new version, and
   every student ticks again. */

export const PARENT_CONSENT_VERSION = "2026-12-01";

export const PARENT_CONSENT_STATEMENT =
  "I'm 18 or older, or my parent or guardian knows I use StudyBond and agrees.";

/* Under the box on sign-up. The one-time card says the same at more length. */
export const PARENT_CONSENT_REASON =
  "Nigeria's data protection law asks for a parent or guardian's OK before an app keeps the details of anyone under 18. We don't ask your age, so we ask everyone.";
