import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { cx } from '../../utils/cx';
import type { ChartSeries } from '../../types';

export interface LineChartProps {
  series: ChartSeries[];
  xLabels: Array<string | number>;
  yLeftLabel?: string;
  yRightLabel?: string;
  yLeftMin?: number;
  yLeftMax?: number;
  yRightMin?: number;
  yRightMax?: number;
  showLegend?: boolean;
  height?: number;
  className?: string;
  onHover?: (payload: { index: number; label: string | number; series: ChartSeries[] }) => void;
}

const PALETTE = [
  'var(--fui-chart-1)',
  'var(--fui-chart-2)',
  'var(--fui-chart-3)',
  'var(--fui-chart-4)',
  'var(--fui-chart-5)',
];

const TICKS = 5;

function buildDomain(values: number[], min?: number, max?: number): [number, number] {
  const finite = values.filter((value) => Number.isFinite(value));
  let low = min ?? (finite.length > 0 ? Math.min(...finite) : 0);
  let high = max ?? (finite.length > 0 ? Math.max(...finite) : 1);

  if (!Number.isFinite(low) || !Number.isFinite(high)) return [0, 1];
  if (low === high) {
    const padding = Math.abs(low) * 0.1 || 1;
    low -= padding;
    high += padding;
  } else if (min === undefined || max === undefined) {
    const padding = (high - low) * 0.12;
    if (min === undefined) low -= padding;
    if (max === undefined) high += padding;
  }

  return [low, high];
}

function decimalsFor(span: number): number {
  const step = span / TICKS;
  if (step >= 10) return 0;
  if (step >= 1) return 1;
  if (step >= 0.1) return 2;
  return 3;
}

function formatValue(value: number, decimals: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function LineChart({
  series,
  xLabels,
  yLeftLabel,
  yRightLabel,
  yLeftMin,
  yLeftMax,
  yRightMin,
  yRightMax,
  showLegend = true,
  height = 280,
  className,
  onHover,
}: LineChartProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(720);
  const [hover, setHover] = useState<{ index: number; left: number; top: number } | null>(null);
  const gradientId = useId().replace(/:/g, '');
  const hasData = series.length > 0 && xLabels.length > 0;

  useLayoutEffect(() => {
    const element = wrapRef.current;
    if (!element) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setWidth(Math.max(320, Math.floor(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const hasRightAxis = series.some((item) => item.axis === 'right');
  const leftSeries = series.filter((item) => item.axis !== 'right');
  const rightSeries = series.filter((item) => item.axis === 'right');

  const leftValues = leftSeries.flatMap((item) => item.data);
  const rightValues = rightSeries.flatMap((item) => item.data);

  const [leftLow, leftHigh] = buildDomain(leftValues, yLeftMin, yLeftMax);
  const [rightLow, rightHigh] = buildDomain(rightValues, yRightMin, yRightMax);

  const padTop = 24;
  const padBottom = 34;
  const padLeft = 48;
  const padRight = hasRightAxis ? 48 : 16;
  const plotWidth = Math.max(1, width - padLeft - padRight);
  const plotHeight = Math.max(1, height - padTop - padBottom);
  const leftDecimals = decimalsFor(leftHigh - leftLow);
  const rightDecimals = decimalsFor(rightHigh - rightLow);

  const colorOf = (item: ChartSeries, index: number) => item.color ?? PALETTE[index % PALETTE.length];

  const xAt = (index: number) =>
    xLabels.length <= 1 ? padLeft + plotWidth / 2 : padLeft + (plotWidth * index) / (xLabels.length - 1);

  const yAt = (item: ChartSeries, value: number) => {
    const isRight = item.axis === 'right';
    const low = isRight ? rightLow : leftLow;
    const high = isRight ? rightHigh : leftHigh;
    const ratio = (value - low) / (high - low || 1);
    return padTop + plotHeight * (1 - Math.max(0, Math.min(1, ratio)));
  };

  const linePath = (item: ChartSeries) =>
    item.data
      .map((value, index) => `${index === 0 ? 'M' : 'L'}${xAt(index).toFixed(2)},${yAt(item, value).toFixed(2)}`)
      .join(' ');

  const areaPath = (item: ChartSeries) => {
    if (item.data.length === 0) return '';
    const baseline = padTop + plotHeight;
    const start = `${xAt(0).toFixed(2)},${baseline.toFixed(2)}`;
    const body = item.data
      .map((value, index) => `L${xAt(index).toFixed(2)},${yAt(item, value).toFixed(2)}`)
      .join(' ');
    const end = `${xAt(item.data.length - 1).toFixed(2)},${baseline.toFixed(2)}`;
    return `M${start} ${body} L${end} Z`;
  };

  const xTickCount = Math.min(width < 480 ? 4 : width < 720 ? 5 : 6, xLabels.length);
  const xTickIndices = Array.from({ length: xTickCount }, (_, index) =>
    xLabels.length <= 1 ? 0 : Math.round((index * (xLabels.length - 1)) / (xTickCount - 1 || 1)),
  ).filter((value, index, array) => array.indexOf(value) === index);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!hasData || !svgRef.current || !wrapRef.current) return;

    const svgRect = svgRef.current.getBoundingClientRect();
    const wrapRect = wrapRef.current.getBoundingClientRect();
    const scale = width / (svgRect.width || width);
    const localX = (event.clientX - svgRect.left) * scale;
    const localY = (event.clientY - svgRect.top) * (height / (svgRect.height || height));

    if (localY < 0 || localY > height || localX < padLeft || localX > width - padRight) {
      setHover(null);
      return;
    }

    const ratio = (localX - padLeft) / (plotWidth || 1);
    const index = Math.max(0, Math.min(xLabels.length - 1, Math.round(ratio * (xLabels.length - 1))));

    setHover({
      index,
      left: event.clientX - wrapRect.left,
      top: event.clientY - wrapRect.top,
    });
    onHover?.({ index, label: xLabels[index], series });
  };

  return (
    <div
      ref={wrapRef}
      className={cx('fui-chart', className)}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHover(null)}
    >
      {showLegend && series.length > 0 && (
        <div className="fui-chart__legend">
          {series.map((item, index) => (
            <span key={`${item.name}-${index}`} className="fui-chart__legend-item">
              <span className="fui-chart__legend-line" style={{ background: colorOf(item, index) }} />
              {item.name}
            </span>
          ))}
        </div>
      )}

      {!hasData ? (
        <div className="fui-chart__empty" style={{ height }}>
          暂无数据
        </div>
      ) : (
        <div className="fui-chart__canvas">
          <svg
            ref={svgRef}
            className="fui-chart__svg"
            viewBox={`0 0 ${width} ${height}`}
            width="100%"
            height={height}
            role="img"
            aria-label="折线图"
          >
            <defs>
              {series.map((item, index) =>
                item.area ? (
                  <linearGradient
                    key={`gradient-${index}`}
                    id={`${gradientId}-area-${index}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={colorOf(item, index)} stopOpacity="0.16" />
                    <stop offset="100%" stopColor={colorOf(item, index)} stopOpacity="0" />
                  </linearGradient>
                ) : null,
              )}
            </defs>

            {Array.from({ length: TICKS + 1 }, (_, index) => {
              const y = padTop + (plotHeight * index) / TICKS;
              const leftValue = leftHigh - ((leftHigh - leftLow) * index) / TICKS;
              const rightValue = rightHigh - ((rightHigh - rightLow) * index) / TICKS;
              return (
                <g key={`tick-${index}`}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    className={index === TICKS ? 'fui-chart__baseline' : 'fui-chart__grid'}
                  />
                  <text x={padLeft - 9} y={y + 3.5} textAnchor="end" className="fui-chart__axis-label">
                    {formatValue(leftValue, leftDecimals)}
                  </text>
                  {hasRightAxis && (
                    <text x={width - padRight + 9} y={y + 3.5} textAnchor="start" className="fui-chart__axis-label">
                      {formatValue(rightValue, rightDecimals)}
                    </text>
                  )}
                </g>
              );
            })}

            {yLeftLabel && (
              <text x={padLeft - 9} y={12} textAnchor="end" className="fui-chart__unit">
                {yLeftLabel}
              </text>
            )}
            {hasRightAxis && yRightLabel && (
              <text x={width - padRight + 9} y={12} textAnchor="start" className="fui-chart__unit">
                {yRightLabel}
              </text>
            )}

            {xTickIndices.map((index) => (
              <g key={`x-${index}`}>
                <line
                  x1={xAt(index)}
                  y1={height - padBottom}
                  x2={xAt(index)}
                  y2={height - padBottom + 4}
                  className="fui-chart__axis-tick"
                />
                <text
                  x={xAt(index)}
                  y={height - padBottom + 17}
                  textAnchor="middle"
                  className="fui-chart__axis-label"
                >
                  {xLabels[index]}
                </text>
              </g>
            ))}

            {series.map((item, index) =>
              item.area ? (
                <path
                  key={`area-${index}`}
                  d={areaPath(item)}
                  fill={`url(#${gradientId}-area-${index})`}
                  stroke="none"
                />
              ) : null,
            )}

            {series.map((item, index) => (
              <path
                key={`line-${index}`}
                d={linePath(item)}
                fill="none"
                stroke={colorOf(item, index)}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

            {hover && (
              <g>
                <line
                  x1={xAt(hover.index)}
                  y1={padTop}
                  x2={xAt(hover.index)}
                  y2={height - padBottom}
                  className="fui-chart__crosshair"
                />
                {series.map((item, index) => {
                  const value = item.data[hover.index];
                  if (value === undefined) return null;
                  return (
                    <circle
                      key={`dot-${index}`}
                      cx={xAt(hover.index)}
                      cy={yAt(item, value)}
                      r="3.5"
                      fill={colorOf(item, index)}
                      className="fui-chart__dot"
                    />
                  );
                })}
              </g>
            )}
          </svg>

          {hover && (
            <div
              className="fui-chart__tooltip"
              style={{
                left: hover.left + 16,
                top: Math.max(8, hover.top - 16),
                transform: hover.left > width - 220 ? 'translateX(-100%) translateX(-32px)' : undefined,
              }}
            >
              <div className="fui-chart__tooltip-head">{xLabels[hover.index]}</div>
              {series.map((item, index) => {
                const value = item.data[hover.index];
                const unit = item.axis === 'right' ? yRightLabel : yLeftLabel;
                return (
                  <div key={`row-${index}`} className="fui-chart__tooltip-row">
                    <span className="fui-chart__tooltip-dot" style={{ background: colorOf(item, index) }} />
                    <span className="fui-chart__tooltip-label">{item.name}</span>
                    <span className="fui-chart__tooltip-value">
                      {value === undefined || Number.isNaN(value) ? '-' : formatValue(value, 2)}
                      {unit && <span className="fui-chart__tooltip-unit">{unit}</span>}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
