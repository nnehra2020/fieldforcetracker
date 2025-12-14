import React from 'react';

export const Popover = ({ children, ...props }) => {
  return <div {...props}>{children}</div>;
};

export const PopoverContent = ({ children, className = '', ...props }) => {
  return (
    <div className={`z-50 w-72 rounded-md border bg-white p-4 text-slate-950 shadow-md ${className}`} {...props}>
      {children}
    </div>
  );
};

export const PopoverTrigger = ({ children, ...props }) => {
  return <div {...props}>{children}</div>;
};