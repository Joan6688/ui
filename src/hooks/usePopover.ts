import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

export interface PopoverOptions {
  /** Match the popover width to the anchor element. */
  matchWidth?: boolean;
  /** Fixed width, used when the anchor is narrower than the panel. */
  width?: number;
  /** Estimated height used to decide whether the panel flips above the anchor. */
  estimatedHeight?: number;
  offset?: number;
}

export interface PopoverState {
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  style: CSSProperties;
  update: () => void;
}

/**
 * Positions a fixed popover under a trigger and keeps it in sync while the page
 * scrolls or resizes. Rendering through a portal keeps the panel above
 * overflow-hidden cards and modals.
 */
export function usePopover(open: boolean, options: PopoverOptions = {}): PopoverState {
  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const [style, setStyle] = useState<CSSProperties>({
    position: 'fixed',
    top: 0,
    left: 0,
    visibility: 'hidden',
  });

  const update = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;

    const rect = anchor.getBoundingClientRect();
    const {
      matchWidth = false,
      width: fixedWidth,
      estimatedHeight = 240,
      offset = 6,
    } = optionsRef.current;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const width = matchWidth
      ? rect.width
      : Math.min(fixedWidth ?? rect.width, viewportWidth - 16);

    const flip = viewportHeight - rect.bottom < estimatedHeight + 16 && rect.top > estimatedHeight + 16;
    const top = flip ? rect.top - offset : rect.bottom + offset;
    const left = Math.max(8, Math.min(rect.left, viewportWidth - width - 8));

    setStyle({
      position: 'fixed',
      top,
      left,
      width,
      transform: flip ? 'translateY(-100%)' : undefined,
      visibility: 'visible',
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;

    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);

    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [open, update]);

  return { anchorRef, style, update };
}
