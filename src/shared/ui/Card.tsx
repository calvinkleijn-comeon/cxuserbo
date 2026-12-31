import type { ReactNode } from 'react';

export interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <section
      className={`rounded-[40px] bg-surface p-8 shadow-[0_10px_30px_-10px_rgba(45,49,45,0.1)] sm:p-10 ${className}`}
    >
      {children}
    </section>
  );
}
