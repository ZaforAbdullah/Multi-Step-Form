import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StepFive } from '../StepFive';
import { useFormStore } from '../../hooks';

// Mock the FormContext
vi.mock('../../hooks', () => ({
  useFormStore: vi.fn(),
}));

// Mock formatPrice utility
vi.mock('@/lib/utils', () => ({
  formatPrice: vi.fn((price, period) => `$${price}/${period === 'monthly' ? 'mo' : 'yr'}`),
}));

describe('StepFive Component', () => {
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
    resetForm: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useFormStore as any).mockReturnValue(mockFormStore);
  });

  describe('Rendering', () => {
    it('renders thank you message and heading', () => {
      render(<StepFive />);

      expect(screen.getByText('Thank you!')).toBeInTheDocument();
      expect(
        screen.getByText(
          'Thanks for confirming your subscription! Below is a summary of what you chose.'
        )
      ).toBeInTheDocument();
    });

    it('displays thank you icon', () => {
      render(<StepFive />);

      const thankYouIcon = screen.getByAltText('Thank you');
      expect(thankYouIcon).toBeInTheDocument();
      expect(thankYouIcon).toHaveAttribute('src', expect.stringMatching(/^data:image\/svg\+xml,/));
    });

    it('has proper center-aligned layout', () => {
      render(<StepFive />);

      const container = screen
        .getByText('Thank you!')
        .closest('.flex.flex-col.items-center.justify-center');
      expect(container).toHaveClass('text-center');
    });
  });

  describe('Subscription Summary', () => {
    it('displays selected plan information for monthly billing', () => {
      render(<StepFive />);

      expect(screen.getByText('Arcade (Monthly)')).toBeInTheDocument();
      expect(screen.getByText('$9/mo')).toBeInTheDocument();
    });

    it('displays selected plan information for yearly billing', () => {
      const mockStoreWithYearly = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          billingPeriod: 'yearly' as const,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithYearly);

      render(<StepFive />);

      expect(screen.getByText('Arcade (Yearly)')).toBeInTheDocument();
      expect(screen.getByText('$90/yr')).toBeInTheDocument();
    });

    it('displays selected add-ons with correct pricing', () => {
      render(<StepFive />);

      expect(screen.getByText('Online service')).toBeInTheDocument();
      expect(screen.getByText('Larger storage')).toBeInTheDocument();
      expect(screen.getByText('+$1/mo')).toBeInTheDocument(); // Online service
      expect(screen.getByText('+$2/mo')).toBeInTheDocument(); // Larger storage

      // Should not show unselected add-ons
      expect(screen.queryByText('Customizable profile')).not.toBeInTheDocument();
    });

    it('does not display add-ons section when no add-ons are selected', () => {
      const mockStoreWithoutAddOns = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedAddOns: mockAddOns.map(addon => ({ ...addon, selected: false })),
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithoutAddOns);

      render(<StepFive />);

      expect(screen.queryByText('Online service')).not.toBeInTheDocument();
      expect(screen.queryByText('Larger storage')).not.toBeInTheDocument();
    });
  });

  describe('Price Calculations', () => {
    it('calculates and displays correct total for monthly billing', () => {
      render(<StepFive />);

      // Plan: $9 + Online service: $1 + Larger storage: $2 = $12
      expect(screen.getByText('Total (per month)')).toBeInTheDocument();
      expect(screen.getByText('$12/mo')).toBeInTheDocument();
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

      render(<StepFive />);

      // Plan: $90 + Online service: $10 + Larger storage: $20 = $120
      expect(screen.getByText('Total (per year)')).toBeInTheDocument();
      expect(screen.getByText('$120/yr')).toBeInTheDocument();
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

      render(<StepFive />);

      expect(screen.getAllByText('$9/mo')).toHaveLength(2); // Plan price and total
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

      render(<StepFive />);

      // Plan: $9 + Online: $1 + Storage: $2 + Profile: $2 = $14
      expect(screen.getByText('$14/mo')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('handles missing plan gracefully', () => {
      const mockStoreWithoutPlan = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedPlan: null,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithoutPlan);

      render(<StepFive />);

      expect(screen.getByText('No plan selected (Monthly)')).toBeInTheDocument();
      expect(screen.getByText('$0/mo')).toBeInTheDocument(); // Should show 0 for missing plan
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

      render(<StepFive />);

      expect(screen.getByText('Thank you!')).toBeInTheDocument();
      expect(screen.getByText('Arcade (Monthly)')).toBeInTheDocument();
      expect(screen.getAllByText('$9/mo')).toHaveLength(2); // Plan price and total
    });

    it('handles malformed add-on data gracefully', () => {
      const mockStoreWithBadAddOns = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedAddOns: [
            { ...mockAddOns[0], monthlyPrice: undefined as any, yearlyPrice: undefined as any },
          ],
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithBadAddOns);

      render(<StepFive />);

      // Should not crash and still render basic structure
      expect(screen.getByText('Thank you!')).toBeInTheDocument();
      expect(screen.getByText('Arcade (Monthly)')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper heading hierarchy', () => {
      render(<StepFive />);

      const mainHeading = screen.getByRole('heading', { level: 1, name: 'Thank you!' });
      expect(mainHeading).toBeInTheDocument();

      const planHeading = screen.getByRole('heading', { level: 3, name: 'Arcade (Monthly)' });
      expect(planHeading).toBeInTheDocument();
    });

    it('has proper alt text for thank you icon', () => {
      render(<StepFive />);

      const icon = screen.getByAltText('Thank you');
      expect(icon).toHaveAttribute('alt', 'Thank you');
    });

    it('provides clear content structure', () => {
      render(<StepFive />);

      // Should have clear visual hierarchy
      expect(screen.getByText('Thank you!')).toHaveClass('text-2xl', 'md:text-3xl', 'font-bold');
      expect(
        screen.getByText(
          'Thanks for confirming your subscription! Below is a summary of what you chose.'
        )
      ).toHaveClass('text-neutral-gray');
    });
  });

  describe('Visual Layout', () => {
    it('applies proper responsive classes', () => {
      render(<StepFive />);

      const heading = screen.getByText('Thank you!');
      expect(heading).toHaveClass('text-2xl', 'md:text-3xl');
    });

    it('applies proper spacing and container classes', () => {
      render(<StepFive />);

      const container = screen.getByText('Thank you!').closest('.py-16.px-4');
      expect(container).toHaveClass('min-h-full');
    });

    it('applies proper styling to summary card', () => {
      render(<StepFive />);

      const summaryCard = screen
        .getByText('Arcade (Monthly)')
        .closest('.bg-white.rounded-lg.shadow');
      expect(summaryCard).toHaveClass('p-6');
    });

    it('styles total price prominently', () => {
      render(<StepFive />);

      const totalPrice = screen.getByText('$12/mo');
      expect(totalPrice).toHaveClass('text-primary-purple', 'text-xl', 'font-bold');
    });

    it('applies proper border and spacing to plan section', () => {
      render(<StepFive />);

      const planSection = screen.getByText('Arcade (Monthly)').closest('.border-b');
      expect(planSection).toHaveClass('border-neutral-light-purple', 'pb-4', 'mb-4');
    });
  });

  describe('Content Display', () => {
    it('displays correct billing period text', () => {
      render(<StepFive />);

      expect(screen.getByText('Total (per month)')).toBeInTheDocument();
    });

    it('displays correct billing period text for yearly', () => {
      const mockStoreWithYearly = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          billingPeriod: 'yearly' as const,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithYearly);

      render(<StepFive />);

      expect(screen.getByText('Total (per year)')).toBeInTheDocument();
    });

    it('maintains consistent formatting across all price displays', () => {
      render(<StepFive />);

      // All prices should be formatted consistently
      expect(screen.getByText('$9/mo')).toBeInTheDocument(); // Plan
      expect(screen.getByText('+$1/mo')).toBeInTheDocument(); // Add-on
      expect(screen.getByText('+$2/mo')).toBeInTheDocument(); // Add-on
      expect(screen.getByText('$12/mo')).toBeInTheDocument(); // Total
    });
  });

  describe('Data Integration', () => {
    it('correctly filters selected add-ons', () => {
      render(<StepFive />);

      // Should show only selected add-ons
      expect(screen.getByText('Online service')).toBeInTheDocument(); // selected: true
      expect(screen.getByText('Larger storage')).toBeInTheDocument(); // selected: true
      expect(screen.queryByText('Customizable profile')).not.toBeInTheDocument(); // selected: false
    });

    it('displays add-on pricing based on billing period', () => {
      const mockStoreWithYearly = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          billingPeriod: 'yearly' as const,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithYearly);

      render(<StepFive />);

      expect(screen.getByText('+$10/yr')).toBeInTheDocument(); // Online service yearly
      expect(screen.getByText('+$20/yr')).toBeInTheDocument(); // Larger storage yearly
    });

    it('maintains data consistency between sections', () => {
      render(<StepFive />);

      // Plan billing period should match total billing period
      expect(screen.getByText('Arcade (Monthly)')).toBeInTheDocument();
      expect(screen.getByText('Total (per month)')).toBeInTheDocument();
    });
  });

  describe('Component Structure', () => {
    it('follows consistent layout pattern with StepFour', () => {
      render(<StepFive />);

      // Should have similar summary structure as StepFour
      const planSection = screen.getByText('Arcade (Monthly)').closest('.border-b');
      expect(planSection).toBeInTheDocument();

      const totalSection = screen
        .getByText('Total (per month)')
        .closest('.flex.items-center.justify-between');
      expect(totalSection).toBeInTheDocument();
    });

    it('provides completion state visual cues', () => {
      render(<StepFive />);

      // Should have completion visual elements
      expect(screen.getByAltText('Thank you')).toBeInTheDocument();
      expect(screen.getByText('Thank you!')).toHaveClass('font-bold');
    });

    it('centers content appropriately', () => {
      render(<StepFive />);

      const mainContainer = screen
        .getByText('Thank you!')
        .closest('.flex.flex-col.items-center.justify-center');
      expect(mainContainer).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles zero prices gracefully', () => {
      const mockStoreWithZeroPrices = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedPlan: { ...mockPlan, monthlyPrice: 0, yearlyPrice: 0 },
          selectedAddOns: mockAddOns.map(addon => ({ ...addon, monthlyPrice: 0, yearlyPrice: 0 })),
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithZeroPrices);

      render(<StepFive />);

      expect(screen.getAllByText('$0/mo')).toHaveLength(2); // Plan price and total
    });

    it('handles very large numbers appropriately', () => {
      const mockStoreWithLargePrices = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedPlan: { ...mockPlan, monthlyPrice: 999999, yearlyPrice: 9999999 },
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithLargePrices);

      render(<StepFive />);

      // Should still render without crashing
      expect(screen.getByText('Thank you!')).toBeInTheDocument();
      expect(screen.getByText('Arcade (Monthly)')).toBeInTheDocument();
    });
  });
});
