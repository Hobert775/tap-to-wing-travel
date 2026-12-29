import { Link, createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/page-header";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

const TITLE = "FAQ | TAPSKY Airlines";
const DESCRIPTION = "Answers about booking, changes, check-in and travel with TAPSKY.";

export const Route = createFileRoute("/faq")({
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
  component: FaqPage,
});

const SECTIONS = [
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

function FaqPage() {
  return (
    <>
      <PageHeader title="Frequently asked questions" intro="Quick answers before you fly." />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12 sm:px-6">
        {SECTIONS.map((section) => (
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
          <p className="font-semibold">Still need help?</p>
          <Button asChild className="mt-4 rounded-full">
            <Link to="/contact">Contact us</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
