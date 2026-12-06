import type { Clip, Project, Track } from "@openreel/core";
import type { StepCheck } from "./types";

/** What a step check can see. */
export interface CheckContext {
  readonly project: Project;
  readonly playing: boolean;
  /** A video export finished in this tab since the lesson opened. */
  readonly exported: boolean;
}

/** Ukrainian letters that English text does not have. */
const UKRAINIAN_LETTERS = /[а-яґєії]/iu;
/** Normal clip speed. */
const NORMAL_SPEED = 1;

function mediaIds(project: Project, audio: boolean): ReadonlySet<string> {
  return new Set(
    project.mediaLibrary.items.filter((item) => (item.type === "audio") === audio).map((item) => item.id),
  );
}

function pictureClipsOf(track: Track, pictureMedia: ReadonlySet<string>): readonly Clip[] {
  return track.type === "audio" ? [] : track.clips.filter((clip) => pictureMedia.has(clip.mediaId));
}

/**
 * Picture clips: video or image media on any track that is not an audio track.
 * The linked sound of a video clip sits on an audio track, so it is not counted twice.
 */
function videoClips(project: Project): readonly Clip[] {
  const pictureMedia = mediaIds(project, false);
  return project.timeline.tracks.flatMap((track) => pictureClipsOf(track, pictureMedia));
}

/** Clips of audio files (music, sounds) on any track. A video's own sound is not one of them. */
function audioFileClips(project: Project): readonly Clip[] {
  const audioMedia = mediaIds(project, true);
  return project.timeline.tracks.flatMap((track) => track.clips).filter((clip) => audioMedia.has(clip.mediaId));
}

function sourceDuration(project: Project, clip: Clip): number {
  const media = project.mediaLibrary.items.find((item) => item.id === clip.mediaId);
  return media ? media.metadata.duration : 0;
}

function mostClipsOnOneTrack(project: Project): number {
  const pictureMedia = mediaIds(project, false);
  return Math.max(0, ...project.timeline.tracks.map((track) => pictureClipsOf(track, pictureMedia).length));
}

function singleClipTrimmed(project: Project, seconds: number): boolean {
  const clips = videoClips(project);
  if (clips.length !== 1) return false;
  const [clip] = clips;
  const source = sourceDuration(project, clip);
  return source > 0 && clip.duration <= source - seconds;
}

/** True when the project state meets the step condition. */
export function passes(check: StepCheck, context: CheckContext): boolean {
  const { project } = context;
  switch (check.kind) {
    case "mediaCount":
      return project.mediaLibrary.items.length >= check.min;
    case "videoClipCount": {
      const count = videoClips(project).length;
      return count >= check.min && count <= check.max;
    }
    case "playing":
      return context.playing;
    case "singleClipTrimmed":
      return singleClipTrimmed(project, check.seconds);
    case "clipsOnOneTrack":
      return mostClipsOnOneTrack(project) >= check.min;
    case "transitionOnCut":
      return project.timeline.tracks.some((track) => track.transitions.some((transition) => transition.clipBId !== undefined));
    case "textClipCount":
      return (project.textClips ?? []).length >= check.min;
    case "textInUkrainian":
      return (project.textClips ?? []).some((clip) => UKRAINIAN_LETTERS.test(clip.text));
    case "audioClipCount":
      return audioFileClips(project).length >= check.min;
    case "audioVolumeAtMost":
      return audioFileClips(project).some((clip) => clip.volume <= check.max);
    case "speedChanged":
      return videoClips(project).some((clip) => Math.abs((clip.speed ?? NORMAL_SPEED) - NORMAL_SPEED) >= check.delta);
    case "clipEffectCount":
      return videoClips(project).some((clip) => clip.effects.filter((effect) => effect.enabled).length >= check.min);
    case "exported":
      return context.exported;
  }
}
