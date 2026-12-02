import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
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

/**
 * 轻量提示气泡：悬停/键盘聚焦触发，Esc 关闭，挂载在触发元素旁的绝对定位层。
 *
 * 用于把「状态提示」以 tooltip 形式提供，避免在面板正文里堆文字；内容为普通
 * ReactNode，可直接放 `TaskStatus` / `TagBadge` 等状态组件。
 */
export function Tooltip({
  content,
  children,
  placement = 'top',
  delay = 120,
  disabled = false,
  className,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef(0);
  const id = useId();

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

  return (
    <span
      className={cx('fui-tooltip-anchor', className)}
      tabIndex={disabled ? -1 : 0}
      aria-describedby={open ? id : undefined}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {open && (
        <span
          id={id}
          role="tooltip"
          className={cx('fui-tooltip', `fui-tooltip--${placement}`)}
        >
          {content}
        </span>
      )}
    </span>
  );
}
