import { findLesson } from "./catalog";
import type { Lesson } from "./types";

/** Project format for lessons: horizontal 1920×1080, the one the lesson videos use. */
const LESSON_PROJECT_HASH = "#/new?preset=youtube-video";

/** Page parameter of a lesson: `?lesson=lesson1`. */
export const LESSON_PARAM = "lesson";
/** `?lesson=free`: the editor with no task, for the student's own film. */
export const FREE_LESSON = "free";

/** Address of a lesson, relative to the trainer page: it keeps the base path of the site (`/video/`). */
export function lessonHref(id: string): string {
  return `./?${LESSON_PARAM}=${encodeURIComponent(id)}`;
}

/** The address of the lesson list: the trainer page without a lesson and without an editor route. */
export const LESSON_LIST_HREF = "./";

/**
 * The page opens the lesson list when the address names no lesson (not even the free mode) and no editor route:
 * `/video/`. A route in the hash (a project the student opened before) goes to the editor.
 */
export function showsLessonList(search: string, hash: string): boolean {
  const hasLessonParam = new URLSearchParams(search).has(LESSON_PARAM);
  return !hasLessonParam && (hash === "" || hash === "#" || hash === "#/");
}

/**
 * The lesson asked for in the page address: `?lesson=lesson1`.
 * The query is outside the hash, so the editor's own hash routes keep it.
 */
export function lessonFromUrl(search: string): Lesson | undefined {
  const id = new URLSearchParams(search).get(LESSON_PARAM);
  return id === null ? undefined : findLesson(id);
}

/** Opens a new empty project for the lesson when the address has no route yet. */
export function prepareLessonRoute(): void {
  if (typeof window === "undefined") return;
  if (!lessonFromUrl(window.location.search)) return;
  if (window.location.hash === "" || window.location.hash === "#" || window.location.hash === "#/") {
    window.location.hash = LESSON_PROJECT_HASH;
  }
}

export function isLessonPage(): boolean {
  return typeof window !== "undefined" && lessonFromUrl(window.location.search) !== undefined;
}
