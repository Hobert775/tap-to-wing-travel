import type { Lang } from "./i18n/lang";
import { buildHelperSystemPrompt } from "./policies";

const LOVABLE_GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const DEFAULT_MODEL = "google/gemini-2.5-flash";

export interface HelperRequest {
  question: string;
  lang: Lang;
  routeContext?: string | undefined;
}

export interface HelperResponse {
  answer: string;
  suggestContact: boolean;
  suggestedSubject?: string;
  suggestedMessage?: string;
}

function parseHelperJson(raw: string, fallbackQuestion: string, lang: Lang): HelperResponse {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");

  try {
    const parsed = JSON.parse(cleaned) as Partial<HelperResponse>;
    if (typeof parsed.answer === "string" && parsed.answer.trim()) {
      return {
        answer: parsed.answer.trim(),
        suggestContact: Boolean(parsed.suggestContact),
        ...(typeof parsed.suggestedSubject === "string" && parsed.suggestedSubject.trim()
          ? { suggestedSubject: parsed.suggestedSubject.trim() }
          : {}),
        ...(typeof parsed.suggestedMessage === "string" && parsed.suggestedMessage.trim()
          ? { suggestedMessage: parsed.suggestedMessage.trim() }
          : {}),
      };
    }
  } catch {
    // Fall back to plain text response when the model does not return strict JSON.
  }

  return {
    answer: raw.trim(),
    suggestContact: false,
    suggestedSubject:
      lang === "pt" ? "Questão sobre tarifas ou bagagem" : "Fare or baggage enquiry",
    suggestedMessage: fallbackQuestion,
  };
}

export async function askPolicyHelper(input: HelperRequest): Promise<HelperResponse> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) {
    throw new Error("AI Gateway is not configured.");
  }

  const response = await fetch(LOVABLE_GATEWAY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      temperature: 0.2,
      messages: [
        { role: "system", content: buildHelperSystemPrompt(input.lang, input.routeContext) },
        { role: "user", content: input.question },
      ],
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("AI Gateway error:", response.status, detail);
    throw new Error("We couldn't reach the flight helper right now. Please try again.");
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("We couldn't get an answer right now. Please try again.");
  }

  return parseHelperJson(content, input.question, input.lang);
}
