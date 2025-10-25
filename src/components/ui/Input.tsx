import React from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  id?: string;
  ref?: React.Ref<HTMLInputElement>; // Add ref as a prop
}

export const Input = ({ label, error, className, id, ref, ...props }: InputProps) => {
  const inputId = id ?? `input-${Math.random().toString(36).slice(2, 9)}`;
  const errorId = error ? `${inputId}-error` : undefined;

  const inputProps = {
    id: inputId,
    ref,
    className: cn('form-input', error && 'error', className),
    'aria-describedby': errorId,
    'aria-invalid': error ? ('true' as const) : ('false' as const),
    ...props,
  };

  return (
    <div className='space-y-2'>
      {label && (
        <label htmlFor={inputId} className='form-label'>
          {label}
        </label>
      )}
      <input {...inputProps} />
      {error && (
        <p id={errorId} className='form-error' role='alert'>
          {error}
        </p>
      )}
    </div>
  );
};

Input.displayName = 'Input';

export default Input;
