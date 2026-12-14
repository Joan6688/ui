import { useEffect, useRef, useState } from 'react';
import type {
  CSSProperties,
  ComponentPropsWithoutRef,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react';
import {
  CENTER_ORIGIN,
  EDGE_FEATHER,
  getCenterPressMetrics,
  getInversePressedColor,
  getPressMetrics,
} from '../haloUtils';
import type {
  PointerOrigin,
  PressMetrics,
} from '../haloUtils';
import './HaloToggleButton.css';

export interface HaloToggleButtonProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  children: ReactNode;
  width?: number;
  height?: number;
  color?: string;
  defaultActive?: boolean;
  onActiveChange?: (active: boolean) => void;
}

interface ToggleLayer {
  id: number;
  color: 'light' | 'dark';
  origin: PointerOrigin;
  maxRadius: number;
  base: boolean;
}

interface CssRegistry {
  registerProperty?: (definition: {
    name: string;
    syntax: string;
    inherits: boolean;
    initialValue: string;
  }) => void;
}

function registerRadiusProperty(name: string) {
  const registry = (
    typeof CSS === 'undefined' ? null : CSS
  ) as (CssRegistry & typeof CSS) | null;
  try {
    registry?.registerProperty?.({
      name,
      syntax: '<length>',
      inherits: true,
      initialValue: '0px',
    });
  } catch {
    // The property is already registered by an earlier instance.
  }
}

function getRadiusVariable(id: number) {
  return `--halo-toggle-layer-${id}-radius`;
}

function radialSize(maxRadius: number) {
  return maxRadius + EDGE_FEATHER * 2;
}

function insideMask(layer: ToggleLayer) {
  const radius = getRadiusVariable(layer.id);
  return `radial-gradient(circle ${radialSize(layer.maxRadius)}px at ${layer.origin.x}% ${layer.origin.y}%, #000 0, #000 var(${radius}, 0px), transparent calc(var(${radius}, 0px) + ${EDGE_FEATHER}px))`;
}

function outsideMask(layer: ToggleLayer) {
  const radius = getRadiusVariable(layer.id);
  return `radial-gradient(circle ${radialSize(layer.maxRadius)}px at ${layer.origin.x}% ${layer.origin.y}%, transparent 0, transparent var(${radius}, 0px), #000 calc(var(${radius}, 0px) + ${EDGE_FEATHER}px))`;
}

function getLayerMaskStyle(
  layers: ToggleLayer[],
  index: number,
): CSSProperties {
  const layer = layers[index];
  const masks: string[] = [];

  if (!layer.base) {
    masks.push(insideMask(layer));
  }

  for (let next = index + 1; next < layers.length; next += 1) {
    if (layers[next].color === 'light') {
      masks.push(outsideMask(layers[next]));
    }
  }

  if (masks.length === 0) return {};

  return {
    maskImage: masks.join(', '),
    WebkitMaskImage: masks.join(', '),
    maskMode: 'alpha',
    maskComposite: masks.map(() => 'intersect').join(', '),
  };
}

export function HaloToggleButton({
  children,
  width = 360,
  height = 64,
  color = '#468faf',
  defaultActive = false,
  onActiveChange,
  className,
  style,
  type = 'button',
  onPointerDown,
  onKeyDown,
  ...rest
}: HaloToggleButtonProps) {
  const [layers, setLayers] = useState<ToggleLayer[]>(() => [
    {
      id: 0,
      color: defaultActive ? 'dark' : 'light',
      origin: CENTER_ORIGIN,
      maxRadius: 0,
      base: true,
    },
  ]);
  const nextLayerId = useRef(1);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const animationsRef = useRef(new Map<number, Animation>());
  const inverseColor = getInversePressedColor(color);
  const active = layers[layers.length - 1]?.color === 'dark';

  useEffect(
    () => () => {
      animationsRef.current.forEach((animation) => animation.cancel());
      animationsRef.current.clear();
    },
    [],
  );

  useEffect(() => {
    if (layers.length !== 1) return;
    animationsRef.current.forEach((animation) => animation.cancel());
    animationsRef.current.clear();
  }, [layers]);

  const toggle = (metrics: PressMetrics) => {
    const nextActive = !active;
    const id = nextLayerId.current;
    nextLayerId.current += 1;
    const property = getRadiusVariable(id);
    registerRadiusProperty(property);

    const layer: ToggleLayer = {
      id,
      color: nextActive ? 'dark' : 'light',
      origin: metrics.origin,
      maxRadius: metrics.maxRadius,
      base: false,
    };
    setLayers((current) => [...current, layer]);
    onActiveChange?.(nextActive);

    const button = buttonRef.current;
    if (button) {
      const animation = button.animate(
        { [property]: ['0px', `${metrics.maxRadius}px`] },
        {
          duration: 800,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both',
        },
      );
      animationsRef.current.set(id, animation);
      animation.finished
        .then(() => {
          setLayers((current) => {
            const top = current[current.length - 1];
            if (!top || top.id !== id) return current;
            return [{ ...top, base: true }];
          });
        })
        .catch(() => {
          // Canceled animations have nothing to commit.
        });
    }
  };

  const handlePointerDown = (
    event: ReactPointerEvent<HTMLButtonElement>,
  ) => {
    if (event.button === 0) {
      const button = buttonRef.current;
      if (button) {
        toggle(getPressMetrics(button, event.clientX, event.clientY));
      }
    }
    onPointerDown?.(event);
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
        toggle(getCenterPressMetrics(button));
      }
    }
    onKeyDown?.(event);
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
      aria-pressed={active}
      className={[
        'halo-toggle-button',
        active && 'is-dark',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ ...variables, ...style }}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
    >
      <span className="halo-toggle-button__accessible">
        {children}
      </span>
      {layers.map((layer, index) => (
        <span
          key={layer.id}
          className={`halo-toggle-button__layer halo-toggle-button__layer--${layer.color}`}
          style={{
            zIndex: index + 1,
            ...getLayerMaskStyle(layers, index),
          }}
          aria-hidden="true"
        >
          <span className="halo-toggle-button__label">
            {children}
          </span>
        </span>
      ))}
    </button>
  );
}
