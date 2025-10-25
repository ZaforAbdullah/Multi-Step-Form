import React, { useEffect, useState, useCallback, useMemo } from 'react';
import type { FormData, StepNumber, Plan, AddOn } from '@/types';
import { FormContext } from './FormContext';

const initialFormData: FormData = {
  personalInfo: { name: '', email: '', phone: '' },
  selectedPlan: null,
  billingPeriod: 'monthly',
  selectedAddOns: [],
};

const LS_KEY = 'multiStepForm_v1';
const MAX_STEP: StepNumber = 5;

export const FormProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [currentStep, setCurrentStep] = useState<StepNumber>(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState<StepNumber>(1);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.formData) setFormData(parsed.formData);
        if (parsed?.currentStep) setCurrentStep(parsed.currentStep);
        if (parsed?.maxVisitedStep) setMaxVisitedStep(parsed.maxVisitedStep);
      }
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Failed to load form from localStorage', err);
      }
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Save to localStorage (only after hydration is complete)
  useEffect(() => {
    if (!isHydrated) return;

    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ formData, currentStep, maxVisitedStep }));
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Failed to save form to localStorage', err);
      }
    }
  }, [formData, currentStep, maxVisitedStep, isHydrated]);

  const updatePersonalInfo = useCallback((personalInfo: FormData['personalInfo']) => {
    setFormData(prev => ({ ...prev, personalInfo }));
  }, []);

  const updatePlan = useCallback((plan: Plan) => {
    setFormData(prev => ({ ...prev, selectedPlan: plan }));
  }, []);

  const updateBillingPeriod = useCallback((period: 'monthly' | 'yearly') => {
    setFormData(prev => ({ ...prev, billingPeriod: period }));
  }, []);

  const updateAddOns = useCallback((addOns: AddOn[]) => {
    setFormData(prev => ({ ...prev, selectedAddOns: addOns }));
  }, []);

  const goToStep = useCallback((step: StepNumber) => {
    if (step >= 1 && step <= MAX_STEP) {
      setCurrentStep(step);
      setMaxVisitedStep(prev => (step > prev ? step : prev));
    }
  }, []);

  const nextStep = useCallback(() => {
    setCurrentStep(prev => {
      const next = prev < MAX_STEP ? ((prev + 1) as StepNumber) : prev;
      if (next > maxVisitedStep) setMaxVisitedStep(next);
      return next;
    });
  }, [maxVisitedStep]);

  const prevStep = useCallback(() => {
    setCurrentStep(prev => (prev > 1 ? ((prev - 1) as StepNumber) : prev));
  }, []);

  const resetForm = useCallback(() => {
    setFormData(initialFormData);
    setCurrentStep(1);
    setMaxVisitedStep(1);
    try {
      localStorage.removeItem(LS_KEY);
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Failed to clear form from localStorage', err);
      }
    }
  }, []);

  // Memoize context value to prevent unnecessary re-renders
  const value = useMemo(
    () => ({
      formData,
      currentStep,
      maxVisitedStep,
      updatePersonalInfo,
      updatePlan,
      updateBillingPeriod,
      updateAddOns,
      goToStep,
      nextStep,
      prevStep,
      resetForm,
    }),
    [
      formData,
      currentStep,
      maxVisitedStep,
      updatePersonalInfo,
      updatePlan,
      updateBillingPeriod,
      updateAddOns,
      goToStep,
      nextStep,
      prevStep,
      resetForm,
    ]
  );

  return <FormContext.Provider value={value}>{children}</FormContext.Provider>;
};
