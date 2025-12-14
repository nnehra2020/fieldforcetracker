import React from 'react';

export const GlassCard = ({ 
  children, 
  className = '', 
  hover = true,
  gradient = false,
  ...props 
}) => {
  const baseClasses = 'backdrop-blur-xl border border-white/20 rounded-2xl transition-all duration-300';
  const hoverClasses = hover ? 'hover:shadow-2xl hover:scale-[1.02] hover:border-white/30' : '';
  const gradientClasses = gradient ? 'bg-gradient-to-br from-white/90 to-white/70' : 'bg-white/80';
  
  return (
    <div 
      className={`${baseClasses} ${hoverClasses} ${gradientClasses} shadow-xl ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};