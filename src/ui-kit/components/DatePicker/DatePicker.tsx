import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePopover } from '../../hooks/usePopover';
import { cx } from '../../utils/cx';
import type { DatePickerMode, DatePickerValue, FuiSize } from '../../types';

export interface DatePickerProps {
  value?: DatePickerValue;
  mode?: DatePickerMode;
  placeholder?: string;
  disabled?: boolean;
  minYear?: number;
  maxYear?: number;
  size?: FuiSize;
  onChange?: (value: Date | number) => void;
  className?: string;
  'aria-label'?: string;
}

type ViewLevel = 'day' | 'month' | 'year';

interface DayCell {
  year: number;
  month: number;
  day: number;
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
const pad = (value: number) => String(value).padStart(2, '0');

function parseValue(value: DatePickerValue | undefined): Date | null {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === 'number') {
    if (value > 1000 && value < 3000) return new Date(value, 0, 1);
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function yearOf(value: DatePickerValue | undefined): number | undefined {
  if (typeof value === 'number' && value > 1000 && value < 3000) return value;
  return parseValue(value)?.getFullYear();
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 18 18" width="14" height="14" aria-hidden="true">
      <rect x="2.5" y="3.5" width="13" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.35" />
      <path d="M2.5 7h13M6 2v3M12 2v3" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

function ChevronLeft() {
  return (
    <svg viewBox="0 0 14 14" width="12" height="12" aria-hidden="true">
      <path d="M8.5 3.5 5 7l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg viewBox="0 0 14 14" width="12" height="12" aria-hidden="true">
      <path d="M5.5 3.5 9 7l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronDown({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" className={cx('fui-date-picker__chevron', open && 'is-open')}>
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DatePicker({
  value,
  mode = 'date',
  placeholder = '选择日期',
  disabled = false,
  minYear = 1970,
  maxYear = 2099,
  size = 'md',
  onChange,
  className,
  'aria-label': ariaLabel,
}: DatePickerProps) {
  const now = new Date();
  const selected = parseValue(value);
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState<ViewLevel>(mode === 'date' ? 'day' : mode);
  const [viewYear, setViewYear] = useState(selected?.getFullYear() ?? now.getFullYear());
  const [viewMonth, setViewMonth] = useState(selected?.getMonth() ?? now.getMonth());

  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const panelId = useId();
  const { anchorRef, style } = usePopover(open, { width: 288, estimatedHeight: 348 });

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const openPanel = () => {
    if (disabled) return;
    setLevel(mode === 'date' ? 'day' : mode);
    setViewYear(selected?.getFullYear() ?? now.getFullYear());
    setViewMonth(selected?.getMonth() ?? now.getMonth());
    setOpen(true);
  };

  const displayValue = (() => {
    if (!selected) return '';
    if (mode === 'year') return String(yearOf(value) ?? selected.getFullYear());
    if (mode === 'month') {
      return `${selected.getFullYear()}-${pad(selected.getMonth() + 1)}`;
    }
    return `${selected.getFullYear()}-${pad(selected.getMonth() + 1)}-${pad(selected.getDate())}`;
  })();

  const commit = (next: Date | number) => {
    onChange?.(next);
    setOpen(false);
  };

  const clampYear = (year: number) => Math.min(maxYear, Math.max(minYear, year));

  const shiftMonth = (delta: number) => {
    const date = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(clampYear(date.getFullYear()));
    setViewMonth(date.getMonth());
  };

  const shiftYear = (delta: number) => {
    setViewYear((year) => clampYear(year + delta));
  };

  const rangeStart = Math.floor(viewYear / 12) * 12;
  const rangeEnd = rangeStart + 11;

  const shiftRange = (delta: number) => {
    setViewYear((year) => clampYear(Math.floor(year / 12) * 12 + delta));
  };

  const days: DayCell[] = (() => {
    const first = new Date(viewYear, viewMonth, 1);
    const firstWeekday = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();
    const cells: DayCell[] = [];

    for (let i = firstWeekday - 1; i >= 0; i -= 1) {
      cells.push({ year: viewYear, month: viewMonth - 1, day: prevMonthDays - i });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({ year: viewYear, month: viewMonth, day });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ year: viewYear, month: viewMonth + 1, day: cells.length - (firstWeekday + daysInMonth) + 1 });
    }
    return cells;
  })();

  const pickDay = (cell: DayCell) => {
    if (cell.month !== viewMonth) {
      const normalized = new Date(cell.year, cell.month, cell.day);
      setViewYear(normalized.getFullYear());
      setViewMonth(normalized.getMonth());
      return;
    }
    commit(new Date(cell.year, cell.month, cell.day));
  };

  const pickMonth = (month: number) => {
    setViewYear(clampYear(viewYear));
    setViewMonth(month);
    if (mode === 'month') commit(new Date(viewYear, month, 1));
    else setLevel('day');
  };

  const pickYear = (year: number) => {
    setViewYear(year);
    if (mode === 'year') commit(year);
    else setLevel('month');
  };

  const pickToday = () => {
    const today = new Date();
    if (mode === 'year') commit(today.getFullYear());
    else if (mode === 'month') commit(new Date(today.getFullYear(), today.getMonth(), 1));
    else commit(today);
  };

  const isSelectedDay = (cell: DayCell) =>
    Boolean(
      selected &&
        cell.year === selected.getFullYear() &&
        cell.month === selected.getMonth() &&
        cell.day === selected.getDate(),
    );

  const isToday = (cell: DayCell) =>
    cell.year === now.getFullYear() && cell.month === now.getMonth() && cell.day === now.getDate();

  const title =
    level === 'day'
      ? `${viewYear} 年 ${viewMonth + 1} 月`
      : level === 'month'
        ? `${viewYear} 年`
        : `${rangeStart} – ${rangeEnd}`;

  return (
    <div ref={rootRef} className={cx('fui-date-picker', `fui-date-picker--${size}`, className)}>
      <button
        ref={anchorRef}
        id={labelId}
        type="button"
        aria-label={ariaLabel ?? placeholder}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className={cx('fui-date-picker__trigger', open && 'is-open', !displayValue && 'is-placeholder')}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openPanel())}
      >
        <span className="fui-date-picker__icon">
          <CalendarIcon />
        </span>
        <span className="fui-date-picker__value">{displayValue || placeholder}</span>
        <ChevronDown open={open} />
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-label={title}
            className="fui-date-picker__panel"
            style={style}
          >
            <div className="fui-date-picker__header">
              <button
                type="button"
                className="fui-date-picker__nav"
                aria-label={level === 'day' ? '上一月' : level === 'month' ? '上一年' : '上一段年份'}
                onClick={() => {
                  if (level === 'day') shiftMonth(-1);
                  else if (level === 'month') shiftYear(-1);
                  else shiftRange(-12);
                }}
              >
                <ChevronLeft />
              </button>
              {level === 'year' ? (
                <span className="fui-date-picker__title is-static">{title}</span>
              ) : (
                <button
                  type="button"
                  className="fui-date-picker__title"
                  onClick={() => setLevel(level === 'day' ? 'month' : 'year')}
                >
                  {title}
                </button>
              )}
              <button
                type="button"
                className="fui-date-picker__nav"
                aria-label={level === 'day' ? '下一月' : level === 'month' ? '下一年' : '下一段年份'}
                onClick={() => {
                  if (level === 'day') shiftMonth(1);
                  else if (level === 'month') shiftYear(1);
                  else shiftRange(12);
                }}
              >
                <ChevronRight />
              </button>
            </div>

            {level === 'day' && (
              <>
                <div className="fui-date-picker__weekdays">
                  {WEEKDAYS.map((weekday) => (
                    <span key={weekday}>{weekday}</span>
                  ))}
                </div>
                <div className="fui-date-picker__days">
                  {days.map((cell) => (
                    <button
                      key={`${cell.year}-${cell.month}-${cell.day}`}
                      type="button"
                      className={cx(
                        'fui-date-picker__day',
                        cell.month !== viewMonth && 'is-outside',
                        isSelectedDay(cell) && 'is-selected',
                        isToday(cell) && 'is-today',
                      )}
                      onClick={() => pickDay(cell)}
                    >
                      {cell.day}
                    </button>
                  ))}
                </div>
              </>
            )}

            {level === 'month' && (
              <div className="fui-date-picker__months">
                {Array.from({ length: 12 }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    className={cx(
                      'fui-date-picker__month',
                      selected?.getFullYear() === viewYear &&
                        selected?.getMonth() === index &&
                        'is-selected',
                      now.getFullYear() === viewYear && now.getMonth() === index && 'is-today',
                    )}
                    onClick={() => pickMonth(index)}
                  >
                    {index + 1} 月
                  </button>
                ))}
              </div>
            )}

            {level === 'year' && (
              <div className="fui-date-picker__years">
                {Array.from({ length: 12 }, (_, index) => rangeStart + index)
                  .filter((year) => year >= minYear && year <= maxYear)
                  .map((year) => (
                    <button
                      key={year}
                      type="button"
                      className={cx(
                        'fui-date-picker__year',
                        selected?.getFullYear() === year && 'is-selected',
                        now.getFullYear() === year && 'is-today',
                      )}
                      onClick={() => pickYear(year)}
                    >
                      {year}
                    </button>
                  ))}
              </div>
            )}

            {level === 'day' && (
              <div className="fui-date-picker__footer">
                <button type="button" className="fui-date-picker__today" onClick={pickToday}>
                  今天
                </button>
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
