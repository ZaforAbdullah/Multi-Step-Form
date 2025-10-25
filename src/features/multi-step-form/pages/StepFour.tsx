import { formatPrice } from '@/lib/utils';
import { FormLayout } from '../components/FormLayout';
import { useFormStore } from '../hooks';

export const StepFour = () => {
  const { formData, nextStep, prevStep, goToStep } = useFormStore();
  const { selectedPlan, billingPeriod, selectedAddOns } = formData;

  if (!selectedPlan) {
    return null;
  }

  const planPrice =
    billingPeriod === 'yearly' ? selectedPlan.yearlyPrice : selectedPlan.monthlyPrice;

  const selectedAddOnsList = selectedAddOns.filter(addon => addon.selected);

  const addOnsTotal = selectedAddOnsList.reduce((total, addon) => {
    const price = billingPeriod === 'yearly' ? addon.yearlyPrice : addon.monthlyPrice;
    return total + price;
  }, 0);

  const totalPrice = planPrice + addOnsTotal;

  const handleConfirm = () => {
    // Here you would typically submit the data to a server
    nextStep();
  };

  return (
    <FormLayout
      title='Finishing up'
      description='Double-check everything looks OK before confirming.'
      onNext={handleConfirm}
      onBack={prevStep}
      nextLabel='Confirm'
      isLastStep
    >
      <div className='space-y-6'>
        {/* Selected Plan */}
        <div className='bg-neutral-very-light-blue rounded-lg p-6'>
          <div className='flex items-center justify-between border-b border-neutral-light-purple pb-4 mb-4'>
            <div>
              <h3 className='font-bold text-primary-blue'>
                {selectedPlan.name} ({billingPeriod === 'monthly' ? 'Monthly' : 'Yearly'})
              </h3>
              <button
                type='button'
                onClick={() => goToStep(2)}
                className='text-neutral-gray text-sm underline hover:text-primary-purple transition-colors'
              >
                Change
              </button>
            </div>
            <div className='font-bold text-primary-blue'>
              {formatPrice(planPrice, billingPeriod)}
            </div>
          </div>

          {/* Selected Add-ons */}
          {selectedAddOnsList.length > 0 && (
            <div className='space-y-3'>
              {selectedAddOnsList.map(addon => {
                const price = billingPeriod === 'yearly' ? addon.yearlyPrice : addon.monthlyPrice;

                return (
                  <div key={addon.id} className='flex items-center justify-between'>
                    <p className='text-neutral-gray text-sm'>{addon.name}</p>
                    <p className='text-primary-blue text-sm font-medium'>
                      +{formatPrice(price, billingPeriod)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Total */}
        <div className='flex items-center justify-between px-6'>
          <p className='text-neutral-gray'>
            Total (per {billingPeriod === 'monthly' ? 'month' : 'year'})
          </p>
          <p className='text-primary-purple text-xl font-bold'>
            +{formatPrice(totalPrice, billingPeriod)}
          </p>
        </div>
      </div>
    </FormLayout>
  );
};
