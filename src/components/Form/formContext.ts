import { createContext, useContext } from 'react';

export type FormLabelAlign = 'left' | 'center' | 'right';

export interface FormContextValue {
  labelWidth?: string;
  labelAlign?: FormLabelAlign;
}

export const FormContext = createContext<FormContextValue | null>(null);

export function useFormContext(): FormContextValue | null {
  return useContext(FormContext);
}
