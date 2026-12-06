/**
 * Lesson format of the EduProstir video trainer.
 *
 * A lesson is a list of steps. Each step shows one task to the student and has a check.
 * The check reads the project state, not the clicks, so every correct way to do the task passes.
 */

/** Conditions that a step check can test. */
export type StepCheck =
  /** The media library has at least `min` files. */
  | { readonly kind: "mediaCount"; readonly min: number }
  /** The video tracks hold a number of clips in the range. */
  | { readonly kind: "videoClipCount"; readonly min: number; readonly max: number }
  /** Playback is running. */
  | { readonly kind: "playing" }
  /** Exactly one video clip is on the timeline and it is shorter than its source by at least `seconds`. */
  | { readonly kind: "singleClipTrimmed"; readonly seconds: number };

/** A control that the task card points at. `label` is the English i18n key of its aria-label or title. */
export type StepTarget =
  | { readonly kind: "none" }
  | { readonly kind: "label"; readonly label: string };

export interface LessonStep {
  readonly id: string;
  /** Task text for the student (Ukrainian). `**word**` marks a button or field name. */
  readonly text: string;
  /** Extra help that the student opens with the hint button. */
  readonly hint: string;
  readonly target: StepTarget;
  readonly check: StepCheck;
}

export interface Lesson {
  readonly id: string;
  readonly title: string;
  readonly steps: readonly LessonStep[];
}
