import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'confirm';
  children: React.ReactNode;
}

/**
 * Simple Button with variants.
 * Accessible: forwards native aria attributes via ...props
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  className,
  children,
  type = 'button' as const,
  ...props
}: ButtonProps) => {
  const baseClasses =
    'px-6 py-3 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center';

  const variants: Record<'primary' | 'secondary' | 'confirm', string> = {
    primary: 'bg-primary-blue text-white hover:opacity-80',
    secondary: 'bg-transparent text-neutral-gray hover:text-primary-blue',
    confirm: 'bg-primary-purple text-white hover:opacity-80 px-8',
  };

  return (
    <button type={type} className={cn(baseClasses, variants[variant], className)} {...props}>
      {children}
    </button>
  );
};

export default Button;
