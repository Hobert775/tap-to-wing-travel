import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Accessibility,
  ArrowRight,
  Cookie,
  FileText,
  Scale,
  Shield,
  SlidersHorizontal,
} from "lucide-react";
import { useState } from "react";

import { CookieSettingsDialog } from "@/components/cookie-settings-dialog";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/lang";

const COPY = {
  en: {
    headTitle: "Legal Information Hub | TAPSKY Airlines",
    description:
      "Conditions of Carriage, Privacy Policy, Cookies Policy, Terms and Conditions, and Accessibility.",
    title: "Legal Information Hub",
    intro: "Everything you need to know about flying with TAPSKY Airlines, your rights, and our policies.",
    openCookies: "Open Cookies settings",
    cards: [
      {
        to: "/legal/conditions-of-carriage" as const,
        icon: Scale,
        title: "Conditions of Carriage",
        text: "Rules governing tickets, check-in, baggage, schedules, and passenger carriage.",
      },
      {
        to: "/legal/terms" as const,
        icon: FileText,
        title: "Terms and Conditions",
        text: "Booking terms, fare rules, and our strict no-refund policy once a flight is booked.",
      },
      {
        to: "/legal/privacy" as const,
        icon: Shield,
        title: "Privacy Policy",
        text: "How TAPSKY collects, uses, and protects your personal and booking data.",
      },
      {
        to: "/legal/cookies" as const,
        icon: Cookie,
        title: "Cookies Policy",
        text: "How essential, preference, and analytics cookies work on tapsky.",
      },
      {
        to: "/legal/accessibility" as const,
        icon: Accessibility,
        title: "Accessibility",
        text: "Our commitment to accessible digital booking and airport assistance.",
      },
    ],
  },
  pt: {
    headTitle: "Centro de Informação Legal | TAPSKY Airlines",
    description:
      "Condições de Transporte, Política de Privacidade, Política de Cookies, Termos e Condições e Acessibilidade.",
    title: "Centro de Informação Legal",
    intro: "Tudo o que precisa de saber sobre voar com a TAPSKY Airlines, os seus direitos e as nossas políticas.",
    openCookies: "Abrir Definições de cookies",
    cards: [
      {
        to: "/legal/conditions-of-carriage" as const,
        icon: Scale,
        title: "Condições de Transporte",
        text: "Regras aplicáveis a bilhetes, check-in, bagagem, horários e transporte de passageiros.",
      },
      {
        to: "/legal/terms" as const,
        icon: FileText,
        title: "Termos e Condições",
        text: "Condições de reserva, regras tarifárias e a nossa política de não reembolso após a reserva.",
      },
      {
        to: "/legal/privacy" as const,
        icon: Shield,
        title: "Política de Privacidade",
        text: "Como a TAPSKY recolhe, utiliza e protege os seus dados pessoais e de reserva.",
      },
      {
        to: "/legal/cookies" as const,
        icon: Cookie,
        title: "Política de Cookies",
        text: "Como funcionam os cookies essenciais, de preferências e de análise.",
      },
      {
        to: "/legal/accessibility" as const,
        icon: Accessibility,
        title: "Acessibilidade",
        text: "O nosso compromisso com reservas digitais acessíveis e assistência no aeroporto.",
      },
    ],
  },
} as const;

export const Route = createFileRoute("/legal/")({
  head: () => {
    const { headTitle: title, description } = COPY[getLang()];
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
      ],
    };
  },
  component: LegalHubPage,
});

function LegalHubPage() {
  const { lang } = useI18n();
  const copy = COPY[lang];
  const [cookiesOpen, setCookiesOpen] = useState(false);

  return (
    <>
      <PageHeader title={copy.title} intro={copy.intro} />
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {copy.cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-ring hover:shadow-lift"
              >
                <div>
                  <div className="flex size-10 items-center justify-center rounded-full bg-sky-soft text-ring">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 text-xl font-semibold">{card.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{card.text}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-ring">
                  {lang === "pt" ? "Ler documento" : "Read policy"}
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}

          <div className="flex flex-col justify-between rounded-3xl border border-border bg-sky-soft/60 p-6 shadow-soft">
            <div>
              <div className="flex size-10 items-center justify-center rounded-full bg-card text-ring">
                <SlidersHorizontal className="size-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-xl font-semibold">
                {lang === "pt" ? "Definições de cookies" : "Cookies settings"}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {lang === "pt"
                  ? "Gerir preferências de cookies essenciais, de idioma e de análise."
                  : "Manage your essential, preference, and analytics cookie choices."}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              className="mt-5 w-fit rounded-full"
              onClick={() => setCookiesOpen(true)}
            >
              {copy.openCookies}
            </Button>
          </div>
        </div>
      </div>
      <CookieSettingsDialog open={cookiesOpen} onOpenChange={setCookiesOpen} />
    </>
  );
}
