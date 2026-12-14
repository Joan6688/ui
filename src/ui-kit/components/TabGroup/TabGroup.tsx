import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import type { TabOption } from '../../types';

export interface TabGroupProps {
  tabs: TabOption[];
  value: string | number;
  onChange?: (value: string | number) => void;
  'aria-label'?: string;
  className?: string;
}

export function TabGroup({
  tabs,
  value,
  onChange,
  'aria-label': ariaLabel = '标签页',
  className,
}: TabGroupProps) {
  const listRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();

    const buttons = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [],
    );
    if (buttons.length === 0) return;

    const current = Math.max(0, buttons.indexOf(document.activeElement as HTMLButtonElement));
    let next = current;

    if (event.key === 'ArrowRight') next = (current + 1) % buttons.length;
    if (event.key === 'ArrowLeft') next = (current - 1 + buttons.length) % buttons.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = buttons.length - 1;

    buttons[next]?.focus();
    const target = tabs[next];
    if (target) onChange?.(target.value);
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cx('fui-tabs', className)}
      onKeyDown={handleKeyDown}
    >
      {tabs.map((tab) => {
        const selected = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className={cx('fui-tabs__tab', selected && 'is-active')}
            onClick={() => {
              if (!selected) onChange?.(tab.value);
            }}
          >
            {tab.icon && <span className="fui-tabs__icon">{tab.icon}</span>}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
