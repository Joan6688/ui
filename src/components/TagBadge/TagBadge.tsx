import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import type { TagType } from '../../types';

export interface TagBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  type?: TagType;
  dot?: boolean;
  children?: ReactNode;
}

export function TagBadge({ type = 'default', dot = false, className, children, ...rest }: TagBadgeProps) {
  return (
    <span {...rest} className={cx('fui-tag', `fui-tag--${type}`, className)}>
      {dot && <span className="fui-tag__dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
