import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties, ReactNode } from 'react';
import { Button } from '../Button/Button';
import { cx } from '../../utils/cx';

export type PopconfirmTone = 'default' | 'info' | 'success' | 'warning' | 'danger';
export type PopconfirmPlacement = 'top' | 'bottom';

type Phase = 'measuring' | 'entering' | 'visible' | 'leaving';

export interface PopconfirmProps {
  children: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  tone?: PopconfirmTone;
  placement?: PopconfirmPlacement;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  focusable?: boolean;
  className?: string;
}

interface Geometry {
  top: number;
  left: number;
  width: number;
  rise: number;
  placement: PopconfirmPlacement;
}

const EXIT_DURATION = 360;

export function Popconfirm({
  children,
  title,
  description,
  tone = 'warning',
  placement = 'top',
  confirmText = '确定',
  cancelText = '取消',
  onConfirm,
  onCancel,
  open,
  onOpenChange,
  disabled = false,
  focusable = false,
  className,
}: PopconfirmProps) {
  const [innerOpen, setInnerOpen] = useState(false);
  const isControlled = open !== undefined;
  const isOpen = open ?? innerOpen;
  const [present, setPresent] = useState(isOpen);
  const [phase, setPhase] = useState<Phase>('measuring');
  const [geometry, setGeometry] = useState<Geometry>();

  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const exitTimer = useRef<number | undefined>(undefined);
  const panelId = useId();
  const titleId = useId();

  const setOpen = (next: boolean) => {
    if (disabled && next) return;
    if (!isControlled) setInnerOpen(next);
    onOpenChange?.(next);
  };

  const close = () => setOpen(false);

  useEffect(() => {
    if (isOpen) {
      if (!present) {
        setPresent(true);
        setPhase('measuring');
        setGeometry(undefined);
      } else if (phase === 'leaving') {
        setPhase('measuring');
        setGeometry(undefined);
      }
      return;
    }

    if (!present) return;

    setPhase('leaving');
    exitTimer.current = window.setTimeout(() => {
      setPresent(false);
      setPhase('measuring');
      setGeometry(undefined);
    }, EXIT_DURATION);

    return () => window.clearTimeout(exitTimer.current);
  }, [isOpen]); // presence/phase are only read when `open` changes

  useLayoutEffect(() => {
    if (!present || phase === 'leaving') return;
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;

    const place = () => {
      const target = trigger.getBoundingClientRect();
      const width = Math.min(panel.offsetWidth, window.innerWidth - 16);
      const height = panel.offsetHeight;
      const above = target.top - height - 8;
      const below = target.bottom + 8;
      const useBottom = placement === 'bottom' || above < 8;
      const top = useBottom ? below : above;
      const left = target.left + target.width / 2 - width / 2;

      setGeometry({
        top: Math.max(8, Math.min(top, window.innerHeight - height - 8)),
        left: Math.max(8, Math.min(left, window.innerWidth - width - 8)),
        width,
        rise: useBottom ? 0 : target.height + 12,
        placement: useBottom ? 'bottom' : 'top',
      });
    };

    place();
    if (phase === 'measuring') setPhase('entering');

    const observer = new ResizeObserver(place);
    observer.observe(panel);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [present, phase, title, description, placement]);

  useEffect(() => {
    if (phase !== 'entering') return;
    const timer = window.setTimeout(() => setPhase('visible'), 40);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (!present) return;
    return () => {
      if (panelRef.current?.contains(document.activeElement)) {
        triggerRef.current?.focus();
      }
    };
  }, [present]);

  useEffect(() => {
    if (phase !== 'visible' || !present) return;
    panelRef.current?.querySelector<HTMLButtonElement>('.fui-popconfirm__actions button')?.focus();
  }, [phase, present]);

  useEffect(() => {
    if (!present || phase === 'leaving') return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      close();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };

    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [present, phase]);

  return (
    <>
      <span
        ref={triggerRef}
        className={cx('fui-popconfirm-trigger', className)}
        tabIndex={focusable && !disabled ? 0 : undefined}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={present ? panelId : undefined}
        onClick={() => setOpen(!isOpen)}
        onKeyDown={(event) => {
          if (!focusable) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpen(!isOpen);
          }
        }}
      >
        {children}
      </span>

      {present &&
        createPortal(
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId}
            data-tone={tone}
            data-phase={phase}
            data-placement={geometry?.placement ?? placement}
            className="fui-popconfirm"
            style={
              {
                top: geometry?.top ?? 0,
                left: geometry?.left ?? 0,
                width: geometry?.width,
                visibility: phase === 'measuring' ? 'hidden' : 'visible',
                '--fui-popconfirm-rise': `${geometry?.rise ?? 16}px`,
              } as CSSProperties
            }
          >
            <div className="fui-popconfirm__content">
              <div id={titleId} className="fui-popconfirm__title">
                {title}
              </div>
              {description && <div className="fui-popconfirm__desc">{description}</div>}
              <div className="fui-popconfirm__actions">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    onCancel?.();
                    close();
                  }}
                >
                  {cancelText}
                </Button>
                <Button
                  variant="primary"
                  tone={tone === 'danger' ? 'danger' : 'default'}
                  size="sm"
                  onClick={() => {
                    onConfirm?.();
                    close();
                  }}
                >
                  {confirmText}
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
