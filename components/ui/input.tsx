import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-[13px] font-medium text-[#cbd5e1]"
          >
            {label}
            {props.required && <span className="text-rose-400 ml-1">*</span>}
          </label>
        )}

        <div className="relative flex items-center w-full">
          {leftIcon && (
            <div className="absolute left-3.5 flex items-center pointer-events-none text-[#8b97ae]">
              {leftIcon}
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            type={type}
            disabled={disabled}
            className={cn(
              "w-full min-h-[44px] px-[14px] py-[10px] bg-[#0b0e14] border border-[#232a3c] rounded-[8px]",
              "text-[14px] text-[#f4f7fb] placeholder:text-[#647087]",
              "outline-none transition-colors duration-150",
              "focus:border-[#00d4ff] focus:ring-1 focus:ring-[#00d4ff]",
              Boolean(leftIcon) && "pl-10",
              Boolean(rightIcon) && "pr-10",
              Boolean(error) &&
                "border-rose-500 text-rose-300 focus:border-rose-500 focus:ring-rose-500",
              Boolean(disabled) && "bg-[#0e1118] text-[#647087] cursor-not-allowed",
              className
            )}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3.5 flex items-center text-[#8b97ae]">
              {rightIcon}
            </div>
          )}
        </div>

        {error && (
          <p className="text-[12px] text-rose-400 font-medium">{error}</p>
        )}
        {!error && helperText && (
          <p className="text-[12px] text-[#8b97ae]">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
