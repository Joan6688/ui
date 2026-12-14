import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Card } from '../../../components/Card';
import { cx } from '../../utils/cx';

export interface PanelCardProps
  extends Omit<ComponentPropsWithoutRef<'article'>, 'title'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  extra?: ReactNode;
  footer?: ReactNode;
  padded?: boolean;
  children?: ReactNode;
}

export function PanelCard({
  title,
  subtitle,
  extra,
  footer,
  padded = true,
  className,
  children,
  ...rest
}: PanelCardProps) {
  const hasHeader = Boolean(title || subtitle || extra);

  return (
    <Card {...rest} className={cx('fui-panel', className)}>
      {hasHeader && (
        <header className="fui-panel__header">
          <div className="fui-panel__heading">
            {title && <h3 className="fui-panel__title">{title}</h3>}
            {subtitle && <p className="fui-panel__subtitle">{subtitle}</p>}
          </div>
          {extra && <div className="fui-panel__extra">{extra}</div>}
        </header>
      )}
      <div className={cx('fui-panel__body', padded && 'is-padded')}>{children}</div>
      {footer && <footer className="fui-panel__footer">{footer}</footer>}
    </Card>
  );
}
