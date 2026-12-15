import type { ReactNode } from "react";

export function PageHeader({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
        <p className="text-sm text-sp-secondary md:text-base">{description}</p>
      </div>
      {action}
    </header>
  );
}
