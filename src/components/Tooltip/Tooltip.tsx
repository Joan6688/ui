import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../../utils/cx';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  /** 悬停/聚焦时显示的内容（可放文本或 `TaskStatus` 等状态组件）。 */
  content: ReactNode;
  children: ReactNode;
  placement?: TooltipPlacement;
  /** 悬停到出现的延迟（毫秒），默认 120。 */
  delay?: number;
  /** 禁用时不显示气泡。 */
  disabled?: boolean;
  className?: string;
}

interface BubblePosition {
  top: number;
  left: number;
  transform: string;
}

const OFFSET = 8;

/**
 * 轻量提示气泡：悬停/键盘聚焦触发，Esc 关闭。
 *
 * 气泡通过 portal 渲染到 `document.body` 并固定定位（置顶，不会被父级
 * `overflow: hidden` 裁切）；默认在触发元素下方水平居中（`placement="bottom"`），
 * 也可显式指定上/左/右。内容为普通 ReactNode，可放 `TaskStatus` / `TagBadge`。
 */
export function Tooltip({
  content,
  children,
  placement = 'bottom',
  delay = 120,
  disabled = false,
  className,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<BubblePosition | null>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef(0);
  const id = useId();

  const updatePosition = useCallback((): void => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    let next: BubblePosition;
    if (placement === 'top') {
      next = {
        top: rect.top - OFFSET,
        left: rect.left + rect.width / 2,
        transform: 'translate(-50%, -100%)',
      };
    } else if (placement === 'left') {
      next = {
        top: rect.top + rect.height / 2,
        left: rect.left - OFFSET,
        transform: 'translate(-100%, -50%)',
      };
    } else if (placement === 'right') {
      next = {
        top: rect.top + rect.height / 2,
        left: rect.right + OFFSET,
        transform: 'translate(0, -50%)',
      };
    } else {
      next = {
        top: rect.bottom + OFFSET,
        left: rect.left + rect.width / 2,
        transform: 'translateX(-50%)',
      };
    }
    setPosition(next);
  }, [placement]);

  useEffect(() => {
    if (!open) return undefined;
    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open, updatePosition]);

  const show = (): void => {
    if (disabled) return;
    if (delay <= 0) {
      setOpen(true);
      return;
    }
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setOpen(true), delay);
  };

  const hide = (): void => {
    window.clearTimeout(timerRef.current);
    timerRef.current = 0;
    setOpen(false);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') hide();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(timerRef.current);
    };
  }, []);

  const bubbleStyle: CSSProperties | undefined = position
    ? {
        top: `${position.top.toString()}px`,
        left: `${position.left.toString()}px`,
        transform: position.transform,
      }
    : undefined;

  return (
    <span
      ref={anchorRef}
      className={cx('fui-tooltip-anchor', className)}
      tabIndex={disabled ? -1 : 0}
      aria-describedby={open ? id : undefined}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {open &&
        position !== null &&
        createPortal(
          <span
            id={id}
            role="tooltip"
            className={cx('fui-tooltip', `fui-tooltip--${placement}`)}
            style={bubbleStyle}
          >
            {content}
          </span>,
          document.body,
        )}
    </span>
  );
}
