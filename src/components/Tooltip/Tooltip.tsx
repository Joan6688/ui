import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../utils/cx';

export type TooltipTone = 'default' | 'info' | 'success' | 'warning' | 'danger';
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

type Phase = 'measuring' | 'entering' | 'visible' | 'leaving';

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  /** Where the bubble settles relative to the trigger. Defaults to top. */
  placement?: TooltipPlacement;
  tone?: TooltipTone;
  /** Delay before opening, in milliseconds. */
  delay?: number;
  /** Gap between the trigger and the tooltip. */
  offset?: number;
  maxWidth?: number;
  /** Add a focusable tab stop around the trigger for keyboard users. */
  focusable?: boolean;
  disabled?: boolean;
  className?: string;
  contentClassName?: string;
}

interface TooltipGeometry {
  top: number;
  left: number;
  width: number;
  rise: number;
  placement: TooltipPlacement;
}

const EXIT_DURATION = 340;

export function Tooltip({
  content,
  children,
  placement = 'top',
  tone = 'default',
  delay = 120,
  offset = 8,
  maxWidth = 280,
  focusable = true,
  disabled = false,
  className,
  contentClassName,
}: TooltipProps) {
  const [present, setPresent] = useState(false);
  const [phase, setPhase] = useState<Phase>('measuring');
  const [geometry, setGeometry] = useState<TooltipGeometry>();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const showTimer = useRef<number | undefined>(undefined);
  const hideTimer = useRef<number | undefined>(undefined);
  const tooltipId = useId();

  const clearTimers = () => {
    window.clearTimeout(showTimer.current);
    window.clearTimeout(hideTimer.current);
  };

  const open = (immediate = false) => {
    if (disabled) return;
    clearTimers();
    if (present && phase !== 'leaving') return;

    const mount = () => {
      setPresent(true);
      setPhase('measuring');
      setGeometry(undefined);
    };

    if (immediate || delay <= 0) mount();
    else showTimer.current = window.setTimeout(mount, delay);
  };

  const close = () => {
    window.clearTimeout(showTimer.current);
    if (!present) return;

    setPhase('leaving');
    hideTimer.current = window.setTimeout(() => {
      setPresent(false);
      setGeometry(undefined);
      setPhase('measuring');
    }, EXIT_DURATION);
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    if (!present) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [present]);

  useEffect(() => {
    if (disabled) close();
  }, [disabled]);

  useLayoutEffect(() => {
    if (!present || phase === 'leaving') return;
    const trigger = triggerRef.current;
    const tooltip = tooltipRef.current;
    if (!trigger || !tooltip) return;

    const place = () => {
      const target = trigger.getBoundingClientRect();
      const width = Math.min(tooltip.offsetWidth, window.innerWidth - 16);
      const height = tooltip.offsetHeight;
      let top = 0;
      let left = 0;
      let rise = 0;

      if (placement === 'top') {
        top = target.top - height - offset;
        left = target.left + target.width / 2 - width / 2;
        rise = target.height + offset + 4;
      } else if (placement === 'left') {
        top = target.top + target.height / 2 - height / 2;
        left = target.left - width - offset;
      } else if (placement === 'right') {
        top = target.top + target.height / 2 - height / 2;
        left = target.right + offset;
      } else {
        top = target.bottom + offset;
        left = target.left + target.width / 2 - width / 2;
      }

      setGeometry({
        top: Math.max(8, Math.min(top, window.innerHeight - height - 8)),
        left: Math.max(8, Math.min(left, window.innerWidth - width - 8)),
        width,
        rise,
        placement,
      });
    };

    place();
    if (phase === 'measuring') setPhase('entering');

    const observer = new ResizeObserver(place);
    observer.observe(tooltip);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [present, phase, content, offset, placement]);

  useEffect(() => {
    if (phase !== 'entering') return;
    const timer = window.setTimeout(() => setPhase('visible'), 40);
    return () => window.clearTimeout(timer);
  }, [phase]);

  return (
    <>
      <span
        ref={triggerRef}
        className={cx('fui-tooltip-anchor', 'fui-tooltip-trigger', className)}
        tabIndex={disabled ? -1 : focusable ? 0 : undefined}
        aria-describedby={present ? tooltipId : undefined}
        onPointerEnter={() => open()}
        onPointerLeave={close}
        onFocus={() => open(true)}
        onBlur={close}
      >
        {children}
      </span>
      {present &&
        createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            data-tone={tone}
            data-phase={phase}
            data-placement={geometry?.placement ?? placement}
            className={cx(
              'fui-tooltip',
              `fui-tooltip--${placement}`,
              contentClassName,
            )}
            style={
              {
                top: geometry?.top ?? 0,
                left: geometry?.left ?? 0,
                width: geometry?.width,
                maxWidth: `${maxWidth}px`,
                visibility: phase === 'measuring' ? 'hidden' : 'visible',
                '--fui-tooltip-rise': `${geometry?.rise ?? 16}px`,
              } as CSSProperties
            }
          >
            <div className="fui-tooltip__content">{content}</div>
          </div>,
          document.body,
        )}
    </>
  );
}
