import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'alert' | 'success' | 'outline';
}

export const Card: React.FC<CardProps> = ({ children, variant = 'default', className = '', ...props }) => {
  const baseStyle = 'rounded-xl bg-white p-6 transition-shadow shadow-soft duration-200';
  const variants = {
    default: 'border border-slate-200 hover:shadow-soft-md',
    alert: 'border-2 border-red-500 bg-red-50/20 shadow-sm',
    success: 'border-2 border-teal-500 bg-teal-50/20 shadow-sm',
    outline: 'border border-slate-200 shadow-none',
  };

  return (
    <div className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
};
export default Card;
