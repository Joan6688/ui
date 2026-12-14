import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface TitleBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
}

export function TitleBar({
  title,
  subtitle,
  icon,
  actions,
  onBack,
  backLabel = '返回',
  className,
  ...rest
}: TitleBarProps) {
  return (
    <header {...rest} className={cx('fui-titlebar', className)}>
      <div className="fui-titlebar__left">
        {onBack && (
          <button
            type="button"
            className="fui-titlebar__back"
            aria-label={backLabel}
            onClick={onBack}
          >
            <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
              <path
                d="M10 3 5 8l5 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
        {icon && <span className="fui-titlebar__icon">{icon}</span>}
        <div className="fui-titlebar__text">
          <span className="fui-titlebar__title">{title}</span>
          {subtitle && <span className="fui-titlebar__subtitle">{subtitle}</span>}
        </div>
      </div>
      {actions && <div className="fui-titlebar__actions">{actions}</div>}
    </header>
  );
}
