import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge class names with tailwind-merge
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format price for display
 */
export function formatPrice(amount: number, period: 'monthly' | 'yearly'): string {
  if (period === 'yearly') {
    return `$${amount}/yr`;
  }
  return `$${amount}/mo`;
}
