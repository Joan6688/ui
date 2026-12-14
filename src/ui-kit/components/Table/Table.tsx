import { useState } from 'react';
import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import type { TableColumn } from '../../types';

export interface TableProps<T extends Record<string, unknown>> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey?: string;
  selectable?: boolean;
  selectedKeys?: Array<string | number>;
  onSelectionChange?: (keys: Array<string | number>) => void;
  onRowClick?: (row: T) => void;
  toolbar?: ReactNode;
  footer?: ReactNode;
  bordered?: boolean;
  emptyText?: string;
  className?: string;
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true">
      <path
        d="M2.2 6.3 4.8 8.8 9.8 3.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DashIcon() {
  return (
    <svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true">
      <path d="M3 6h6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

function StatusMark({ ok }: { ok: boolean }) {
  return (
    <span className={cx('fui-table__mark', ok ? 'is-ok' : 'is-no')} title={ok ? '是' : '否'}>
      {ok ? (
        <svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true">
          <path d="M2.5 6.2 4.8 8.5 9.5 3.7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 12 12" width="8" height="8" aria-hidden="true">
          <path d="M3.2 3.2l5.6 5.6m0-5.6L3.2 8.8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      )}
    </span>
  );
}

export function Table<T extends Record<string, unknown>>({
  columns,
  data,
  rowKey = 'id',
  selectable = true,
  selectedKeys,
  onSelectionChange,
  onRowClick,
  toolbar,
  footer,
  bordered = true,
  emptyText = '暂无数据',
  className,
}: TableProps<T>) {
  const [internalSelection, setInternalSelection] = useState<Array<string | number>>([]);
  const selection = selectedKeys ?? internalSelection;

  const keyFor = (row: T, index: number) => {
    const value = row[rowKey];
    return typeof value === 'string' || typeof value === 'number' ? value : index;
  };

  const updateSelection = (next: Array<string | number>) => {
    if (selectedKeys === undefined) setInternalSelection(next);
    onSelectionChange?.(next);
  };

  const allSelected = data.length > 0 && data.every((row, index) => selection.includes(keyFor(row, index)));
  const someSelected = !allSelected && data.some((row, index) => selection.includes(keyFor(row, index)));

  const toggleAll = () => {
    updateSelection(allSelected ? [] : data.map((row, index) => keyFor(row, index)));
  };

  const toggleRow = (key: string | number) => {
    updateSelection(
      selection.includes(key) ? selection.filter((item) => item !== key) : [...selection, key],
    );
  };

  return (
    <div className={cx('fui-table', bordered && 'is-bordered', className)}>
      {toolbar && <div className="fui-table__toolbar">{toolbar}</div>}
      <div className="fui-table__scroll">
        <table>
          <thead>
            <tr>
              {selectable && (
                <th className="fui-table__check-col">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={allSelected ? true : someSelected ? 'mixed' : false}
                    aria-label={allSelected ? '取消全选' : '全选'}
                    className={cx('fui-table__check', allSelected && 'is-checked', someSelected && 'is-mixed')}
                    onClick={toggleAll}
                  >
                    {allSelected && <CheckIcon />}
                    {someSelected && <DashIcon />}
                  </button>
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={column.key}
                  style={{ minWidth: column.width, textAlign: column.align ?? 'left' }}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, rowIndex) => {
              const key = keyFor(row, rowIndex);
              const isSelected = selection.includes(key);
              return (
                <tr
                  key={key}
                  className={cx('fui-table__row', isSelected && 'is-selected')}
                  onClick={() => {
                    if (selectable) toggleRow(key);
                    onRowClick?.(row);
                  }}
                >
                  {selectable && (
                    <td className="fui-table__check-col" onClick={(event) => event.stopPropagation()}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isSelected}
                        aria-label={isSelected ? '取消选择此行' : '选择此行'}
                        className={cx('fui-table__check', isSelected && 'is-checked')}
                        onClick={() => toggleRow(key)}
                      >
                        {isSelected && <CheckIcon />}
                      </button>
                    </td>
                  )}
                  {columns.map((column) => {
                    const value = row[column.key];
                    return (
                      <td key={column.key} style={{ textAlign: column.align ?? 'left' }}>
                        {column.render ? (
                          column.render(row)
                        ) : column.type === 'tag' ? (
                          <StatusMark ok={Boolean(value)} />
                        ) : value === null || value === undefined || value === '' ? (
                          <span className="fui-table__muted">-</span>
                        ) : (
                          String(value)
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {data.length === 0 && (
              <tr>
                <td
                  className="fui-table__empty"
                  colSpan={columns.length + (selectable ? 1 : 0)}
                >
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {footer && <div className="fui-table__footer">{footer}</div>}
    </div>
  );
}
