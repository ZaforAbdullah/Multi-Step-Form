import { createContext } from 'react';
import type { FormData, StepNumber, Plan, AddOn } from '@/types';

export interface FormContextType {
  formData: FormData;
  currentStep: StepNumber;
  maxVisitedStep: StepNumber;
  updatePersonalInfo: (personalInfo: FormData['personalInfo']) => void;
  updatePlan: (plan: Plan) => void;
  updateBillingPeriod: (period: 'monthly' | 'yearly') => void;
  updateAddOns: (addOns: AddOn[]) => void;
  goToStep: (step: StepNumber) => void;
  nextStep: () => void;
  prevStep: () => void;
  resetForm: () => void;
}

export const FormContext = createContext<FormContextType | undefined>(undefined);
