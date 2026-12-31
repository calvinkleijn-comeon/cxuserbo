import type { ReactNode } from 'react';

export interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        {eyebrow && (
          <p className="inline-block rounded-full bg-mint px-4 py-1 text-xs font-black uppercase tracking-wider text-ink">
            {eyebrow}
          </p>
        )}
        <h1 className="headline-house text-4xl text-ink sm:text-5xl">{title}</h1>
        {description && (
          <p className="max-w-2xl text-base font-medium leading-relaxed text-ink/80">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}
