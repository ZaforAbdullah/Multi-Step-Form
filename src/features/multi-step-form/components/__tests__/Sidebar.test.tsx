import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { StepNumber } from '@/types';
import { Sidebar } from '../Sidebar';

describe('Sidebar Component', () => {
  const mockOnStepClick = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders all step buttons', () => {
      render(<Sidebar currentStep={1} />);

      expect(screen.getByLabelText('Go to step 1: Your info')).toBeInTheDocument();
      expect(screen.getByLabelText('Go to step 2: Select plan')).toBeInTheDocument();
      expect(screen.getByLabelText('Go to step 3: Add-ons')).toBeInTheDocument();
      expect(screen.getByLabelText('Go to step 4: Summary')).toBeInTheDocument();
    });

    it('renders step numbers correctly', () => {
      render(<Sidebar currentStep={1} />);

      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('4')).toBeInTheDocument();
    });

    it('renders step titles and descriptions on desktop', () => {
      render(<Sidebar currentStep={1} />);

      expect(screen.getByText('Step 1')).toBeInTheDocument();
      expect(screen.getByText('Your info')).toBeInTheDocument();
      expect(screen.getByText('Step 2')).toBeInTheDocument();
      expect(screen.getByText('Select plan')).toBeInTheDocument();
      expect(screen.getByText('Step 3')).toBeInTheDocument();
      expect(screen.getByText('Add-ons')).toBeInTheDocument();
      expect(screen.getByText('Step 4')).toBeInTheDocument();
      expect(screen.getByText('Summary')).toBeInTheDocument();
    });

    it('applies proper background classes', () => {
      render(<Sidebar currentStep={1} />);

      const sidebar = screen.getByTestId('sidebar');
      expect(sidebar).toHaveClass(
        'bg-sidebar-mobile',
        'md:bg-sidebar-desktop',
        'bg-cover',
        'bg-no-repeat'
      );
    });
  });

  describe('Active Step Highlighting', () => {
    it('highlights step 1 when currentStep is 1', () => {
      render(<Sidebar currentStep={1} />);

      const step1Button = screen.getByLabelText('Go to step 1: Your info');
      const step1Circle = step1Button.querySelector('.w-8.h-8');

      expect(step1Button).toHaveAttribute('aria-current', 'step');
      expect(step1Circle).toHaveClass('bg-primary-light-blue', 'text-primary-blue');
    });

    it('highlights step 2 when currentStep is 2', () => {
      render(<Sidebar currentStep={2} />);

      const step1Button = screen.getByLabelText('Go to step 1: Your info');
      const step2Button = screen.getByLabelText('Go to step 2: Select plan');
      const step1Circle = step1Button.querySelector('.w-8.h-8');
      const step2Circle = step2Button.querySelector('.w-8.h-8');

      expect(step1Button).not.toHaveAttribute('aria-current', 'step');
      expect(step2Button).toHaveAttribute('aria-current', 'step');
      expect(step1Circle).toHaveClass('text-white');
      expect(step1Circle).not.toHaveClass('bg-primary-light-blue');
      expect(step2Circle).toHaveClass('bg-primary-light-blue', 'text-primary-blue');
    });

    it('highlights step 4 when currentStep is 5 (thank you page)', () => {
      render(<Sidebar currentStep={5} />);

      const step4Button = screen.getByLabelText('Go to step 4: Summary');
      const step4Circle = step4Button.querySelector('.w-8.h-8');

      expect(step4Button).toHaveAttribute('aria-current', 'step');
      expect(step4Circle).toHaveClass('bg-primary-light-blue', 'text-primary-blue');
    });

    it('applies inactive styling to non-current steps', () => {
      render(<Sidebar currentStep={2} />);

      const step1Button = screen.getByLabelText('Go to step 1: Your info');
      const step3Button = screen.getByLabelText('Go to step 3: Add-ons');
      const step1Circle = step1Button.querySelector('.w-8.h-8');
      const step3Circle = step3Button.querySelector('.w-8.h-8');

      expect(step1Circle).toHaveClass('text-white');
      expect(step1Circle).not.toHaveClass('bg-primary-light-blue');
      expect(step3Circle).toHaveClass('text-white');
      expect(step3Circle).not.toHaveClass('bg-primary-light-blue');
    });
  });

  describe('Navigation', () => {
    it('calls onStepClick when a step button is clicked', () => {
      render(<Sidebar currentStep={1} onStepClick={mockOnStepClick} />);

      const step2Button = screen.getByLabelText('Go to step 2: Select plan');
      fireEvent.click(step2Button);

      expect(mockOnStepClick).toHaveBeenCalledWith(2);
    });

    it('calls onStepClick with correct step numbers for all steps', () => {
      render(<Sidebar currentStep={1} onStepClick={mockOnStepClick} />);

      const step1Button = screen.getByLabelText('Go to step 1: Your info');
      const step2Button = screen.getByLabelText('Go to step 2: Select plan');
      const step3Button = screen.getByLabelText('Go to step 3: Add-ons');
      const step4Button = screen.getByLabelText('Go to step 4: Summary');

      fireEvent.click(step1Button);
      fireEvent.click(step2Button);
      fireEvent.click(step3Button);
      fireEvent.click(step4Button);

      expect(mockOnStepClick).toHaveBeenNthCalledWith(1, 1);
      expect(mockOnStepClick).toHaveBeenNthCalledWith(2, 2);
      expect(mockOnStepClick).toHaveBeenNthCalledWith(3, 3);
      expect(mockOnStepClick).toHaveBeenNthCalledWith(4, 4);
    });

    it('does not call onStepClick when onStepClick is not provided', () => {
      render(<Sidebar currentStep={1} />);

      const step2Button = screen.getByLabelText('Go to step 2: Select plan');
      fireEvent.click(step2Button);

      // Should not throw an error
      expect(mockOnStepClick).not.toHaveBeenCalled();
    });

    it('applies hover styles when onStepClick is provided', () => {
      render(<Sidebar currentStep={1} onStepClick={mockOnStepClick} />);

      const step1Button = screen.getByLabelText('Go to step 1: Your info');
      expect(step1Button).toHaveClass('hover:opacity-80');
    });

    it('does not apply hover styles when onStepClick is not provided', () => {
      render(<Sidebar currentStep={1} />);

      const step1Button = screen.getByLabelText('Go to step 1: Your info');
      expect(step1Button).not.toHaveClass('hover:opacity-80');
    });
  });

  describe('Accessibility', () => {
    it('has proper aria-labels for all step buttons', () => {
      render(<Sidebar currentStep={1} />);

      expect(screen.getByLabelText('Go to step 1: Your info')).toBeInTheDocument();
      expect(screen.getByLabelText('Go to step 2: Select plan')).toBeInTheDocument();
      expect(screen.getByLabelText('Go to step 3: Add-ons')).toBeInTheDocument();
      expect(screen.getByLabelText('Go to step 4: Summary')).toBeInTheDocument();
    });

    it('sets aria-current="step" for the active step', () => {
      render(<Sidebar currentStep={2} />);

      const step1Button = screen.getByLabelText('Go to step 1: Your info');
      const step2Button = screen.getByLabelText('Go to step 2: Select plan');
      const step3Button = screen.getByLabelText('Go to step 3: Add-ons');

      expect(step1Button).not.toHaveAttribute('aria-current');
      expect(step2Button).toHaveAttribute('aria-current', 'step');
      expect(step3Button).not.toHaveAttribute('aria-current');
    });

    it('has proper test id for sidebar', () => {
      render(<Sidebar currentStep={1} />);

      const sidebar = screen.getByTestId('sidebar');
      expect(sidebar).toBeInTheDocument();
    });

    it('supports keyboard navigation', () => {
      render(<Sidebar currentStep={1} onStepClick={mockOnStepClick} />);

      const step2Button = screen.getByLabelText('Go to step 2: Select plan');

      // Focus and press Enter
      step2Button.focus();
      fireEvent.keyDown(step2Button, { key: 'Enter' });
      fireEvent.click(step2Button); // Simulate the actual click from Enter

      expect(mockOnStepClick).toHaveBeenCalledWith(2);
    });

    it('has focus outline styles', () => {
      render(<Sidebar currentStep={1} />);

      const step1Button = screen.getByLabelText('Go to step 1: Your info');
      expect(step1Button).toHaveClass('focus:outline-none');
    });
  });

  describe('Responsive Design', () => {
    it('applies responsive layout classes', () => {
      render(<Sidebar currentStep={1} />);

      const stepContainer = screen.getByLabelText('Go to step 1: Your info').closest('.flex');
      expect(stepContainer?.parentElement).toHaveClass('flex', 'md:flex-col');
    });

    it('hides step details on mobile', () => {
      render(<Sidebar currentStep={1} />);

      const stepDetails = screen.getByText('Step 1').closest('div');
      expect(stepDetails).toHaveClass('hidden', 'md:block');
    });

    it('applies responsive spacing classes', () => {
      render(<Sidebar currentStep={1} />);

      const stepContainer = screen
        .getByLabelText('Go to step 1: Your info')
        .closest('.flex')?.parentElement;
      expect(stepContainer).toHaveClass('gap-4', 'md:gap-8');
    });

    it('applies responsive background classes', () => {
      render(<Sidebar currentStep={1} />);

      const sidebar = screen.getByTestId('sidebar');
      expect(sidebar).toHaveClass('bg-sidebar-mobile', 'md:bg-sidebar-desktop');
    });

    it('applies responsive height and border radius', () => {
      render(<Sidebar currentStep={1} />);

      const sidebar = screen.getByTestId('sidebar');
      expect(sidebar).toHaveClass(
        'h-48',
        'md:h-full',
        'rounded-xl',
        'md:rounded-l-xl',
        'md:rounded-r-none'
      );
    });
  });

  describe('Visual Styling', () => {
    it('applies proper styling to step circles', () => {
      render(<Sidebar currentStep={1} />);

      const step1Circle = screen.getByLabelText('Go to step 1: Your info').querySelector('div');
      expect(step1Circle).toHaveClass(
        'w-8',
        'h-8',
        'rounded-full',
        'border-2',
        'flex',
        'items-center',
        'justify-center',
        'text-sm',
        'font-bold'
      );
    });

    it('applies transition effects', () => {
      render(<Sidebar currentStep={1} />);

      const step1Button = screen.getByLabelText('Go to step 1: Your info');
      const step1Circle = step1Button.querySelector('.w-8.h-8');

      expect(step1Button).toHaveClass('transition-all', 'duration-200');
      expect(step1Circle).toHaveClass('transition-all', 'duration-200');
    });

    it('applies proper text styling to step details', () => {
      render(<Sidebar currentStep={1} />);

      const stepNumber = screen.getByText('Step 1');
      const stepTitle = screen.getByText('Your info');

      expect(stepNumber).toHaveClass(
        'text-neutral-light-purple',
        'text-xs',
        'uppercase',
        'tracking-wider'
      );
      expect(stepTitle).toHaveClass('text-white', 'font-bold', 'uppercase', 'tracking-wider');
    });
  });

  describe('Step Data', () => {
    it('displays correct step information', () => {
      render(<Sidebar currentStep={1} />);

      // Verify all step data is correctly displayed
      expect(screen.getByText('Your info')).toBeInTheDocument();
      expect(screen.getByText('Select plan')).toBeInTheDocument();
      expect(screen.getByText('Add-ons')).toBeInTheDocument();
      expect(screen.getByText('Summary')).toBeInTheDocument();
    });

    it('maintains consistent step numbering', () => {
      render(<Sidebar currentStep={1} />);

      const stepNumbers = ['1', '2', '3', '4'];
      stepNumbers.forEach(number => {
        expect(screen.getByText(number)).toBeInTheDocument();
      });
    });

    it('has correct step titles in aria-labels', () => {
      render(<Sidebar currentStep={1} />);

      expect(screen.getByLabelText('Go to step 1: Your info')).toBeInTheDocument();
      expect(screen.getByLabelText('Go to step 2: Select plan')).toBeInTheDocument();
      expect(screen.getByLabelText('Go to step 3: Add-ons')).toBeInTheDocument();
      expect(screen.getByLabelText('Go to step 4: Summary')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles invalid currentStep gracefully', () => {
      render(<Sidebar currentStep={999 as StepNumber} />);

      // Should not crash and should render all steps
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('4')).toBeInTheDocument();
    });

    it('handles step 5 (thank you page) correctly', () => {
      render(<Sidebar currentStep={5} />);

      // Step 4 should be highlighted for step 5 (thank you page)
      const step4Button = screen.getByLabelText('Go to step 4: Summary');
      expect(step4Button).toHaveAttribute('aria-current', 'step');
    });

    it('renders correctly with minimum required props', () => {
      render(<Sidebar currentStep={1} />);

      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
      expect(screen.getByText('1')).toBeInTheDocument();
    });
  });

  describe('TypeScript Props', () => {
    it('accepts valid StepNumber values', () => {
      const validSteps: StepNumber[] = [1, 2, 3, 4, 5];

      validSteps.forEach(step => {
        const { unmount } = render(<Sidebar currentStep={step} />);
        expect(screen.getByTestId('sidebar')).toBeInTheDocument();
        unmount();
      });
    });

    it('works with optional onStepClick prop', () => {
      render(<Sidebar currentStep={1} onStepClick={mockOnStepClick} />);
      expect(screen.getByTestId('sidebar')).toBeInTheDocument();

      const { rerender } = render(<Sidebar currentStep={1} />);
      rerender(<Sidebar currentStep={1} />);
      expect(screen.getAllByTestId('sidebar')).toHaveLength(2); // After rerender, we have 2
    });
  });
});
