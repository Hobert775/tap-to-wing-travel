import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { CookieSettingsDialog } from "@/components/cookie-settings-dialog";
import { LegalDocumentPage } from "@/components/legal-page";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/lang";

const COPY = {
  en: {
    headTitle: "Cookies Policy | TAPSKY Airlines",
    description: "How TAPSKY Airlines uses cookies and how to manage your cookie settings.",
    title: "Cookies Policy",
    intro: "Learn what cookies we use and update your preferences at any time.",
    updated: "Last updated: January 2027",
    manageBtn: "Manage Cookies settings",
    sections: [
      {
        title: "1. What Are Cookies?",
        body: [
          "Cookies and browser storage are small files saved on your device to keep your booking session, language choice, and security working smoothly.",
        ],
      },
      {
        title: "2. Types of Cookies We Use",
        body: [
          "Essential cookies: Required for flight search, passenger details, seat selection, and account sign-in.",
          "Preference cookies: Remember whether you prefer Portuguese or English across pages.",
          "Analytics cookies: Optional cookies that help us measure page performance and improve the booking experience.",
        ],
      },
      {
        title: "3. Managing Your Preferences",
        body: [
          "You can adjust your non-essential cookie preferences at any time using the Cookies settings button below or from the website footer.",
        ],
      },
    ],
  },
  pt: {
    headTitle: "Política de Cookies | TAPSKY Airlines",
    description: "Como a TAPSKY Airlines utiliza cookies e como gerir as suas definições.",
    title: "Política de Cookies",
    intro: "Saiba que cookies utilizamos e atualize as suas preferências a qualquer momento.",
    updated: "Última atualização: janeiro de 2027",
    manageBtn: "Gerir Definições de cookies",
    sections: [
      {
        title: "1. O que são Cookies?",
        body: [
          "Cookies e armazenamento local são pequenos ficheiros guardados no seu dispositivo para manter a sessão de reserva, o idioma e a segurança.",
        ],
      },
      {
        title: "2. Tipos de Cookies que Utilizamos",
        body: [
          "Cookies essenciais: Necessários para pesquisa de voos, dados de passageiros, seleção de lugares e autenticação.",
          "Cookies de preferências: Memorizam se prefere Português ou Inglês.",
          "Cookies de análise: Opcionais, ajudam-nos a medir o desempenho e melhorar a experiência de reserva.",
        ],
      },
      {
        title: "3. Gerir Preferências",
        body: [
          "Pode ajustar as preferências de cookies não essenciais a qualquer momento através do botão abaixo ou no rodapé do site.",
        ],
      },
    ],
  },
} as const;

export const Route = createFileRoute("/legal/cookies")({
  head: () => {
    const { headTitle: title, description } = COPY[getLang()];
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: CookiesPage,
});

function CookiesPage() {
  const { lang } = useI18n();
  const copy = COPY[lang];
  const [open, setOpen] = useState(false);

  return (
    <>
      <LegalDocumentPage
        title={copy.title}
        intro={copy.intro}
        updated={copy.updated}
        sections={copy.sections}
        after={
          <div className="rounded-3xl border border-border bg-sky-soft/60 p-6">
            <Button type="button" className="rounded-full" onClick={() => setOpen(true)}>
              {copy.manageBtn}
            </Button>
          </div>
        }
      />
      <CookieSettingsDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
