import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitContactEnquiry } from "@/lib/contact.functions";
import { getT, useI18n } from "@/lib/i18n";
import { contactEnquirySchema, type ContactEnquiry } from "@/lib/schemas";

const TITLE = "Contact | TAPSKY Airlines";
const DESCRIPTION = "Get in touch with TAPSKY Airlines by phone, email or our contact form.";

// Placeholder contact details until the real ones are provided.
const EMAIL = "support@tapsky.example";
const PHONE = "+351 000 000 000";

const contactSearchSchema = z.object({
  subject: z.string().optional().catch(undefined),
  message: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/contact")({
  validateSearch: contactSearchSchema,
  head: () => {
    const t = getT();
    const title = t(TITLE);
    const description = t(DESCRIPTION);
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
  component: ContactPage,
});

const CARD = "rounded-3xl border border-border p-6 shadow-soft";

const COPY = {
  en: {
    formTitle: "Send us an enquiry",
    formIntro: "Need help with baggage, special gear, or a booking? Write to us below.",
    name: "Name",
    namePlaceholder: "Your full name",
    email: "Email",
    emailPlaceholder: "you@example.com",
    reference: "Booking reference (optional)",
    referencePlaceholder: "TS7K4M2P",
    subject: "Subject",
    subjectPlaceholder: "Fare or baggage enquiry",
    message: "Message",
    messagePlaceholder: "Tell us how we can help…",
    send: "Send enquiry",
    sending: "Sending…",
    sentTitle: "Enquiry received",
    sentBody: "Thank you. Our team will reply to your email within two working days.",
    sendAnother: "Send another enquiry",
    sendError: "We couldn't send your enquiry. Please try again.",
  },
  pt: {
    formTitle: "Envie-nos um pedido",
    formIntro: "Precisa de ajuda com bagagem, equipamento especial ou uma reserva? Escreva-nos abaixo.",
    name: "Nome",
    namePlaceholder: "O seu nome completo",
    email: "Email",
    emailPlaceholder: "nome@exemplo.pt",
    reference: "Código de reserva (opcional)",
    referencePlaceholder: "TS7K4M2P",
    subject: "Assunto",
    subjectPlaceholder: "Pedido sobre tarifas ou bagagem",
    message: "Mensagem",
    messagePlaceholder: "Diga-nos como podemos ajudar…",
    send: "Enviar pedido",
    sending: "A enviar…",
    sentTitle: "Pedido recebido",
    sentBody: "Obrigado. A nossa equipa responderá para o seu email no prazo de dois dias úteis.",
    sendAnother: "Enviar outro pedido",
    sendError: "Não foi possível enviar o seu pedido. Tente novamente.",
  },
} as const;

function ContactPage() {
  const { subject, message } = Route.useSearch();
  const { lang, t, tx } = useI18n();
  const copy = COPY[lang];
  const [sent, setSent] = useState(false);

  const form = useForm<ContactEnquiry>({
    resolver: zodResolver(contactEnquirySchema),
    defaultValues: {
      name: "",
      email: "",
      reference: "",
      subject: subject ?? "",
      message: message ?? "",
    },
  });

  useEffect(() => {
    if (subject !== undefined) form.setValue("subject", subject);
    if (message !== undefined) form.setValue("message", message);
  }, [subject, message, form]);

  const mutation = useMutation({
    mutationFn: (values: ContactEnquiry) => submitContactEnquiry({ data: values }),
    onSuccess: () => {
      setSent(true);
      form.reset({ name: "", email: "", reference: "", subject: "", message: "" });
    },
    onError: () => toast.error(copy.sendError),
  });

  return (
    <>
      <PageHeader
        title={t("Contact us")}
        intro={t("We're glad to help before, during and after your trip.")}
      />
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6">
        <ul className="grid gap-5 md:grid-cols-3">
          <li className={CARD}>
            <Phone className="size-7 text-ring" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-semibold">{t("Phone")}</h2>
            <p className="mt-2 font-extrabold">{PHONE}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("Every day, 07:00 to 23:00 Lisbon time.")}
            </p>
          </li>
          <li className={CARD}>
            <Mail className="size-7 text-ring" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-semibold">{t("Email")}</h2>
            <a
              href={`mailto:${EMAIL}`}
              className="mt-2 block font-extrabold break-all hover:text-ring"
            >
              {EMAIL}
            </a>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("We reply within two working days.")}
            </p>
          </li>
          <li className={CARD}>
            <MapPin className="size-7 text-ring" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-semibold">{t("At the airport")}</h2>
            <p className="mt-2 font-extrabold">{t("Lisbon, Porto and Faro")}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("Visit the TAPSKY desk in departures, open from three hours before each flight.")}
            </p>
          </li>
        </ul>

        <section className={CARD}>
          <h2 className="text-2xl font-semibold">{copy.formTitle}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{copy.formIntro}</p>

          {sent ? (
            <div className="mt-6 rounded-2xl bg-sky-soft p-6 text-center">
              <CheckCircle2 className="mx-auto size-8 text-ring" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-semibold">{copy.sentTitle}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{copy.sentBody}</p>
              <Button
                type="button"
                variant="outline"
                className="mt-4 rounded-full"
                onClick={() => setSent(false)}
              >
                {copy.sendAnother}
              </Button>
            </div>
          ) : (
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
                noValidate
                className="mt-6 space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{copy.name}</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder={copy.namePlaceholder} className="h-11 rounded-xl" />
                        </FormControl>
                        <FormMessage>{form.formState.errors.name?.message && tx(form.formState.errors.name.message)}</FormMessage>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{copy.email}</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder={copy.emailPlaceholder}
                            className="h-11 rounded-xl"
                          />
                        </FormControl>
                        <FormMessage>{form.formState.errors.email?.message && tx(form.formState.errors.email.message)}</FormMessage>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="reference"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{copy.reference}</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder={copy.referencePlaceholder}
                            className="h-11 rounded-xl uppercase"
                          />
                        </FormControl>
                        <FormMessage>{form.formState.errors.reference?.message && tx(form.formState.errors.reference.message)}</FormMessage>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{copy.subject}</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder={copy.subjectPlaceholder} className="h-11 rounded-xl" />
                        </FormControl>
                        <FormMessage>{form.formState.errors.subject?.message && tx(form.formState.errors.subject.message)}</FormMessage>
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{copy.message}</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          rows={4}
                          placeholder={copy.messagePlaceholder}
                          className="rounded-2xl"
                        />
                      </FormControl>
                      <FormMessage>{form.formState.errors.message?.message && tx(form.formState.errors.message.message)}</FormMessage>
                    </FormItem>
                  )}
                />

                <Button type="submit" disabled={mutation.isPending} className="rounded-full px-6">
                  {mutation.isPending ? copy.sending : copy.send}
                </Button>
              </form>
            </Form>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold">{t("Before you get in touch")}</h2>
          <p className="text-muted-foreground">
            {t(
              "Have your booking reference ready. You can view or cancel a booking yourself under",
            )}{" "}
            <Link to="/manage" className="font-bold text-foreground underline underline-offset-4">
              {t("Manage booking")}
            </Link>
            {t(", and many questions are answered in the")}{" "}
            <Link to="/faq" className="font-bold text-foreground underline underline-offset-4">
              {t("FAQ")}
            </Link>
            .
          </p>
        </section>
      </div>
    </>
  );
}
