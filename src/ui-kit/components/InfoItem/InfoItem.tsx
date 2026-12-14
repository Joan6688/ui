import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface InfoItemProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  value: ReactNode;
  unit?: string;
}

export function InfoItem({ label, value, unit, className, ...rest }: InfoItemProps) {
  return (
    <div {...rest} className={cx('fui-info', className)}>
      <span className="fui-info__label">{label}</span>
      <span className="fui-info__value">
        {value}
        {unit && <span className="fui-info__unit">{unit}</span>}
      </span>
    </div>
  );
}
