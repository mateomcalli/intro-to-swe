import React from "react";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

const baseStyle = "rounded-lg border-1 border-stage-border bg-stage-gold font-medium text-stage-surface shadow-sm transition-colors duration-200 ease-in-out hover:bg-stage-gold hover:opacity-90 hover:cursor-pointer disabled:opacity-60";

export function Button({ className = "", children, ...props }: ButtonProps) {
  return (
    <button className={`${baseStyle} ${className}`} {...props}>
      {children}
    </button>
  );
}
