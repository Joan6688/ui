export interface PointerOrigin {
  x: number;
  y: number;
}

export interface PressMetrics {
  origin: PointerOrigin;
  maxRadius: number;
}

export const CENTER_ORIGIN: PointerOrigin = { x: 50, y: 50 };
export const PRESS_DARKEN = 0.58;
export const EDGE_FEATHER = 10;

function clampPercent(value: number) {
  return Math.min(100, Math.max(0, value));
}

export function getPressMetrics(
  button: HTMLButtonElement,
  clientX: number,
  clientY: number,
): PressMetrics {
  const rect = button.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    return { origin: CENTER_ORIGIN, maxRadius: 0 };
  }

  const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
  const y = Math.min(Math.max(clientY - rect.top, 0), rect.height);
  const maxRadius =
    Math.max(
      Math.hypot(x, y),
      Math.hypot(rect.width - x, y),
      Math.hypot(x, rect.height - y),
      Math.hypot(rect.width - x, rect.height - y),
    ) + EDGE_FEATHER;

  return {
    origin: {
      x: clampPercent((x / rect.width) * 100),
      y: clampPercent((y / rect.height) * 100),
    },
    maxRadius,
  };
}

export function getCenterPressMetrics(
  button: HTMLButtonElement,
): PressMetrics {
  const rect = button.getBoundingClientRect();
  return {
    origin: CENTER_ORIGIN,
    maxRadius:
      Math.hypot(rect.width / 2, rect.height / 2) + EDGE_FEATHER,
  };
}

export function getInversePressedColor(color: string) {
  const match = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color.trim());
  if (!match) return '#fff';

  let hex = match[1];
  if (hex.length === 3) {
    hex = [...hex].map((character) => character + character).join('');
  }

  const channels = [0, 2, 4].map((offset) =>
    Number.parseInt(hex.slice(offset, offset + 2), 16),
  );
  const inverse = channels.map((channel) =>
    Math.round(255 - channel * PRESS_DARKEN),
  );
  return `rgb(${inverse.join(' ')})`;
}
