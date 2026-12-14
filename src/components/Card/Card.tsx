import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './Card.css';

export interface CardProps
  extends Omit<ComponentPropsWithoutRef<'article'>, 'children'> {
  children?: ReactNode;
}

export function Card({ children, className, ...rest }: CardProps) {
  const classes = ['rx-card', className].filter(Boolean).join(' ');

  return (
    <article className={classes} {...rest}>
      {children}
    </article>
  );
}
