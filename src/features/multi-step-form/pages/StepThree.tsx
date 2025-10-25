import { useState } from 'react';
import { formatPrice } from '@/lib/utils';
import type { AddOn } from '@/types';
import { FormLayout } from '../components/FormLayout';
import { useFormStore } from '../hooks';
import { ADD_ONS } from '../data/plans';
import iconCheckmark from '@/icon/icon-checkmark.svg';

export const StepThree = () => {
  const { formData, updateAddOns, nextStep, prevStep } = useFormStore();
  const [selectedAddOns, setSelectedAddOns] = useState<AddOn[]>(
    formData.selectedAddOns && formData.selectedAddOns.length > 0
      ? formData.selectedAddOns
      : ADD_ONS.map(addon => ({ ...addon, selected: false }))
  );

  const handleAddOnToggle = (addonId: string) => {
    setSelectedAddOns(prev =>
      prev.map(addon => (addon.id === addonId ? { ...addon, selected: !addon.selected } : addon))
    );
  };

  const handleNext = () => {
    updateAddOns(selectedAddOns);
    nextStep();
  };

  return (
    <FormLayout
      title='Pick add-ons'
      description='Add-ons help enhance your gaming experience.'
      onNext={handleNext}
      onBack={prevStep}
    >
      <div className='space-y-4'>
        {selectedAddOns.map(addon => {
          const price =
            formData.billingPeriod === 'yearly' ? addon.yearlyPrice : addon.monthlyPrice;

          return (
            <div key={addon.id} className={`checkbox-addon ${addon.selected ? 'selected' : ''}`}>
              <div className='flex items-center space-x-4 flex-1'>
                <div className='relative'>
                  <input
                    type='checkbox'
                    checked={addon.selected}
                    onChange={e => {
                      e.stopPropagation();
                      handleAddOnToggle(addon.id);
                    }}
                    onClick={e => {
                      e.stopPropagation();
                    }}
                    className='custom-checkbox'
                    aria-label={`Select ${addon.name} add-on`}
                  />
                  {addon.selected && (
                    <div className='absolute top-0 left-0 w-5 h-5 flex items-center justify-center pointer-events-none'>
                      <img src={iconCheckmark} alt='Checkmark' className='w-3 h-3' />
                    </div>
                  )}
                </div>

                <div
                  className='flex-1 cursor-pointer'
                  onClick={() => handleAddOnToggle(addon.id)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleAddOnToggle(addon.id);
                    }
                  }}
                  role='button'
                  tabIndex={0}
                >
                  <h3 className='font-medium text-primary-blue mb-1'>{addon.name}</h3>
                  <p className='text-neutral-gray text-sm'>{addon.description}</p>
                </div>

                <div className='text-primary-purple text-sm font-medium'>
                  +{formatPrice(price, formData.billingPeriod)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </FormLayout>
  );
};
