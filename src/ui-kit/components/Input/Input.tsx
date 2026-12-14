import { forwardRef, useRef, useState } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import type { FuiSize } from '../../types';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: FuiSize;
  unit?: string;
  clearable?: boolean;
  invalid?: boolean;
  onValueChange?: (value: string) => void;
  onClear?: () => void;
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <path
        d="M2.5 10S5.3 5.4 10 5.4 17.5 10 17.5 10 14.7 14.6 10 14.6 2.5 10 2.5 10Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.35" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <path
        d="M2.5 10S5.3 5.4 10 5.4c1.3 0 2.5.4 3.5.9M17.5 10S14.7 14.6 10 14.6c-1.3 0-2.5-.4-3.5-.9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path d="M4 4l12 12" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <path
        d="M4.5 4.5l7 7m0-7-7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    size = 'md',
    unit,
    clearable = false,
    invalid = false,
    onValueChange,
    onClear,
    className,
    disabled,
    type = 'text',
    value,
    onChange,
    ...rest
  },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPassword = type === 'password';

  const assignRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  const handleClear = () => {
    onValueChange?.('');
    onClear?.();
    inputRef.current?.focus();
  };

  return (
    <div
      className={cx(
        'fui-input',
        `fui-input--${size}`,
        disabled && 'is-disabled',
        invalid && 'is-invalid',
        className,
      )}
    >
      <input
        {...rest}
        ref={assignRef}
        type={isPassword && passwordVisible ? 'text' : type}
        className="fui-input__field"
        value={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={(event) => {
          onChange?.(event);
          onValueChange?.(event.target.value);
        }}
      />
      {unit && <span className="fui-input__unit">{unit}</span>}
      {isPassword && value && (
        <button
          type="button"
          className="fui-input__action"
          aria-label={passwordVisible ? '隐藏密码' : '显示密码'}
          onClick={() => setPasswordVisible((visible) => !visible)}
        >
          {passwordVisible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      )}
      {clearable && value && !disabled && (
        <button
          type="button"
          className="fui-input__action"
          aria-label="清空输入"
          onClick={handleClear}
        >
          <ClearIcon />
        </button>
      )}
    </div>
  );
});
