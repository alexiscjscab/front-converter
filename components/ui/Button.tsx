import { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  className?: string;
};

export function Button({ children, className = "", type = "button", ...props }: ButtonProps) {
  return (
    <button className={className} type={type} {...props}>
      {children}
    </button>
  );
}
