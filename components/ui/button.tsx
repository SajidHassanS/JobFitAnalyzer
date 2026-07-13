import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { type ButtonHTMLAttributes, forwardRef } from "react";

// ---------------------------------------------------------------------------
// Button variants — extend this when new styles are needed.
// ---------------------------------------------------------------------------
const buttonVariants = cva(
  // Base styles shared by all variants
  [
    "inline-flex items-center justify-center gap-2",
    "font-semibold text-sm leading-none",
    "rounded-full",
    "transition-all duration-150 ease-in-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#90B200] focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "cursor-pointer",
  ],
  {
    variants: {
      variant: {
        // Solid green — primary CTA
        default: [
          "bg-[#90B200] text-white",
          "hover:bg-[#7a9800] active:bg-[#6b8500]",
          "shadow-sm hover:shadow",
        ],
        // Outlined — secondary actions
        outline: [
          "border border-[#90B200] text-[#90B200] bg-transparent",
          "hover:bg-[#f5f8ed] active:bg-[#edf0e8]",
        ],
        // Ghost — low-emphasis actions
        ghost: [
          "bg-transparent text-[#1f2740]",
          "hover:bg-[#f5f8ed] active:bg-[#edf0e8]",
        ],
        // Destructive — dangerous / warning actions
        destructive: [
          "bg-red-500 text-white",
          "hover:bg-red-600 active:bg-red-700",
        ],
      },
      size: {
        sm: "h-8 px-3 text-xs",
        default: "h-10 px-5",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Optional: renders a loading spinner inside the button */
  loading?: boolean;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading = false, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin h-4 w-4 shrink-0"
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
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
