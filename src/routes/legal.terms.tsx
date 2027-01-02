import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";

import { LegalDocumentPage } from "@/components/legal-page";
import { useI18n } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/lang";

const COPY = {
  en: {
    headTitle: "Terms and Conditions | TAPSKY Airlines",
    description: "TAPSKY Airlines booking Terms and Conditions, including our no-refund policy.",
    title: "Terms and Conditions",
    intro: "Please read these booking terms carefully before confirming your flight.",
    updated: "Last updated: January 2027",
    noRefundTitle: "No Refund Policy",
    noRefundText:
      "Please note: Once a flight has been booked and confirmed, there is no refund. All fares, seat selection fees, and bookings are strictly non-refundable after confirmation.",
    sections: [
      {
        title: "1. Booking Confirmation",
        body: [
          "By confirming a booking on TAPSKY Airlines, you enter into a binding agreement for the selected route, travel dates, passengers, and travel class (Economy, Premium Economy, Business, or First Class).",
          "Once confirmed, you will receive a booking reference starting with TS and a confirmation email with your itinerary.",
        ],
      },
      {
        title: "2. Cancellations & No Refunds",
        body: [
          "There is no refund once a flight has been booked. If you cancel a confirmed booking through Manage booking or My bookings, your seats are released and the booking is marked as cancelled, but no refund will be issued.",
          "Flight date or route changes are not available online; please verify all passenger names, dates, and airports before confirming.",
        ],
      },
      {
        title: "3. Fares, Seat Fees & Stopovers",
        body: [
          "Fares are displayed in euros per passenger. Optional seat selection fees apply per seat and per flight.",
          "Lisbon stopovers (1 to 5 nights) are offered at no extra airfare on eligible routes, subject to availability.",
        ],
      },
      {
        title: "4. Governing Law",
        body: [
          "TAPSKY Airlines was founded in Portugal. These Terms and Conditions are governed by Portuguese and applicable European Union law.",
        ],
      },
    ],
  },
  pt: {
    headTitle: "Termos e Condições | TAPSKY Airlines",
    description:
      "Termos e Condições de reserva da TAPSKY Airlines, incluindo a política de não reembolso.",
    title: "Termos e Condições",
    intro: "Leia atentamente estes termos de reserva antes de confirmar o seu voo.",
    updated: "Última atualização: janeiro de 2027",
    noRefundTitle: "Política de Não Reembolso",
    noRefundText:
      "Nota importante: Depois de um voo ser reservado e confirmado, não há lugar a reembolso. Todas as tarifas, taxas de lugar e reservas não são reembolsáveis após a confirmação.",
    sections: [
      {
        title: "1. Confirmação da Reserva",
        body: [
          "Ao confirmar uma reserva na TAPSKY Airlines, celebra um contrato vinculativo para a rota, datas, passageiros e classe de viagem selecionada (Económica, Económica Premium, Executiva ou Primeira Classe).",
          "Após a confirmação, recebe um código de reserva iniciado por TS e um email com o itinerário.",
        ],
      },
      {
        title: "2. Cancelamentos e Ausência de Reembolso",
        body: [
          "Não existe reembolso depois de o voo ser reservado. Se cancelar uma reserva confirmada em Gerir reserva ou As minhas reservas, os lugares são libertados, mas não é efetuado qualquer reembolso.",
          "Ainda não é possível alterar datas ou rotas online; confirme todos os nomes, datas e aeroportos antes de finalizar.",
        ],
      },
      {
        title: "3. Tarifas, Lugares e Stopover",
        body: [
          "As tarifas são apresentadas em euros por passageiro. As taxas de seleção de lugar aplicam-se por lugar e por voo.",
          "O stopover em Lisboa (1 a 5 noites) está disponível sem custo extra na tarifa em rotas elegíveis.",
        ],
      },
      {
        title: "4. Lei Aplicável",
        body: [
          "A TAPSKY Airlines foi fundada em Portugal. Estes Termos e Condições regem-se pela lei portuguesa e pelo direito da União Europeia aplicável.",
        ],
      },
    ],
  },
} as const;

export const Route = createFileRoute("/legal/terms")({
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
  component: TermsPage,
});

function TermsPage() {
  const { lang } = useI18n();
  const copy = COPY[lang];

  return (
    <LegalDocumentPage
      title={copy.title}
      intro={copy.intro}
      updated={copy.updated}
      sections={copy.sections}
      callout={
        <div
          role="note"
          className="rounded-3xl border border-destructive/30 bg-destructive/5 p-5 sm:p-6"
        >
          <p className="flex items-center gap-2 text-base font-extrabold text-destructive">
            <AlertTriangle className="size-5 shrink-0" aria-hidden="true" />
            {copy.noRefundTitle}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-foreground">{copy.noRefundText}</p>
        </div>
      }
    />
  );
}
