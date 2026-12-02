import type { ReactNode } from 'react';

export type FuiSize = 'sm' | 'md' | 'lg';

export type TagType = 'default' | 'warn' | 'success' | 'danger' | 'info';

export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface TabOption {
  value: string | number;
  label: string;
  icon?: ReactNode;
}

export interface ChartSeries {
  name: string;
  data: number[];
  color?: string;
  axis?: 'left' | 'right';
  /** Fill the area under this line with a soft gradient. */
  area?: boolean;
}

export interface TableColumn<T = Record<string, unknown>> {
  key: string;
  label: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  type?: 'tag' | 'text';
  render?: (row: T) => ReactNode;
}

export type DatePickerMode = 'date' | 'month' | 'year';
export type DatePickerValue = Date | number | string | null;

export interface ThresholdValue {
  type: string;
  value: string;
  remark: string;
}

export interface ScheduleListItem {
  id: string | number;
  name: string;
  modifyTime?: string;
}
