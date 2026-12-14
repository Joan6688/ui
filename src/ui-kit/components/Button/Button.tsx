import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';

/**
 * 视觉层级：只表达强调程度，不携带业务语义。
 * 与 `tone` 正交，可以自由组合。
 */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'link';

/** 业务语义色；`default` 使用品牌青色。 */
export type ButtonTone = 'default' | 'success' | 'warning' | 'danger';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * 几何轮廓。`circle` 仅用于纯图标按钮；
 * 复选、单选与状态圆点属于选择控件或状态指示，不是按钮形状。
 */
export type ButtonShape = 'default' | 'square' | 'pill' | 'circle';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 视觉层级，默认 `primary`。 */
  variant?: ButtonVariant;
  /** 业务语义色，默认 `default`（品牌青）。 */
  tone?: ButtonTone;
  /** 尺寸，默认 `md`。 */
  size?: ButtonSize;
  /** 轮廓，默认 `default`；`circle` 请配合纯图标用法。 */
  shape?: ButtonShape;
  /** 占满可用宽度。 */
  block?: boolean;
  /** 加载中：显示 spinner、设置 aria-busy，并阻止重复提交。 */
  loading?: boolean;
  /** 加载中替换的文案；不传则保留原 children。 */
  loadingText?: string;
  /** 前置图标；不传 children 时即为纯图标按钮，请提供 aria-label。 */
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    tone = 'default',
    size = 'md',
    shape = 'default',
    block = false,
    loading = false,
    loadingText,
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
  const iconOnly = children === undefined || children === null || children === false;
  const label = loading && loadingText ? loadingText : children;

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      className={cx(
        'fui-button',
        `fui-button--${variant}`,
        `fui-button--tone-${tone}`,
        `fui-button--${size}`,
        `fui-button--shape-${shape}`,
        iconOnly && 'fui-button--icon-only',
        block && 'fui-button--block',
        loading && 'is-loading',
        className,
      )}
      onClick={(event) => {
        if (loading || disabled) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    >
      {loading ? (
        <span className="fui-button__spinner" aria-hidden="true" />
      ) : (
        icon && (
          <span className="fui-button__icon" aria-hidden="true">
            {icon}
          </span>
        )
      )}
      {!iconOnly && <span className="fui-button__label">{label}</span>}
    </button>
  );
});
