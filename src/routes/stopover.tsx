import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BedDouble, Compass, MapPin, Plane, Sparkles, Utensils } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/lang";

const COPY = {
  en: {
    headTitle: "Lisbon Stopover | TAPSKY Airlines",
    description:
      "Turn your layover into a holiday — stay up to 5 nights in Lisbon at no extra airfare.",
    badge: "TAPSKY Stopover",
    heroTitle: "Turn your layover into a holiday — stay up to 5 nights in Lisbon at no extra airfare",
    heroSubtitle:
      "Break up your journey in Portugal's sunlit capital. Explore historic neighbourhoods, riverside dining, and partner perks before flying on to your final destination.",
    heroCta: "Search stopover flights",
    howTitle: "How it works",
    steps: [
      {
        step: "01",
        title: "Book a stopover flight",
        text: "Toggle \"Add a stopover in Lisbon\" when searching and pick 1 to 5 nights.",
      },
      {
        step: "02",
        title: "Stay up to 5 nights",
        text: "Step off in Lisbon with zero increase to your airfare and unlock partner discounts.",
      },
      {
        step: "03",
        title: "Continue to your destination",
        text: "Board your onward TAPSKY flight refreshed, on one seamless ticket.",
      },
    ],
    districtsTitle: "Lisbon neighbourhood guide",
    districtsIntro: "Six distinct districts to explore during your stopover.",
    attractionsLabel: "Top attractions",
    districts: [
      {
        name: "Alfama",
        description: "Cobblestone alleys, fado houses, and terracotta rooftops overlooking the Tagus.",
        image:
          "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=800&q=80",
        attractions: ["São Jorge Castle", "Miradouro de Santa Luzia", "Lisbon Cathedral"],
      },
      {
        name: "Baixa & Chiado",
        description: "Grand Pombaline squares, historic bookshops, and iconic yellow trams.",
        image:
          "https://images.unsplash.com/photo-1585208798174-6cedd86e019a?auto=format&fit=crop&w=800&q=80",
        attractions: ["Praça do Comércio", "Santa Justa Lift", "A Brasileira Café"],
      },
      {
        name: "Bairro Alto & Príncipe Real",
        description: "Bohemian nightlife, botanical gardens, and independent Portuguese boutiques.",
        image:
          "https://images.unsplash.com/photo-1548707309-dcebeab9ea9b?auto=format&fit=crop&w=800&q=80",
        attractions: ["São Pedro de Alcântara Viewpoint", "Príncipe Real Garden", "Embaixada"],
      },
      {
        name: "Belém",
        description: "Age of Discovery monuments, riverfront promenades, and warm custard tarts.",
        image:
          "https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&w=800&q=80",
        attractions: ["Belém Tower", "Jerónimos Monastery", "Pastéis de Belém"],
      },
      {
        name: "Parque das Nações",
        description: "Modern waterfront architecture, cable cars, and family-friendly attractions.",
        image:
          "https://images.unsplash.com/photo-1565711561500-49678a10a63f?auto=format&fit=crop&w=800&q=80",
        attractions: ["Lisbon Oceanarium", "Telecabine Lisboa", "Vasco da Gama Bridge"],
      },
      {
        name: "Alcântara & LX Factory",
        description: "Converted industrial warehouses packed with street art, studios, and rooftop bars.",
        image:
          "https://images.unsplash.com/photo-1513735492246-483525079686?auto=format&fit=crop&w=800&q=80",
        attractions: ["LX Factory", "Ler Devagar Bookshop", "25 de Abril Bridge Waterfront"],
      },
    ],
    offersTitle: "Partner offers for stopover guests",
    offersIntro: "Show your TAPSKY stopover itinerary to claim exclusive savings across Lisbon.",
    offers: [
      {
        category: "Hotel",
        title: "Avenida Palace & Boutique Stays",
        description: "Central 4★ and 5★ Lisbon hotels with late checkout included.",
        discount: "-20%",
      },
      {
        category: "Dining",
        title: "Time Out Market & Alfama Tascas",
        description: "Chef tasting menus, petiscos, and traditional fado dinner pairings.",
        discount: "-15%",
      },
      {
        category: "Experience",
        title: "Tagus Sunset Sail & Tram Pass",
        description: "2-hour river cruise plus 48-hour unlimited tram and metro pass.",
        discount: "-25%",
      },
      {
        category: "Hotel",
        title: "Belém Riverside Suites",
        description: "Family suites near Jerónimos Monastery with complimentary breakfast.",
        discount: "-20%",
      },
      {
        category: "Experience",
        title: "Sintra & Cascais Day Tour",
        description: "Guided half-day excursion to Pena Palace and coastal cliffs.",
        discount: "-15%",
      },
    ],
  },
  pt: {
    headTitle: "Stopover em Lisboa | TAPSKY Airlines",
    description:
      "Transforme a sua escala numas férias — fique até 5 noites em Lisboa sem custo adicional na tarifa.",
    badge: "TAPSKY Stopover",
    heroTitle:
      "Transforme a sua escala numas férias — fique até 5 noites em Lisboa sem custo adicional na tarifa",
    heroSubtitle:
      "Faça uma pausa na capital portuguesa. Descubra bairros históricos, gastronomia junto ao Tejo e descontos exclusivos antes de seguir viagem.",
    heroCta: "Procurar voos com stopover",
    howTitle: "Como funciona",
    steps: [
      {
        step: "01",
        title: "Reserve um voo com stopover",
        text: "Ative \"Adicionar escala prolongada em Lisboa\" na pesquisa e escolha 1 a 5 noites.",
      },
      {
        step: "02",
        title: "Fique até 5 noites",
        text: "Visite Lisboa sem aumento no preço do bilhete e aproveite descontos em parceiros.",
      },
      {
        step: "03",
        title: "Continue até ao destino",
        text: "Retome o seu voo TAPSKY seguinte com toda a comodidade, num único bilhete.",
      },
    ],
    districtsTitle: "Guia de bairros de Lisboa",
    districtsIntro: "Seis bairros imperdíveis para explorar durante a sua escala.",
    attractionsLabel: "Principais atrações",
    districts: [
      {
        name: "Alfama",
        description: "Ruas de calçada, casas de fado e telhados tradicionais sobre o rio Tejo.",
        image:
          "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=800&q=80",
        attractions: ["Castelo de São Jorge", "Miradouro de Santa Luzia", "Sé de Lisboa"],
      },
      {
        name: "Baixa e Chiado",
        description: "Praças pombalinas, livrarias históricas e os icónicos elétricos amarelos.",
        image:
          "https://images.unsplash.com/photo-1585208798174-6cedd86e019a?auto=format&fit=crop&w=800&q=80",
        attractions: ["Praça do Comércio", "Elevador de Santa Justa", "Café A Brasileira"],
      },
      {
        name: "Bairro Alto e Príncipe Real",
        description: "Vida noturna boémia, jardins botânicos e lojas portuguesas independentes.",
        image:
          "https://images.unsplash.com/photo-1548707309-dcebeab9ea9b?auto=format&fit=crop&w=800&q=80",
        attractions: [
          "Miradouro de São Pedro de Alcântara",
          "Jardim do Príncipe Real",
          "Embaixada",
        ],
      },
      {
        name: "Belém",
        description: "Monumentos dos Descobrimentos, passeios à beira-rio e pastéis de nata.",
        image:
          "https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&w=800&q=80",
        attractions: ["Torre de Belém", "Mosteiro dos Jerónimos", "Pastéis de Belém"],
      },
      {
        name: "Parque das Nações",
        description: "Arquitetura contemporânea junto ao rio, teleférico e lazer em família.",
        image:
          "https://images.unsplash.com/photo-1565711561500-49678a10a63f?auto=format&fit=crop&w=800&q=80",
        attractions: ["Oceanário de Lisboa", "Telecabine Lisboa", "Ponte Vasco da Gama"],
      },
      {
        name: "Alcântara e LX Factory",
        description: "Antigos armazéns industriais com arte urbana, ateliers e bares panorâmicos.",
        image:
          "https://images.unsplash.com/photo-1513735492246-483525079686?auto=format&fit=crop&w=800&q=80",
        attractions: ["LX Factory", "Livraria Ler Devagar", "Docas de Alcântara"],
      },
    ],
    offersTitle: "Ofertas de parceiros para stopover",
    offersIntro:
      "Apresente o seu itinerário stopover TAPSKY para aceder a descontos exclusivos em Lisboa.",
    offers: [
      {
        category: "Hotel",
        title: "Avenida Palace e Estadias Boutique",
        description: "Hotéis de 4★ e 5★ no centro de Lisboa com check-out tardio incluído.",
        discount: "-20%",
      },
      {
        category: "Restauração",
        title: "Time Out Market e Tascas de Alfama",
        description: "Menus de degustação, petiscos e jantares tradicionais com fado.",
        discount: "-15%",
      },
      {
        category: "Experiência",
        title: "Passeio de Barco ao Pôr do Sol e Elétrico",
        description: "Cruzeiro de 2 horas no Tejo mais passe ilimitado de 48h.",
        discount: "-25%",
      },
      {
        category: "Hotel",
        title: "Suites Ribeirinhas de Belém",
        description: "Suites familiares perto dos Jerónimos com pequeno-almoço incluído.",
        discount: "-20%",
      },
      {
        category: "Experiência",
        title: "Excursão a Sintra e Cascais",
        description: "Visita guiada de meio dia ao Palácio da Pena e à costa.",
        discount: "-15%",
      },
    ],
  },
} as const;

export const Route = createFileRoute("/stopover")({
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
  component: StopoverPage,
});

function OfferIcon({ category }: { category: string }) {
  if (category === "Hotel") return <BedDouble className="size-5 text-ring" aria-hidden="true" />;
  if (category === "Dining" || category === "Restauração") {
    return <Utensils className="size-5 text-ring" aria-hidden="true" />;
  }
  return <Compass className="size-5 text-ring" aria-hidden="true" />;
}

function StopoverPage() {
  const { lang } = useI18n();
  const copy = COPY[lang];

  return (
    <>
      <section className="bg-navy text-navy-foreground">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <Badge className="mb-4 rounded-full bg-sky text-sky-foreground">{copy.badge}</Badge>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
            {copy.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-navy-foreground/80 sm:text-lg">
            {copy.heroSubtitle}
          </p>
          <div className="mt-8">
            <Button
              asChild
              size="lg"
              className="rounded-full bg-sky px-7 font-extrabold text-sky-foreground hover:bg-sky/85"
            >
              <Link to="/" hash="search">
                {copy.heroCta}
                <ArrowRight className="ml-2 size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-14 sm:px-6">
        <section>
          <h2 className="mb-6 text-2xl font-semibold sm:text-3xl">{copy.howTitle}</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {copy.steps.map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-border bg-card p-6 shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold tracking-widest text-ring">
                    {item.step}
                  </span>
                  <Plane className="size-4 text-ring" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-xl font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-semibold sm:text-3xl">{copy.districtsTitle}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{copy.districtsIntro}</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {copy.districts.map((district) => (
              <article
                key={district.name}
                className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
                  <img
                    src={district.image}
                    alt={district.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2">
                    <MapPin className="size-4 shrink-0 text-ring" aria-hidden="true" />
                    <h3 className="text-lg font-semibold">{district.name}</h3>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{district.description}</p>
                  <p className="mt-4 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    {copy.attractionsLabel}
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs font-medium">
                    {district.attractions.map((spot) => (
                      <li key={spot}>• {spot}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold sm:text-3xl">{copy.offersTitle}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{copy.offersIntro}</p>
            </div>
            <Sparkles className="size-5 text-ring" aria-hidden="true" />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-3">
            {copy.offers.map((offer) => (
              <article
                key={offer.title}
                className="flex w-72 shrink-0 flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-soft"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <OfferIcon category={offer.category} />
                      <span className="text-xs font-bold text-muted-foreground">
                        {offer.category}
                      </span>
                    </div>
                    <Badge className="rounded-full bg-sky font-extrabold text-sky-foreground">
                      {offer.discount}
                    </Badge>
                  </div>
                  <h3 className="mt-4 text-base font-semibold">{offer.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{offer.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
