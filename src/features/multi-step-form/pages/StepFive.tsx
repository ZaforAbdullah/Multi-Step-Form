import { useEffect, useState } from 'react';
import { formatPrice } from '@/lib/utils';
import { useFormStore } from '../hooks';
import iconThankYou from '@/icon/icon-thank-you.svg';

const LS_KEY = 'multiStepForm_v1';

export const StepFive = () => {
  const { formData } = useFormStore();
  const [displayData, setDisplayData] = useState(formData);

  // Clear localStorage immediately but keep data for display
  useEffect(() => {
    // Store the current data for display
    setDisplayData(formData);

    // Clear localStorage immediately without resetting form state
    try {
      localStorage.removeItem(LS_KEY);
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Failed to clear form from localStorage', err);
      }
    }
  }, [formData]);

  const { selectedPlan, billingPeriod, selectedAddOns } = displayData;

  const selectedAddOnsList = selectedAddOns.filter(a => a.selected);

  let planPrice = 0;
  if (selectedPlan) {
    planPrice = billingPeriod === 'yearly' ? selectedPlan.yearlyPrice : selectedPlan.monthlyPrice;
  }
  const addOnsTotal = selectedAddOnsList.reduce(
    (t, a) => t + (billingPeriod === 'yearly' ? a.yearlyPrice : a.monthlyPrice),
    0
  );
  const totalPrice = planPrice + addOnsTotal;

  return (
    <div className='flex flex-col items-center justify-center min-h-full text-center py-16 px-4'>
      <div className='mb-8'>
        <img src={iconThankYou} alt='Thank you' className='w-16 h-16 mx-auto mb-8' />
      </div>

      <h1 className='text-2xl md:text-3xl font-bold text-primary-blue mb-4'>Thank you!</h1>

      <p className='text-neutral-gray leading-relaxed max-w-md mb-6'>
        Thanks for confirming your subscription! Below is a summary of what you chose.
      </p>

      <div className='w-full max-w-xl bg-white rounded-lg shadow p-6 mb-6'>
        <div className='flex items-center justify-between border-b border-neutral-light-purple pb-4 mb-4'>
          <div>
            <h3 className='font-bold text-primary-blue'>
              {selectedPlan ? selectedPlan.name : 'No plan selected'} (
              {billingPeriod === 'monthly' ? 'Monthly' : 'Yearly'})
            </h3>
          </div>
          <div className='font-bold text-primary-blue'>{formatPrice(planPrice, billingPeriod)}</div>
        </div>

        {selectedAddOnsList.length > 0 && (
          <div className='space-y-3 mb-4'>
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

        <div className='flex items-center justify-between px-6 pt-4'>
          <p className='text-neutral-gray'>
            Total (per {billingPeriod === 'monthly' ? 'month' : 'year'})
          </p>
          <p className='text-primary-purple text-xl font-bold'>
            {formatPrice(totalPrice, billingPeriod)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default StepFive;
