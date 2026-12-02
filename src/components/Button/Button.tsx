import { forwardRef, useState } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'ghost'
  | 'danger'
  | 'danger-ghost';
export type ButtonShape = 'default' | 'circle' | 'checkbox';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  shape?: ButtonShape;
  block?: boolean;
  /** Controlled pressed state for `shape="checkbox"`. */
  pressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  icon?: ReactNode;
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true">
      <path
        d="M2.2 6.3 4.8 8.8 9.8 3.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    shape = 'default',
    block = false,
    pressed,
    onPressedChange,
    icon,
    className,
    children,
    onClick,
    type = 'button',
    disabled,
    ...rest
  },
  ref,
) {
  const isToggle = shape === 'checkbox';
  const [uncontrolledPressed, setUncontrolledPressed] = useState(false);
  const isPressed = pressed ?? uncontrolledPressed;

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      disabled={disabled}
      aria-pressed={isToggle ? isPressed : undefined}
      className={cx(
        'fui-button',
        `fui-button--${variant}`,
        `fui-button--${size}`,
        `fui-button--${shape}`,
        block && 'fui-button--block',
        isPressed && 'is-pressed',
        disabled && 'is-disabled',
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (isToggle) {
          const next = !isPressed;
          if (pressed === undefined) setUncontrolledPressed(next);
          onPressedChange?.(next);
        }
      }}
    >
      {isToggle && (
        <span className="fui-button__check" aria-hidden="true">
          {isPressed && <CheckIcon />}
        </span>
      )}
      {icon && (
        <span className="fui-button__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {shape !== 'circle' && children}
    </button>
  );
});
