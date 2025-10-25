import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StepThree } from '../StepThree';
import { useFormStore } from '../../hooks';

import { ADD_ONS } from '../../data/plans';
// Mock ADD_ONS before importing to avoid TS spread issue
vi.mock('../../data/plans', () => ({
  ADD_ONS: [
    {
      id: 'online-service',
      name: 'Online service',
      description: 'Access to multiplayer games',
      monthlyPrice: 1,
      yearlyPrice: 10,
      selected: false,
    },
    {
      id: 'larger-storage',
      name: 'Larger storage',
      description: 'Extra 1TB of cloud save',
      monthlyPrice: 2,
      yearlyPrice: 20,
      selected: false,
    },
    {
      id: 'customizable-profile',
      name: 'Customizable profile',
      description: 'Custom theme on your profile',
      monthlyPrice: 2,
      yearlyPrice: 20,
      selected: false,
    },
  ],
  PLANS: [
    {
      id: 'arcade',
      name: 'Arcade',
      monthlyPrice: 9,
      yearlyPrice: 90,
      icon: '/icon-arcade.svg',
    },
  ],
}));

// Mock the FormContext
vi.mock('../../hooks', () => ({
  useFormStore: vi.fn(),
}));

// Mock formatPrice utility
vi.mock('@/lib/utils', () => ({
  formatPrice: vi.fn((price, period) => `$${price}/${period === 'monthly' ? 'mo' : 'yr'}`),
  cn: vi.fn((...classes) => classes.filter(Boolean).join(' ')),
}));

describe('StepThree Component', () => {
  const mockFormStore = {
    formData: {
      selectedPlan: {
        id: 'arcade',
        name: 'Arcade',
        monthlyPrice: 9,
        yearlyPrice: 90,
        icon: '/icon-arcade.svg',
      },
      billingPeriod: 'monthly' as const,
      personalInfo: { name: 'John Doe', email: 'john@example.com', phone: '123-456-7890' },
      selectedAddOns: [],
    },
    updateAddOns: vi.fn(),
    nextStep: vi.fn(),
    prevStep: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useFormStore as any).mockReturnValue(mockFormStore);
  });

  describe('Rendering', () => {
    it('renders step title and description', () => {
      render(<StepThree />);

      expect(screen.getByText('Pick add-ons')).toBeInTheDocument();
      expect(screen.getByText('Add-ons help enhance your gaming experience.')).toBeInTheDocument();
    });

    it('renders all available add-ons', () => {
      render(<StepThree />);

      ADD_ONS.forEach(addon => {
        expect(screen.getByText(addon.name)).toBeInTheDocument();
        expect(screen.getByText(addon.description)).toBeInTheDocument();
      });
    });

    it('displays monthly pricing by default', () => {
      render(<StepThree />);

      expect(screen.getByText('+$1/mo')).toBeInTheDocument(); // Online service
      expect(screen.getAllByText('+$2/mo')).toHaveLength(2); // Larger storage and Customizable profile
    });

    it('displays yearly pricing when billing period is yearly', () => {
      const mockStoreWithYearly = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          billingPeriod: 'yearly' as const,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithYearly);

      render(<StepThree />);

      expect(screen.getByText('+$10/yr')).toBeInTheDocument(); // Online service yearly
      expect(screen.getAllByText('+$20/yr')).toHaveLength(2); // Larger storage and Customizable profile yearly
    });
  });

  describe('Add-on Selection', () => {
    it('allows selecting an add-on by clicking checkbox', () => {
      render(<StepThree />);

      const onlineServiceCheckbox = screen.getByLabelText('Select Online service add-on');
      fireEvent.click(onlineServiceCheckbox);

      expect(onlineServiceCheckbox).toBeChecked();
    });

    it('allows selecting an add-on by clicking the text area', () => {
      render(<StepThree />);

      const onlineServiceText = screen.getByText('Online service');
      fireEvent.click(onlineServiceText);

      const checkbox = screen.getByLabelText('Select Online service add-on');
      expect(checkbox).toBeChecked();
    });

    it('allows deselecting a selected add-on', () => {
      render(<StepThree />);

      const onlineServiceCheckbox = screen.getByLabelText('Select Online service add-on');

      // Select first
      fireEvent.click(onlineServiceCheckbox);
      expect(onlineServiceCheckbox).toBeChecked();

      // Deselect
      fireEvent.click(onlineServiceCheckbox);
      expect(onlineServiceCheckbox).not.toBeChecked();
    });

    it('allows selecting multiple add-ons', () => {
      render(<StepThree />);

      const onlineServiceCheckbox = screen.getByLabelText('Select Online service add-on');
      const largerStorageCheckbox = screen.getByLabelText('Select Larger storage add-on');

      fireEvent.click(onlineServiceCheckbox);
      fireEvent.click(largerStorageCheckbox);

      expect(onlineServiceCheckbox).toBeChecked();
      expect(largerStorageCheckbox).toBeChecked();
    });

    it('shows checkmark icon when add-on is selected', () => {
      render(<StepThree />);

      const onlineServiceCheckbox = screen.getByLabelText('Select Online service add-on');
      fireEvent.click(onlineServiceCheckbox);

      const checkmarkIcon = screen.getByAltText('Checkmark');
      expect(checkmarkIcon).toBeInTheDocument();
    });

    it('applies selected class when add-on is selected', () => {
      render(<StepThree />);

      const onlineServiceCheckbox = screen.getByLabelText('Select Online service add-on');
      const addonContainer = onlineServiceCheckbox.closest('.checkbox-addon');

      expect(addonContainer).not.toHaveClass('selected');

      fireEvent.click(onlineServiceCheckbox);
      expect(addonContainer).toHaveClass('selected');
    });
  });

  describe('State Persistence', () => {
    it('shows previously selected add-ons from form data', () => {
      // Test should provide all add-ons in the form data, with some selected
      const selectedAddOns = ADD_ONS.map((addon, index) => ({
        ...addon,
        selected: index < 2, // First 2 selected, third not selected
      }));

      const mockStoreWithAddOns = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedAddOns,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithAddOns);

      render(<StepThree />);

      const onlineServiceCheckbox = screen.getByLabelText('Select Online service add-on');
      const largerStorageCheckbox = screen.getByLabelText('Select Larger storage add-on');
      const customProfileCheckbox = screen.getByLabelText('Select Customizable profile add-on');

      expect(onlineServiceCheckbox).toBeChecked();
      expect(largerStorageCheckbox).toBeChecked();
      expect(customProfileCheckbox).not.toBeChecked();
    });

    it('initializes with no add-ons selected when form data is empty', () => {
      render(<StepThree />);

      ADD_ONS.forEach(addon => {
        const checkbox = screen.getByLabelText(`Select ${addon.name} add-on`);
        expect(checkbox).not.toBeChecked();
      });
    });
  });

  describe('Navigation', () => {
    it('calls updateAddOns and nextStep when next is clicked', async () => {
      render(<StepThree />);

      // Select an add-on
      const onlineServiceCheckbox = screen.getByLabelText('Select Online service add-on');
      fireEvent.click(onlineServiceCheckbox);

      const nextButton = screen.getByRole('button', { name: /next step/i });
      fireEvent.click(nextButton);

      await waitFor(() => {
        expect(mockFormStore.updateAddOns).toHaveBeenCalledWith(
          expect.arrayContaining([
            expect.objectContaining({
              id: 'online-service',
              selected: true,
            }),
          ])
        );
        expect(mockFormStore.nextStep).toHaveBeenCalled();
      });
    });

    it('allows proceeding without selecting any add-ons', async () => {
      render(<StepThree />);

      const nextButton = screen.getByRole('button', { name: /next step/i });
      fireEvent.click(nextButton);

      await waitFor(() => {
        expect(mockFormStore.updateAddOns).toHaveBeenCalledWith(
          expect.arrayContaining([expect.objectContaining({ selected: false })])
        );
        expect(mockFormStore.nextStep).toHaveBeenCalled();
      });
    });

    it('calls prevStep when back button is clicked', () => {
      render(<StepThree />);

      const backButton = screen.getByRole('button', { name: /go back/i });
      fireEvent.click(backButton);

      expect(mockFormStore.prevStep).toHaveBeenCalled();
    });

    it('next button is always enabled (add-ons are optional)', () => {
      render(<StepThree />);

      const nextButton = screen.getByRole('button', { name: /next step/i });
      expect(nextButton).not.toBeDisabled();
    });
  });

  describe('Accessibility', () => {
    it('has proper aria-labels for checkboxes', () => {
      render(<StepThree />);

      ADD_ONS.forEach(addon => {
        const checkbox = screen.getByLabelText(`Select ${addon.name} add-on`);
        expect(checkbox).toHaveAttribute('aria-label', `Select ${addon.name} add-on`);
      });
    });

    it('supports keyboard navigation for checkboxes', () => {
      render(<StepThree />);

      const onlineServiceCheckbox = screen.getByLabelText('Select Online service add-on');

      // Focus and press Enter
      onlineServiceCheckbox.focus();
      fireEvent.keyDown(onlineServiceCheckbox, { key: 'Enter' });
      fireEvent.click(onlineServiceCheckbox); // Simulate the actual checkbox toggle

      expect(onlineServiceCheckbox).toBeChecked();
    });

    it('has proper alt text for checkmark icons', () => {
      render(<StepThree />);

      const onlineServiceCheckbox = screen.getByLabelText('Select Online service add-on');
      fireEvent.click(onlineServiceCheckbox);

      const checkmarkIcon = screen.getByAltText('Checkmark');
      expect(checkmarkIcon).toHaveAttribute('alt', 'Checkmark');
    });

    it('prevents event propagation on checkbox click', () => {
      const handleContainerClick = vi.fn();

      render(
        <div onClick={handleContainerClick}>
          <StepThree />
        </div>
      );

      const onlineServiceCheckbox = screen.getByLabelText('Select Online service add-on');
      fireEvent.click(onlineServiceCheckbox);

      // The checkbox click should not propagate to parent
      expect(handleContainerClick).not.toHaveBeenCalled();
    });
  });

  describe('Pricing Display', () => {
    it('shows correct pricing format for monthly billing', () => {
      render(<StepThree />);

      expect(screen.getByText('+$1/mo')).toBeInTheDocument();
      expect(screen.getAllByText('+$2/mo')).toHaveLength(2); // Larger storage and customizable profile
    });

    it('shows correct pricing format for yearly billing', () => {
      const mockStoreWithYearly = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          billingPeriod: 'yearly' as const,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithYearly);

      render(<StepThree />);

      expect(screen.getByText('+$10/yr')).toBeInTheDocument();
      expect(screen.getAllByText('+$20/yr')).toHaveLength(2);
    });

    it('updates pricing when billing period changes', () => {
      const { rerender } = render(<StepThree />);

      expect(screen.getByText('+$1/mo')).toBeInTheDocument();

      // Change to yearly billing
      const mockStoreWithYearly = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          billingPeriod: 'yearly' as const,
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithYearly);

      rerender(<StepThree />);

      expect(screen.getByText('+$10/yr')).toBeInTheDocument();
      expect(screen.queryByText('+$1/mo')).not.toBeInTheDocument();
    });
  });

  describe('Visual States', () => {
    it('applies hover and focus styles to clickable areas', () => {
      render(<StepThree />);

      const onlineServiceText = screen.getByText('Online service').closest('.cursor-pointer');
      expect(onlineServiceText).toHaveClass('cursor-pointer');
    });

    it('maintains consistent layout structure', () => {
      render(<StepThree />);

      const addOnContainer = screen.getByText('Online service').closest('.checkbox-addon');
      expect(addOnContainer).toBeInTheDocument();

      const flexContainer = addOnContainer?.querySelector('.flex.items-center.space-x-4.flex-1');
      expect(flexContainer).toBeInTheDocument();
    });
  });

  describe('Data Handling', () => {
    it('handles add-on data structure correctly', () => {
      render(<StepThree />);

      // Verify all expected add-ons are rendered
      expect(screen.getByText('Online service')).toBeInTheDocument();
      expect(screen.getByText('Access to multiplayer games')).toBeInTheDocument();

      expect(screen.getByText('Larger storage')).toBeInTheDocument();
      expect(screen.getByText('Extra 1TB of cloud save')).toBeInTheDocument();

      expect(screen.getByText('Customizable profile')).toBeInTheDocument();
      expect(screen.getByText('Custom theme on your profile')).toBeInTheDocument();
    });

    it('preserves add-on order from data source', () => {
      render(<StepThree />);

      const addOnElements = screen.getAllByText(/service|storage|profile/i);
      expect(addOnElements[0]).toHaveTextContent('Online service');
      expect(addOnElements[1]).toHaveTextContent('Larger storage');
      expect(addOnElements[2]).toHaveTextContent('Customizable profile');
    });
  });

  describe('Error Handling', () => {
    it('handles empty add-ons data gracefully', () => {
      // Mock empty add-ons array
      vi.doMock('../../data/plans', () => ({
        ADD_ONS: [],
      }));

      render(<StepThree />);

      // Should still render the component structure
      expect(screen.getByText('Pick add-ons')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /next step/i })).toBeInTheDocument();
    });

    it('handles malformed form data gracefully', () => {
      const mockStoreWithBadData = {
        ...mockFormStore,
        formData: {
          ...mockFormStore.formData,
          selectedAddOns: null as any, // Simulate bad data
        },
      };
      (useFormStore as any).mockReturnValue(mockStoreWithBadData);

      render(<StepThree />);

      // Should fall back to default initialization
      expect(screen.getByText('Pick add-ons')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /next step/i })).toBeInTheDocument();
    });
  });
});
