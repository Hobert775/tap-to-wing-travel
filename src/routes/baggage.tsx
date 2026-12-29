import { createFileRoute } from "@tanstack/react-router";
import { Backpack, BriefcaseBusiness, Luggage } from "lucide-react";

import { PageHeader } from "@/components/page-header";

const TITLE = "Baggage policy | TAPSKY Airlines";
const DESCRIPTION = "Cabin and checked baggage allowances, fees and restricted items.";

export const Route = createFileRoute("/baggage")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BaggagePage,
});

const ALLOWANCES = [
  {
    icon: Backpack,
    title: "Personal item",
    limit: "40 × 30 × 15 cm",
    text: "Included on every fare. It goes under the seat in front of you.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Cabin bag",
    limit: "55 × 40 × 20 cm · 10 kg",
    text: "Included on every fare. One per passenger, in the overhead locker.",
  },
  {
    icon: Luggage,
    title: "Checked bag",
    limit: "158 cm total · 23 kg",
    text: "One included on long-haul flights. Added for a fee on European flights.",
  },
];

const FEES = [
  ["First checked bag, European flights", "€30"],
  ["Extra checked bag, European flights", "€45"],
  ["Extra checked bag, long-haul flights", "€90"],
  ["Overweight bag (24–32 kg)", "€60"],
];

function BaggagePage() {
  return (
    <>
      <PageHeader title="Baggage policy" intro="What you can bring, and what it costs." />
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6">
        <ul className="grid gap-5 md:grid-cols-3">
          {ALLOWANCES.map((item) => (
            <li key={item.title} className="rounded-3xl border border-border p-6 shadow-soft">
              <item.icon className="size-7 text-ring" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-semibold">{item.title}</h2>
              <p className="mt-1 text-sm font-extrabold">{item.limit}</p>
              <p className="mt-3 text-sm text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ul>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">Fees per bag, each way</h2>
          <dl className="divide-y divide-border rounded-3xl border border-border px-6">
            {FEES.map(([label, fee]) => (
              <div key={label} className="flex items-center justify-between gap-4 py-4">
                <dt className="text-sm">{label}</dt>
                <dd className="font-extrabold">{fee}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-muted-foreground">
            Bags over 32 kg can't be accepted. Please split the weight between two bags.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold">Restricted items</h2>
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
            <li>Liquids in your cabin bag must be in containers of 100 ml or less.</li>
            <li>Power banks and spare lithium batteries travel in the cabin only.</li>
            <li>Sharp objects belong in checked baggage.</li>
            <li>Flammable, explosive and corrosive goods are not allowed at all.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold">Sports gear and instruments</h2>
          <p className="text-muted-foreground">
            Surfboards, bikes, golf sets and large instruments can travel in the hold. Contact us at
            least 48 hours before departure so we can reserve space.
          </p>
        </section>
      </div>
    </>
  );
}
