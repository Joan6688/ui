import { useState } from 'react';
import { Form } from '../Form/Form';
import { FormItem } from '../FormItem/FormItem';
import { Select } from '../Select/Select';
import { Input } from '../Input/Input';
import type { ThresholdValue } from '../../types';

export interface ThresholdFormProps {
  value?: ThresholdValue;
  onChange?: (value: ThresholdValue) => void;
  disabled?: boolean;
}

const EMPTY: ThresholdValue = { type: '', value: '', remark: '' };

const TYPE_OPTIONS = [
  { label: '水位阈值', value: 'water' },
  { label: '流量阈值', value: 'flow' },
  { label: '库容阈值', value: 'volume' },
];

export function ThresholdForm({ value, onChange, disabled = false }: ThresholdFormProps) {
  const [internal, setInternal] = useState<ThresholdValue>(EMPTY);
  const current = value ?? internal;

  const update = (patch: Partial<ThresholdValue>) => {
    const next = { ...current, ...patch };
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const numeric = Number(current.value);
  const error =
    current.value !== '' && (!Number.isFinite(numeric) || numeric <= 0)
      ? '阈值必须是大于 0 的数字'
      : undefined;

  return (
    <Form className="fui-threshold-form" labelWidth="78px" columns={1} gap="14px">
      <FormItem label="阈值类型" required htmlFor="threshold-type">
        <Select
          id="threshold-type"
          value={current.type}
          options={TYPE_OPTIONS}
          placeholder="请选择阈值类型"
          disabled={disabled}
          onChange={(next) => update({ type: String(next) })}
        />
      </FormItem>
      <FormItem label="报警阈值" required htmlFor="threshold-value" error={error}>
        <Input
          id="threshold-value"
          value={current.value}
          placeholder="请填写报警阈值"
          unit="m"
          clearable
          disabled={disabled}
          invalid={Boolean(error)}
          onValueChange={(next) => update({ value: next })}
        />
      </FormItem>
      <FormItem label="备注" htmlFor="threshold-remark">
        <Input
          id="threshold-remark"
          value={current.remark}
          placeholder="选填"
          clearable
          disabled={disabled}
          onValueChange={(next) => update({ remark: next })}
        />
      </FormItem>
    </Form>
  );
}
