import { findLesson } from "./catalog";
import type { Lesson } from "./types";

/** Project format for lessons: horizontal 1920×1080, the one the lesson videos use. */
const LESSON_PROJECT_HASH = "#/new?preset=youtube-video";

/**
 * The lesson asked for in the page address: `?lesson=lesson1`.
 * The query is outside the hash, so the editor's own hash routes keep it.
 */
export function lessonFromUrl(search: string): Lesson | undefined {
  const id = new URLSearchParams(search).get("lesson");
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
