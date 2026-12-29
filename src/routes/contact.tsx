import { Link, createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";

import { PageHeader } from "@/components/page-header";

const TITLE = "Contact | TAPSKY Airlines";
const DESCRIPTION = "Get in touch with TAPSKY Airlines by phone or email.";

// Placeholder contact details until the real ones are provided.
const EMAIL = "support@tapsky.example";
const PHONE = "+351 000 000 000";

export const Route = createFileRoute("/contact")({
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
  component: ContactPage,
});

const CARD = "rounded-3xl border border-border p-6 shadow-soft";

function ContactPage() {
  return (
    <>
      <PageHeader title="Contact us" intro="We're glad to help before, during and after your trip." />
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6">
        <ul className="grid gap-5 md:grid-cols-3">
          <li className={CARD}>
            <Phone className="size-7 text-ring" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-semibold">Phone</h2>
            <p className="mt-2 font-extrabold">{PHONE}</p>
            <p className="mt-2 text-sm text-muted-foreground">Every day, 07:00 to 23:00 Lisbon time.</p>
          </li>
          <li className={CARD}>
            <Mail className="size-7 text-ring" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-semibold">Email</h2>
            <a
              href={`mailto:${EMAIL}`}
              className="mt-2 block font-extrabold break-all hover:text-ring"
            >
              {EMAIL}
            </a>
            <p className="mt-2 text-sm text-muted-foreground">We reply within two working days.</p>
          </li>
          <li className={CARD}>
            <MapPin className="size-7 text-ring" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-semibold">At the airport</h2>
            <p className="mt-2 font-extrabold">Lisbon, Porto and Faro</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Visit the TAPSKY desk in departures, open from three hours before each flight.
            </p>
          </li>
        </ul>
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold">Before you get in touch</h2>
          <p className="text-muted-foreground">
            Have your booking reference ready. You can view or cancel a booking yourself under{" "}
            <Link to="/manage" className="font-bold text-foreground underline underline-offset-4">
              Manage booking
            </Link>
            , and many questions are answered in the{" "}
            <Link to="/faq" className="font-bold text-foreground underline underline-offset-4">
              FAQ
            </Link>
            .
          </p>
        </section>
      </div>
    </>
  );
}
