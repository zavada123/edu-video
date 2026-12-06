import type { Clip, Project } from "@openreel/core";
import type { StepCheck } from "./types";

/** What a step check can see. */
export interface CheckContext {
  readonly project: Project;
  readonly playing: boolean;
}

/**
 * Picture clips: video or image media on any track that is not an audio track.
 * The linked sound of a video clip sits on an audio track, so it is not counted twice.
 */
function videoClips(project: Project): readonly Clip[] {
  const pictureMedia = new Set(
    project.mediaLibrary.items.filter((item) => item.type !== "audio").map((item) => item.id),
  );
  return project.timeline.tracks
    .filter((track) => track.type !== "audio")
    .flatMap((track) => track.clips)
    .filter((clip) => pictureMedia.has(clip.mediaId));
}

function sourceDuration(project: Project, clip: Clip): number {
  const media = project.mediaLibrary.items.find((item) => item.id === clip.mediaId);
  return media ? media.metadata.duration : 0;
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
    case "singleClipTrimmed": {
      const clips = videoClips(project);
      if (clips.length !== 1) return false;
      const [clip] = clips;
      const source = sourceDuration(project, clip);
      return source > 0 && clip.duration <= source - check.seconds;
    }
  }
}
