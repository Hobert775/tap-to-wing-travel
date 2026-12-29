import { Link, createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/page-header";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/lang";

const HEAD = {
  en: {
    title: "FAQ | TAPSKY Airlines",
    description: "Answers about booking, changes, check-in and travel with TAPSKY.",
  },
  pt: {
    title: "Perguntas frequentes | TAPSKY Airlines",
    description: "Respostas sobre reservas, alterações, check-in e viagens com a TAPSKY.",
  },
};

export const Route = createFileRoute("/faq")({
  head: () => {
    const { title, description } = HEAD[getLang()];
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: FaqPage,
});

const SECTIONS_EN = [
  {
    title: "Booking",
    items: [
      [
        "Where do you fly?",
        "Anywhere in the world. Search for any airport by city, airport name, country or three-letter code. TAPSKY is based in Lisbon, Porto and Faro.",
      ],
      [
        "Do I pay when I book?",
        "No payment is taken online at the moment. Confirming saves your booking and gives you a reference code.",
      ],
      [
        "Can I choose my seat?",
        "Yes, during booking. Economy seats are free, extra-legroom seats in rows 10 and 20 cost €25 and Business class seats in rows 1 to 5 cost €150, per seat and per flight.",
      ],
      [
        "Do I need an account?",
        "No, you can book as a guest. With an account, your bookings are kept together under My bookings.",
      ],
      [
        "How many passengers can I book at once?",
        "Up to nine on one booking. We ask for the details of the lead passenger.",
      ],
    ],
  },
  {
    title: "Your trip",
    items: [
      [
        "Where do I find my booking?",
        "If you booked while signed in, it's under My bookings. If you booked as a guest, open Manage booking and enter your reference code and the lead passenger's last name.",
      ],
      [
        "Can I cancel my booking?",
        "Yes. Find it under My bookings or Manage booking and choose Cancel booking. Cancelling covers the whole booking.",
      ],
      [
        "Can I change my flight?",
        "Changes aren't available online yet. You can cancel and book again.",
      ],
    ],
  },
  {
    title: "At the airport",
    items: [
      [
        "When should I arrive?",
        "At least two hours before a European flight and three hours before a long-haul flight.",
      ],
      [
        "What documents do I need?",
        "A valid ID card or passport for Europe within the Schengen area, and a passport elsewhere. Check visa rules for your destination before you book.",
      ],
      [
        "Are flight times local?",
        "Yes. Departure and arrival times are local to each airport. A +1 means you land the next day.",
      ],
    ],
  },
];

const SECTIONS_PT: typeof SECTIONS_EN = [
  {
    title: "Reservas",
    items: [
      [
        "Para onde voam?",
        "Para qualquer lugar do mundo. Procure um aeroporto pela cidade, nome, país ou código de três letras. A TAPSKY tem bases em Lisboa, Porto e Faro.",
      ],
      [
        "Pago quando faço a reserva?",
        "De momento não há pagamentos online. Ao confirmar, a reserva fica guardada e recebe um código de reserva.",
      ],
      [
        "Posso escolher o lugar?",
        "Sim, durante a reserva. Os lugares em económica são grátis, os lugares com mais espaço para as pernas nas filas 10 e 20 custam 25 € e os de executiva nas filas 1 a 5 custam 150 €, por lugar e por voo.",
      ],
      [
        "Preciso de uma conta?",
        "Não, pode reservar como convidado. Com uma conta, as suas reservas ficam juntas em As minhas reservas.",
      ],
      [
        "Quantos passageiros posso reservar de uma vez?",
        "Até nove numa só reserva. Pedimos os dados do passageiro principal.",
      ],
    ],
  },
  {
    title: "A sua viagem",
    items: [
      [
        "Onde encontro a minha reserva?",
        "Se reservou com sessão iniciada, está em As minhas reservas. Se reservou como convidado, abra Gerir reserva e introduza o código de reserva e o apelido do passageiro principal.",
      ],
      [
        "Posso cancelar a reserva?",
        "Sim. Encontre-a em As minhas reservas ou em Gerir reserva e escolha Cancelar reserva. O cancelamento abrange toda a reserva.",
      ],
      [
        "Posso mudar de voo?",
        "Ainda não é possível fazer alterações online. Pode cancelar e reservar de novo.",
      ],
    ],
  },
  {
    title: "No aeroporto",
    items: [
      [
        "Quando devo chegar?",
        "Pelo menos duas horas antes de um voo europeu e três horas antes de um voo de longo curso.",
      ],
      [
        "Que documentos preciso de levar?",
        "Cartão de cidadão ou passaporte válido para a Europa no espaço Schengen, e passaporte nos restantes destinos. Verifique as regras de visto do destino antes de reservar.",
      ],
      [
        "Os horários dos voos são locais?",
        "Sim. As horas de partida e chegada são as locais de cada aeroporto. Um +1 significa que aterra no dia seguinte.",
      ],
    ],
  },
];

const SECTIONS = { en: SECTIONS_EN, pt: SECTIONS_PT };

function FaqPage() {
  const { lang, t } = useI18n();
  return (
    <>
      <PageHeader
        title={lang === "pt" ? "Perguntas frequentes" : "Frequently asked questions"}
        intro={lang === "pt" ? "Respostas rápidas antes de voar." : "Quick answers before you fly."}
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12 sm:px-6">
        {SECTIONS[lang].map((section) => (
          <section key={section.title}>
            <h2 className="mb-3 text-2xl font-semibold">{section.title}</h2>
            <Accordion
              type="single"
              collapsible
              className="rounded-3xl border border-border px-5 shadow-soft"
            >
              {section.items.map(([question, answer]) => (
                <AccordionItem key={question} value={question ?? ""} className="last:border-b-0">
                  <AccordionTrigger className="text-left font-bold">{question}</AccordionTrigger>
                  <AccordionContent className="leading-relaxed text-muted-foreground">
                    {answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        ))}
        <div className="rounded-3xl bg-sky-soft p-8 text-center">
          <p className="font-semibold">
            {lang === "pt" ? "Ainda precisa de ajuda?" : "Still need help?"}
          </p>
          <Button asChild className="mt-4 rounded-full">
            <Link to="/contact">{t("Contact us")}</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
