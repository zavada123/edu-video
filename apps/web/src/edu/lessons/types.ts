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
  | { readonly kind: "singleClipTrimmed"; readonly seconds: number }
  /** One picture track holds at least `min` clips (clips placed one after another). */
  | { readonly kind: "clipsOnOneTrack"; readonly min: number }
  /** A transition joins two clips on a cut. */
  | { readonly kind: "transitionOnCut" }
  /** The project has at least `min` text clips. */
  | { readonly kind: "textClipCount"; readonly min: number }
  /** A text clip holds Ukrainian letters, so the student wrote it (the built-in titles are English). */
  | { readonly kind: "textInUkrainian" }
  /** At least `min` clips of audio files (music, sounds) are on the timeline. */
  | { readonly kind: "audioClipCount"; readonly min: number }
  /** A clip of an audio file plays at `max` volume or lower (1 is the original volume). */
  | { readonly kind: "audioVolumeAtMost"; readonly max: number }
  /** A video clip plays faster or slower than normal by at least `delta` (1 is normal speed). */
  | { readonly kind: "speedChanged"; readonly delta: number }
  /** A video clip has at least `min` switched-on effects. */
  | { readonly kind: "clipEffectCount"; readonly min: number }
  /** A video export finished in this browser tab. */
  | { readonly kind: "exported" };

/**
 * A control that the task card points at. `label` is the English i18n key of its aria-label or title,
 * or of the visible text of a button or tab.
 */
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
  /** One line for the lesson list: what the student learns. */
  readonly summary: string;
  readonly steps: readonly LessonStep[];
}
