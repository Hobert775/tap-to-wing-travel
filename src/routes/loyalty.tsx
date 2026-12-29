import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Award, Check, CheckCircle2, Coins, Crown, Gift, Plane } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/lang";
import { joinLoyaltyProgram } from "@/lib/loyalty.functions";
import { loyaltySignupSchema, type LoyaltySignup } from "@/lib/schemas";

const COPY = {
  en: {
    headTitle: "TAPSKY Miles | Loyalty Program | TAPSKY Airlines",
    description:
      "Earn and redeem TAPSKY Miles, explore Silver and Gold tier benefits, and join free.",
    title: "TAPSKY Miles",
    intro: "Earn miles every time you fly, unlock Silver and Gold perks, and join free in seconds.",
    overviewTitle: "How TAPSKY Miles works",
    howTo: [
      {
        title: "Earn miles on every flight",
        points: [
          "Collect 5 miles per €1 spent on TAPSKY fares.",
          "Earn +50% bonus miles on Business class seats and +25% on extra-legroom seats.",
          "Start with 1,000 welcome miles as soon as you join free.",
        ],
      },
      {
        title: "Redeem miles your way",
        points: [
          "Book reward flights across our European and long-haul network from 5,000 miles.",
          "Use miles for checked bags, extra-legroom seats, or Business class upgrades.",
          "Combine miles and euros when you don't have enough for a full reward ticket.",
        ],
      },
    ],
    tiersTitle: "Tier levels & benefits",
    tiersIntro: "Fly more with TAPSKY to reach Silver or Gold status for a full year.",
    tiers: [
      {
        name: "Silver",
        requirement: "15,000 miles / year",
        badge: "Frequent flyer",
        featured: false,
        benefits: [
          "+25% bonus miles on every TAPSKY flight",
          "Priority check-in at Lisbon, Porto and Faro",
          "1 free extra-legroom seat selection per year",
          "Free first checked bag on European flights",
        ],
      },
      {
        name: "Gold",
        requirement: "40,000 miles / year",
        badge: "Top tier",
        featured: true,
        benefits: [
          "+50% bonus miles on every TAPSKY flight",
          "Priority boarding and fast-track security",
          "Airport lounge access in Lisbon, Porto, Faro and partner lounges",
          "2 free checked bags on all routes + complimentary extra-legroom seats",
          "Dedicated priority support line",
        ],
      },
    ],
    joinTitle: "Join free",
    joinIntro: "Create your TAPSKY Miles membership now and get 1,000 welcome miles.",
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    homeAirport: "Preferred home airport",
    airports: [
      { code: "LIS", label: "Lisbon (LIS)" },
      { code: "OPO", label: "Porto (OPO)" },
      { code: "FAO", label: "Faro (FAO)" },
    ],
    submit: "Join free",
    submitting: "Creating membership…",
    error: "We couldn't complete your signup. Please try again.",
    welcomeTitle: "Welcome to TAPSKY Miles!",
    welcomeBody: "Your free membership is active with {miles} welcome miles.",
    memberLabel: "Member number",
    joinAnother: "Register another traveller",
  },
  pt: {
    headTitle: "TAPSKY Miles | Programa de Fidelização | TAPSKY Airlines",
    description:
      "Acumule e troque milhas TAPSKY Miles, conheça os benefícios Silver e Gold e adira gratuitamente.",
    title: "TAPSKY Miles",
    intro: "Acumule milhas em cada voo, desbloqueie vantagens Silver e Gold e adira gratuitamente.",
    overviewTitle: "Como funciona o TAPSKY Miles",
    howTo: [
      {
        title: "Acumule milhas em cada voo",
        points: [
          "Ganhe 5 milhas por cada 1 € gasto em tarifas TAPSKY.",
          "Receba +50% de milhas bónus em executiva e +25% em lugares com mais espaço para as pernas.",
          "Comece com 1.000 milhas de boas-vindas assim que fizer a adesão gratuita.",
        ],
      },
      {
        title: "Troque milhas à sua maneira",
        points: [
          "Reserve voos prémio na nossa rede europeia e de longo curso a partir de 5.000 milhas.",
          "Use milhas para bagagem de porão, lugares com mais espaço ou upgrades para executiva.",
          "Combine milhas e euros quando não tiver milhas suficientes para o bilhete completo.",
        ],
      },
    ],
    tiersTitle: "Níveis e benefícios",
    tiersIntro: "Voe mais com a TAPSKY para alcançar o estatuto Silver ou Gold durante um ano.",
    tiers: [
      {
        name: "Silver",
        requirement: "15.000 milhas / ano",
        badge: "Viajante frequente",
        featured: false,
        benefits: [
          "+25% de milhas bónus em todos os voos TAPSKY",
          "Check-in prioritário em Lisboa, Porto e Faro",
          "1 escolha gratuita de lugar com mais espaço por ano",
          "Primeira mala de porão gratuita em voos europeus",
        ],
      },
      {
        name: "Gold",
        requirement: "40.000 milhas / ano",
        badge: "Nível máximo",
        featured: true,
        benefits: [
          "+50% de milhas bónus em todos os voos TAPSKY",
          "Embarque prioritário e via verde na segurança",
          "Acesso a lounges em Lisboa, Porto, Faro e parceiros",
          "2 malas de porão gratuitas em todas as rotas + lugares com mais espaço incluídos",
          "Linha de apoio prioritária dedicada",
        ],
      },
    ],
    joinTitle: "Adesão gratuita",
    joinIntro: "Crie já a sua conta TAPSKY Miles e receba 1.000 milhas de boas-vindas.",
    firstName: "Nome próprio",
    lastName: "Apelido",
    email: "Email",
    homeAirport: "Aeroporto base preferido",
    airports: [
      { code: "LIS", label: "Lisboa (LIS)" },
      { code: "OPO", label: "Porto (OPO)" },
      { code: "FAO", label: "Faro (FAO)" },
    ],
    submit: "Aderir gratuitamente",
    submitting: "A criar adesão…",
    error: "Não foi possível concluir a adesão. Tente novamente.",
    welcomeTitle: "Bem-vindo ao TAPSKY Miles!",
    welcomeBody: "A sua adesão gratuita está ativa com {miles} milhas de boas-vindas.",
    memberLabel: "Número de membro",
    joinAnother: "Registar outro passageiro",
  },
} as const;

export const Route = createFileRoute("/loyalty")({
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
  component: LoyaltyPage,
});

function LoyaltyPage() {
  const { lang, tx } = useI18n();
  const copy = COPY[lang];
  const [membership, setMembership] = useState<{ memberId: string; welcomeMiles: number } | null>(
    null,
  );

  const form = useForm<LoyaltySignup>({
    resolver: zodResolver(loyaltySignupSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      homeAirport: "LIS",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: LoyaltySignup) => joinLoyaltyProgram({ data: { ...values, lang } }),
    onSuccess: (result) => {
      setMembership({ memberId: result.memberId, welcomeMiles: result.welcomeMiles });
      form.reset({ firstName: "", lastName: "", email: "", homeAirport: "LIS" });
    },
    onError: () => toast.error(copy.error),
  });

  return (
    <>
      <PageHeader title={copy.title} intro={copy.intro} />
      <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6">
        <section>
          <h2 className="mb-6 text-2xl font-semibold">{copy.overviewTitle}</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {copy.howTo.map((block, index) => {
              const Icon = index === 0 ? Coins : Gift;
              return (
                <div
                  key={block.title}
                  className="rounded-3xl border border-border bg-card p-6 shadow-soft"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-full bg-sky-soft text-ring">
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-semibold">{block.title}</h3>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                    {block.points.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <Plane className="mt-0.5 size-4 shrink-0 text-ring" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-semibold">{copy.tiersTitle}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{copy.tiersIntro}</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {copy.tiers.map((tier) => {
              const TierIcon = tier.featured ? Crown : Award;
              return (
                <div
                  key={tier.name}
                  className={`rounded-3xl border p-6 shadow-soft ${
                    tier.featured ? "border-ring bg-sky-soft/40" : "border-border bg-card"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <TierIcon className="size-6 text-ring" aria-hidden="true" />
                      <h3 className="text-2xl font-semibold">{tier.name}</h3>
                    </div>
                    <Badge variant={tier.featured ? "default" : "secondary"}>{tier.badge}</Badge>
                  </div>
                  <p className="mt-2 text-sm font-extrabold text-ring">{tier.requirement}</p>
                  <ul className="mt-5 space-y-2.5 text-sm">
                    {tier.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-ring" aria-hidden="true" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-semibold">{copy.joinTitle}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{copy.joinIntro}</p>

          {membership ? (
            <div className="mt-6 rounded-2xl bg-sky-soft p-6 text-center">
              <CheckCircle2 className="mx-auto size-9 text-ring" aria-hidden="true" />
              <h3 className="mt-3 text-xl font-semibold">{copy.welcomeTitle}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {copy.welcomeBody.replace(
                  "{miles}",
                  membership.welcomeMiles.toLocaleString(lang === "pt" ? "pt-PT" : "en-IE"),
                )}
              </p>
              <p className="mt-3 text-sm">
                <span className="text-muted-foreground">{copy.memberLabel}: </span>
                <span className="font-extrabold tracking-wide">{membership.memberId}</span>
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-5 rounded-full"
                onClick={() => setMembership(null)}
              >
                {copy.joinAnother}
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
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{copy.firstName}</FormLabel>
                        <FormControl>
                          <Input {...field} className="h-11 rounded-xl" />
                        </FormControl>
                        <FormMessage>
                          {form.formState.errors.firstName?.message &&
                            tx(form.formState.errors.firstName.message)}
                        </FormMessage>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{copy.lastName}</FormLabel>
                        <FormControl>
                          <Input {...field} className="h-11 rounded-xl" />
                        </FormControl>
                        <FormMessage>
                          {form.formState.errors.lastName?.message &&
                            tx(form.formState.errors.lastName.message)}
                        </FormMessage>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{copy.email}</FormLabel>
                        <FormControl>
                          <Input {...field} type="email" className="h-11 rounded-xl" />
                        </FormControl>
                        <FormMessage>
                          {form.formState.errors.email?.message &&
                            tx(form.formState.errors.email.message)}
                        </FormMessage>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="homeAirport"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{copy.homeAirport}</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="h-11 rounded-xl">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {copy.airports.map((airport) => (
                              <SelectItem key={airport.code} value={airport.code}>
                                {airport.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button type="submit" disabled={mutation.isPending} className="rounded-full px-6">
                  {mutation.isPending ? copy.submitting : copy.submit}
                </Button>
              </form>
            </Form>
          )}
        </section>
      </div>
    </>
  );
}
