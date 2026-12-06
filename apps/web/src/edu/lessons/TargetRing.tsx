import { useEffect, useState } from "react";

/** How often the ring follows its control when the layout changes. */
const FOLLOW_INTERVAL_MS = 250;
/** Space between the control and the ring. */
const RING_GAP_PX = 4;

interface Box {
  readonly top: number;
  readonly left: number;
  readonly width: number;
  readonly height: number;
}

function isVisible(element: HTMLElement): boolean {
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

/**
 * The first visible control whose aria-label or title is `label`.
 * When no control has that name, the first visible button or tab whose text is `label`.
 */
export function findTarget(label: string, root: ParentNode = document): HTMLElement | undefined {
  const named = Array.from(root.querySelectorAll<HTMLElement>("[aria-label], [title]")).find(
    (element) => (element.getAttribute("aria-label") ?? element.getAttribute("title")) === label && isVisible(element),
  );
  if (named) return named;
  return Array.from(root.querySelectorAll<HTMLElement>("button, [role=tab]")).find(
    (element) => element.textContent?.trim() === label && isVisible(element),
  );
}

function boxOf(element: HTMLElement): Box {
  const rect = element.getBoundingClientRect();
  return {
    top: rect.top - RING_GAP_PX,
    left: rect.left - RING_GAP_PX,
    width: rect.width + RING_GAP_PX * 2,
    height: rect.height + RING_GAP_PX * 2,
  };
}

function sameBox(a: Box | null, b: Box | null): boolean {
  if (a === null || b === null) return a === b;
  return a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height;
}

/** A yellow ring around the control that the current step needs. */
export function TargetRing({ label }: { readonly label: string }) {
  const [box, setBox] = useState<Box | null>(null);

  useEffect(() => {
    const update = () => {
      const target = findTarget(label);
      const next = target ? boxOf(target) : null;
      setBox((previous) => (sameBox(previous, next) ? previous : next));
    };
    update();
    const timer = window.setInterval(update, FOLLOW_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [label]);

  if (box === null) return null;
  return <div className="edu-target-ring" aria-hidden="true" style={box} />;
}
