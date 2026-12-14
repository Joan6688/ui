import { useEffect, useState } from 'react';
import { Button } from '../Button/Button';
import { Input } from '../Input/Input';
import { LineChart } from '../LineChart/LineChart';
import { Modal } from '../Modal/Modal';
import { cx } from '../../utils/cx';
import type { ChartSeries, ScheduleListItem } from '../../types';

export interface GateSchedulePanelProps {
  open: boolean;
  onClose: () => void;
  list: ScheduleListItem[];
  currentId?: string | number | null;
  onSelect?: (item: ScheduleListItem) => void;
  onCreate?: () => void;
  onApply?: (item: ScheduleListItem | null) => void;
  onEdit?: (item: ScheduleListItem) => void;
  onRemove?: (item: ScheduleListItem) => void;
  onSave?: (item: ScheduleListItem | null) => void;
  onDuplicate?: (item: ScheduleListItem | null) => void;
  onCompare?: () => void;
  onNameChange?: (payload: { id: string | number; name: string }) => void;
  appliedSeriesData?: ChartSeries[];
  scheduledSeriesData?: ChartSeries[];
}

const APPLIED_LABELS = ['0', '5', '10', '15', '20', '25', '30', '35'];
const SCHEDULED_LABELS = ['0', '5', '10', '15', '20', '25', '30', '35', '38.5'];

const DEFAULT_APPLIED: ChartSeries[] = [
  {
    name: '当前应用',
    color: 'var(--fui-chart-1)',
    area: true,
    data: [6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6.4, 0.5],
  },
];

const DEFAULT_SCHEDULED: ChartSeries[] = [
  {
    name: '当前调度',
    color: 'var(--fui-chart-2)',
    area: true,
    data: [6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 1.0, 0],
  },
];

function PlusIcon() {
  return (
    <svg viewBox="0 0 14 14" width="12" height="12" aria-hidden="true">
      <path d="M7 2.8v8.4M2.8 7h8.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 14 14" width="11" height="11" aria-hidden="true">
      <path
        d="M9.3 2.6 11.4 4.7 5 11.1l-2.6.5.5-2.6 6.4-6.4Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 14 14" width="11" height="11" aria-hidden="true">
      <path
        d="M2.8 4h8.4M5.8 2.4h2.4M4 4l.4 7h5.2l.4-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HelpIcon() {
  return (
    <svg viewBox="0 0 14 14" width="10" height="10" aria-hidden="true">
      <circle cx="7" cy="7" r="5.4" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <path
        d="M5.7 5.5c0-.8.6-1.3 1.4-1.3.8 0 1.4.5 1.4 1.2 0 .7-.5 1-1 1.4-.3.2-.4.4-.4.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="7.1" cy="10.1" r="0.55" fill="currentColor" />
    </svg>
  );
}

export function GateSchedulePanel({
  open,
  onClose,
  list,
  currentId,
  onSelect,
  onCreate,
  onApply,
  onEdit,
  onRemove,
  onSave,
  onDuplicate,
  onCompare,
  onNameChange,
  appliedSeriesData,
  scheduledSeriesData,
}: GateSchedulePanelProps) {
  const current = list.find((item) => item.id === currentId) ?? list[0] ?? null;
  const activeId = currentId ?? current?.id ?? null;
  const [draftName, setDraftName] = useState(current?.name ?? '');

  useEffect(() => {
    setDraftName(current?.name ?? '');
  }, [current?.id, current?.name]);

  const applied = appliedSeriesData?.length ? appliedSeriesData : DEFAULT_APPLIED;
  const scheduled = scheduledSeriesData?.length ? scheduledSeriesData : DEFAULT_SCHEDULED;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="闸门调度"
      width={1020}
      showFooter={false}
      padded={false}
    >
      <div className="fui-gate">
        <aside className="fui-gate__side">
          <div className="fui-gate__side-head">
            <span className="fui-gate__side-title">历史调度</span>
            <button type="button" className="fui-gate__add" aria-label="新建调度" onClick={onCreate}>
              <PlusIcon />
            </button>
          </div>

          <div className="fui-gate__list">
            {list.length === 0 && <div className="fui-gate__list-empty">暂无历史调度</div>}
            {list.map((item) => (
              <div
                key={item.id}
                className={cx('fui-gate__item', item.id === activeId && 'is-active')}
              >
                <button
                  type="button"
                  className="fui-gate__item-main"
                  onClick={() => onSelect?.(item)}
                >
                  <span className="fui-gate__item-name">{item.name}</span>
                  {item.modifyTime && <span className="fui-gate__item-time">{item.modifyTime}</span>}
                </button>
                <div className="fui-gate__item-actions">
                  <button
                    type="button"
                    className="fui-gate__item-action"
                    aria-label="编辑调度"
                    onClick={() => onEdit?.(item)}
                  >
                    <PencilIcon />
                  </button>
                  <button
                    type="button"
                    className="fui-gate__item-action is-danger"
                    aria-label="删除调度"
                    onClick={() => onRemove?.(item)}
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Button variant="secondary" block onClick={onCompare}>
            调度对比
          </Button>
        </aside>

        <div className="fui-gate__main">
          <div className="fui-gate__meta">
            <label className="fui-gate__meta-label" htmlFor="gate-name">
              调度名称
            </label>
            <Input
              id="gate-name"
              className="fui-gate__name"
              value={draftName}
              placeholder="请输入调度名称"
              disabled={!current}
              onValueChange={(name) => {
                setDraftName(name);
                if (current) onNameChange?.({ id: current.id, name });
              }}
            />
            <span className="fui-gate__help" title="修改名称后需保存生效">
              <HelpIcon />
            </span>
            <span className="fui-gate__time">修改时间：{current?.modifyTime ?? '--'}</span>
          </div>

          <div className="fui-gate__chart">
            <div className="fui-gate__chart-label">
              当前应用 <small>m</small>
            </div>
            <LineChart
              series={applied}
              xLabels={APPLIED_LABELS}
              yLeftLabel="m"
              yLeftMin={0}
              yLeftMax={8}
              showLegend={false}
              height={168}
            />
          </div>

          <div className="fui-gate__chart">
            <div className="fui-gate__chart-label">
              当前调度 <small>m</small>
            </div>
            <LineChart
              series={scheduled}
              xLabels={SCHEDULED_LABELS}
              yLeftLabel="m"
              yLeftMin={0}
              yLeftMax={8}
              showLegend={false}
              height={168}
            />
          </div>

          <div className="fui-gate__footer">
            <Button
              variant="ghost"
              tone="danger"
              size="sm"
              disabled={!current}
              onClick={() => current && onRemove?.(current)}
            >
              删除
            </Button>
            <div className="fui-gate__spacer" />
            <Button variant="ghost" size="sm" disabled={!current} onClick={() => onDuplicate?.(current)}>
              创建副本
            </Button>
            <Button variant="secondary" size="sm" disabled={!current} onClick={() => onSave?.(current)}>
              保存
            </Button>
            <Button variant="primary" size="sm" disabled={!current} onClick={() => onApply?.(current)}>
              应用
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
