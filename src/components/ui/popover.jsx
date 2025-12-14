import React, { useState, useRef, useEffect } from 'react';

export const Popover = ({ children, open, onOpenChange }) => {
  const [isOpen, setIsOpen] = useState(open || false);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (open !== undefined) setIsOpen(open);
  }, [open]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setIsOpen(false);
        onOpenChange?.(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onOpenChange]);

  return (
    <div ref={popoverRef} className="relative inline-block">
      {React.Children.map(children, (child) => {
        if (child?.type === PopoverTrigger) {
          return React.cloneElement(child, {
            onClick: () => {
              setIsOpen(!isOpen);
              onOpenChange?.(!isOpen);
            }
          });
        }
        if (child?.type === PopoverContent) {
          return isOpen ? child : null;
        }
        return child;
      })}
    </div>
  );
};

export const PopoverContent = ({ children, className = '', ...props }) => {
  return (
    <div 
      className={`absolute top-full left-0 z-50 w-72 rounded-md border bg-white p-4 text-slate-950 shadow-md mt-1 ${className}`} 
      role="dialog"
      aria-modal="true"
      {...props}
    >
      {children}
    </div>
  );
};

export const PopoverTrigger = ({ children, onClick, ...props }) => {
  return (
    <button 
      type="button"
      aria-haspopup="dialog"
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};