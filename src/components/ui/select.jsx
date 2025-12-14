import React from 'react';

export const Select = ({ children, ...props }) => {
  return <div {...props}>{children}</div>;
};

export const SelectContent = ({ children, className = '', ...props }) => {
  return (
    <div className={`bg-white border rounded-md shadow-lg ${className}`} {...props}>
      {children}
    </div>
  );
};

export const SelectItem = ({ children, className = '', ...props }) => {
  return (
    <div className={`px-3 py-2 hover:bg-slate-100 cursor-pointer ${className}`} {...props}>
      {children}
    </div>
  );
};

export const SelectTrigger = ({ children, className = '', ...props }) => {
  return (
    <button className={`flex h-10 w-full items-center justify-between rounded-md border border-slate-300 bg-white px-3 py-2 text-sm ${className}`} {...props}>
      {children}
    </button>
  );
};

export const SelectValue = ({ placeholder, className = '', ...props }) => {
  return <span className={className} {...props}>{placeholder}</span>;
};