import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { cx } from '../../utils/cx';

export interface ProgressBarProps {
  value: number;
  max?: number;
  showValue?: boolean;
  disabled?: boolean;
  /** 只读展示（如自动推进的任务进度）：不渲染手柄，也不可拖动。 */
  readOnly?: boolean;
  onChange?: (value: number) => void;
  'aria-label'?: string;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  showValue = false,
  disabled = false,
  readOnly = false,
  onChange,
  'aria-label': ariaLabel = '进度',
  className,
}: ProgressBarProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const percent = Math.max(0, Math.min(100, (value / max) * 100));
  const interactive = !disabled && !readOnly;

  const updateFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track || disabled) return;

    const rect = track.getBoundingClientRect();
    if (rect.width === 0) return;
    const next = Math.max(0, Math.min(max, ((clientX - rect.left) / rect.width) * max));
    onChange?.(Math.round(next * 10) / 10);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setDragging(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || !onChange) return;

    const step = event.shiftKey ? 10 : 1;
    let next = value;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = value + step;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = value - step;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = max;
    else return;

    event.preventDefault();
    onChange(Math.max(0, Math.min(max, Math.round(next * 10) / 10)));
  };

  return (
    <div
      className={cx(
        'fui-progress',
        disabled && 'is-disabled',
        readOnly && 'is-readonly',
        className,
      )}
    >
      <div
        ref={trackRef}
        className={cx('fui-progress__track', dragging && 'is-dragging')}
        role={readOnly ? 'progressbar' : 'slider'}
        tabIndex={readOnly ? undefined : disabled ? -1 : 0}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.round(value * 10) / 10}
        aria-valuetext={`${Math.round(percent)}%`}
        aria-disabled={disabled || undefined}
        onPointerDown={interactive ? handlePointerDown : undefined}
        onPointerMove={interactive ? handlePointerMove : undefined}
        onPointerUp={interactive ? handlePointerUp : undefined}
        onPointerCancel={interactive ? handlePointerUp : undefined}
        onKeyDown={interactive ? handleKeyDown : undefined}
      >
        <div className="fui-progress__fill" style={{ width: `${percent}%` }} />
        {!readOnly && (
          <div className="fui-progress__handle" style={{ left: `${percent}%` }} />
        )}
      </div>
      {showValue && <span className="fui-progress__value">{Math.round(percent)}%</span>}
    </div>
  );
}
