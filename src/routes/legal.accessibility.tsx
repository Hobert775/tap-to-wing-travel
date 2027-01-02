import { createFileRoute } from "@tanstack/react-router";

import { LegalDocumentPage } from "@/components/legal-page";
import { useI18n } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/lang";

const COPY = {
  en: {
    headTitle: "Accessibility | TAPSKY Airlines",
    description: "Digital accessibility and airport special assistance at TAPSKY Airlines.",
    title: "Accessibility",
    intro: "Our commitment to accessible travel online and at every airport we serve.",
    updated: "Last updated: January 2027",
    sections: [
      {
        title: "1. Website Accessibility",
        body: [
          "We design tapsky to align with WCAG 2.1 Level AA guidelines, supporting keyboard navigation, screen-reader landmarks, clear focus indicators, and high-contrast text.",
          "Both English and Portuguese interfaces are maintained with accessible form labels and status announcements.",
        ],
      },
      {
        title: "2. Special Assistance at the Airport",
        body: [
          "Passengers requiring wheelchair assistance, mobility support, or visual/hearing assistance can request support at least 48 hours before departure.",
          "Dedicated assistance desks are available at Lisbon, Porto, and Faro from three hours before departure.",
        ],
      },
      {
        title: "3. Feedback & Support",
        body: [
          "If you encounter any barrier while booking or travelling with us, please email support@tapsky.example or call +351 000 000 000 (07:00–23:00 Lisbon time).",
        ],
      },
    ],
  },
  pt: {
    headTitle: "Acessibilidade | TAPSKY Airlines",
    description: "Acessibilidade digital e assistência especial nos aeroportos com a TAPSKY Airlines.",
    title: "Acessibilidade",
    intro: "O nosso compromisso com viagens acessíveis online e em todos os aeroportos.",
    updated: "Última atualização: janeiro de 2027",
    sections: [
      {
        title: "1. Acessibilidade do Website",
        body: [
          "Desenvolvemos o site da TAPSKY em linha com as diretrizes WCAG 2.1 Nível AA, garantindo navegação por teclado, leitores de ecrã, foco visível e elevado contraste.",
          "Tanto a versão em Português como em Inglês mantêm etiquetas acessíveis e anúncios de estado claros.",
        ],
      },
      {
        title: "2. Assistência Especial no Aeroporto",
        body: [
          "Os passageiros que necessitem de cadeira de rodas, apoio à mobilidade ou assistência visual/auditiva podem solicitar apoio pelo menos 48 horas antes da partida.",
          "Estão disponíveis balcões dedicados em Lisboa, Porto e Faro desde três horas antes de cada voo.",
        ],
      },
      {
        title: "3. Contactos e Sugestões",
        body: [
          "Se encontrar qualquer barreira ao reservar ou viajar connosco, escreva para support@tapsky.example ou ligue +351 000 000 000 (07:00–23:00, hora de Lisboa).",
        ],
      },
    ],
  },
} as const;

export const Route = createFileRoute("/legal/accessibility")({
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
  component: AccessibilityPage,
});

function AccessibilityPage() {
  const { lang } = useI18n();
  const copy = COPY[lang];
  return (
    <LegalDocumentPage
      title={copy.title}
      intro={copy.intro}
      updated={copy.updated}
      sections={copy.sections}
    />
  );
}
