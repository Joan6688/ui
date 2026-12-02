import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { cx } from '../../utils/cx';

export type TaskStatusState = 'idle' | 'loading' | 'success' | 'error';

type Phase = 'hidden' | 'circle' | 'expanding' | 'visible' | 'collapsing';

export interface TaskStatusProps {
  status: TaskStatusState;
  label: string;
  className?: string;
  'aria-label'?: string;
}

const HEIGHT = 32;
const EXIT_DURATION = 540;

export function TaskStatus({
  status,
  label,
  className,
  'aria-label': ariaLabel,
}: TaskStatusProps) {
  const active = status !== 'idle';
  const [present, setPresent] = useState(active);
  const [phase, setPhase] = useState<Phase>(active ? 'circle' : 'hidden');
  const [targetWidth, setTargetWidth] = useState(HEIGHT);
  const measureRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (!present) return;
    const node = measureRef.current;
    if (!node) return;

    const measure = () => {
      setTargetWidth(Math.max(HEIGHT, Math.ceil(node.offsetWidth)));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);

    return () => observer.disconnect();
  }, [present, label]);

  useEffect(() => {
    if (phase !== 'circle') return;
    const timer = window.setTimeout(() => setPhase('expanding'), 200);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'expanding') return;
    const timer = window.setTimeout(() => setPhase('visible'), 500);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (active) {
      if (!present) {
        setPresent(true);
        setPhase('circle');
      } else if (phase === 'collapsing' || phase === 'hidden') {
        setPhase('circle');
      }
      return;
    }

    if (!present) return;
    setPhase('collapsing');
    const timer = window.setTimeout(() => {
      setPresent(false);
      setPhase('hidden');
    }, EXIT_DURATION);

    return () => window.clearTimeout(timer);
  }, [active]); // phase/present are read only when `active` changes

  if (!present) return null;

  const frameWidth = phase === 'collapsing' ? HEIGHT : targetWidth;
  const shapeWidth =
    phase === 'circle' || phase === 'collapsing' ? HEIGHT : targetWidth;

  const style = {
    width: `${frameWidth}px`,
    '--fui-status-width': `${shapeWidth}px`,
  } as CSSProperties;

  return (
    <span
      className={cx('fui-status', className)}
      data-state={status}
      data-phase={phase}
      role="status"
      aria-live="polite"
      aria-busy={status === 'loading' || undefined}
      aria-label={ariaLabel}
      style={style}
    >
      <span className="fui-status__surface" aria-hidden="true" />
      <span className="fui-status__ring fui-status__ring--loading" aria-hidden="true" />
      <span
        className={cx(
          'fui-status__ring',
          'fui-status__ring--static',
          status === 'success' && 'is-success',
          status === 'error' && 'is-error',
        )}
        aria-hidden="true"
      />
      <span key={`${status}-${label}`} className="fui-status__text">
        {label}
      </span>
      <span ref={measureRef} className="fui-status__measure" aria-hidden="true">
        {label}
      </span>
    </span>
  );
}
