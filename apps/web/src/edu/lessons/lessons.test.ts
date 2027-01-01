import { describe, expect, it } from "vitest";
import type { Clip, MediaItem, Project, Track } from "@openreel/core";
import { createEmptyProject } from "../../stores/project/project-helpers";
import { passes } from "./checks";
import { advance, currentStep, isDone, startProgress } from "./progress";
import { findLesson, lessons, nextLesson } from "./catalog";
import { lessonFromUrl, lessonHref, showsLessonList } from "./launch";

const SOURCE_SECONDS = 8;

function media(id: string): MediaItem {
  // Test double: only the fields the checks read.
  const item: unknown = { id, name: `${id}.webm`, type: "video", metadata: { duration: SOURCE_SECONDS, width: 1280, height: 720 } };
  return item as MediaItem;
}

function clip(id: string, duration: number): Clip {
  const value: unknown = { id, mediaId: "m1", trackId: "v1", startTime: 0, duration, inPoint: 0, outPoint: duration };
  return value as Clip;
}

function withVideo(project: Project, items: readonly MediaItem[], clips: readonly Clip[]): Project {
  const tracks: Track[] = project.timeline.tracks.map((track) =>
    track.type === "video" && track.name === "Main" ? { ...track, clips: [...clips] } : track,
  );
  return { ...project, mediaLibrary: { ...project.mediaLibrary, items: [...items] }, timeline: { ...project.timeline, tracks } };
}

const empty = createEmptyProject("Урок", undefined, true);

describe("step checks", () => {
  it("counts imported files and clips on video tracks", () => {
    const project = withVideo(empty, [media("m1")], [clip("c1", SOURCE_SECONDS)]);
    expect(passes({ kind: "mediaCount", min: 1 }, { project: empty, playing: false, exported: false })).toBe(false);
    expect(passes({ kind: "mediaCount", min: 1 }, { project, playing: false, exported: false })).toBe(true);
    expect(passes({ kind: "videoClipCount", min: 1, max: 1 }, { project, playing: false, exported: false })).toBe(true);
    expect(passes({ kind: "videoClipCount", min: 2, max: 99 }, { project, playing: false, exported: false })).toBe(false);
  });

  it("accepts a single clip only when it is shorter than its source", () => {
    const check = { kind: "singleClipTrimmed", seconds: 1 } as const;
    const full = withVideo(empty, [media("m1")], [clip("c1", SOURCE_SECONDS)]);
    const trimmed = withVideo(empty, [media("m1")], [clip("c1", 5)]);
    const twoParts = withVideo(empty, [media("m1")], [clip("c1", 3), clip("c2", 5)]);
    expect(passes(check, { project: full, playing: false, exported: false })).toBe(false);
    expect(passes(check, { project: trimmed, playing: false, exported: false })).toBe(true);
    expect(passes(check, { project: twoParts, playing: false, exported: false })).toBe(false);
  });
});

const ctx = (project: Project, exported = false) => ({ project, playing: false, exported });

function audioMedia(id: string): MediaItem {
  // Test double: only the fields the checks read.
  const item: unknown = { id, name: `${id}.wav`, type: "audio", metadata: { duration: SOURCE_SECONDS } };
  return item as MediaItem;
}

function clipOf(id: string, mediaId: string, extra: Partial<Clip>): Clip {
  const value: unknown = { id, mediaId, trackId: "t", startTime: 0, duration: 4, inPoint: 0, outPoint: 4, volume: 1, effects: [], ...extra };
  return value as Clip;
}

/** Puts clips on the first track of a type and returns the new project. */
function onTrack(project: Project, type: Track["type"], clips: readonly Clip[], transitions: Track["transitions"] = []): Project {
  const index = project.timeline.tracks.findIndex((track) => track.type === type);
  const tracks = project.timeline.tracks.map((track, at) => (at === index ? { ...track, clips: [...clips], transitions } : track));
  return { ...project, timeline: { ...project.timeline, tracks } };
}

function withMedia(project: Project, items: readonly MediaItem[]): Project {
  return { ...project, mediaLibrary: { ...project.mediaLibrary, items: [...items] } };
}

describe("checks of lessons 3-8", () => {
  const library = withMedia(empty, [media("m1"), audioMedia("a1")]);

  it("needs two clips on one track and a transition between them", () => {
    const apart = onTrack(onTrack(library, "video", [clipOf("c1", "m1", {})]), "audio", [clipOf("c2", "m1", {})]);
    const together = onTrack(library, "video", [clipOf("c1", "m1", {}), clipOf("c2", "m1", { startTime: 4 })]);
    expect(passes({ kind: "clipsOnOneTrack", min: 2 }, ctx(apart))).toBe(false);
    expect(passes({ kind: "clipsOnOneTrack", min: 2 }, ctx(together))).toBe(true);
    const edge = onTrack(library, "video", [clipOf("c1", "m1", {})], [{ id: "t1", clipAId: "c1", type: "crossfade", duration: 1, params: {} }]);
    const cut = onTrack(library, "video", [clipOf("c1", "m1", {})], [{ id: "t1", clipAId: "c1", clipBId: "c2", type: "crossfade", duration: 1, params: {} }]);
    expect(passes({ kind: "transitionOnCut" }, ctx(edge))).toBe(false);
    expect(passes({ kind: "transitionOnCut" }, ctx(cut))).toBe(true);
  });

  it("accepts a title only when the student wrote Ukrainian words", () => {
    const title = (text: string): Project => {
      const clip: unknown = { id: "x1", text };
      const textClips: unknown = [clip];
      return { ...empty, textClips: textClips as Project["textClips"] };
    };
    expect(passes({ kind: "textClipCount", min: 1 }, ctx(empty))).toBe(false);
    expect(passes({ kind: "textClipCount", min: 1 }, ctx(title("New Title")))).toBe(true);
    expect(passes({ kind: "textInUkrainian" }, ctx(title("New Title")))).toBe(false);
    expect(passes({ kind: "textInUkrainian" }, ctx(title("Моє літо")))).toBe(true);
  });

  it("counts only audio files as music and reads their volume", () => {
    const videoSound = onTrack(library, "audio", [clipOf("s1", "m1", { volume: 0.2 })]);
    const loud = onTrack(library, "audio", [clipOf("s1", "a1", {})]);
    const quiet = onTrack(library, "audio", [clipOf("s1", "a1", { volume: 0.5 })]);
    expect(passes({ kind: "audioClipCount", min: 1 }, ctx(videoSound))).toBe(false);
    expect(passes({ kind: "audioClipCount", min: 1 }, ctx(loud))).toBe(true);
    expect(passes({ kind: "audioVolumeAtMost", max: 0.71 }, ctx(videoSound))).toBe(false);
    expect(passes({ kind: "audioVolumeAtMost", max: 0.71 }, ctx(loud))).toBe(false);
    expect(passes({ kind: "audioVolumeAtMost", max: 0.71 }, ctx(quiet))).toBe(true);
  });

  it("reads speed, switched-on effects and the export flag", () => {
    const normal = onTrack(library, "video", [clipOf("c1", "m1", {})]);
    const fast = onTrack(library, "video", [clipOf("c1", "m1", { speed: 2 })]);
    const effect = (enabled: boolean) => onTrack(library, "video", [clipOf("c1", "m1", { effects: [{ id: "e1", type: "grayscale", params: {}, enabled }] })]);
    expect(passes({ kind: "speedChanged", delta: 0.2 }, ctx(normal))).toBe(false);
    expect(passes({ kind: "speedChanged", delta: 0.2 }, ctx(fast))).toBe(true);
    expect(passes({ kind: "clipEffectCount", min: 1 }, ctx(effect(false)))).toBe(false);
    expect(passes({ kind: "clipEffectCount", min: 1 }, ctx(effect(true)))).toBe(true);
    expect(passes({ kind: "exported" }, ctx(empty))).toBe(false);
    expect(passes({ kind: "exported" }, ctx(empty, true))).toBe(true);
  });

  it("gives every lesson a unique id and unique step ids", () => {
    expect(new Set(lessons.map((lesson) => lesson.id)).size).toBe(lessons.length);
    expect(lessons.map((lesson) => lesson.id)).toEqual(["lesson1", "lesson2", "lesson3", "lesson4", "lesson5", "lesson6", "lesson7", "lesson8"]);
    for (const lesson of lessons) {
      expect(new Set(lesson.steps.map((step) => step.id)).size, lesson.id).toBe(lesson.steps.length);
    }
  });
});

describe("lesson progress", () => {
  it("passes every step that is already true, in order", () => {
    const lesson = findLesson("lesson1");
    if (!lesson) throw new Error("lesson1 is missing");
    const project = withVideo(empty, [media("m1")], [clip("c1", SOURCE_SECONDS)]);
    const first = advance(startProgress(lesson), { project, playing: false, exported: false });
    expect(first.completed.map((step) => step.id)).toEqual(["import", "place"]);
    expect(currentStep(first.progress)?.id).toBe("play");
    const second = advance(first.progress, { project, playing: true, exported: false });
    expect(isDone(second.progress)).toBe(true);
  });

  it("keeps the same progress object when nothing changed", () => {
    const lesson = lessons[0];
    const progress = startProgress(lesson);
    expect(advance(progress, { project: empty, playing: false, exported: false }).progress).toBe(progress);
  });
});

describe("lesson address", () => {
  it("reads a known lesson id and ignores unknown ones", () => {
    expect(lessonFromUrl("?lesson=lesson2")?.id).toBe("lesson2");
    expect(lessonFromUrl("?lesson=nope")).toBeUndefined();
    expect(lessonFromUrl("")).toBeUndefined();
  });
});

describe("lesson list", () => {
  it("shows the list only on the bare trainer page", () => {
    expect(showsLessonList("", "")).toBe(true);
    expect(showsLessonList("", "#/")).toBe(true);
    expect(showsLessonList("?lesson=lesson1", "")).toBe(false);
    expect(showsLessonList("?lesson=free", "")).toBe(false);
    expect(showsLessonList("", "#/editor/abc")).toBe(false);
  });

  it("links each lesson relative to the page and goes on to the next lesson", () => {
    expect(lessonHref("lesson3")).toBe("./?lesson=lesson3");
    expect(nextLesson("lesson1")?.id).toBe("lesson2");
    expect(nextLesson("lesson8")).toBeUndefined();
    expect(nextLesson("nope")).toBeUndefined();
  });

  it("gives every lesson an id the site account accepts and a summary", () => {
    for (const lesson of lessons) {
      expect(lesson.id).toMatch(/^[a-z0-9][a-z0-9_-]{0,79}$/);
      expect(lesson.summary.length).toBeGreaterThan(0);
    }
  });
});
