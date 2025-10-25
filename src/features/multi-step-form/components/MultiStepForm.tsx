import { Sidebar } from './Sidebar';
import { FormProvider, useFormStore } from '../hooks';
import { StepOne } from '../pages/StepOne';
import { StepTwo } from '../pages/StepTwo';
import { StepThree } from '../pages/StepThree';
import { StepFour } from '../pages/StepFour';
import { StepFive } from '../pages/StepFive';

const MultiStepFormContent = () => {
  const { currentStep, maxVisitedStep, goToStep } = useFormStore();

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return <StepOne />;
      case 2:
        return <StepTwo />;
      case 3:
        return <StepThree />;
      case 4:
        return <StepFour />;
      case 5:
        return <StepFive />;
      default:
        return <StepOne />;
    }
  };

  const handleStepClick = (step: typeof currentStep) => {
    // Always allow navigating to current or previous steps
    if (step <= currentStep) {
      goToStep(step);
      return;
    }
    // Allow navigating forward only one step ahead OR to an already visited step.
    const allowForward = step === currentStep + 1 || step <= maxVisitedStep;
    if (allowForward) {
      goToStep(step);
    }
  };

  return (
    <div className='min-h-screen bg-neutral-alabaster md:flex md:items-center md:justify-center md:p-4'>
      <div className='md:flex md:bg-white md:rounded-xl md:shadow-lg md:max-w-4xl w-full md:h-[568px]'>
        {/* Navigation Sidebar */}
        <nav
          className='md:w-1/3 h-48 md:h-full md:rounded-l-xl md:overflow-hidden'
          aria-label='Form step navigation'
        >
          <Sidebar currentStep={currentStep} onStepClick={handleStepClick} />
        </nav>

        {/* Main Form Content */}
        <section className='md:flex-1 md:p-8 relative -mt-16 md:mt-0' aria-label='Form content'>
          {/* Hidden test marker exposing the current step for E2E reliability (unique test id) */}
          <span data-testid='e2e-current-step' data-step={currentStep} className='hidden' />
          <div className='bg-white mx-4 md:mx-0 p-6 md:p-0 rounded-xl md:rounded-none shadow-sm md:shadow-none md:h-full md:flex md:flex-col'>
            {renderCurrentStep()}
          </div>
        </section>
      </div>
    </div>
  );
};

export const MultiStepForm = () => (
  <FormProvider>
    <MultiStepFormContent />
  </FormProvider>
);
