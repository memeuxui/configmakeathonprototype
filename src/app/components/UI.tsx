import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Button = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "outline" | "ghost" }
>(({ className, variant = "primary", ...props }, ref) => {
  const variants = {
    primary: "bg-[#168AB2] text-white active:bg-[#127091]",
    secondary: "bg-white/10 text-white active:bg-white/20",
    outline: "border border-[#168AB2] text-[#168AB2] active:bg-[#168AB2]/10",
    ghost: "text-white/60 hover:text-white",
  };

  return (
    <button
      ref={ref}
      className={cn(
        "flex items-center justify-center px-6 py-3 rounded-full font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
        variants[variant],
        className
      )}
      {...props}
    />
  );
});

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        "w-full bg-white/5 text-white px-5 py-4 rounded-2xl outline-none focus:ring-2 focus:ring-[#168AB2] transition-all placeholder:text-white/30",
        className
      )}
      {...props}
    />
  );
});

export const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("bg-white/5 p-6 rounded-3xl", className)}>{children}</div>
);

export const Badge = ({ children, className, variant = "default" }: { children: React.ReactNode; className?: string; variant?: "default" | "active" }) => (
  <span
    className={cn(
      "px-3 py-1 rounded-full text-sm font-medium",
      variant === "default" ? "bg-white/10 text-white/70" : "bg-[#168AB2]/20 text-[#168AB2]",
      className
    )}
  >
    {children}
  </span>
);
