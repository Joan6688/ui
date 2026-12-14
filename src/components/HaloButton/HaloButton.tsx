import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  CSSProperties,
  ComponentPropsWithoutRef,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react';
import {
  getCenterPressMetrics,
  getInversePressedColor,
  getPressMetrics,
} from '../haloUtils';
import type { PointerOrigin } from '../haloUtils';
import './HaloButton.css';

export interface HaloButtonProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  children: ReactNode;
  width?: number;
  height?: number;
  color?: string;
}

interface PressState {
  pointerId: number;
  effectId: number;
  handled: boolean;
}

interface RippleEffect {
  id: number;
  origin: PointerOrigin;
  maxRadius: number;
  releasing: boolean;
}

interface HaloRippleProps {
  id: number;
  effect: RippleEffect;
  zIndex: number;
  onRemove: (id: number) => void;
  children: ReactNode;
}

function HaloRipple({
  id,
  effect,
  zIndex,
  onRemove,
  children,
}: HaloRippleProps) {
  const layerRef = useRef<HTMLSpanElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const removalTimer = useRef<number | undefined>(undefined);
  const startedAt = useRef(0);
  const releaseHandled = useRef(false);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    startedAt.current = performance.now();
    const animation = layer.animate(
      {
        '--halo-ripple-radius': [
          '0px',
          `${effect.maxRadius}px`,
        ],
      },
      {
        duration: 800,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'both',
      },
    );
    animationRef.current = animation;

    return () => {
      window.clearTimeout(removalTimer.current);
      animation.cancel();
    };
  }, [effect.maxRadius]);

  useEffect(() => {
    if (!effect.releasing || releaseHandled.current) return;
    releaseHandled.current = true;

    const elapsed = performance.now() - startedAt.current;
    if (elapsed >= 600) {
      animationRef.current?.pause();
    }

    removalTimer.current = window.setTimeout(
      () => onRemove(id),
      Math.max(400, 800 - elapsed),
    );
  }, [effect.releasing, id, onRemove]);

  const variables = {
    '--halo-ripple-x': `${effect.origin.x}%`,
    '--halo-ripple-y': `${effect.origin.y}%`,
    '--halo-ripple-radius-max': `${effect.maxRadius}px`,
    zIndex,
  } as CSSProperties;

  return (
    <span
      ref={layerRef}
      className={[
        'halo-button__effect',
        effect.releasing && 'is-releasing',
      ]
        .filter(Boolean)
        .join(' ')}
      style={variables}
      aria-hidden="true"
    >
      <span className="halo-button__effect-dark" />
      <span className="halo-button__effect-text">
        <span className="halo-button__label">{children}</span>
      </span>
    </span>
  );
}

export function HaloButton({
  children,
  width = 360,
  height = 64,
  color = '#468faf',
  className,
  style,
  type = 'button',
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  ...rest
}: HaloButtonProps) {
  const [effects, setEffects] = useState<RippleEffect[]>([]);
  const nextEffectId = useRef(0);
  const pressRef = useRef<PressState | null>(null);
  const keyboardEffectId = useRef<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inverseColor = getInversePressedColor(color);

  const addEffect = useCallback(
    (origin: PointerOrigin, maxRadius: number) => {
      const id = nextEffectId.current;
      nextEffectId.current += 1;
      setEffects((current) => [
        ...current,
        { id, origin, maxRadius, releasing: false },
      ]);
      return id;
    },
    [],
  );

  const releaseEffect = useCallback((id: number) => {
    setEffects((current) =>
      current.map((effect) =>
        effect.id === id && !effect.releasing
          ? { ...effect, releasing: true }
          : effect,
      ),
    );
  }, []);

  const removeEffect = useCallback((id: number) => {
    setEffects((current) =>
      current.filter((effect) => effect.id !== id),
    );
  }, []);

  useEffect(() => {
    const finishPointer = (event: PointerEvent) => {
      const press = pressRef.current;
      if (
        !press ||
        press.pointerId !== event.pointerId ||
        press.handled
      ) {
        return;
      }
      press.handled = true;
      pressRef.current = null;
      releaseEffect(press.effectId);
    };

    const handleWindowPointerUp = (event: PointerEvent) => {
      finishPointer(event);
    };

    const handleWindowPointerCancel = (event: PointerEvent) => {
      finishPointer(event);
    };

    window.addEventListener('pointerup', handleWindowPointerUp);
    window.addEventListener('pointercancel', handleWindowPointerCancel);
    return () => {
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerCancel);
    };
  }, [releaseEffect]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button === 0) {
      const button = buttonRef.current;
      if (button) {
        const metrics = getPressMetrics(
          button,
          event.clientX,
          event.clientY,
        );
        const effectId = addEffect(metrics.origin, metrics.maxRadius);
        pressRef.current = {
          pointerId: event.pointerId,
          effectId,
          handled: false,
        };
      }
    }
    onPointerDown?.(event);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const press = pressRef.current;
    if (
      press &&
      press.pointerId === event.pointerId &&
      !press.handled
    ) {
      press.handled = true;
      pressRef.current = null;
      releaseEffect(press.effectId);
    }
    onPointerUp?.(event);
  };

  const handlePointerCancel = (
    event: ReactPointerEvent<HTMLButtonElement>,
  ) => {
    const press = pressRef.current;
    if (
      press &&
      press.pointerId === event.pointerId &&
      !press.handled
    ) {
      press.handled = true;
      pressRef.current = null;
      releaseEffect(press.effectId);
    }
    onPointerCancel?.(event);
  };

  const handleKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    if (
      !event.repeat &&
      (event.key === ' ' || event.key === 'Enter')
    ) {
      const button = buttonRef.current;
      if (button) {
        if (keyboardEffectId.current !== null) {
          releaseEffect(keyboardEffectId.current);
        }
        const metrics = getCenterPressMetrics(button);
        keyboardEffectId.current = addEffect(
          metrics.origin,
          metrics.maxRadius,
        );
      }
    }
    onKeyDown?.(event);
  };

  const handleKeyUp = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    if (event.key === ' ' || event.key === 'Enter') {
      if (keyboardEffectId.current !== null) {
        releaseEffect(keyboardEffectId.current);
        keyboardEffectId.current = null;
      }
    }
    onKeyUp?.(event);
  };

  const variables = {
    '--halo-button-width': `${width}px`,
    '--halo-button-height': `${height}px`,
    '--halo-color': color,
    '--halo-pressed-inverse-color': inverseColor,
  } as CSSProperties;

  return (
    <button
      {...rest}
      ref={buttonRef}
      type={type}
      className={['halo-button', className].filter(Boolean).join(' ')}
      style={{ ...variables, ...style }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
    >
      <span className="halo-button__base">
        <span className="halo-button__label">{children}</span>
      </span>
      {effects.map((effect, index) => (
        <HaloRipple
          key={effect.id}
          id={effect.id}
          effect={effect}
          zIndex={2 + index}
          onRemove={removeEffect}
        >
          {children}
        </HaloRipple>
      ))}
    </button>
  );
}
