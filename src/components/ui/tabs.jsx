import React from 'react';

export const Tabs = ({ children, className = '', ...props }) => {
  return <div className={className} {...props}>{children}</div>;
};

export const TabsList = ({ children, className = '', ...props }) => {
  return (
    <div className={`inline-flex h-10 items-center justify-center rounded-md bg-slate-100 p-1 text-slate-500 ${className}`} {...props}>
      {children}
    </div>
  );
};

export const TabsTrigger = ({ children, className = '', ...props }) => {
  return (
    <button className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-slate-950 data-[state=active]:shadow-sm ${className}`} {...props}>
      {children}
    </button>
  );
};

export const TabsContent = ({ children, className = '', ...props }) => {
  return (
    <div className={`mt-2 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 ${className}`} {...props}>
      {children}
    </div>
  );
};