import type { ButtonHTMLAttributes, ElementType, ReactNode } from "react";

const VARIANTS = {
  primary:
    "bg-[#0000B8] text-white hover:bg-[#000099] active:bg-[#000080] focus:ring-[#0000B8]/30",
  sso: "bg-[#A91414] text-white hover:bg-[#8E1010] active:bg-[#7A0D0D] focus:ring-[#A91414]/30",
} as const;

type ButtonVariant = keyof typeof VARIANTS;

interface ButtonLoginProps {
  children: ReactNode;
  type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  variant?: ButtonVariant;
  icon?: ElementType;
  isLoading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export default function ButtonLogin({
  children,
  type = "button",
  variant = "primary",
  icon: Icon,
  isLoading = false,
  disabled = false,
  onClick,
  className = "",
}: ButtonLoginProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`w-full inline-flex items-center justify-center gap-2.5 rounded-[10px] py-3.5 px-4 text-[14.5px] font-semibold shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${VARIANTS[variant]} ${className}`}
    >
      {isLoading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
      ) : (
        Icon && <Icon className="h-[20px] w-[20px]" strokeWidth={1.9} />
      )}
      <span>{children}</span>
    </button>
  );
}
