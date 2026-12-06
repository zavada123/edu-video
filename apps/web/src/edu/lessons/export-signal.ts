import { create } from "zustand";

/** Lessons check this flag: it turns on when a video export finishes in this tab. */
export const useEduExportStore = create<{ readonly exported: boolean }>(() => ({ exported: false }));

/** Called by the export code after a video file is written. */
export function markVideoExported(): void {
  useEduExportStore.setState({ exported: true });
}
