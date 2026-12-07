import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06070a] disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer";

    const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#00d4ff] text-[#031018] hover:bg-[#38e0ff] focus-visible:ring-[#00d4ff] shadow-[0_0_24px_rgba(0,212,255,0.22)] active:scale-[0.98]",
      secondary:
        "bg-[#00d4ff]/12 text-[#00d4ff] border border-[#00d4ff]/30 hover:bg-[#00d4ff]/20 focus-visible:ring-[#00d4ff] active:scale-[0.98]",
      outline:
        "border border-[#252d40] bg-[#11141c] text-[#f4f7fb] hover:bg-[#181d29] hover:border-[#394561] focus-visible:ring-[#00d4ff] active:scale-[0.98]",
      ghost:
        "text-[#cbd5e1] hover:bg-[#141822] hover:text-[#f4f7fb] focus-visible:ring-[#00d4ff]",
      danger:
        "bg-[#e11d48] text-white hover:bg-[#be123c] focus-visible:ring-[#f43f5e] shadow-sm active:scale-[0.98]",
    };

    const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-[36px] px-3.5 text-[13px] rounded-[8px] gap-1.5",
      md: "h-[44px] px-5 text-[14px] rounded-[8px] gap-2",
      lg: "h-[52px] px-6 text-[15px] rounded-[10px] gap-2.5",
      icon: "size-[40px] p-0 rounded-[8px] justify-center",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading ? true : undefined}
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <svg
              className="animate-spin size-4 text-current"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>Đang xử lý...</span>
          </span>
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
