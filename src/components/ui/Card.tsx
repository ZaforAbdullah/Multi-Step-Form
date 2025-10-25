import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  selected?: boolean;
}

/**
 * Card component used for plan selection etc.
 * Keeps presentational logic; click handlers are passed by parent.
 */
export const Card: React.FC<CardProps> = ({
  children,
  selected = false,
  className,
  ...props
}: CardProps) => (
  <div
    {...(props.onClick ? { role: 'button', tabIndex: 0 } : {})}
    className={cn('card', selected && 'selected', className)}
    {...props}
  >
    {children}
  </div>
);

export default Card;
