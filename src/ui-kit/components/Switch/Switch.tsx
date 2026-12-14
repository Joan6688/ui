import { forwardRef, useState } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';

export type SwitchSize = 'sm' | 'md';

export interface SwitchProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 受控选中状态；不传时组件内部维护。 */
  checked?: boolean;
  /** 非受控初始状态，默认 `false`。 */
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: SwitchSize;
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    checked,
    defaultChecked = false,
    onCheckedChange,
    size = 'md',
    className,
    onClick,
    type = 'button',
    ...rest
  },
  ref,
) {
  const [uncontrolled, setUncontrolled] = useState(defaultChecked);
  const [pulseKey, setPulseKey] = useState(0);
  const isChecked = checked ?? uncontrolled;

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      role="switch"
      aria-checked={isChecked}
      className={cx(
        'fui-switch',
        `fui-switch--${size}`,
        isChecked && 'is-checked',
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const next = !isChecked;
        if (checked === undefined) setUncontrolled(next);
        onCheckedChange?.(next);
        setPulseKey((key) => key + 1);
      }}
    >
      <span className="fui-switch__thumb" aria-hidden="true" />
      {pulseKey > 0 && (
        <span key={pulseKey} className="fui-switch__pulse" aria-hidden="true" />
      )}
    </button>
  );
});
