import React from "react";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

const baseStyle = "rounded-lg border-1 border-gray-800 bg-green-900 font-medium shadow-lg transition-colors duration-200 ease-in-out hover:bg-green-800 hover:cursor-pointer disabled:opacity-60";

export function Button({ className = "", children, ...props }: ButtonProps) {
  return (
    <button className={`${baseStyle} ${className}`} {...props}>
      {children}
    </button>
  );
}
