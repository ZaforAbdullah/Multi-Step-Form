import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StepFour } from '../StepFour';
import { useFormStore } from '../../hooks';

// Mock the FormContext
vi.mock('../../hooks', () => ({
  useFormStore: vi.fn(),
}));

// Mock formatPrice utility
vi.mock('@/lib/utils', () => ({
  formatPrice: vi.fn((price, period) => `$${price}/${period === 'monthly' ? 'mo' : 'yr'}`),
  cn: vi.fn((...classes) => classes.filter(Boolean).join(' ')),
}));

describe('StepFour Component', () => {
  const mockPlan = {
    id: 'arcade',
    name: 'Arcade',
    monthlyPrice: 9,
    yearlyPrice: 90,
    icon: '/icon-arcade.svg',
  };

  const mockAddOns = [
    {
      id: 'online-service',
      name: 'Online service',
      description: 'Access to multiplayer games',
      monthlyPrice: 1,
      yearlyPrice: 10,
      selected: true,
    },
    {
      id: 'larger-storage',
      name: 'Larger storage',
      description: 'Extra 1TB of cloud save',
      monthlyPrice: 2,
      yearlyPrice: 20,
      selected: true,
    },
    {
      id: 'customizable-profile',
      name: 'Customizable profile',
      description: 'Custom theme on your profile',
      monthlyPrice: 2,
      yearlyPrice: 20,
      selected: false,
    },
  ];

  const mockFormStore = {
    formData: {
      selectedPlan: mockPlan,
      billingPeriod: 'monthly' as const,
      personalInfo: { name: 'John Doe', email: 'john@example.com', phone: '123-456-7890' },
      selectedAddOns: mockAddOns,
    },
    nextStep: vi.fn(),
    prevStep: vi.fn(),
    goToStep: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useFormStore as any).mockReturnValue(mockFormStore);
  });

  describe('Rendering', () => {
    it('renders step title and description', () => {
      render(<StepFour />);

      expect(screen.getByText('Finishing up')).toBeInTheDocument();
      expect(
        screen.getByText('Double-check everything looks OK before confirming.')
      ).toBeInTheDocument();
    });

    it('renders selected plan information', () => {
      render(<StepFour />);

      expect(screen.getByText('Arcade (Monthly)')).toBeInTheDocument();
      expect(screen.getByText('$9/mo')).toBeInTheDocument();
    });

    it('renders yearly plan information correctly', () => {
      const mockStoreWithYearly = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          billingPeriod: 'yearly' as const,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithYearly);

      render(<StepFour />);

      expect(screen.getByText('Arcade (Yearly)')).toBeInTheDocument();
      expect(screen.getByText('$90/yr')).toBeInTheDocument();
    });

    it('renders change link for plan', () => {
      render(<StepFour />);

      const changeLink = screen.getByText('Change');
      expect(changeLink).toBeInTheDocument();
      expect(changeLink).toHaveClass('underline');
    });

    it('displays confirm button instead of next step', () => {
      render(<StepFour />);

      expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /next step/i })).not.toBeInTheDocument();
    });
  });

  describe('Add-ons Display', () => {
    it('renders selected add-ons', () => {
      render(<StepFour />);

      expect(screen.getByText('Online service')).toBeInTheDocument();
      expect(screen.getByText('Larger storage')).toBeInTheDocument();
      expect(screen.queryByText('Customizable profile')).not.toBeInTheDocument(); // Not selected
    });

    it('displays add-on prices correctly for monthly billing', () => {
      render(<StepFour />);

      expect(screen.getByText('+$1/mo')).toBeInTheDocument(); // Online service
      expect(screen.getByText('+$2/mo')).toBeInTheDocument(); // Larger storage
    });

    it('displays add-on prices correctly for yearly billing', () => {
      const mockStoreWithYearly = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          billingPeriod: 'yearly' as const,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithYearly);

      render(<StepFour />);

      expect(screen.getByText('+$10/yr')).toBeInTheDocument(); // Online service yearly
      expect(screen.getByText('+$20/yr')).toBeInTheDocument(); // Larger storage yearly
    });

    it('does not render add-ons section when no add-ons are selected', () => {
      const mockStoreWithoutAddOns = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedAddOns: mockAddOns.map(addon => ({ ...addon, selected: false })),
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithoutAddOns);

      render(<StepFour />);

      expect(screen.queryByText('Online service')).not.toBeInTheDocument();
      expect(screen.queryByText('Larger storage')).not.toBeInTheDocument();
    });
  });

  describe('Price Calculations', () => {
    it('calculates and displays correct total for monthly billing', () => {
      render(<StepFour />);

      // Plan: $9 + Online service: $1 + Larger storage: $2 = $12
      expect(screen.getByText('Total (per month)')).toBeInTheDocument();
      expect(screen.getByText('+$12/mo')).toBeInTheDocument();
    });

    it('calculates and displays correct total for yearly billing', () => {
      const mockStoreWithYearly = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          billingPeriod: 'yearly' as const,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithYearly);

      render(<StepFour />);

      // Plan: $90 + Online service: $10 + Larger storage: $20 = $120
      expect(screen.getByText('Total (per year)')).toBeInTheDocument();
      expect(screen.getByText('+$120/yr')).toBeInTheDocument();
    });

    it('calculates total correctly with only plan and no add-ons', () => {
      const mockStoreWithoutAddOns = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedAddOns: mockAddOns.map(addon => ({ ...addon, selected: false })),
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithoutAddOns);

      render(<StepFour />);

      expect(screen.getByText('+$9/mo')).toBeInTheDocument(); // Only plan price
    });

    it('calculates total correctly with all add-ons selected', () => {
      const mockStoreWithAllAddOns = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedAddOns: mockAddOns.map(addon => ({ ...addon, selected: true })),
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithAllAddOns);

      render(<StepFour />);

      // Plan: $9 + Online: $1 + Storage: $2 + Profile: $2 = $14
      expect(screen.getByText('+$14/mo')).toBeInTheDocument();
    });
  });

  describe('Navigation', () => {
    it('calls nextStep when confirm button is clicked', async () => {
      render(<StepFour />);

      const confirmButton = screen.getByRole('button', { name: 'Confirm' });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(mockFormStore.nextStep).toHaveBeenCalled();
      });
    });

    it('calls prevStep when back button is clicked', () => {
      render(<StepFour />);

      const backButton = screen.getByRole('button', { name: /go back/i });
      fireEvent.click(backButton);

      expect(mockFormStore.prevStep).toHaveBeenCalled();
    });

    it('navigates to step 2 when change plan link is clicked', () => {
      render(<StepFour />);

      const changeLink = screen.getByText('Change');
      fireEvent.click(changeLink);

      expect(mockFormStore.goToStep).toHaveBeenCalledWith(2);
    });

    it('has proper hover effects on change link', () => {
      render(<StepFour />);

      const changeLink = screen.getByText('Change');
      expect(changeLink).toHaveClass('hover:text-primary-purple');
    });
  });

  describe('Error Handling', () => {
    it('returns null when no plan is selected', () => {
      const mockStoreWithoutPlan = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedPlan: null,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithoutPlan);

      const { container } = render(<StepFour />);

      expect(container.firstChild).toBeNull();
    });

    it('handles empty selected add-ons array', () => {
      const mockStoreWithEmptyAddOns = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedAddOns: [],
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithEmptyAddOns);

      render(<StepFour />);

      expect(screen.getByText('Arcade (Monthly)')).toBeInTheDocument();
      expect(screen.getByText('+$9/mo')).toBeInTheDocument(); // Only plan price
    });

    it('handles missing add-on price gracefully', () => {
      const mockStoreWithBadAddOn = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedAddOns: [
            { ...mockAddOns[0], monthlyPrice: undefined as any, yearlyPrice: undefined as any },
          ],
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithBadAddOn);

      render(<StepFour />);

      // Should not crash and still render plan
      expect(screen.getByText('Arcade (Monthly)')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper button labels', () => {
      render(<StepFour />);

      expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /go back/i })).toBeInTheDocument();
    });

    it('has proper link accessibility for change plan', () => {
      render(<StepFour />);

      const changeLink = screen.getByText('Change');
      expect(changeLink).toHaveRole('button');
      expect(changeLink).toHaveClass('underline');
    });

    it('provides clear visual hierarchy with headings', () => {
      render(<StepFour />);

      expect(screen.getByText('Finishing up')).toBeInTheDocument();
      expect(screen.getByText('Arcade (Monthly)')).toBeInTheDocument();
    });
  });

  describe('Visual Layout', () => {
    it('applies proper styling classes for summary container', () => {
      render(<StepFour />);

      const summaryContainer = screen
        .getByText('Arcade (Monthly)')
        .closest('.bg-neutral-very-light-blue');
      expect(summaryContainer).toHaveClass('rounded-lg', 'p-6');
    });

    it('applies proper spacing classes', () => {
      render(<StepFour />);

      const mainContainer = screen.getByText('Arcade (Monthly)').closest('.space-y-6');
      expect(mainContainer).toHaveClass('space-y-6');
    });

    it('displays total price with proper styling', () => {
      render(<StepFour />);

      const totalPrice = screen.getByText('+$12/mo');
      expect(totalPrice).toHaveClass('text-primary-purple', 'text-xl', 'font-bold');
    });

    it('applies border styling to plan section', () => {
      render(<StepFour />);

      const planHeader = screen.getByText('Arcade (Monthly)').closest('.border-b');
      expect(planHeader).toHaveClass('border-neutral-light-purple', 'pb-4', 'mb-4');
    });
  });

  describe('Data Flow', () => {
    it('correctly filters and displays only selected add-ons', () => {
      render(<StepFour />);

      // Should show selected add-ons
      expect(screen.getByText('Online service')).toBeInTheDocument();
      expect(screen.getByText('Larger storage')).toBeInTheDocument();

      // Should not show unselected add-ons
      expect(screen.queryByText('Customizable profile')).not.toBeInTheDocument();
    });

    it('maintains consistency between plan display and billing period', () => {
      const mockStoreWithYearly = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          billingPeriod: 'yearly' as const,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithYearly);

      render(<StepFour />);

      expect(screen.getByText('Arcade (Yearly)')).toBeInTheDocument();
      expect(screen.getByText('Total (per year)')).toBeInTheDocument();
      expect(screen.getByText('$90/yr')).toBeInTheDocument();
    });

    it('passes correct step number to goToStep function', () => {
      render(<StepFour />);

      const changeLink = screen.getByText('Change');
      fireEvent.click(changeLink);

      expect(mockFormStore.goToStep).toHaveBeenCalledWith(2);
    });
  });

  describe('Integration Points', () => {
    it('integrates properly with FormLayout component', () => {
      render(<StepFour />);

      // Verify FormLayout props are working
      expect(screen.getByText('Finishing up')).toBeInTheDocument();
      expect(
        screen.getByText('Double-check everything looks OK before confirming.')
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
    });

    it('handles final step configuration correctly', () => {
      render(<StepFour />);

      // Should show Confirm instead of Next Step
      expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /next step/i })).not.toBeInTheDocument();
    });
  });
});
