import { createFileRoute } from "@tanstack/react-router";
import { Backpack, BriefcaseBusiness, Luggage } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { useI18n } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/lang";

const ICONS = [Backpack, BriefcaseBusiness, Luggage];

const COPY = {
  en: {
    headTitle: "Baggage policy | TAPSKY Airlines",
    description: "Cabin and checked baggage allowances, fees and restricted items.",
    title: "Baggage policy",
    intro: "What you can bring, and what it costs.",
    allowances: [
      {
        title: "Personal item",
        limit: "40 × 30 × 15 cm",
        text: "Included on every fare. It goes under the seat in front of you.",
      },
      {
        title: "Cabin bag",
        limit: "55 × 40 × 20 cm · 10 kg",
        text: "Included on every fare. One per passenger, in the overhead locker.",
      },
      {
        title: "Checked bag",
        limit: "158 cm total · 23 kg",
        text: "One included on long-haul flights. Added for a fee on European flights.",
      },
    ],
    feesTitle: "Fees per bag, each way",
    fees: [
      ["First checked bag, European flights", "€30"],
      ["Extra checked bag, European flights", "€45"],
      ["Extra checked bag, long-haul flights", "€90"],
      ["Overweight bag (24–32 kg)", "€60"],
    ],
    heavy: "Bags over 32 kg can't be accepted. Please split the weight between two bags.",
    restrictedTitle: "Restricted items",
    restricted: [
      "Liquids in your cabin bag must be in containers of 100 ml or less.",
      "Power banks and spare lithium batteries travel in the cabin only.",
      "Sharp objects belong in checked baggage.",
      "Flammable, explosive and corrosive goods are not allowed at all.",
    ],
    sportsTitle: "Sports gear and instruments",
    sports:
      "Surfboards, bikes, golf sets and large instruments can travel in the hold. Contact us at least 48 hours before departure so we can reserve space.",
  },
  pt: {
    headTitle: "Bagagem | TAPSKY Airlines",
    description: "Limites de bagagem de cabine e de porão, taxas e artigos proibidos.",
    title: "Política de bagagem",
    intro: "O que pode levar e quanto custa.",
    allowances: [
      {
        title: "Artigo pessoal",
        limit: "40 × 30 × 15 cm",
        text: "Incluído em todas as tarifas. Vai debaixo do banco à sua frente.",
      },
      {
        title: "Bagagem de cabine",
        limit: "55 × 40 × 20 cm · 10 kg",
        text: "Incluída em todas as tarifas. Uma por passageiro, no compartimento superior.",
      },
      {
        title: "Bagagem de porão",
        limit: "158 cm no total · 23 kg",
        text: "Uma incluída nos voos de longo curso. Nos voos europeus, paga-se à parte.",
      },
    ],
    feesTitle: "Taxas por mala, em cada trajeto",
    fees: [
      ["Primeira mala de porão, voos europeus", "30 €"],
      ["Mala de porão extra, voos europeus", "45 €"],
      ["Mala de porão extra, voos de longo curso", "90 €"],
      ["Mala com excesso de peso (24–32 kg)", "60 €"],
    ],
    heavy: "Não aceitamos malas com mais de 32 kg. Divida o peso por duas malas.",
    restrictedTitle: "Artigos com restrições",
    restricted: [
      "Os líquidos na bagagem de cabine têm de ir em recipientes de 100 ml ou menos.",
      "Baterias externas e baterias de lítio sobresselentes viajam apenas na cabine.",
      "Objetos cortantes vão na bagagem de porão.",
      "Produtos inflamáveis, explosivos e corrosivos são totalmente proibidos.",
    ],
    sportsTitle: "Material desportivo e instrumentos",
    sports:
      "Pranchas de surf, bicicletas, sacos de golfe e instrumentos grandes podem viajar no porão. Contacte-nos pelo menos 48 horas antes da partida para reservarmos espaço.",
  },
};

export const Route = createFileRoute("/baggage")({
  head: () => {
    const { headTitle: title, description } = COPY[getLang()];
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
  component: BaggagePage,
});

function BaggagePage() {
  const { lang } = useI18n();
  const copy = COPY[lang];

  return (
    <>
      <PageHeader title={copy.title} intro={copy.intro} />
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6">
        <ul className="grid gap-5 md:grid-cols-3">
          {copy.allowances.map((item, index) => {
            const Icon = ICONS[index] ?? Luggage;
            return (
              <li key={item.title} className="rounded-3xl border border-border p-6 shadow-soft">
                <Icon className="size-7 text-ring" aria-hidden="true" />
                <h2 className="mt-4 text-xl font-semibold">{item.title}</h2>
                <p className="mt-1 text-sm font-extrabold">{item.limit}</p>
                <p className="mt-3 text-sm text-muted-foreground">{item.text}</p>
              </li>
            );
          })}
        </ul>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">{copy.feesTitle}</h2>
          <dl className="divide-y divide-border rounded-3xl border border-border px-6">
            {copy.fees.map(([label, fee]) => (
              <div key={label} className="flex items-center justify-between gap-4 py-4">
                <dt className="text-sm">{label}</dt>
                <dd className="shrink-0 font-extrabold">{fee}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-muted-foreground">{copy.heavy}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold">{copy.restrictedTitle}</h2>
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
            {copy.restricted.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold">{copy.sportsTitle}</h2>
          <p className="text-muted-foreground">{copy.sports}</p>
        </section>
      </div>
    </>
  );
}
