import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MultiStepForm } from '../MultiStepForm';
import { useFormStore } from '../../hooks';

// Mock all the step components
vi.mock('../../pages/StepOne', () => ({
  StepOne: () => <div data-testid='step-one'>Step One Content</div>,
}));

vi.mock('../../pages/StepTwo', () => ({
  StepTwo: () => <div data-testid='step-two'>Step Two Content</div>,
}));

vi.mock('../../pages/StepThree', () => ({
  StepThree: () => <div data-testid='step-three'>Step Three Content</div>,
}));

vi.mock('../../pages/StepFour', () => ({
  StepFour: () => <div data-testid='step-four'>Step Four Content</div>,
}));

vi.mock('../../pages/StepFive', () => ({
  StepFive: () => <div data-testid='step-five'>Step Five Content</div>,
}));

// Mock the Sidebar component
vi.mock('../Sidebar', () => ({
  Sidebar: ({
    currentStep,
    onStepClick,
  }: {
    currentStep: number;
    onStepClick: (step: number) => void;
  }) => (
    <div data-testid='sidebar'>
      <span data-testid='current-step'>{currentStep}</span>
      <button type='button' data-testid='step-1' onClick={() => onStepClick(1)}>
        Step 1
      </button>
      <button type='button' data-testid='step-2' onClick={() => onStepClick(2)}>
        Step 2
      </button>
      <button type='button' data-testid='step-3' onClick={() => onStepClick(3)}>
        Step 3
      </button>
      <button type='button' data-testid='step-4' onClick={() => onStepClick(4)}>
        Step 4
      </button>
    </div>
  ),
}));

// Mock the FormContext - need to use actual implementation for integration
const mockFormStore = {
  currentStep: 1,
  goToStep: vi.fn(),
  formData: {
    selectedPlan: null,
    billingPeriod: 'monthly' as const,
    personalInfo: { name: '', email: '', phone: '' },
    selectedAddOns: [],
  },
  nextStep: vi.fn(),
  prevStep: vi.fn(),
  updatePersonalInfo: vi.fn(),
  updatePlan: vi.fn(),
  updateBillingPeriod: vi.fn(),
  updateAddOns: vi.fn(),
  resetForm: vi.fn(),
};

vi.mock('../../hooks', async () => {
  const actual = await vi.importActual('../../hooks');
  return {
    ...actual,
    useFormStore: vi.fn(),
  };
});

describe('MultiStepForm Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useFormStore as any).mockReturnValue(mockFormStore);
  });

  describe('Rendering', () => {
    it('renders the complete form structure', () => {
      render(<MultiStepForm />);

      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
      expect(screen.getByTestId('step-one')).toBeInTheDocument();
    });

    it('applies proper responsive layout classes', () => {
      render(<MultiStepForm />);

      const mainContainer = screen.getByTestId('sidebar').closest('.min-h-screen');
      expect(mainContainer).toHaveClass(
        'bg-neutral-alabaster',
        'md:flex',
        'md:items-center',
        'md:justify-center',
        'md:p-4'
      );
    });

    it('renders sidebar with proper responsive classes', () => {
      render(<MultiStepForm />);

      const sidebarContainer = screen.getByTestId('sidebar').closest('.md\\:w-1\\/3');
      expect(sidebarContainer).toHaveClass(
        'h-48',
        'md:h-full',
        'md:rounded-l-xl',
        'md:overflow-hidden'
      );
    });

    it('renders main content area with proper styling', () => {
      render(<MultiStepForm />);

      const contentArea = screen.getByTestId('step-one').closest('.bg-white');
      expect(contentArea).toHaveClass(
        'mx-4',
        'md:mx-0',
        'p-6',
        'md:p-0',
        'rounded-xl',
        'md:rounded-none',
        'shadow-sm',
        'md:shadow-none'
      );
    });
  });

  describe('Step Rendering', () => {
    it('renders StepOne when currentStep is 1', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 1 });

      render(<MultiStepForm />);

      expect(screen.getByTestId('step-one')).toBeInTheDocument();
      expect(screen.queryByTestId('step-two')).not.toBeInTheDocument();
    });

    it('renders StepTwo when currentStep is 2', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 2 });

      render(<MultiStepForm />);

      expect(screen.getByTestId('step-two')).toBeInTheDocument();
      expect(screen.queryByTestId('step-one')).not.toBeInTheDocument();
    });

    it('renders StepThree when currentStep is 3', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 3 });

      render(<MultiStepForm />);

      expect(screen.getByTestId('step-three')).toBeInTheDocument();
      expect(screen.queryByTestId('step-two')).not.toBeInTheDocument();
    });

    it('renders StepFour when currentStep is 4', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 4 });

      render(<MultiStepForm />);

      expect(screen.getByTestId('step-four')).toBeInTheDocument();
      expect(screen.queryByTestId('step-three')).not.toBeInTheDocument();
    });

    it('renders StepFive when currentStep is 5', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 5 });

      render(<MultiStepForm />);

      expect(screen.getByTestId('step-five')).toBeInTheDocument();
      expect(screen.queryByTestId('step-four')).not.toBeInTheDocument();
    });

    it('defaults to StepOne for invalid step numbers', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 999 });

      render(<MultiStepForm />);

      expect(screen.getByTestId('step-one')).toBeInTheDocument();
    });
  });

  describe('Step Navigation', () => {
    it('allows navigation to step 1 when on step 2', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 2 });

      render(<MultiStepForm />);

      const step1Button = screen.getByTestId('step-1');
      fireEvent.click(step1Button);

      expect(mockFormStore.goToStep).toHaveBeenCalledWith(1);
    });

    it('allows navigation to current step', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 3 });

      render(<MultiStepForm />);

      const step3Button = screen.getByTestId('step-3');
      fireEvent.click(step3Button);

      expect(mockFormStore.goToStep).toHaveBeenCalledWith(3);
    });

    it('prevents navigation to future steps', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 2 });

      render(<MultiStepForm />);

      const step4Button = screen.getByTestId('step-4');
      fireEvent.click(step4Button);

      expect(mockFormStore.goToStep).not.toHaveBeenCalled();
    });

    it('allows navigation from step 4 to any previous step', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 4 });

      render(<MultiStepForm />);

      const step1Button = screen.getByTestId('step-1');
      const step2Button = screen.getByTestId('step-2');
      const step3Button = screen.getByTestId('step-3');

      fireEvent.click(step1Button);
      fireEvent.click(step2Button);
      fireEvent.click(step3Button);

      expect(mockFormStore.goToStep).toHaveBeenCalledWith(1);
      expect(mockFormStore.goToStep).toHaveBeenCalledWith(2);
      expect(mockFormStore.goToStep).toHaveBeenCalledWith(3);
    });

    it('passes currentStep to Sidebar correctly', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 3 });

      render(<MultiStepForm />);

      expect(screen.getByTestId('current-step')).toHaveTextContent('3');
    });
  });

  describe('FormProvider Integration', () => {
    it('wraps content with FormProvider', () => {
      render(<MultiStepForm />);

      // The component should render without errors, indicating FormProvider is working
      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
      expect(screen.getByTestId('step-one')).toBeInTheDocument();
    });

    it('provides context to child components', () => {
      render(<MultiStepForm />);

      // Verify that useFormStore is being called (mocked)
      expect(useFormStore).toHaveBeenCalled();
    });
  });

  describe('Responsive Design', () => {
    it('applies mobile-first responsive classes', () => {
      render(<MultiStepForm />);

      const outerContainer = screen.getByTestId('sidebar').closest('.min-h-screen');
      expect(outerContainer).toHaveClass('min-h-screen', 'bg-neutral-alabaster');
    });

    it('applies desktop layout classes', () => {
      render(<MultiStepForm />);

      const formContainer = screen.getByTestId('sidebar').closest('.md\\:bg-white');
      expect(formContainer).toHaveClass(
        'md:rounded-xl',
        'md:shadow-lg',
        'md:max-w-4xl',
        'md:h-[568px]'
      );
    });

    it('handles content positioning for mobile vs desktop', () => {
      render(<MultiStepForm />);

      const contentWrapper = screen.getByTestId('step-one').closest('.relative');
      expect(contentWrapper).toHaveClass('-mt-16', 'md:mt-0');
    });
  });

  describe('Layout Structure', () => {
    it('maintains proper sidebar to content ratio', () => {
      render(<MultiStepForm />);

      const sidebarContainer = screen.getByTestId('sidebar').closest('.md\\:w-1\\/3');
      const contentContainer = screen.getByTestId('step-one').closest('.md\\:flex-1');

      expect(sidebarContainer).toBeInTheDocument();
      expect(contentContainer).toBeInTheDocument();
    });

    it('applies proper height constraints', () => {
      render(<MultiStepForm />);

      const formContainer = screen.getByTestId('sidebar').closest('.md\\:h-\\[568px\\]');
      const sidebarContainer = screen.getByTestId('sidebar').closest('.md\\:h-full');
      const contentHeight = screen.getByTestId('step-one').closest('.md\\:h-full');

      expect(formContainer).toBeInTheDocument();
      expect(sidebarContainer).toBeInTheDocument();
      expect(contentHeight).toBeInTheDocument();
    });

    it('provides proper padding and margins', () => {
      render(<MultiStepForm />);

      const outerPadding = screen.getByTestId('sidebar').closest('.md\\:p-4');
      const contentPadding = screen.getByTestId('step-one').closest('.md\\:p-8');
      const cardPadding = screen.getByTestId('step-one').closest('.p-6');

      expect(outerPadding).toBeInTheDocument();
      expect(contentPadding).toBeInTheDocument();
      expect(cardPadding).toBeInTheDocument();
    });
  });

  describe('State Management', () => {
    it('responds to currentStep changes', () => {
      const { rerender } = render(<MultiStepForm />);
      expect(screen.getByTestId('step-one')).toBeInTheDocument();

      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 2 });
      rerender(<MultiStepForm />);

      expect(screen.getByTestId('step-two')).toBeInTheDocument();
      expect(screen.queryByTestId('step-one')).not.toBeInTheDocument();
    });

    it('maintains step navigation logic across re-renders', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 3 });

      render(<MultiStepForm />);

      const step2Button = screen.getByTestId('step-2');
      fireEvent.click(step2Button);

      expect(mockFormStore.goToStep).toHaveBeenCalledWith(2);
    });
  });

  describe('Error Handling', () => {
    it('handles missing FormContext gracefully', () => {
      (useFormStore as any).mockImplementation(() => {
        throw new Error('FormContext not provided');
      });

      // Should throw error if FormProvider is not wrapping properly
      expect(() => render(<MultiStepForm />)).toThrow();
    });

    it('handles invalid currentStep values', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: null });

      render(<MultiStepForm />);

      // Should default to step one
      expect(screen.getByTestId('step-one')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('maintains semantic structure', () => {
      render(<MultiStepForm />);

      // Main containers should be present
      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
      expect(screen.getByTestId('step-one')).toBeInTheDocument();
    });

    it('passes navigation handler to sidebar', () => {
      render(<MultiStepForm />);

      // Verify sidebar can trigger navigation
      const step1Button = screen.getByTestId('step-1');
      expect(step1Button).toBeInTheDocument();

      fireEvent.click(step1Button);
      expect(mockFormStore.goToStep).toHaveBeenCalled();
    });
  });

  describe('Performance', () => {
    it('only renders current step component', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 2 });

      render(<MultiStepForm />);

      expect(screen.getByTestId('step-two')).toBeInTheDocument();
      expect(screen.queryByTestId('step-one')).not.toBeInTheDocument();
      expect(screen.queryByTestId('step-three')).not.toBeInTheDocument();
      expect(screen.queryByTestId('step-four')).not.toBeInTheDocument();
      expect(screen.queryByTestId('step-five')).not.toBeInTheDocument();
    });

    it('efficiently handles step changes', async () => {
      const { rerender } = render(<MultiStepForm />);

      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 3 });
      rerender(<MultiStepForm />);

      await waitFor(() => {
        expect(screen.getByTestId('step-three')).toBeInTheDocument();
      });
    });
  });

  describe('Integration Points', () => {
    it('integrates with Sidebar component correctly', () => {
      (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: 2 });

      render(<MultiStepForm />);

      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
      expect(screen.getByTestId('current-step')).toHaveTextContent('2');
    });

    it('integrates with all step components', () => {
      [1, 2, 3, 4, 5].forEach(step => {
        (useFormStore as any).mockReturnValue({ ...mockFormStore, currentStep: step });

        const { unmount } = render(<MultiStepForm />);

        const getStepName = (stepNumber: number): string => {
          const stepNames = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five' };
          return stepNames[stepNumber as keyof typeof stepNames] || 'five';
        };

        expect(screen.getByTestId(`step-${getStepName(step)}`)).toBeInTheDocument();

        unmount();
      });
    });
  });
});
