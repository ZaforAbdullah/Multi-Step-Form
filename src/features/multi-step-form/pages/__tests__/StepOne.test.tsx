import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormProvider } from '../../hooks';
import { StepOne } from '../StepOne';

// Mock the FormContext to control the test environment
const mockFormStore = {
  formData: {
    personalInfo: { name: '', email: '', phone: '' },
    selectedPlan: null,
    billingPeriod: 'monthly' as const,
    selectedAddOns: [],
  },
  currentStep: 1 as const,
  updatePersonalInfo: vi.fn(),
  updatePlan: vi.fn(),
  updateBillingPeriod: vi.fn(),
  updateAddOns: vi.fn(),
  goToStep: vi.fn(),
  nextStep: vi.fn(),
  prevStep: vi.fn(),
  resetForm: vi.fn(),
};

vi.mock('../../hooks', async () => {
  const actual = await vi.importActual('../../hooks');
  return {
    ...actual,
    useFormStore: () => mockFormStore,
  };
});

const renderStepOne = () =>
  render(
    <FormProvider>
      <StepOne />
    </FormProvider>
  );

describe('StepOne', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFormStore.formData.personalInfo = { name: '', email: '', phone: '' };
  });

  it('should render personal info form', () => {
    renderStepOne();

    expect(screen.getByText('Personal info')).toBeInTheDocument();
    expect(
      screen.getByText('Please provide your name, email address, and phone number.')
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /next step/i })).toBeInTheDocument();
  });

  it('should not show back button on first step', () => {
    renderStepOne();

    expect(screen.queryByRole('button', { name: /go back/i })).not.toBeInTheDocument();
  });

  it('should display placeholder text', () => {
    renderStepOne();

    expect(screen.getByPlaceholderText('e.g. Stephen King')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g. stephenking@lorem.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g. +1 234 567 890')).toBeInTheDocument();
  });

  it('should pre-fill form with existing data', () => {
    mockFormStore.formData.personalInfo = {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
    };

    renderStepOne();

    expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
    expect(screen.getByDisplayValue('john@example.com')).toBeInTheDocument();
    expect(screen.getByDisplayValue('+1234567890')).toBeInTheDocument();
  });

  describe('form validation', () => {
    it('should show validation errors when fields have invalid data and are blurred', async () => {
      const user = userEvent.setup();
      renderStepOne();

      const nameInput = screen.getByLabelText(/name/i);

      // Initially no errors should be shown
      expect(screen.queryByText('Name must be at least 2 characters')).not.toBeInTheDocument();

      // Type invalid data and blur to trigger validation
      await user.type(nameInput, 'J'); // Too short
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
      });
    });

    it('should validate email format only after field is blurred or form is submitted', async () => {
      const user = userEvent.setup();
      renderStepOne();

      const emailInput = screen.getByLabelText(/email/i);

      await user.type(emailInput, 'invalid-email');

      // Error should not show while typing
      expect(screen.queryByText('Please enter a valid email address')).not.toBeInTheDocument();

      // Error should show after blurring the field
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
      });
    });

    it('should validate phone number only after field is blurred', async () => {
      const user = userEvent.setup();
      renderStepOne();

      const phoneInput = screen.getByLabelText(/phone/i);

      // Test too short phone number
      await user.type(phoneInput, '123');

      // Error should not show while typing
      expect(screen.queryByText('Phone number is too short')).not.toBeInTheDocument();

      // Error should show after blurring the field
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('Phone number is too short')).toBeInTheDocument();
      });
    });

    it('should validate name length only after field is blurred', async () => {
      const user = userEvent.setup();
      renderStepOne();

      const nameInput = screen.getByLabelText(/name/i);

      // Test too short name
      await user.type(nameInput, 'J');

      // Error should not show while typing
      expect(screen.queryByText('Name must be at least 2 characters')).not.toBeInTheDocument();

      // Error should show after blurring the field
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
      });

      // Test too long name
      await user.clear(nameInput);
      await user.type(nameInput, 'J'.repeat(51));
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('Name must not exceed 50 characters')).toBeInTheDocument();
      });
    });

    it('should disable next button until all fields are filled and valid', async () => {
      const user = userEvent.setup();
      renderStepOne();

      const nextButton = screen.getByRole('button', { name: /next step/i });

      // Button should be disabled initially with empty form
      expect(nextButton).toBeDisabled();

      // Fill only name field - button should still be disabled
      const nameInput = screen.getByLabelText(/name/i);
      await user.type(nameInput, 'John Doe');

      await waitFor(() => {
        expect(nextButton).toBeDisabled(); // Still disabled, need all fields
      });

      // Fill email and phone with valid data
      const emailInput = screen.getByLabelText(/email/i);
      const phoneInput = screen.getByLabelText(/phone/i);

      await user.type(emailInput, 'john@example.com');
      await user.type(phoneInput, '+1234567890');

      await waitFor(() => {
        expect(nextButton).toBeEnabled(); // Now enabled with all valid fields
      });
    });

    it('should enable next button for valid form', async () => {
      const user = userEvent.setup();
      renderStepOne();

      const nameInput = screen.getByLabelText(/name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const phoneInput = screen.getByLabelText(/phone/i);
      const nextButton = screen.getByRole('button', { name: /next step/i });

      await user.type(nameInput, 'John Doe');
      await user.type(emailInput, 'john@example.com');
      await user.type(phoneInput, '+1234567890');

      await waitFor(() => {
        expect(nextButton).toBeEnabled();
      });
    });
  });

  describe('form submission', () => {
    it('should call updatePersonalInfo and nextStep on valid submission', async () => {
      const user = userEvent.setup();
      renderStepOne();

      const nameInput = screen.getByLabelText(/name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const phoneInput = screen.getByLabelText(/phone/i);
      const nextButton = screen.getByRole('button', { name: /next step/i });

      await user.type(nameInput, 'John Doe');
      await user.type(emailInput, 'john@example.com');
      await user.type(phoneInput, '+1234567890');

      await user.click(nextButton);

      await waitFor(() => {
        expect(mockFormStore.updatePersonalInfo).toHaveBeenCalledWith({
          name: 'John Doe',
          email: 'john@example.com',
          phone: '+1234567890',
        });
        expect(mockFormStore.nextStep).toHaveBeenCalledTimes(1);
      });
    });

    it('should not submit invalid form', async () => {
      const user = userEvent.setup();
      renderStepOne();

      const nameInput = screen.getByLabelText(/name/i);
      const nextButton = screen.getByRole('button', { name: /next step/i });

      // Fill only name field with invalid email
      await user.type(nameInput, 'John Doe');

      await user.click(nextButton);

      // Should not call context functions for invalid form
      expect(mockFormStore.updatePersonalInfo).not.toHaveBeenCalled();
      expect(mockFormStore.nextStep).not.toHaveBeenCalled();
    });

    it('should trim whitespace from inputs', async () => {
      const user = userEvent.setup();
      renderStepOne();

      const nameInput = screen.getByLabelText(/name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const phoneInput = screen.getByLabelText(/phone/i);
      const nextButton = screen.getByRole('button', { name: /next step/i });

      await user.type(nameInput, '  John Doe  ');
      await user.type(emailInput, '  john@example.com  ');
      await user.type(phoneInput, '  +1234567890  ');

      await user.click(nextButton);

      await waitFor(() => {
        expect(mockFormStore.updatePersonalInfo).toHaveBeenCalledWith({
          name: 'John Doe',
          email: 'john@example.com',
          phone: '+1234567890',
        });
      });
    });
  });

  describe('accessibility', () => {
    it('should have proper ARIA labels and roles', () => {
      renderStepOne();

      const nameInput = screen.getByLabelText(/name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const phoneInput = screen.getByLabelText(/phone/i);

      expect(nameInput).toHaveAttribute('aria-invalid', 'false');
      expect(emailInput).toHaveAttribute('type', 'email');
      expect(phoneInput).toHaveAttribute('type', 'tel');
    });

    it('should associate error messages with inputs after blur', async () => {
      const user = userEvent.setup();
      renderStepOne();

      const nameInput = screen.getByLabelText(/name/i);

      // Type invalid data and blur to trigger validation
      await user.type(nameInput, 'J'); // Too short
      await user.tab();

      await waitFor(() => {
        // Check that error message appears
        expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
        const errorId = nameInput.getAttribute('aria-describedby');
        expect(errorId).toBeTruthy();
        const errorMessage = document.getElementById(errorId!);
        expect(errorMessage).toHaveTextContent('Name must be at least 2 characters');
      });
    });

    it('should not show errors for untouched fields while user is typing in other fields', async () => {
      const user = userEvent.setup();
      renderStepOne();

      const nameInput = screen.getByLabelText(/name/i);

      // Start typing in name field
      await user.type(nameInput, 'John');

      // No errors should be shown for any field while typing
      expect(screen.queryByText('This field is required')).not.toBeInTheDocument();
      expect(screen.queryByText('Please enter a valid email address')).not.toBeInTheDocument();
      expect(screen.queryByText('Phone number is too short')).not.toBeInTheDocument();

      // Even invalid characters should not show errors while typing
      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'invalid');

      // Still no errors should be shown
      expect(screen.queryByText('Please enter a valid email address')).not.toBeInTheDocument();
    });
  });
});
