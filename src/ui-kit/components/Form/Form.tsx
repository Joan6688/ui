import { useMemo } from 'react';
import type { CSSProperties, FormHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { FormContext } from './formContext';
import type { FormLabelAlign } from './formContext';

export interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  labelWidth?: string | number;
  labelAlign?: FormLabelAlign;
  gap?: string;
  columns?: number;
}

export function Form({
  labelWidth = '80px',
  labelAlign = 'right',
  gap = '16px',
  columns = 1,
  className,
  style,
  onSubmit,
  children,
  ...rest
}: FormProps) {
  const widthValue = typeof labelWidth === 'number' ? `${labelWidth}px` : labelWidth;

  const context = useMemo(
    () => ({ labelWidth: widthValue, labelAlign }),
    [widthValue, labelAlign],
  );

  const vars = {
    '--fui-form-cols': columns,
    '--fui-form-gap': gap,
    '--fui-form-label-width': widthValue,
    '--fui-form-label-align': labelAlign,
    ...style,
  } as CSSProperties;

  return (
    <FormContext.Provider value={context}>
      <form
        {...rest}
        className={cx('fui-form', className)}
        style={vars}
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit?.(event);
        }}
      >
        {children}
      </form>
    </FormContext.Provider>
  );
}
