import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

const floatButtonVariants = cva(
  'fixed inline-flex items-center justify-center rounded-full shadow-lg transition-all duration-200 ease-in-out hover:scale-110 active:scale-95 z-50 outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'bg-pink-500 hover:bg-pink-600 text-white shadow-pink-500/25 focus-visible:ring-pink-500',
        primary: 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/25 focus-visible:ring-primary',
        secondary:
          'bg-secondary hover:bg-secondary/80 text-secondary-foreground shadow-secondary/25 focus-visible:ring-secondary',
        success: 'bg-green-500 hover:bg-green-600 text-white shadow-green-500/25 focus-visible:ring-green-500',
        warning: 'bg-yellow-500 hover:bg-yellow-600 text-white shadow-yellow-500/25 focus-visible:ring-yellow-500',
        danger: 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/25 focus-visible:ring-red-500',
      },
      size: {
        sm: 'w-12 h-12 [&_svg]:w-4 [&_svg]:h-4',
        default: 'w-14 h-14 [&_svg]:w-5 [&_svg]:h-5',
        lg: 'w-16 h-16 [&_svg]:w-6 [&_svg]:h-6',
      },
      position: {
        'bottom-right': 'bottom-6 right-6',
        'bottom-left': 'bottom-6 left-6',
        'top-right': 'top-6 right-6',
        'top-left': 'top-6 left-6',
        'bottom-center': 'bottom-6 left-1/2 -translate-x-1/2',
        'top-center': 'top-6 left-1/2 -translate-x-1/2',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      position: 'bottom-right',
    },
  },
);

export interface FloatButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof floatButtonVariants> {
  asChild?: boolean;
}

const FloatButton = React.forwardRef<HTMLButtonElement, FloatButtonProps>(
  ({ className, variant, size, position, children, ...props }, ref) => {
    return (
      <button className={cn(floatButtonVariants({ variant, size, position, className }))} ref={ref} {...props}>
        {children}
      </button>
    );
  },
);
FloatButton.displayName = 'FloatButton';

export { FloatButton, floatButtonVariants };
