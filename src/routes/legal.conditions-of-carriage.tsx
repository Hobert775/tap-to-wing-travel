import { createFileRoute } from "@tanstack/react-router";

import { LegalDocumentPage } from "@/components/legal-page";
import { useI18n } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/lang";

const COPY = {
  en: {
    headTitle: "Conditions of Carriage | TAPSKY Airlines",
    description: "General Conditions of Carriage for passengers and baggage on TAPSKY Airlines.",
    title: "Conditions of Carriage",
    intro: "The terms under which TAPSKY Airlines carries passengers and baggage.",
    updated: "Last updated: January 2027",
    sections: [
      {
        title: "1. Applicability & Tickets",
        body: [
          "These Conditions of Carriage apply to all flights operated by TAPSKY Airlines, founded in Portugal with bases in Lisbon, Porto, and Faro.",
          "A confirmed booking reference (starting with TS) constitutes your contract of carriage for the named passengers, flight dates, and selected travel class.",
        ],
      },
      {
        title: "2. Check-in, Boarding & Travel Documents",
        body: [
          "Passengers must arrive at the airport at least 2 hours before European flights and 3 hours before long-haul flights.",
          "You are responsible for carrying a valid passport, national ID card (where accepted), and any required visas for your destination and any stopover.",
        ],
      },
      {
        title: "3. Baggage & Restricted Items",
        body: [
          "Every fare includes one personal item (40 × 30 × 15 cm) and one cabin bag (55 × 40 × 20 cm, up to 10 kg). Checked baggage allowances and fees follow our published Baggage Policy.",
          "Bags exceeding 32 kg cannot be accepted. Power banks and spare lithium batteries must travel in the cabin only.",
        ],
      },
      {
        title: "4. Seating, Refusal & Conduct",
        body: [
          "Exit-row seats (rows 10 and 20) require passengers to be able and willing to assist in an emergency. TAPSKY may reassign seats for operational or safety reasons.",
          "TAPSKY may refuse carriage to any passenger whose conduct, documentation, or condition compromises flight safety or comfort.",
        ],
      },
    ],
  },
  pt: {
    headTitle: "Condições de Transporte | TAPSKY Airlines",
    description: "Condições Gerais de Transporte de passageiros e bagagem da TAPSKY Airlines.",
    title: "Condições de Transporte",
    intro: "As regras segundo as quais a TAPSKY Airlines transporta passageiros e bagagem.",
    updated: "Última atualização: janeiro de 2027",
    sections: [
      {
        title: "1. Âmbito e Bilhetes",
        body: [
          "Estas Condições de Transporte aplicam-se a todos os voos operados pela TAPSKY Airlines, fundada em Portugal com bases em Lisboa, Porto e Faro.",
          "O código de reserva confirmado (iniciado por TS) constitui o contrato de transporte para os passageiros indicados, datas e classe de viagem selecionada.",
        ],
      },
      {
        title: "2. Check-in, Embarque e Documentos",
        body: [
          "Os passageiros devem chegar ao aeroporto pelo menos 2 horas antes de voos europeus e 3 horas antes de voos de longo curso.",
          "É da sua responsabilidade apresentar passaporte válido, cartão de cidadão (quando aplicável) e quaisquer vistos exigidos para o destino ou escala.",
        ],
      },
      {
        title: "3. Bagagem e Artigos Restritos",
        body: [
          "Todas as tarifas incluem um artigo pessoal (40 × 30 × 15 cm) e uma bagagem de cabine (55 × 40 × 20 cm, até 10 kg). As taxas de porão seguem a Política de Bagagem.",
          "Não são aceites malas com mais de 32 kg. Baterias externas e baterias de lítio sobresselentes viajam apenas na cabine.",
        ],
      },
      {
        title: "4. Lugares, Recusa e Conduta",
        body: [
          "Os lugares nas filas de saída (filas 10 e 20) exigem capacidade e disponibilidade para auxiliar em caso de emergência.",
          "A TAPSKY pode recusar o transporte caso a documentação ou conduta comprometa a segurança do voo.",
        ],
      },
    ],
  },
} as const;

export const Route = createFileRoute("/legal/conditions-of-carriage")({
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
  component: ConditionsPage,
});

function ConditionsPage() {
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
