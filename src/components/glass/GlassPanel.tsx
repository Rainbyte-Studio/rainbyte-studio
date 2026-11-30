import React from 'react';

interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'interactive' | 'surface';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  rounded?: 'lg' | 'xl' | '2xl' | '3xl' | 'full';
}

export const GlassPanel: React.FC<GlassPanelProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  rounded = '2xl',
  className = '',
  ...props
}) => {
  const variantClasses = {
    default: 'liquid-glass',
    elevated: 'liquid-glass-pill',
    interactive: 'liquid-glass-interactive cursor-pointer',
    surface:
      'bg-white dark:bg-[#1A1B1E] border border-black/[0.08] dark:border-white/[0.10] shadow-xs transition-colors duration-300',
  }[variant];

  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6 md:p-8',
    lg: 'p-6 sm:p-8 md:p-12',
  }[padding];

  const roundedClasses = {
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    '2xl': 'rounded-2xl',
    '3xl': 'rounded-3xl',
    full: 'rounded-full',
  }[rounded];

  return (
    <div
      className={`relative min-w-0 overflow-hidden ${variantClasses} ${paddingClasses} ${roundedClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
