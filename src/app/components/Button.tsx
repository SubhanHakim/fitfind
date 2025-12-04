// ...existing code...
import React from "react";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
};

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "bg-emerald-500 hover:bg-emerald-600 text-white border-transparent",
  ghost: "bg-transparent border border-slate-700 text-white hover:bg-slate-800",
  danger: "bg-red-600 hover:bg-red-700 text-white border-transparent",
};

// adjusted padding to make rounded-full look balanced
const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "text-sm px-4 py-1.5",   // slightly wider pill for small
  md: "text-sm px-6 py-2.5",   // medium: comfortable horizontal padding
  lg: "text-base px-8 py-3",   // large: bigger pill
};
// ...existing code...
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading = false, className = "", children, disabled, ...rest }, ref) => {
    const isDisabled = disabled || loading;
    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={[
          "inline-flex items-center justify-center rounded-full font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed",
          variantClasses[variant],
          sizeClasses[size],
          className,
        ].join(" ")}
        {...rest}
      >
        {loading ? (
          <svg className="w-4 h-4 animate-spin mr-2 text-white" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
          </svg>
        ) : null}
        <span>{children}</span>
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;