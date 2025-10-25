import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StepTwo } from '../StepTwo';
import { useFormStore } from '../../hooks';
import { PLANS } from '../../data/plans';

// Mock the FormContext
vi.mock('../../hooks', () => ({
  useFormStore: vi.fn(),
}));

// Mock formatPrice utility
vi.mock('@/lib/utils', () => ({
  formatPrice: vi.fn((price, period) => `$${price}/${period === 'monthly' ? 'mo' : 'yr'}`),
  cn: vi.fn((...classes) => classes.filter(Boolean).join(' ')),
}));

describe('StepTwo Component', () => {
  const mockFormStore = {
    formData: {
      selectedPlan: null,
      billingPeriod: 'monthly' as const,
      personalInfo: { name: '', email: '', phone: '' },
      selectedAddOns: [],
    },
    updatePlan: vi.fn(),
    updateBillingPeriod: vi.fn(),
    nextStep: vi.fn(),
    prevStep: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useFormStore as any).mockReturnValue(mockFormStore);
  });

  describe('Rendering', () => {
    it('renders step title and description', () => {
      render(<StepTwo />);

      expect(screen.getByText('Select your plan')).toBeInTheDocument();
      expect(
        screen.getByText('You have the option of monthly or yearly billing.')
      ).toBeInTheDocument();
    });

    it('renders all available plans', () => {
      render(<StepTwo />);

      PLANS.forEach(plan => {
        expect(screen.getByText(plan.name)).toBeInTheDocument();
        expect(screen.getByAltText(plan.name)).toBeInTheDocument();
      });
    });

    it('renders billing toggle with monthly and yearly options', () => {
      render(<StepTwo />);

      expect(screen.getByText('Monthly')).toBeInTheDocument();
      expect(screen.getByText('Yearly')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /switch to yearly billing/i })).toBeInTheDocument();
    });

    it('displays monthly pricing by default', () => {
      render(<StepTwo />);

      expect(screen.getByText('$9/mo')).toBeInTheDocument(); // Arcade
      expect(screen.getByText('$12/mo')).toBeInTheDocument(); // Advanced
      expect(screen.getByText('$15/mo')).toBeInTheDocument(); // Pro
    });
  });

  describe('Plan Selection', () => {
    it('allows selecting a plan', () => {
      render(<StepTwo />);

      const arcadePlan = screen.getByText('Arcade').closest('[role="button"]') as HTMLElement;
      fireEvent.click(arcadePlan);

      // Verify plan is visually selected (would need to check CSS classes)
      expect(arcadePlan).toHaveClass('selected');
    });

    it('allows changing plan selection', () => {
      render(<StepTwo />);

      const arcadePlan = screen.getByText('Arcade').closest('[role="button"]') as HTMLElement;
      const advancedPlan = screen.getByText('Advanced').closest('[role="button"]') as HTMLElement;

      fireEvent.click(arcadePlan);
      expect(arcadePlan).toHaveClass('selected');
      expect(advancedPlan).not.toHaveClass('selected');

      fireEvent.click(advancedPlan);
      expect(advancedPlan).toHaveClass('selected');
      expect(arcadePlan).not.toHaveClass('selected');
    });

    it('shows previously selected plan from form data', () => {
      const mockStoreWithSelectedPlan = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedPlan: PLANS[1], // Advanced plan
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithSelectedPlan);

      render(<StepTwo />);

      const advancedPlan = screen.getByText('Advanced').closest('[role="button"]') as HTMLElement;
      expect(advancedPlan).toHaveClass('selected');
    });
  });

  describe('Billing Period Toggle', () => {
    it('switches from monthly to yearly billing', () => {
      render(<StepTwo />);

      const billingToggle = screen.getByRole('button', { name: /switch to yearly billing/i });
      fireEvent.click(billingToggle);

      // Should show yearly prices
      expect(screen.getByText('$90/yr')).toBeInTheDocument(); // Arcade yearly
      expect(screen.getByText('$120/yr')).toBeInTheDocument(); // Advanced yearly
      expect(screen.getByText('$150/yr')).toBeInTheDocument(); // Pro yearly
    });

    it('switches from yearly to monthly billing', () => {
      const mockStoreWithYearly = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          billingPeriod: 'yearly' as const,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithYearly);

      render(<StepTwo />);

      const billingToggle = screen.getByRole('button', { name: /switch to monthly billing/i });
      fireEvent.click(billingToggle);

      // Should show monthly prices
      expect(screen.getByText('$9/mo')).toBeInTheDocument();
      expect(screen.getByText('$12/mo')).toBeInTheDocument();
      expect(screen.getByText('$15/mo')).toBeInTheDocument();
    });

    it('shows "2 months free" message for yearly billing', () => {
      render(<StepTwo />);

      const billingToggle = screen.getByRole('button', { name: /switch to yearly billing/i });
      fireEvent.click(billingToggle);

      const freeMessages = screen.getAllByText('2 months free');
      expect(freeMessages).toHaveLength(3); // One for each plan
    });

    it('does not show "2 months free" message for monthly billing', () => {
      render(<StepTwo />);

      expect(screen.queryByText('2 months free')).not.toBeInTheDocument();
    });

    it('updates toggle visual state correctly', () => {
      render(<StepTwo />);

      const monthlyLabel = screen.getByText('Monthly');
      const yearlyLabel = screen.getByText('Yearly');

      // Initially monthly should be active
      expect(monthlyLabel).toHaveClass('text-primary-blue');
      expect(yearlyLabel).toHaveClass('text-neutral-gray');

      const billingToggle = screen.getByRole('button', { name: /switch to yearly billing/i });
      fireEvent.click(billingToggle);

      // After toggle, yearly should be active
      expect(yearlyLabel).toHaveClass('text-primary-blue');
      expect(monthlyLabel).toHaveClass('text-neutral-gray');
    });
  });

  describe('Navigation', () => {
    it('disables next button when no plan is selected', () => {
      render(<StepTwo />);

      const nextButton = screen.getByRole('button', { name: /next step/i });
      expect(nextButton).toBeDisabled();
    });

    it('enables next button when a plan is selected', () => {
      render(<StepTwo />);

      const arcadePlan = screen.getByText('Arcade').closest('[role="button"]') as HTMLElement;
      fireEvent.click(arcadePlan);

      const nextButton = screen.getByRole('button', { name: /next step/i });
      expect(nextButton).not.toBeDisabled();
    });

    it('calls updatePlan and nextStep when next is clicked with selected plan', async () => {
      render(<StepTwo />);

      const arcadePlan = screen.getByText('Arcade').closest('[role="button"]') as HTMLElement;
      fireEvent.click(arcadePlan);

      const nextButton = screen.getByRole('button', { name: /next step/i });
      fireEvent.click(nextButton);

      await waitFor(() => {
        expect(mockFormStore.updatePlan).toHaveBeenCalledWith(PLANS[0]);
        expect(mockFormStore.updateBillingPeriod).toHaveBeenCalledWith('monthly');
        expect(mockFormStore.nextStep).toHaveBeenCalled();
      });
    });

    it('calls prevStep when back button is clicked', () => {
      render(<StepTwo />);

      const backButton = screen.getByRole('button', { name: /go back/i });
      fireEvent.click(backButton);

      expect(mockFormStore.prevStep).toHaveBeenCalled();
    });

    it('does not proceed to next step when no plan is selected', () => {
      render(<StepTwo />);

      // Try to click next without selecting a plan
      const nextButton = screen.getByRole('button', { name: /next step/i });
      expect(nextButton).toBeDisabled();

      // Force click (shouldn't work)
      fireEvent.click(nextButton);

      expect(mockFormStore.updatePlan).not.toHaveBeenCalled();
      expect(mockFormStore.nextStep).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('has proper aria-label for billing toggle', () => {
      render(<StepTwo />);

      const billingToggle = screen.getByRole('button', { name: /switch to yearly billing/i });
      expect(billingToggle).toHaveAttribute('aria-label', 'Switch to yearly billing');
    });

    it('updates aria-label when billing period changes', () => {
      render(<StepTwo />);

      const billingToggle = screen.getByRole('button', { name: /switch to yearly billing/i });
      fireEvent.click(billingToggle);

      expect(billingToggle).toHaveAttribute('aria-label', 'Switch to monthly billing');
    });

    it('makes plan cards keyboard accessible', () => {
      render(<StepTwo />);

      const arcadePlan = screen.getByText('Arcade').closest('[role="button"]') as HTMLElement;
      expect(arcadePlan).toHaveAttribute('tabIndex', '0');
    });

    it('has proper alt text for plan icons', () => {
      render(<StepTwo />);

      PLANS.forEach(plan => {
        const icon = screen.getByAltText(plan.name);
        expect(icon).toBeInTheDocument();
      });
    });
  });

  describe('Responsive Design', () => {
    it('applies responsive grid classes', () => {
      render(<StepTwo />);

      const planGrid = screen.getByText('Arcade').closest('.grid');
      expect(planGrid).toHaveClass('md:grid-cols-3', 'grid-cols-1');
    });

    it('applies responsive flex direction for plan cards', () => {
      render(<StepTwo />);

      const planCard = screen.getByText('Arcade').closest('.flex');
      expect(planCard).toHaveClass('md:flex-col', 'flex-row');
    });
  });

  describe('State Persistence', () => {
    it('maintains selected plan when billing period changes', () => {
      render(<StepTwo />);

      // Select a plan
      const arcadePlan = screen.getByText('Arcade').closest('[role="button"]') as HTMLElement;
      fireEvent.click(arcadePlan);
      expect(arcadePlan).toHaveClass('selected');

      // Change billing period
      const billingToggle = screen.getByRole('button', { name: /switch to yearly billing/i });
      fireEvent.click(billingToggle);

      // Plan should still be selected
      expect(arcadePlan).toHaveClass('selected');
    });

    it('persists billing period from form data', () => {
      const mockStoreWithYearly = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          billingPeriod: 'yearly' as const,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithYearly);

      render(<StepTwo />);

      // Should start with yearly prices
      expect(screen.getByText('$90/yr')).toBeInTheDocument();
      expect(screen.getAllByText('2 months free')).toHaveLength(3); // All 3 plans show this

      const yearlyLabel = screen.getByText('Yearly');
      expect(yearlyLabel).toHaveClass('text-primary-blue');
    });
  });

  describe('Error Handling', () => {
    it('handles missing plan data gracefully', () => {
      // Mock empty plans array
      vi.doMock('../../data/plans', () => ({
        PLANS: [],
      }));

      render(<StepTwo />);

      // Should still render the component structure
      expect(screen.getByText('Select your plan')).toBeInTheDocument();
      expect(screen.getByText('Monthly')).toBeInTheDocument();
      expect(screen.getByText('Yearly')).toBeInTheDocument();
    });
  });
});
