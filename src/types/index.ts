export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
}

export interface Plan {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  icon: string;
  popular?: boolean;
}

export interface AddOn {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  selected: boolean;
}

export interface FormData {
  personalInfo: PersonalInfo;
  selectedPlan: Plan | null;
  billingPeriod: 'monthly' | 'yearly';
  selectedAddOns: AddOn[];
}

export type StepNumber = 1 | 2 | 3 | 4 | 5;
