import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { FormLayout } from '../components/FormLayout';
import { useFormStore } from '../hooks';
import { personalInfoSchema, type PersonalInfoFormData } from '../schemas/validationSchemas';

export const StepOne = () => {
  const { formData, updatePersonalInfo, nextStep } = useFormStore();
  const [showErrors, setShowErrors] = useState<Set<string>>(new Set());

  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
    watch,
  } = useForm<PersonalInfoFormData>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: formData.personalInfo,
    mode: 'onChange', // Validate on every change
    reValidateMode: 'onChange',
  });

  // Watch all form values to check if form is valid
  const watchedValues = watch();

  // Button should be disabled until all fields are filled and valid
  const isFormValid =
    watchedValues.name &&
    watchedValues.name.trim().length >= 2 &&
    watchedValues.email &&
    watchedValues.email.includes('@') &&
    watchedValues.phone &&
    watchedValues.phone.replace(/[^\d]/g, '').length >= 8 &&
    !errors.name &&
    !errors.email &&
    !errors.phone;

  const shouldDisableButton = !isFormValid;

  const onSubmit = (data: PersonalInfoFormData) => {
    updatePersonalInfo(data);
    nextStep();
  };

  const handleNextClick = async () => {
    // Show errors for all fields when user tries to submit
    setShowErrors(new Set(['name', 'email', 'phone']));
    const isValid = await trigger();
    if (isValid) {
      handleSubmit(onSubmit)();
    }
  };

  const handleFieldBlur = async (fieldName: string) => {
    // Once a field is blurred, start showing errors for that field
    setShowErrors(prev => new Set([...prev, fieldName]));
    // Trigger validation for this specific field
    await trigger(fieldName as keyof PersonalInfoFormData);
  };

  return (
    <FormLayout
      title='Personal info'
      description='Please provide your name, email address, and phone number.'
      onNext={handleNextClick}
      nextDisabled={shouldDisableButton}
      showBack={false}
    >
      <div className='space-y-6'>
        <Input
          label='Name'
          placeholder='e.g. Stephen King'
          {...register('name', {
            onBlur: () => handleFieldBlur('name'),
          })}
          error={showErrors.has('name') ? errors.name?.message : undefined}
        />

        <Input
          label='Email Address'
          type='email'
          placeholder='e.g. stephenking@lorem.com'
          {...register('email', {
            onBlur: () => handleFieldBlur('email'),
          })}
          error={showErrors.has('email') ? errors.email?.message : undefined}
        />

        <Input
          label='Phone Number'
          type='tel'
          placeholder='e.g. +1 234 567 890'
          {...register('phone', {
            onBlur: () => handleFieldBlur('phone'),
          })}
          error={showErrors.has('phone') ? errors.phone?.message : undefined}
        />
      </div>
    </FormLayout>
  );
};
