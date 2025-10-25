import React from 'react';
import { Button } from '@/components/ui/Button';

interface FormLayoutProps {
  title: string;
  description: string;
  children: React.ReactNode;
  onNext?: () => void;
  onBack?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  showBack?: boolean;
  isLastStep?: boolean;
}

export const FormLayout: React.FC<FormLayoutProps> = ({
  title,
  description,
  children,
  onNext,
  onBack,
  nextLabel = 'Next Step',
  nextDisabled = false,
  showBack = true,
  isLastStep = false,
}: FormLayoutProps) => (
  <article className='h-full flex flex-col'>
    {/* Header */}
    <header className='mb-6 md:mb-8'>
      <h1 className='text-2xl md:text-3xl font-bold text-primary-blue mb-2'>{title}</h1>
      <p className='text-neutral-gray leading-relaxed'>{description}</p>
    </header>

    {/* Content */}
    <section className='flex-1 pb-20 md:pb-0'>{children}</section>

    {/* Footer */}
    <footer
      className='flex justify-between items-center pt-6 md:pt-0 md:mt-auto fixed md:relative bottom-0 md:bottom-auto left-0 md:left-auto right-0 md:right-auto bg-white md:bg-transparent p-4 md:p-0 shadow-lg md:shadow-none border-t md:border-t-0 border-gray-100'
      aria-label='Form navigation'
    >
      <div>
        {showBack && onBack && (
          <Button
            variant='secondary'
            onClick={onBack}
            type='button'
            aria-label='Go back to previous step'
          >
            Go Back
          </Button>
        )}
      </div>

      <div>
        {onNext && (
          <Button
            variant={isLastStep ? 'confirm' : 'primary'}
            onClick={onNext}
            disabled={nextDisabled}
            type='button'
            aria-disabled={nextDisabled}
            aria-label={nextLabel}
          >
            {nextLabel}
          </Button>
        )}
      </div>
    </footer>
  </article>
);

export default FormLayout;
