import { formatDate, formatDuration, formatPrice, stopsLabel, type Flight } from "./booking-rules";
import type { Lang } from "./i18n/lang";
import { cityName } from "./i18n/places";
import { STOPOVER_HUB, nightsLabel, stopoverHubLabel } from "./stopover";

const RESEND_API_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "TAPSKY Airlines <onboarding@resend.dev>";

export interface EmailSendResult {
  sent: boolean;
  reason?: "not_configured" | "provider_error";
}

async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<EmailSendResult> {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) {
    console.info("[email] RESEND_API_KEY not set; skipping email delivery:", {
      to: input.to,
      subject: input.subject,
    });
    return { sent: false, reason: "not_configured" };
  }

  const from = process.env["EMAIL_FROM"] || DEFAULT_FROM;
  try {
    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("[email] Provider error:", response.status, detail);
      return { sent: false, reason: "provider_error" };
    }
    return { sent: true };
  } catch (error) {
    console.error("[email] Delivery failed:", error);
    return { sent: false, reason: "provider_error" };
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

type EmailFlightSummary = Pick<
  Flight,
  | "flightNumber"
  | "airline"
  | "aircraft"
  | "originCode"
  | "originCity"
  | "destinationCode"
  | "destinationCity"
  | "departureTime"
  | "arrivalTime"
  | "arrivalDayOffset"
  | "durationMinutes"
  | "stops"
  | "stopCities"
>;

function flightSummaryLines(
  label: string,
  flight: EmailFlightSummary,
  date: string,
  seats: string[],
  lang: Lang,
): { heading: string; route: string; meta: string; seatsLine: string | null } {
  const fromCity = cityName(flight.originCity, lang);
  const toCity = cityName(flight.destinationCity, lang);
  const arrivalOffset =
    flight.arrivalDayOffset !== 0
      ? ` (${flight.arrivalDayOffset > 0 ? "+" : "−"}${Math.abs(flight.arrivalDayOffset)})`
      : "";
  const heading = `${label}: ${fromCity} (${flight.originCode}) → ${toCity} (${flight.destinationCode})`;
  const route = `${formatDate(date, lang)} · ${flight.departureTime}–${flight.arrivalTime}${arrivalOffset}`;
  const meta = `${flight.airline} ${flight.flightNumber} · ${flight.aircraft} · ${formatDuration(flight.durationMinutes)} · ${stopsLabel(flight, lang)}`;
  const seatsLine = seats.length
    ? lang === "pt"
      ? `Lugares: ${seats.join(", ")}`
      : `Seats: ${seats.join(", ")}`
    : null;
  return { heading, route, meta, seatsLine };
}

export interface BookingEmailPayload {
  kind: "confirmed" | "cancelled";
  lang: Lang;
  reference: string;
  firstName: string;
  lastName: string;
  email: string;
  passengers: number;
  departureDate: string;
  returnDate: string | null;
  outboundSeats: string[];
  returnSeats: string[];
  total: number;
  stopoverNights?: number | undefined;
  outbound: EmailFlightSummary;
  inbound: EmailFlightSummary | null;
}

export async function sendBookingStatusEmail(
  payload: BookingEmailPayload,
): Promise<EmailSendResult> {
  const pt = payload.lang === "pt";
  const fullName = `${payload.firstName} ${payload.lastName}`.trim();
  const outboundBlock = flightSummaryLines(
    pt ? "Ida" : "Outbound",
    payload.outbound,
    payload.departureDate,
    payload.outboundSeats,
    payload.lang,
  );
  const inboundBlock =
    payload.inbound && payload.returnDate
      ? flightSummaryLines(
          pt ? "Regresso" : "Return",
          payload.inbound,
          payload.returnDate,
          payload.returnSeats,
          payload.lang,
        )
      : null;

  const isConfirmed = payload.kind === "confirmed";
  const subject = isConfirmed
    ? pt
      ? `Confirmação da reserva ${payload.reference} | TAPSKY Airlines`
      : `Booking confirmation ${payload.reference} | TAPSKY Airlines`
    : pt
      ? `Reserva cancelada ${payload.reference} | TAPSKY Airlines`
      : `Booking cancelled ${payload.reference} | TAPSKY Airlines`;

  const heading = isConfirmed
    ? pt
      ? "A sua reserva está confirmada"
      : "Your booking is confirmed"
    : pt
      ? "A sua reserva foi cancelada"
      : "Your booking has been cancelled";

  const intro = isConfirmed
    ? pt
      ? `Olá ${fullName}, guarde o seu código de reserva ${payload.reference}.`
      : `Hello ${fullName}, keep your booking reference ${payload.reference} for your records.`
    : pt
      ? `Olá ${fullName}, confirmamos o cancelamento da reserva ${payload.reference}.`
      : `Hello ${fullName}, this confirms that booking ${payload.reference} has been cancelled.`;

  const hubCity = payload.outbound.stops
    ? stopoverHubLabel(payload.outbound, payload.lang)
    : pt
      ? STOPOVER_HUB.cityPt
      : STOPOVER_HUB.city;

  const stopoverTitle = payload.stopoverNights
    ? pt
      ? `Stopover incluído: ${nightsLabel(payload.stopoverNights, payload.lang)} em ${hubCity}`
      : `Included stopover: ${nightsLabel(payload.stopoverNights, payload.lang)} in ${hubCity}`
    : null;

  const stopoverPerks = payload.stopoverNights
    ? pt
      ? [
          "Stopover gratuito (até 5 noites)",
          "Descontos em hotéis parceiros (até -20%)",
          "Sem aumento na tarifa aérea",
        ]
      : [
          "Free stopover (up to 5 nights)",
          "Discounted hotel partners (up to -20%)",
          "No fare increase",
        ]
    : [];

  const totalLabel = pt ? "Total" : "Total";
  const paxLabel = pt ? "Passageiros" : "Passengers";
  const refLabel = pt ? "Código de reserva" : "Booking reference";
  const totalFormatted = formatPrice(payload.total, payload.lang);

  const textLines = [
    heading,
    "",
    intro,
    `${refLabel}: ${payload.reference}`,
    "",
    outboundBlock.heading,
    outboundBlock.route,
    outboundBlock.meta,
    ...(outboundBlock.seatsLine ? [outboundBlock.seatsLine] : []),
    ...(stopoverTitle ? ["", stopoverTitle, ...stopoverPerks.map((p) => `- ${p}`)] : []),
    ...(inboundBlock
      ? [
          "",
          inboundBlock.heading,
          inboundBlock.route,
          inboundBlock.meta,
          ...(inboundBlock.seatsLine ? [inboundBlock.seatsLine] : []),
        ]
      : []),
    "",
    `${paxLabel}: ${payload.passengers}`,
    `${totalLabel}: ${totalFormatted}`,
  ];

  const renderLegHtml = (leg: ReturnType<typeof flightSummaryLines>) => `
    <div style="margin-bottom:12px">
      <p style="margin:0 0 2px;font-weight:700">${escapeHtml(leg.heading)}</p>
      <p style="margin:0 0 2px;font-size:14px">${escapeHtml(leg.route)}</p>
      <p style="margin:0;font-size:12px;color:#475569">${escapeHtml(leg.meta)}</p>
      ${leg.seatsLine ? `<p style="margin:4px 0 0;font-size:12px;color:#0f172a"><strong>${escapeHtml(leg.seatsLine)}</strong></p>` : ""}
    </div>
  `;

  const stopoverHtml = stopoverTitle
    ? `
      <div style="border:1px solid #bae6fd;border-radius:12px;padding:12px;margin:12px 0;background:#f0f9ff">
        <p style="margin:0 0 6px;font-weight:700">${escapeHtml(stopoverTitle)}</p>
        <ul style="margin:0;padding-left:18px;font-size:12px;color:#334155">
          ${stopoverPerks.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}
        </ul>
      </div>
    `
    : "";

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;color:#0f172a;line-height:1.5">
      <h1 style="font-size:20px;margin-bottom:6px">${escapeHtml(heading)}</h1>
      <p style="margin-top:0;color:#475569">${escapeHtml(intro)}</p>
      <p style="margin:0 0 12px;font-size:13px">${escapeHtml(refLabel)}: <strong style="letter-spacing:0.1em">${escapeHtml(payload.reference)}</strong></p>
      <div style="border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin:16px 0;background:#f8fafc">
        ${renderLegHtml(outboundBlock)}
        ${stopoverHtml}
        ${inboundBlock ? `<div style="border-top:1px dashed #cbd5e1;padding-top:12px;margin-top:12px">${renderLegHtml(inboundBlock)}</div>` : ""}
        <p style="margin:12px 0 0;padding-top:12px;border-top:1px solid #e2e8f0;color:#475569">${escapeHtml(paxLabel)}: ${payload.passengers} · ${escapeHtml(totalLabel)}: <strong style="color:#0f172a">${escapeHtml(totalFormatted)}</strong></p>
      </div>
      <p style="font-size:12px;color:#64748b">TAPSKY Airlines</p>
    </div>
  `.trim();

  return sendEmail({
    to: payload.email,
    subject,
    text: textLines.join("\n"),
    html,
  });
}

export async function sendContactEnquiryEmail(input: {
  name: string;
  email: string;
  reference?: string;
  subject: string;
  message: string;
}): Promise<EmailSendResult> {
  const supportEmail = process.env["SUPPORT_EMAIL"] || "support@tapsky.example";
  const refLine = input.reference ? `Booking reference: ${input.reference}\n` : "";
  const text = `From: ${input.name} <${input.email}>\n${refLine}Subject: ${input.subject}\n\n${input.message}`;
  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;color:#0f172a;line-height:1.5">
      <h2 style="font-size:18px;margin-bottom:8px">${escapeHtml(input.subject)}</h2>
      <p style="margin:0 0 12px;color:#475569">
        <strong>${escapeHtml(input.name)}</strong> (${escapeHtml(input.email)})
        ${input.reference ? `<br/>Reference: <strong>${escapeHtml(input.reference)}</strong>` : ""}
      </p>
      <div style="border:1px solid #e2e8f0;border-radius:12px;padding:14px;white-space:pre-line">${escapeHtml(input.message)}</div>
    </div>
  `.trim();

  return sendEmail({
    to: supportEmail,
    replyTo: input.email,
    subject: `[TAPSKY Contact] ${input.subject}`,
    text,
    html,
  });
}

export async function sendLoyaltyWelcomeEmail(input: {
  lang: Lang;
  firstName: string;
  lastName: string;
  email: string;
  memberId: string;
  homeAirport: string;
}): Promise<EmailSendResult> {
  const pt = input.lang === "pt";
  const fullName = `${input.firstName} ${input.lastName}`.trim();
  const subject = pt
    ? `Bem-vindo ao TAPSKY Miles (${input.memberId})`
    : `Welcome to TAPSKY Miles (${input.memberId})`;
  const heading = pt ? "Bem-vindo ao TAPSKY Miles" : "Welcome to TAPSKY Miles";
  const body = pt
    ? `Olá ${fullName}, a sua inscrição gratuita está concluída. O seu número de membro é ${input.memberId} (aeroporto base: ${input.homeAirport}) e recebeu 1.000 milhas de boas-vindas.`
    : `Hello ${fullName}, your free membership is active. Your member number is ${input.memberId} (home base: ${input.homeAirport}) and you've earned 1,000 welcome miles.`;

  return sendEmail({
    to: input.email,
    subject,
    text: `${heading}\n\n${body}`,
    html: `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;color:#0f172a;line-height:1.5"><h1 style="font-size:20px">${escapeHtml(heading)}</h1><p>${escapeHtml(body)}</p></div>`,
  });
}
