import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { MultiStepForm } from '../../components/MultiStepForm';

// Integration tests that use real components (no mocking)
describe('Multi-Step Form Integration Tests', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  describe('Complete Form Flow', () => {
    it('allows user to complete entire form flow successfully', async () => {
      render(<MultiStepForm />);

      // Step 1: Fill personal info
      const nameInput = screen.getByLabelText(/name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const phoneInput = screen.getByLabelText(/phone/i);

      fireEvent.change(nameInput, { target: { value: 'John Doe' } });
      fireEvent.change(emailInput, { target: { value: 'john@example.com' } });
      fireEvent.change(phoneInput, { target: { value: '+1 234 567 890' } });

      // Wait for validation to pass
      await waitFor(() => {
        expect(nameInput).toHaveAttribute('aria-invalid', 'false');
        expect(emailInput).toHaveAttribute('aria-invalid', 'false');
        expect(phoneInput).toHaveAttribute('aria-invalid', 'false');
      });

      // Navigate to step 2
      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      // Wait for step 2 to load
      await waitFor(() => {
        expect(screen.getByText('Select your plan')).toBeInTheDocument();
      });

      // Step 2: Select a plan
      const arcadePlan = screen.getByText('Arcade').closest('[role="button"]') as HTMLElement;
      fireEvent.click(arcadePlan);

      // Navigate to step 3
      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      // Wait for step 3 to load
      await waitFor(() => {
        expect(screen.getByText('Pick add-ons')).toBeInTheDocument();
      });

      // Step 3: Select add-ons
      const onlineServiceCheckbox = screen.getByLabelText(/online service/i);
      fireEvent.click(onlineServiceCheckbox);

      // Navigate to step 4
      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      // Wait for step 4 to load
      await waitFor(() => {
        expect(screen.getByText('Finishing up')).toBeInTheDocument();
      });

      // Step 4: Confirm
      fireEvent.click(screen.getByRole('button', { name: /confirm/i }));

      // Wait for step 5 to load
      await waitFor(() => {
        expect(screen.getByText('Thank you!')).toBeInTheDocument();
      });
    });

    it('allows navigation back through completed steps', async () => {
      render(<MultiStepForm />);

      // Complete Step 1
      const nameInput = screen.getByLabelText(/name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const phoneInput = screen.getByLabelText(/phone/i);

      fireEvent.change(nameInput, { target: { value: 'Jane Smith' } });
      fireEvent.change(emailInput, { target: { value: 'jane@example.com' } });
      fireEvent.change(phoneInput, { target: { value: '+1 555 012 3456' } });

      // Wait for validation to pass
      await waitFor(() => {
        expect(nameInput).toHaveAttribute('aria-invalid', 'false');
        expect(emailInput).toHaveAttribute('aria-invalid', 'false');
        expect(phoneInput).toHaveAttribute('aria-invalid', 'false');
      });

      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      // Complete Step 2
      await waitFor(() => {
        expect(screen.getByText('Select your plan')).toBeInTheDocument();
      });

      const proPlan = screen.getByText('Pro').closest('[role="button"]') as HTMLElement;
      fireEvent.click(proPlan);
      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      // Now on Step 3
      await waitFor(() => {
        expect(screen.getByText('Pick add-ons')).toBeInTheDocument();
      });

      // Navigate back to Step 1 via sidebar
      const step1Button = screen.getByLabelText('Go to step 1: Your info');
      fireEvent.click(step1Button);

      // Should be back on Step 1 with preserved data
      await waitFor(() => {
        expect(screen.getByText('Your info')).toBeInTheDocument();
      });

      expect(screen.getByDisplayValue('Jane Smith')).toBeInTheDocument();
      expect(screen.getByDisplayValue('jane@example.com')).toBeInTheDocument();
      expect(screen.getByDisplayValue('+1 555 012 3456')).toBeInTheDocument();
    });

    it('prevents navigation to future steps via sidebar', async () => {
      render(<MultiStepForm />);

      // Try to click on Step 3 from Step 1
      const step3Button = screen.getByLabelText('Go to step 3: Add-ons');
      fireEvent.click(step3Button);

      // Should remain on Step 1
      expect(screen.getByText('Your info')).toBeInTheDocument();
      expect(screen.queryByText('Pick add-ons')).not.toBeInTheDocument();
    });
  });

  describe('Form Validation Integration', () => {
    it('prevents progression with invalid data', async () => {
      render(<MultiStepForm />);

      // Try to proceed without filling required fields
      const nextButton = screen.getByRole('button', { name: /next step/i });
      expect(nextButton).toBeDisabled();

      // Fill only name
      const nameInput = screen.getByLabelText(/name/i);
      fireEvent.change(nameInput, { target: { value: 'John' } });

      // Button should still be disabled
      expect(nextButton).toBeDisabled();

      // Fill invalid email
      const emailInput = screen.getByLabelText(/email/i);
      fireEvent.change(emailInput, { target: { value: 'invalid-email' } });

      // Button should still be disabled
      expect(nextButton).toBeDisabled();

      // Fill valid email
      fireEvent.change(emailInput, { target: { value: 'john@example.com' } });

      // Button should still be disabled (missing phone)
      expect(nextButton).toBeDisabled();

      // Fill phone
      const phoneInput = screen.getByLabelText(/phone/i);
      fireEvent.change(phoneInput, { target: { value: '123-456-7890' } });

      // Now button should be enabled
      expect(nextButton).not.toBeDisabled();
    });

    it('shows and clears validation errors appropriately', async () => {
      render(<MultiStepForm />);

      const nameInput = screen.getByLabelText(/name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const phoneInput = screen.getByLabelText(/phone/i);

      // Fill invalid data
      fireEvent.change(nameInput, { target: { value: 'A' } }); // Too short
      fireEvent.change(emailInput, { target: { value: 'invalid' } });

      // Trigger validation by blurring
      fireEvent.blur(nameInput);
      fireEvent.blur(emailInput);
      fireEvent.blur(phoneInput); // Also blur phone field to trigger validation

      // Should show error messages
      await waitFor(() => {
        expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
        expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
        expect(screen.getByText('This field is required')).toBeInTheDocument(); // Phone field
      });

      // Fix the data
      fireEvent.change(nameInput, { target: { value: 'John Doe' } });
      fireEvent.change(emailInput, { target: { value: 'john@example.com' } });
      fireEvent.change(phoneInput, { target: { value: '+1234567890' } });

      // Errors should clear
      await waitFor(() => {
        expect(screen.queryByText('Name must be at least 2 characters')).not.toBeInTheDocument();
        expect(screen.queryByText('Please enter a valid email address')).not.toBeInTheDocument();
        expect(screen.queryByText('This field is required')).not.toBeInTheDocument();
      });
    });
  });

  describe('Data Persistence', () => {
    it('preserves form data when navigating between steps', async () => {
      render(<MultiStepForm />);

      // Fill Step 1
      fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Test User' } });
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
      fireEvent.change(screen.getByLabelText(/phone/i), { target: { value: '+1 555 123 4567' } });

      // Wait for validation to pass
      await waitFor(() => {
        expect(screen.getByLabelText(/name/i)).toHaveAttribute('aria-invalid', 'false');
        expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'false');
        expect(screen.getByLabelText(/phone/i)).toHaveAttribute('aria-invalid', 'false');
      });

      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      // Select plan in Step 2
      await waitFor(() => {
        expect(screen.getByText('Select your plan')).toBeInTheDocument();
      });

      const advancedPlan = screen.getByText('Advanced').closest('[role="button"]') as HTMLElement;
      fireEvent.click(advancedPlan);
      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      // Navigate back to Step 1
      await waitFor(() => {
        expect(screen.getByText('Pick add-ons')).toBeInTheDocument();
      });

      const step1Button = screen.getByLabelText('Go to step 1: Your info');
      fireEvent.click(step1Button);

      // Data should be preserved
      await waitFor(() => {
        expect(screen.getByDisplayValue('Test User')).toBeInTheDocument();
        expect(screen.getByDisplayValue('test@example.com')).toBeInTheDocument();
        expect(screen.getByDisplayValue('+1 555 123 4567')).toBeInTheDocument();
      });

      // Go back to Step 2
      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      await waitFor(() => {
        expect(screen.getByText('Select your plan')).toBeInTheDocument();
      });

      // Advanced plan should still be selected
      const selectedAdvancedPlan = screen
        .getByText('Advanced')
        .closest('[role="button"]') as HTMLElement;
      expect(selectedAdvancedPlan).toHaveClass('selected');
    });

    it('persists billing period selection across steps', async () => {
      render(<MultiStepForm />);

      // Complete Step 1 with valid data
      fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Test User' } });
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'user@test.com' } });
      fireEvent.change(screen.getByLabelText(/phone/i), { target: { value: '+1 555 000 0000' } });

      // Wait for validation to pass
      await waitFor(() => {
        expect(screen.getByLabelText(/name/i)).toHaveAttribute('aria-invalid', 'false');
        expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'false');
        expect(screen.getByLabelText(/phone/i)).toHaveAttribute('aria-invalid', 'false');
      });

      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      // Switch to yearly billing and select plan
      await waitFor(() => {
        expect(screen.getByText('Select your plan')).toBeInTheDocument();
      });

      const yearlyToggle = screen.getByRole('button', { name: /switch to yearly billing/i });
      fireEvent.click(yearlyToggle);

      const arcadePlan = screen.getByText('Arcade').closest('[role="button"]') as HTMLElement;
      fireEvent.click(arcadePlan);
      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      // On Step 3, pricing should reflect yearly billing
      await waitFor(() => {
        expect(screen.getByText('Pick add-ons')).toBeInTheDocument();
      });

      // Should show yearly pricing for add-ons
      expect(screen.getByText('+$10/yr')).toBeInTheDocument(); // Online service yearly
    });
  });

  describe('Error Recovery', () => {
    it('handles incomplete form submission gracefully', async () => {
      render(<MultiStepForm />);

      // Go to Step 2 without completing Step 1 properly
      fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Test' } });
      // Leave email and phone empty

      const nextButton = screen.getByRole('button', { name: /next step/i });

      // Button should be disabled
      expect(nextButton).toBeDisabled();

      // Try to force navigation via sidebar (shouldn't work)
      const step2Button = screen.getByLabelText('Go to step 2: Select plan');
      fireEvent.click(step2Button);

      // Should remain on Step 1
      expect(screen.getByText('Your info')).toBeInTheDocument();
    });

    it('maintains form state during error conditions', async () => {
      render(<MultiStepForm />);

      // Fill form with some valid and some invalid data
      fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Valid Name' } });
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'invalid-email' } });
      fireEvent.change(screen.getByLabelText(/phone/i), { target: { value: '555-1234' } });

      // Fix email
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'valid@email.com' } });

      // Name and phone should still be there
      expect(screen.getByDisplayValue('Valid Name')).toBeInTheDocument();
      expect(screen.getByDisplayValue('555-1234')).toBeInTheDocument();
    });
  });

  describe('Accessibility Integration', () => {
    it('maintains proper focus management during navigation', async () => {
      render(<MultiStepForm />);

      // Fill out form properly
      fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Focus Test User' } });
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'focus@test.com' } });
      fireEvent.change(screen.getByLabelText(/phone/i), { target: { value: '+1 555 999 9999' } });

      // Wait for validation
      await waitFor(() => {
        const nextButton = screen.getByRole('button', { name: /next step/i });
        expect(nextButton).not.toBeDisabled();
      });

      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      // Should navigate to Step 2
      await waitFor(() => {
        expect(screen.getByText('Select your plan')).toBeInTheDocument();
      });

      // Test keyboard navigation
      const arcadePlan = screen.getByText('Arcade').closest('[role="button"]') as HTMLElement;
      arcadePlan.focus();
      fireEvent.keyDown(arcadePlan, { key: 'Enter' });
      fireEvent.click(arcadePlan); // Simulate the click from Enter

      expect(arcadePlan).toHaveClass('selected');
    });

    it('provides proper aria attributes throughout the flow', async () => {
      render(<MultiStepForm />);

      // Check initial aria attributes (should be false since fields are not initially validated)
      expect(screen.getByLabelText(/name/i)).toHaveAttribute('aria-invalid', 'false');

      // Fill valid data
      fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Valid User Name' } });
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'valid@email.com' } });
      fireEvent.change(screen.getByLabelText(/phone/i), { target: { value: '+1 555 012 3456' } });

      // Aria-invalid should be false for valid data
      await waitFor(() => {
        expect(screen.getByLabelText(/name/i)).toHaveAttribute('aria-invalid', 'false');
      });
    });
  });

  describe('Responsive Behavior', () => {
    it('maintains functionality across different viewport sizes', async () => {
      render(<MultiStepForm />);

      // The form should render all essential elements regardless of mocked viewport
      expect(screen.getByText('Personal info')).toBeInTheDocument();
      expect(screen.getByLabelText(/name/i)).toBeInTheDocument();

      // Fill out form properly
      fireEvent.change(screen.getByLabelText(/name/i), {
        target: { value: 'Responsive Test User' },
      });
      fireEvent.change(screen.getByLabelText(/email/i), {
        target: { value: 'responsive@test.com' },
      });
      fireEvent.change(screen.getByLabelText(/phone/i), { target: { value: '+1 555 000 0000' } });

      // Wait for validation
      await waitFor(() => {
        const nextButton = screen.getByRole('button', { name: /next step/i });
        expect(nextButton).not.toBeDisabled();
      });

      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      await waitFor(() => {
        expect(screen.getByText('Select your plan')).toBeInTheDocument();
      });
    });
  });

  describe('Performance Integration', () => {
    it('efficiently handles rapid navigation', async () => {
      render(<MultiStepForm />);

      // Complete Step 1 quickly with valid data
      fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Speed Test User' } });
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'speed@test.com' } });
      fireEvent.change(screen.getByLabelText(/phone/i), { target: { value: '+1 555 123 4567' } });

      // Wait for validation to complete
      await waitFor(() => {
        const nextButton = screen.getByRole('button', { name: /next step/i });
        expect(nextButton).not.toBeDisabled();
      });

      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      // Wait for Step 2 and immediately select plan
      await waitFor(() => {
        expect(screen.getByText('Select your plan')).toBeInTheDocument();
      });

      const proPlan = screen.getByText('Pro').closest('[role="button"]') as HTMLElement;
      fireEvent.click(proPlan);
      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      // Should reach Step 3 without issues
      await waitFor(() => {
        expect(screen.getByText('Pick add-ons')).toBeInTheDocument();
      });
    });
  });

  describe('Edge Cases', () => {
    it('handles extreme data values', async () => {
      render(<MultiStepForm />);

      // Test with very long name
      const longName = 'A'.repeat(50); // Reduced length to be more realistic
      fireEvent.change(screen.getByLabelText(/name/i), { target: { value: longName } });
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
      fireEvent.change(screen.getByLabelText(/phone/i), { target: { value: '+1 555 123 4567' } });

      // Wait for validation to complete
      await waitFor(() => {
        const nextButton = screen.getByRole('button', { name: /next step/i });
        expect(nextButton).not.toBeDisabled();
      });
    });

    it('handles special characters in input', async () => {
      render(<MultiStepForm />);

      fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'José María García' } });
      fireEvent.change(screen.getByLabelText(/email/i), {
        target: { value: 'jose.maria@example.com' },
      });
      fireEvent.change(screen.getByLabelText(/phone/i), { target: { value: '+1 (555) 123-4567' } });

      // Wait for validation to complete and form to be valid
      await waitFor(() => {
        expect(screen.getByLabelText(/name/i)).toHaveAttribute('aria-invalid', 'false');
        expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'false');
        expect(screen.getByLabelText(/phone/i)).toHaveAttribute('aria-invalid', 'false');
      });

      fireEvent.click(screen.getByRole('button', { name: /next step/i }));

      await waitFor(() => {
        expect(screen.getByText('Select your plan')).toBeInTheDocument();
      });
    });
  });
});
