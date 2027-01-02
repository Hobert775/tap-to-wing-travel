import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/page-header";
import { useI18n } from "@/lib/i18n";

export interface LegalSection {
  title: string;
  body: string[];
}

export function LegalDocumentPage({
  title,
  intro,
  updated,
  sections,
  callout,
  after,
}: {
  title: string;
  intro: string;
  updated: string;
  sections: readonly LegalSection[];
  callout?: ReactNode;
  after?: ReactNode;
}) {
  const { lang } = useI18n();
  return (
    <>
      <PageHeader title={title} intro={intro} />
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <Link
            to="/legal"
            className="inline-flex items-center gap-1.5 font-bold text-foreground hover:text-ring"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            {lang === "pt" ? "Centro de Informação Legal" : "Legal Information Hub"}
          </Link>
          <span>{updated}</span>
        </div>

        {callout}

        <div className="space-y-8">
          {sections.map((section) => (
            <section key={section.title} className="space-y-2.5">
              <h2 className="text-xl font-semibold sm:text-2xl">{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="leading-relaxed text-muted-foreground">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        {after}
      </div>
    </>
  );
}
