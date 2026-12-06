import { passes, type CheckContext } from "./checks";
import type { Lesson, LessonStep } from "./types";

/** Where the student is in a lesson. `index === lesson.steps.length` means the lesson is done. */
export interface LessonProgress {
  readonly lesson: Lesson;
  readonly index: number;
}

export function startProgress(lesson: Lesson): LessonProgress {
  return { lesson, index: 0 };
}

export function isDone(progress: LessonProgress): boolean {
  return progress.index >= progress.lesson.steps.length;
}

export function currentStep(progress: LessonProgress): LessonStep | undefined {
  return progress.lesson.steps[progress.index];
}

/**
 * Moves past every step whose check passes now, in order. Returns the steps completed by this call.
 * A step that is already true (for example, a file imported before the lesson opened) is passed at once.
 */
export function advance(
  progress: LessonProgress,
  context: CheckContext,
): { readonly progress: LessonProgress; readonly completed: readonly LessonStep[] } {
  const completed: LessonStep[] = [];
  let index = progress.index;
  for (let step = progress.lesson.steps[index]; step && passes(step.check, context); step = progress.lesson.steps[index]) {
    completed.push(step);
    index += 1;
  }
  return { progress: index === progress.index ? progress : { ...progress, index }, completed };
}
