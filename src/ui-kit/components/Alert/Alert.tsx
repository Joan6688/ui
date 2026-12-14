import { useId } from 'react';
import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps {
  open?: boolean;
  tone?: AlertTone;
  title?: ReactNode;
  children?: ReactNode;
  closable?: boolean;
  onClose?: () => void;
  icon?: ReactNode;
  className?: string;
}

function AlertIcon({ tone }: { tone: AlertTone }) {
  if (tone === 'success') {
    return (
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <path
          d="m5.2 8.1 1.9 1.9 3.8-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (tone === 'warning') {
    return (
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path
          d="M8 2.2 14.2 13H1.8L8 2.2Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path d="M8 6v3.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="8" cy="11.4" r="0.7" fill="currentColor" />
      </svg>
    );
  }

  if (tone === 'danger') {
    return (
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <path
          d="m5.7 5.7 4.6 4.6m0-4.6-4.6 4.6"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 7.2v3.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="8" cy="5" r="0.7" fill="currentColor" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <path
        d="M4 4l8 8M12 4l-8 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Alert({
  open = false,
  tone = 'info',
  title,
  children,
  closable = true,
  onClose,
  icon,
  className,
}: AlertProps) {
  const titleId = useId();

  return (
    <div
      className={cx('fui-alert', open && 'is-open', `fui-alert--${tone}`, className)}
      data-tone={tone}
      role="alert"
      aria-hidden={!open}
      aria-labelledby={title ? titleId : undefined}
    >
      <div className="fui-alert__inner">
        <div className="fui-alert__box">
          <span className="fui-alert__icon" aria-hidden="true">
            {icon ?? <AlertIcon tone={tone} />}
          </span>
          <div className="fui-alert__body">
            {title && (
              <div id={titleId} className="fui-alert__title">
                {title}
              </div>
            )}
            {children && <div className="fui-alert__desc">{children}</div>}
          </div>
          {closable && (
            <button
              type="button"
              className="fui-alert__close"
              aria-label="关闭提示"
              tabIndex={open ? 0 : -1}
              onClick={onClose}
            >
              <CloseIcon />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
