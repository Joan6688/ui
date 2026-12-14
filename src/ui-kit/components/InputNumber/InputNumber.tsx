import { forwardRef, useState } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import type { FuiSize } from '../../types';

export interface InputNumberProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'onChange' | 'min' | 'max' | 'step' | 'type'> {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  size?: FuiSize;
  onChange?: (value: number) => void;
}

export const InputNumber = forwardRef<HTMLInputElement, InputNumberProps>(function InputNumber(
  {
    value,
    min = -Infinity,
    max = Infinity,
    step = 1,
    unit,
    size = 'md',
    onChange,
    className,
    disabled,
    placeholder,
    ...rest
  },
  ref,
) {
  const [draft, setDraft] = useState<string | null>(null);

  const clamp = (next: number) => Math.min(max, Math.max(min, next));
  const canDecrease = !disabled && value - step >= min;
  const canIncrease = !disabled && value + step <= max;

  const commit = (next: number) => {
    const clamped = clamp(next);
    if (!Number.isNaN(clamped)) onChange?.(clamped);
  };

  return (
    <div
      className={cx(
        'fui-number',
        `fui-number--${size}`,
        disabled && 'is-disabled',
        className,
      )}
    >
      <button
        type="button"
        className="fui-number__step"
        aria-label="减少数值"
        disabled={!canDecrease}
        onClick={() => commit(value - step)}
      >
        <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
          <path d="M2.5 6h7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>
      <input
        {...rest}
        ref={ref}
        type="text"
        inputMode="decimal"
        className="fui-number__field"
        value={draft ?? String(value)}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={(event) => {
          setDraft(String(value));
          rest.onFocus?.(event);
        }}
        onChange={(event) => {
          const raw = event.target.value;
          setDraft(raw);
          if (raw.trim() === '' || raw === '-' || raw === '.') return;
          const parsed = Number(raw);
          if (Number.isFinite(parsed)) commit(parsed);
        }}
        onBlur={(event) => {
          setDraft(null);
          rest.onBlur?.(event);
        }}
      />
      {unit && <span className="fui-number__unit">{unit}</span>}
      <button
        type="button"
        className="fui-number__step"
        aria-label="增加数值"
        disabled={!canIncrease}
        onClick={() => commit(value + step)}
      >
        <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
          <path d="M6 2.5v7M2.5 6h7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
});
