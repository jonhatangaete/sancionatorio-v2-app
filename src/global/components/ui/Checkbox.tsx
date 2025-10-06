    'use client';
    
    import * as React from 'react';
    import { cn } from '@/global/utils/cn';
    import { Check, Minus } from 'lucide-react';
    
    export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'checked'> {
      checked?: boolean;
      indeterminate?: boolean;
      onCheckedChange?: (checked: boolean) => void;
    }
    
    const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
      ({ className, indeterminate = false, checked = false, onCheckedChange, onChange, ...props }, ref) => {
        const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
          onCheckedChange?.(event.target.checked);
          onChange?.(event);
        };
    
        return (
          <div
            className={cn(
              'relative inline-flex items-center justify-center h-4 w-4 rounded-sm border transition-colors',
              checked || indeterminate ? 'border-primary bg-primary' : 'border-input bg-background',
              'focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary',
              className
            )}
          >
            <input
              type="checkbox"
              ref={ref}
              checked={checked}
              onChange={handleChange}
              className="absolute opacity-0 w-full h-full cursor-pointer"
              {...props}
            />
            {indeterminate ? (
              <Minus className="h-3 w-3 text-primary-foreground" />
            ) : checked ? (
              <Check className="h-3 w-3 text-primary-foreground" />
            ) : null}
          </div>
        );
      }
    );
    
    Checkbox.displayName = 'Checkbox';
    
    export { Checkbox };