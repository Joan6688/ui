import { Modal } from '../Modal/Modal';
import { DatePicker } from '../DatePicker/DatePicker';
import { LineChart } from '../LineChart/LineChart';
import type { ChartSeries } from '../../types';

export interface StorageCurvePanelProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  note?: string;
  showYear?: boolean;
  year?: number;
  onYearChange?: (year: number) => void;
  minYear?: number;
  maxYear?: number;
  series?: ChartSeries[];
  xLabels?: Array<string | number>;
  yLeftLabel?: string;
  yRightLabel?: string;
  yLeftMin?: number;
  yLeftMax?: number;
  yRightMin?: number;
  yRightMax?: number;
  showLegend?: boolean;
}

const DEFAULT_SERIES: ChartSeries[] = [
  {
    name: '水位-库容',
    color: 'var(--fui-chart-1)',
    data: [185, 192, 198, 202, 206, 209, 211, 213, 214.5, 215.8],
  },
  {
    name: '水位-面积',
    color: 'var(--fui-chart-3)',
    axis: 'right',
    data: [0.5, 1.8, 3.0, 4.2, 5.5, 6.8, 7.8, 8.5, 9.0, 9.5],
  },
];

const DEFAULT_X = [1, 2000, 4000, 6000, 8000, 10000, 12000, 14000, 16000, 18000];

export function StorageCurvePanel({
  open,
  onClose,
  title = '库容曲线',
  note = '注：1985 年国家高程标准',
  showYear = true,
  year = 2024,
  onYearChange,
  minYear = 2015,
  maxYear = 2030,
  series = DEFAULT_SERIES,
  xLabels = DEFAULT_X,
  yLeftLabel = 'm',
  yRightLabel = 'km²',
  yLeftMin = 185,
  yLeftMax = 216,
  yRightMin = 0,
  yRightMax = 12,
  showLegend = true,
}: StorageCurvePanelProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} width={780} showFooter={false}>
      <div className="fui-curve">
        {(showYear || note) && (
          <div className="fui-curve__toolbar">
            {showYear && (
              <div className="fui-curve__year">
                <span className="fui-curve__year-label">年份</span>
                <DatePicker
                  mode="year"
                  value={year}
                  minYear={minYear}
                  maxYear={maxYear}
                  aria-label="选择年份"
                  onChange={(next) => {
                    if (typeof next === 'number') onYearChange?.(next);
                    else onYearChange?.(next.getFullYear());
                  }}
                />
              </div>
            )}
            {note && <span className="fui-curve__note">{note}</span>}
          </div>
        )}

        <LineChart
          series={series}
          xLabels={xLabels}
          yLeftLabel={yLeftLabel}
          yRightLabel={yRightLabel}
          yLeftMin={yLeftMin}
          yLeftMax={yLeftMax}
          yRightMin={yRightMin}
          yRightMax={yRightMax}
          showLegend={showLegend}
          height={320}
        />
      </div>
    </Modal>
  );
}
