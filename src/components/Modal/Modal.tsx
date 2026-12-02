import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { KeyboardEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  width?: number | string;
  closable?: boolean;
  maskClosable?: boolean;
  showFooter?: boolean;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  padded?: boolean;
  className?: string;
  bodyClassName?: string;
}

type ModalPhase = 'hidden' | 'entering' | 'open' | 'closing';

const EXIT_DURATION = 300;

function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = 440,
  closable = true,
  maskClosable = true,
  showFooter = true,
  confirmText = '确定',
  cancelText = '取消',
  onConfirm,
  onCancel,
  padded = true,
  className,
  bodyClassName,
}: ModalProps) {
  const [present, setPresent] = useState(open);
  const [phase, setPhase] = useState<ModalPhase>(open ? 'entering' : 'hidden');
  const panelRef = useRef<HTMLDivElement>(null);
  const exitTimer = useRef<number | undefined>(undefined);
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (open) {
      window.clearTimeout(exitTimer.current);
      if (!present) {
        setPresent(true);
        setPhase('entering');
      } else if (phase === 'closing' || phase === 'hidden') {
        setPhase('entering');
      }
      return;
    }

    if (!present) return;

    setPhase('closing');
    exitTimer.current = window.setTimeout(() => {
      setPresent(false);
      setPhase('hidden');
    }, EXIT_DURATION);

    return () => window.clearTimeout(exitTimer.current);
  }, [open]);

  useEffect(() => {
    if (!present || phase !== 'entering') return;
    const timer = window.setTimeout(() => setPhase('open'), 30);
    return () => window.clearTimeout(timer);
  }, [present, phase]);

  useEffect(() => {
    if (!present) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [present]);

  if (!present || typeof document === 'undefined') return null;

  const handlePanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !panelRef.current) return;

    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (document.activeElement === panelRef.current) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const resolvedFooter =
    footer !== undefined ? (
      footer
    ) : showFooter ? (
      <>
        <Button
          variant="secondary"
          onClick={() => {
            onCancel?.();
            onClose();
          }}
        >
          {cancelText}
        </Button>
        <Button variant="primary" onClick={onConfirm}>
          {confirmText}
        </Button>
      </>
    ) : null;

  return createPortal(
    <div
      className="fui-modal__mask"
      data-phase={phase}
      onPointerDown={(event) => {
        if (maskClosable && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title ? undefined : '对话框'}
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={cx('fui-modal__panel', className)}
        style={{ width: typeof width === 'number' ? `${width}px` : width }}
        onKeyDown={handlePanelKeyDown}
      >
        <div className="fui-modal__header">
          <div id={titleId} className="fui-modal__title">
            {title}
          </div>
          {closable && (
            <button type="button" className="fui-modal__close" aria-label="关闭" onClick={onClose}>
              <CloseIcon />
            </button>
          )}
        </div>
        <div className={cx('fui-modal__body', padded && 'is-padded', bodyClassName)}>{children}</div>
        {resolvedFooter && <div className="fui-modal__footer">{resolvedFooter}</div>}
      </div>
    </div>,
    document.body,
  );
}
