import type { ErrorComponentProps } from "@tanstack/react-router";

import { useI18n } from "@/lib/i18n";

export function RouteError({ error }: ErrorComponentProps) {
  const { tx } = useI18n();
  return (
    <p className="p-16 text-center">
      {tx(error instanceof Error ? error.message : "Something went wrong. Please try again.")}
    </p>
  );
}

export function RouteNotFound() {
  const { t } = useI18n();
  return <p className="p-16 text-center">{t("Page not found.")}</p>;
}
