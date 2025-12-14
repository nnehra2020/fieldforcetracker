import React, { useMemo } from 'react';

export const GlassCard = ({ 
  children, 
  className = '', 
  hover = true,
  gradient = false,
  ...props 
}) => {
  const computedClassName = useMemo(() => {
    const classes = [
      'backdrop-blur-xl border border-white/20 rounded-2xl transition-all duration-300 shadow-xl',
      hover && 'hover:shadow-2xl hover:scale-[1.02] hover:border-white/30',
      gradient ? 'bg-gradient-to-br from-white/90 to-white/70' : 'bg-white/80',
      className
    ];
    return classes.filter(Boolean).join(' ');
  }, [className, hover, gradient]);
  
  return (
    <div className={computedClassName} {...props}>
      {children}
    </div>
  );
};