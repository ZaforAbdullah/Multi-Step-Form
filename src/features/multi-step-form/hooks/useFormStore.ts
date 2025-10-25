import { useContext } from 'react';
import { FormContext } from './FormContext';
import type { FormContextType } from './FormContext';

export const useFormStore = (): FormContextType => {
  const context = useContext(FormContext);
  if (!context) throw new Error('useFormStore must be used within a FormProvider');
  return context;
};
