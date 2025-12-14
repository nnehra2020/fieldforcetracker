import React from 'react';

export const Dialog = ({ children, ...props }) => {
  return <div {...props}>{children}</div>;
};

export const DialogContent = ({ children, className = '', ...props }) => {
  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50`}>
      <div className={`bg-white rounded-lg p-6 max-w-md w-full mx-4 ${className}`} {...props}>
        {children}
      </div>
    </div>
  );
};

export const DialogHeader = ({ children, className = '', ...props }) => {
  return (
    <div className={`mb-4 ${className}`} {...props}>
      {children}
    </div>
  );
};

export const DialogTitle = ({ children, className = '', ...props }) => {
  return (
    <h2 className={`text-lg font-semibold ${className}`} {...props}>
      {children}
    </h2>
  );
};

export const DialogTrigger = ({ children, ...props }) => {
  return <div {...props}>{children}</div>;
};