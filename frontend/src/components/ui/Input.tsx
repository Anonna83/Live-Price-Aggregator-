import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, icon, ...props }, ref) => {
    return (
      <div className="relative w-full">
        {icon && (
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400 dark:text-slate-400">
            {icon}
          </div>
        )}
        <input
  ref={ref}
  className={`w-full py-3.5 sm:py-4 ${
    icon ? "pl-11" : "pl-4"
  } pr-12 text-base rounded-full border border-slate-200 bg-white text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all placeholder-slate-400 ${className}`}
  {...props}
/>
      </div>
    );
  }
);

Input.displayName = "Input";