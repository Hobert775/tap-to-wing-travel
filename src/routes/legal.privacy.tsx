import { createFileRoute } from "@tanstack/react-router";

import { LegalDocumentPage } from "@/components/legal-page";
import { useI18n } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/lang";

const COPY = {
  en: {
    headTitle: "Privacy Policy | TAPSKY Airlines",
    description: "How TAPSKY Airlines collects, uses, and safeguards your personal data.",
    title: "Privacy Policy",
    intro: "Your personal data is handled with transparency and care under EU GDPR standards.",
    updated: "Last updated: January 2027",
    sections: [
      {
        title: "1. Data We Collect",
        body: [
          "When you book a flight, join TAPSKY Miles, or contact support, we collect your name, email address, phone number, flight itinerary, seat choices, and booking reference.",
          "We do not store payment card numbers on our servers.",
        ],
      },
      {
        title: "2. How We Use Your Data",
        body: [
          "We use your details to confirm bookings, assign seats, send booking and cancellation confirmation emails, and respond to support enquiries.",
          "If you create an account, your bookings are linked to your profile so you can manage them in one place.",
        ],
      },
      {
        title: "3. Data Retention & Your Rights",
        body: [
          "Under European data protection law (GDPR), you have the right to access, correct, export, or request deletion of your personal data.",
          "Contact support@tapsky.example for any privacy or data request.",
        ],
      },
    ],
  },
  pt: {
    headTitle: "Política de Privacidade | TAPSKY Airlines",
    description: "Como a TAPSKY Airlines recolhe, utiliza e protege os seus dados pessoais.",
    title: "Política de Privacidade",
    intro: "Os seus dados pessoais são tratados com transparência em conformidade com o RGPD.",
    updated: "Última atualização: janeiro de 2027",
    sections: [
      {
        title: "1. Dados que Recolhemos",
        body: [
          "Quando reserva um voo, adere ao TAPSKY Miles ou contacta o apoio ao cliente, recolhemos o seu nome, email, telefone, itinerário, lugares e código de reserva.",
          "Não armazenamos números de cartão de pagamento nos nossos servidores.",
        ],
      },
      {
        title: "2. Como Utilizamos os Dados",
        body: [
          "Utilizamos os seus dados para confirmar reservas, atribuir lugares, enviar emails de confirmação ou cancelamento e responder a pedidos de apoio.",
          "Se criar conta, as reservas ficam associadas ao seu perfil para fácil gestão.",
        ],
      },
      {
        title: "3. Conservação e Direitos",
        body: [
          "Ao abrigo do RGPD, tem direito a aceder, retificar, exportar ou solicitar o apagamento dos seus dados pessoais.",
          "Contacte support@tapsky.example para qualquer pedido de privacidade.",
        ],
      },
    ],
  },
} as const;

export const Route = createFileRoute("/legal/privacy")({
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
  component: PrivacyPage,
});

function PrivacyPage() {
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
