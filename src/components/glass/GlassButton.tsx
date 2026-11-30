import React from 'react';

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'glass' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  pill?: boolean;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  pill = true,
  className = '',
  ...props
}) => {
  const variantClasses = {
    primary:
      'bg-[#0066DD] text-white hover:bg-[#0055B8] dark:bg-[#0A84FF] dark:text-[#101113] dark:hover:bg-[#3399FF] shadow-xs border border-transparent',
    glass:
      'liquid-glass-interactive text-[#17181B] dark:text-[#F5F5F7] hover:border-[#0066DD]/35 dark:hover:border-[#64AAFF]/40',
    ghost:
      'bg-transparent text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]',
  }[variant];

  const sizeClasses = {
    sm: 'px-3.5 sm:px-4 py-2 text-[13px] gap-1.5 min-h-[38px]',
    md: 'px-4 sm:px-5 py-2.5 text-[13.5px] md:text-[14px] gap-2 min-h-[42px]',
    lg: 'px-5 sm:px-7 py-3 sm:py-3.5 text-[14px] md:text-[15px] gap-2 sm:gap-2.5 min-h-[46px] sm:min-h-[48px]',
  }[size];

  const radiusClass = pill ? 'rounded-full' : 'rounded-xl';

  return (
    <button
      className={`type-button inline-flex items-center justify-center text-center max-w-full transition-all duration-200 whitespace-normal sm:whitespace-nowrap cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ${variantClasses} ${sizeClasses} ${radiusClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
