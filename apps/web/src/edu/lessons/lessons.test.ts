import { describe, expect, it } from "vitest";
import type { Clip, MediaItem, Project, Track } from "@openreel/core";
import { createEmptyProject } from "../../stores/project/project-helpers";
import { passes } from "./checks";
import { advance, currentStep, isDone, startProgress } from "./progress";
import { findLesson, lessons } from "./catalog";
import { lessonFromUrl } from "./launch";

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
    expect(passes({ kind: "mediaCount", min: 1 }, { project: empty, playing: false })).toBe(false);
    expect(passes({ kind: "mediaCount", min: 1 }, { project, playing: false })).toBe(true);
    expect(passes({ kind: "videoClipCount", min: 1, max: 1 }, { project, playing: false })).toBe(true);
    expect(passes({ kind: "videoClipCount", min: 2, max: 99 }, { project, playing: false })).toBe(false);
  });

  it("accepts a single clip only when it is shorter than its source", () => {
    const check = { kind: "singleClipTrimmed", seconds: 1 } as const;
    const full = withVideo(empty, [media("m1")], [clip("c1", SOURCE_SECONDS)]);
    const trimmed = withVideo(empty, [media("m1")], [clip("c1", 5)]);
    const twoParts = withVideo(empty, [media("m1")], [clip("c1", 3), clip("c2", 5)]);
    expect(passes(check, { project: full, playing: false })).toBe(false);
    expect(passes(check, { project: trimmed, playing: false })).toBe(true);
    expect(passes(check, { project: twoParts, playing: false })).toBe(false);
  });
});

describe("lesson progress", () => {
  it("passes every step that is already true, in order", () => {
    const lesson = findLesson("lesson1");
    if (!lesson) throw new Error("lesson1 is missing");
    const project = withVideo(empty, [media("m1")], [clip("c1", SOURCE_SECONDS)]);
    const first = advance(startProgress(lesson), { project, playing: false });
    expect(first.completed.map((step) => step.id)).toEqual(["import", "place"]);
    expect(currentStep(first.progress)?.id).toBe("play");
    const second = advance(first.progress, { project, playing: true });
    expect(isDone(second.progress)).toBe(true);
  });

  it("keeps the same progress object when nothing changed", () => {
    const lesson = lessons[0];
    const progress = startProgress(lesson);
    expect(advance(progress, { project: empty, playing: false }).progress).toBe(progress);
  });
});

describe("lesson address", () => {
  it("reads a known lesson id and ignores unknown ones", () => {
    expect(lessonFromUrl("?lesson=lesson2")?.id).toBe("lesson2");
    expect(lessonFromUrl("?lesson=nope")).toBeUndefined();
    expect(lessonFromUrl("")).toBeUndefined();
  });
});
