import { useId } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useFormContext } from '../Form/formContext';
import type { FormLabelAlign } from '../Form/formContext';

export interface FormItemProps extends HTMLAttributes<HTMLDivElement> {
  label?: ReactNode;
  required?: boolean;
  error?: ReactNode;
  hint?: ReactNode;
  labelWidth?: string | number;
  labelAlign?: FormLabelAlign;
  inline?: boolean;
  htmlFor?: string;
  children?: ReactNode;
}

export function FormItem({
  label,
  required = false,
  error,
  hint,
  labelWidth,
  labelAlign,
  inline = false,
  htmlFor,
  className,
  children,
  ...rest
}: FormItemProps) {
  const context = useFormContext();
  const errorId = useId();

  const width = labelWidth ?? context?.labelWidth;
  const align = labelAlign ?? context?.labelAlign;

  return (
    <div
      {...rest}
      className={cx('fui-form-item', inline && 'is-inline', Boolean(error) && 'has-error', className)}
    >
      {label && (
        <label
          className="fui-form-item__label"
          htmlFor={htmlFor}
          style={{
            width: typeof width === 'number' ? `${width}px` : width,
            textAlign: align,
          }}
        >
          {required && (
            <span className="fui-form-item__required" aria-hidden="true">
              *
            </span>
          )}
          {label}
        </label>
      )}
      <div className="fui-form-item__control">
        {children}
        {error ? (
          <div id={errorId} className="fui-form-item__error" role="alert">
            {error}
          </div>
        ) : (
          hint && <div className="fui-form-item__hint">{hint}</div>
        )}
      </div>
    </div>
  );
}
