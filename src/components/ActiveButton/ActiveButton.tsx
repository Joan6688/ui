import { forwardRef, useState } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';

export type ActiveButtonColor = 'teal' | 'blue' | 'amber' | 'green';

export interface ActiveButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  active?: boolean;
  onActiveChange?: (active: boolean) => void;
  color?: ActiveButtonColor;
}

export const ActiveButton = forwardRef<HTMLButtonElement, ActiveButtonProps>(function ActiveButton(
  { active, onActiveChange, color = 'teal', className, children, onClick, type = 'button', ...rest },
  ref,
) {
  const [uncontrolled, setUncontrolled] = useState(false);
  const isActive = active ?? uncontrolled;

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      aria-pressed={isActive}
      className={cx(
        'fui-chip',
        `fui-chip--${color}`,
        isActive && 'is-active',
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        const next = !isActive;
        if (active === undefined) setUncontrolled(next);
        onActiveChange?.(next);
      }}
    >
      <span className="fui-chip__dot" aria-hidden="true" />
      {children}
    </button>
  );
});
