import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { HaloButton } from '../components/HaloButton';

const COLOR_OPTIONS = [
  { value: '#468faf', label: '主色 #468faf' },
  { value: '#06d6a0', label: '成功 #06d6a0' },
  { value: '#ef476f', label: '强调 #ef476f' },
  { value: '#555555', label: '灰黑色 #555555' },
];

export function HaloButtonPreview() {
  const [width, setWidth] = useState(360);
  const [height, setHeight] = useState(64);
  const [color, setColor] = useState(COLOR_OPTIONS[0].value);

  const updateWidth = (event: ChangeEvent<HTMLInputElement>) => {
    setWidth(Number(event.target.value));
  };

  const updateHeight = (event: ChangeEvent<HTMLInputElement>) => {
    setHeight(Number(event.target.value));
  };

  const updateColor = (event: ChangeEvent<HTMLSelectElement>) => {
    setColor(event.target.value);
  };

  return (
    <div className="halo-preview">
      <div className="halo-stage">
        <HaloButton width={width} height={height} color={color}>
          点击查看完整调度预案并下发详情
        </HaloButton>
      </div>

      <aside className="halo-controls" aria-label="按钮控制选项">
        <div className="halo-control">
          <label htmlFor="halo-width">长</label>
          <input
            id="halo-width"
            type="range"
            min={200}
            max={560}
            step={10}
            value={width}
            onChange={updateWidth}
          />
          <output htmlFor="halo-width">{width}px</output>
        </div>

        <div className="halo-control">
          <label htmlFor="halo-height">宽</label>
          <input
            id="halo-height"
            type="range"
            min={40}
            max={120}
            step={2}
            value={height}
            onChange={updateHeight}
          />
          <output htmlFor="halo-height">{height}px</output>
        </div>

        <div className="halo-control halo-control--color">
          <label htmlFor="halo-color">背景颜色</label>
          <select id="halo-color" value={color} onChange={updateColor}>
            {COLOR_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </aside>
    </div>
  );
}
