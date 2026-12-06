/**
 * Events for the EduProstir site, the same way as the Blender trainer:
 * a BroadcastChannel for tabs of the same site and postMessage to the page that opened the trainer.
 */
export const EDU_CHANNEL = "edu-video";

export type EduEvent =
  | { readonly type: "lesson-start"; readonly lesson: string }
  | { readonly type: "step-done"; readonly lesson: string; readonly step: string; readonly index: number }
  | { readonly type: "lesson-done"; readonly lesson: string };

export function emitEduEvent(event: EduEvent): void {
  const message = { source: EDU_CHANNEL, ...event };
  if (typeof BroadcastChannel !== "undefined") {
    const channel = new BroadcastChannel(EDU_CHANNEL);
    channel.postMessage(message);
    channel.close();
  }
  if (typeof window !== "undefined" && window.opener && window.opener !== window) {
    window.opener.postMessage(message, "*");
  }
}
