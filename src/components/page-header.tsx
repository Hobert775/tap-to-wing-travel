import type { ReactNode } from "react";

export function PageHeader({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <div className="bg-navy text-navy-foreground">
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6">
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        {intro ? <p className="mt-3 max-w-2xl text-navy-foreground/75">{intro}</p> : null}
      </div>
      <div className="h-1 bg-sky" aria-hidden="true" />
    </div>
  );
}
