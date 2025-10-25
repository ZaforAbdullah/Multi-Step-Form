import { cn } from '@/lib/utils';
import type { StepNumber } from '@/types';

interface SidebarProps {
  currentStep: StepNumber;
  onStepClick?: (step: StepNumber) => void;
}

const steps = [
  { number: 1, title: 'Your info', description: 'Personal info' },
  { number: 2, title: 'Select plan', description: 'Select plan' },
  { number: 3, title: 'Add-ons', description: 'Add-ons' },
  { number: 4, title: 'Summary', description: 'Summary' },
] as const;

export const Sidebar = ({ currentStep, onStepClick }: SidebarProps) => (
  <div
    className='relative bg-sidebar-mobile md:bg-sidebar-desktop bg-cover bg-no-repeat p-8 md:rounded-l-xl md:rounded-r-none h-48 md:h-full rounded-xl'
    data-testid='sidebar'
  >
    <div className='flex md:flex-col justify-center md:justify-start gap-4 md:gap-8'>
      {steps.map(step => {
        const isActive = currentStep === step.number || (currentStep === 5 && step.number === 4);
        return (
          <button
            key={step.number}
            type='button'
            onClick={() => onStepClick?.(step.number as StepNumber)}
            onKeyDown={e => {
              if (!onStepClick) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onStepClick(step.number as StepNumber);
              }
              // Arrow key navigation between steps
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                const next = step.number + 1 <= 4 ? step.number + 1 : 4;
                if (next !== step.number) onStepClick(next as StepNumber);
              }
              if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                const prev = step.number - 1 >= 1 ? step.number - 1 : 1;
                if (prev !== step.number) onStepClick(prev as StepNumber);
              }
            }}
            className={cn(
              'flex items-center gap-4 cursor-pointer transition-all duration-200 focus:outline-none',
              onStepClick && 'hover:opacity-80'
            )}
            aria-current={isActive ? 'step' : undefined}
            aria-label={`Go to step ${step.number}: ${step.title}`}
            data-step={step.number}
          >
            <div
              className={cn(
                'w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-sm font-bold transition-all duration-200',
                isActive
                  ? 'bg-primary-light-blue text-primary-blue border-primary-light-blue'
                  : 'text-white'
              )}
            >
              {step.number}
            </div>

            <div className='hidden md:block'>
              <p className='text-neutral-light-purple text-xs uppercase tracking-wider'>
                Step {step.number}
              </p>
              <p className='text-white font-bold uppercase tracking-wider'>{step.title}</p>
            </div>
          </button>
        );
      })}
    </div>
  </div>
);
