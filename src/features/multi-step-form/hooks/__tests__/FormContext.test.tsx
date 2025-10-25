import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { type ReactNode } from 'react';
import { FormProvider, useFormStore } from '../index';

// Test wrapper component
const wrapper = ({ children }: { children: ReactNode }) => <FormProvider>{children}</FormProvider>;

describe('FormContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(localStorage.getItem).mockReturnValue(null);
  });

  it('should provide initial form data and current step', () => {
    const { result } = renderHook(() => useFormStore(), { wrapper });

    expect(result.current.currentStep).toBe(1);
    expect(result.current.formData).toEqual({
      personalInfo: { name: '', email: '', phone: '' },
      selectedPlan: null,
      billingPeriod: 'monthly',
      selectedAddOns: [],
    });
  });

  it('should throw error when used outside provider', () => {
    expect(() => {
      renderHook(() => useFormStore());
    }).toThrow('useFormStore must be used within a FormProvider');
  });

  describe('step navigation', () => {
    it('should navigate to next step', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      act(() => {
        result.current.nextStep();
      });

      expect(result.current.currentStep).toBe(2);
    });

    it('should navigate to previous step', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      // First go to step 2
      act(() => {
        result.current.nextStep();
      });

      // Then go back to step 1
      act(() => {
        result.current.prevStep();
      });

      expect(result.current.currentStep).toBe(1);
    });

    it('should not go below step 1', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      act(() => {
        result.current.prevStep();
      });

      expect(result.current.currentStep).toBe(1);
    });

    it('should not go above step 5', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      // Go to step 5
      act(() => {
        result.current.goToStep(5);
      });

      // Try to go beyond step 5
      act(() => {
        result.current.nextStep();
      });

      expect(result.current.currentStep).toBe(5);
    });

    it('should navigate to specific valid step', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      act(() => {
        result.current.goToStep(3);
      });

      expect(result.current.currentStep).toBe(3);
    });

    it('should not navigate to invalid step numbers', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      act(() => {
        result.current.goToStep(0 as any);
      });
      expect(result.current.currentStep).toBe(1);

      act(() => {
        result.current.goToStep(6 as any);
      });
      expect(result.current.currentStep).toBe(1);
    });
  });

  describe('form data updates', () => {
    it('should update personal info', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      const personalInfo = {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '+1234567890',
      };

      act(() => {
        result.current.updatePersonalInfo(personalInfo);
      });

      expect(result.current.formData.personalInfo).toEqual(personalInfo);
    });

    it('should update selected plan', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      const plan = {
        id: 'arcade',
        name: 'Arcade',
        monthlyPrice: 9,
        yearlyPrice: 90,
        icon: '/icon-arcade.svg',
      };

      act(() => {
        result.current.updatePlan(plan);
      });

      expect(result.current.formData.selectedPlan).toEqual(plan);
    });

    it('should update billing period', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      act(() => {
        result.current.updateBillingPeriod('yearly');
      });

      expect(result.current.formData.billingPeriod).toBe('yearly');
    });

    it('should update add-ons', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      const addOns = [
        {
          id: 'online-service',
          name: 'Online service',
          description: 'Access to multiplayer games',
          monthlyPrice: 1,
          yearlyPrice: 10,
          selected: true,
        },
      ];

      act(() => {
        result.current.updateAddOns(addOns);
      });

      expect(result.current.formData.selectedAddOns).toEqual(addOns);
    });
  });

  describe('form reset', () => {
    it('should reset form data and current step', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      // Set some data
      act(() => {
        result.current.updatePersonalInfo({
          name: 'John Doe',
          email: 'john@example.com',
          phone: '+1234567890',
        });
        result.current.goToStep(3);
      });

      // Reset form
      act(() => {
        result.current.resetForm();
      });

      expect(result.current.currentStep).toBe(1);
      expect(result.current.formData).toEqual({
        personalInfo: { name: '', email: '', phone: '' },
        selectedPlan: null,
        billingPeriod: 'monthly',
        selectedAddOns: [],
      });
    });

    it('should clear localStorage on reset', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      act(() => {
        result.current.resetForm();
      });

      expect(localStorage.removeItem).toHaveBeenCalledWith('multiStepForm_v1');
    });
  });

  describe('localStorage integration', () => {
    it('should save form data to localStorage', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });

      act(() => {
        result.current.updatePersonalInfo({
          name: 'John Doe',
          email: 'john@example.com',
          phone: '+1234567890',
        });
      });

      expect(localStorage.setItem).toHaveBeenCalledWith(
        'multiStepForm_v1',
        expect.stringContaining('"name":"John Doe"')
      );
    });

    it('should load form data from localStorage on initialization', () => {
      const savedData = {
        formData: {
          personalInfo: { name: 'Saved User', email: 'saved@example.com', phone: '+9876543210' },
          selectedPlan: null,
          billingPeriod: 'yearly' as const,
          selectedAddOns: [],
        },
        currentStep: 2,
      };

      vi.mocked(localStorage.getItem).mockReturnValue(JSON.stringify(savedData));

      const { result } = renderHook(() => useFormStore(), { wrapper });

      expect(result.current.currentStep).toBe(2);
      expect(result.current.formData.personalInfo.name).toBe('Saved User');
      expect(result.current.formData.billingPeriod).toBe('yearly');
    });

    it('should handle localStorage errors gracefully', () => {
      vi.mocked(localStorage.getItem).mockImplementation(() => {
        throw new Error('localStorage not available');
      });

      // Should not throw error and use default values
      const { result } = renderHook(() => useFormStore(), { wrapper });

      expect(result.current.currentStep).toBe(1);
      expect(result.current.formData.personalInfo.name).toBe('');
    });

    it('should handle invalid JSON in localStorage', () => {
      vi.mocked(localStorage.getItem).mockReturnValue('invalid json');

      const { result } = renderHook(() => useFormStore(), { wrapper });

      expect(result.current.currentStep).toBe(1);
      expect(result.current.formData.personalInfo.name).toBe('');
    });
  });

  describe('memoization', () => {
    it('should memoize context value to prevent unnecessary re-renders', () => {
      const { result, rerender } = renderHook(() => useFormStore(), { wrapper });
      const initialValue = result.current;

      // Force re-render without changing any dependencies
      rerender();

      // The context value should be the same object reference
      expect(result.current).toBe(initialValue);
    });

    it('should update context value when dependencies change', () => {
      const { result } = renderHook(() => useFormStore(), { wrapper });
      const initialValue = result.current;

      act(() => {
        result.current.nextStep();
      });

      // The context value should be a different object reference after state change
      expect(result.current).not.toBe(initialValue);
      expect(result.current.currentStep).toBe(2);
    });
  });
});
