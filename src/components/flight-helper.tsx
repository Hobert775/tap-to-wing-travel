import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, MessageCircleQuestion, Send, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { askFlightHelper } from "@/lib/assistant.functions";
import type { HelperResponse } from "@/lib/assistant.server";
import { useI18n } from "@/lib/i18n";

interface Exchange {
  question: string;
  response?: HelperResponse;
  error?: string;
}

const COPY = {
  en: {
    title: "Fare & baggage helper",
    subtitle: "Ask about cabin bags, checked bag fees, seat prices, or booking rules.",
    placeholder: "e.g. How much is a checked bag to Paris?",
    ask: "Ask",
    asking: "Checking policies…",
    quickLabel: "Quick questions",
    quick: [
      "What is the cabin bag size and weight?",
      "How much does a checked bag cost?",
      "What are the seat selection fees?",
      "Can I bring sports gear?",
    ],
    sendToContact: "Pass enquiry to contact form",
    recommendedContact: "This needs our team — pass it to the contact form",
    defaultSubject: "Fare or baggage enquiry",
    errorFallback: "We couldn't reach the helper right now. You can still send your enquiry to our contact form.",
  },
  pt: {
    title: "Ajuda de tarifas e bagagem",
    subtitle: "Pergunte sobre bagagem de cabine, taxas de porão, lugares ou regras de reserva.",
    placeholder: "ex.: Quanto custa uma mala de porão para Paris?",
    ask: "Perguntar",
    asking: "A consultar políticas…",
    quickLabel: "Perguntas rápidas",
    quick: [
      "Qual é o tamanho e peso da bagagem de cabine?",
      "Quanto custa a bagagem de porão?",
      "Quais são os preços dos lugares?",
      "Posso levar material desportivo?",
    ],
    sendToContact: "Enviar pedido para o formulário de contacto",
    recommendedContact: "Isto precisa da nossa equipa — enviar para o formulário",
    defaultSubject: "Pedido sobre tarifas ou bagagem",
    errorFallback: "Não foi possível contactar o assistente agora. Pode enviar o seu pedido pelo formulário de contacto.",
  },
} as const;

export function FlightHelper({ routeContext }: { routeContext?: string }) {
  const { lang } = useI18n();
  const navigate = useNavigate();
  const copy = COPY[lang];
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<Exchange[]>([]);

  const mutation = useMutation({
    mutationFn: (q: string) =>
      askFlightHelper({
        data: {
          question: q,
          lang,
          ...(routeContext ? { routeContext } : {}),
        },
      }),
    onSuccess: (response, q) => {
      setHistory((prev) => [...prev, { question: q, response }]);
      setQuestion("");
    },
    onError: (_err, q) => {
      setHistory((prev) => [...prev, { question: q, error: copy.errorFallback }]);
    },
  });

  function submitQuestion(q: string) {
    const trimmed = q.trim();
    if (trimmed.length < 2 || mutation.isPending) return;
    mutation.mutate(trimmed);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submitQuestion(question);
  }

  function passToContact(exchange?: Exchange) {
    const last = exchange ?? history[history.length - 1];
    const subject = last?.response?.suggestedSubject || copy.defaultSubject;
    const baseMessage = last?.response?.suggestedMessage || last?.question || question.trim();
    const message = routeContext && baseMessage
      ? `${baseMessage}\n\n(${routeContext})`
      : baseMessage || routeContext || "";

    void navigate({
      to: "/contact",
      search: {
        subject,
        message,
      },
    });
  }

  return (
    <section
      aria-label={copy.title}
      className="rounded-3xl border border-border bg-card p-5 shadow-soft"
    >
      <div className="flex items-start gap-2.5">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sky-soft text-ring">
          <MessageCircleQuestion className="size-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base font-semibold leading-snug">{copy.title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{copy.subtitle}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5" aria-label={copy.quickLabel}>
        {copy.quick.map((item) => (
          <button
            key={item}
            type="button"
            disabled={mutation.isPending}
            onClick={() => submitQuestion(item)}
            className="rounded-full border border-border bg-background px-2.5 py-1 text-left text-xs font-medium text-foreground transition-colors hover:border-ring hover:bg-sky-soft disabled:opacity-50"
          >
            {item}
          </button>
        ))}
      </div>

      {history.length > 0 ? (
        <div className="mt-4 space-y-3">
          {history.map((item, idx) => (
            <div key={`${idx}-${item.question}`} className="space-y-2 rounded-2xl bg-muted/50 p-3 text-xs">
              <p className="font-semibold text-foreground">{item.question}</p>
              {item.response ? (
                <>
                  <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                    {item.response.answer}
                  </p>
                  <Button
                    type="button"
                    variant={item.response.suggestContact ? "default" : "outline"}
                    size="sm"
                    className="h-auto w-full justify-between rounded-xl px-3 py-2 text-left text-xs whitespace-normal"
                    onClick={() => passToContact(item)}
                  >
                    <span>
                      {item.response.suggestContact ? copy.recommendedContact : copy.sendToContact}
                    </span>
                    <ArrowRight className="ml-2 size-3.5 shrink-0" aria-hidden="true" />
                  </Button>
                </>
              ) : item.error ? (
                <>
                  <p className="leading-relaxed text-destructive">{item.error}</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-auto w-full justify-between rounded-xl px-3 py-2 text-left text-xs whitespace-normal"
                    onClick={() => passToContact(item)}
                  >
                    <span>{copy.sendToContact}</span>
                    <ArrowRight className="ml-2 size-3.5 shrink-0" aria-hidden="true" />
                  </Button>
                </>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">
        <Textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={copy.placeholder}
          rows={2}
          maxLength={600}
          aria-label={copy.title}
          className="min-h-[4.25rem] resize-none rounded-2xl text-sm"
        />
        <div className="flex items-center justify-between gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => passToContact()}
          >
            <Sparkles className="mr-1 size-3.5" aria-hidden="true" />
            {copy.sendToContact}
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={mutation.isPending || question.trim().length < 2}
            className="rounded-full px-4"
          >
            <Send className="mr-1.5 size-3.5" aria-hidden="true" />
            {mutation.isPending ? copy.asking : copy.ask}
          </Button>
        </div>
      </form>
    </section>
  );
}
