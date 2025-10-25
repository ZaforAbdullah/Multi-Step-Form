import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { formatPrice } from '@/lib/utils';
import type { Plan } from '@/types';
import { FormLayout } from '../components/FormLayout';
import { useFormStore } from '../hooks';
import { PLANS } from '../data/plans';

export const StepTwo = () => {
  const { formData, updatePlan, updateBillingPeriod, nextStep, prevStep } = useFormStore();

  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(formData.selectedPlan);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>(formData.billingPeriod);

  const handlePlanSelect = (plan: Plan) => {
    setSelectedPlan(plan);
  };

  const handleBillingToggle = () => {
    const newPeriod = billingPeriod === 'monthly' ? 'yearly' : 'monthly';
    setBillingPeriod(newPeriod);
  };

  const handleNext = () => {
    if (selectedPlan) {
      updatePlan(selectedPlan);
      updateBillingPeriod(billingPeriod);
      nextStep();
    }
  };

  return (
    <FormLayout
      title='Select your plan'
      description='You have the option of monthly or yearly billing.'
      onNext={handleNext}
      onBack={prevStep}
      nextDisabled={!selectedPlan}
    >
      <div className='space-y-8'>
        {/* Plan Selection */}
        <div className='grid md:grid-cols-3 grid-cols-1 gap-4'>
          {PLANS.map(plan => {
            const price = billingPeriod === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
            const isSelected = selectedPlan?.id === plan.id;

            return (
              <Card
                key={plan.id}
                selected={isSelected}
                onClick={() => handlePlanSelect(plan)}
                className='cursor-pointer hover:border-primary-purple transition-colors p-4'
              >
                <div className='flex md:flex-col flex-row md:items-start items-center gap-4'>
                  <img src={plan.icon} alt={plan.name} className='w-10 h-10' />
                  <div className='md:mt-8 mt-0'>
                    <h3 className='font-bold text-primary-blue mb-2'>{plan.name}</h3>
                    <p className='text-neutral-gray text-sm mb-1'>
                      {formatPrice(price, billingPeriod)}
                    </p>
                    {billingPeriod === 'yearly' && (
                      <p className='text-primary-blue text-xs font-medium'>2 months free</p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Billing Toggle */}
        <div className='flex items-center justify-center bg-neutral-very-light-blue rounded-lg p-4'>
          <span
            className={`font-medium transition-colors ${
              billingPeriod === 'monthly' ? 'text-primary-blue' : 'text-neutral-gray'
            }`}
          >
            Monthly
          </span>

          <button
            type='button'
            onClick={handleBillingToggle}
            className='mx-6 w-12 h-6 bg-primary-blue rounded-full relative transition-all duration-200 hover:opacity-80'
            aria-label={`Switch to ${billingPeriod === 'monthly' ? 'yearly' : 'monthly'} billing`}
          >
            <div
              className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform duration-200 ${
                billingPeriod === 'yearly' ? 'transform translate-x-7' : 'transform translate-x-1'
              }`}
            />
          </button>

          <span
            className={`font-medium transition-colors ${
              billingPeriod === 'yearly' ? 'text-primary-blue' : 'text-neutral-gray'
            }`}
          >
            Yearly
          </span>
        </div>
      </div>
    </FormLayout>
  );
};
