import React from 'react';

export const CalendarPlaceholder = ({ className = '', ...props }) => {
  return (
    <div className={`p-3 ${className}`} {...props}>
      <div className="text-sm text-slate-600">Calendar functionality not yet implemented</div>
    </div>
  );
};

// Export as Calendar for backward compatibility
export const Calendar = CalendarPlaceholder;