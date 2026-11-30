import React from "react";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

const baseStyle = "rounded-lg border-1 border-green-700 bg-green-700 font-medium text-white shadow-sm transition-colors duration-200 ease-in-out hover:bg-green-800 hover:cursor-pointer disabled:opacity-60";

export function Button({ className = "", children, ...props }: ButtonProps) {
  return (
    <button className={`${baseStyle} ${className}`} {...props}>
      {children}
    </button>
  );
}
