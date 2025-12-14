import React from 'react';

export const Calendar = ({ className = '', ...props }) => {
  return (
    <div className={`p-3 ${className}`} {...props}>
      <div className="text-sm text-slate-600">Calendar component placeholder</div>
    </div>
  );
};