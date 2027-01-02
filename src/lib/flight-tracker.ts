import { localNow, type Flight } from "./booking-rules";
import type { Lang } from "./i18n/lang";

export type FlightStatus = "scheduled" | "boarding" | "in_flight" | "landed";

export interface LiveFlightInfo {
  status: FlightStatus;
  progress: number;
  elapsedMinutes: number;
  remainingMinutes: number;
  terminal: string;
  gate: string;
  altitudeFt: number | null;
  speedKmh: number | null;
  baggageBelt: string | null;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

function hashCode(input: string): number {
  let h = 2166136261;
  for (const ch of input) {
    h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  }
  return h;
}

/** Computes live flight status and progress using the origin airport's local wall-clock time. */
export function getLiveFlightInfo(flight: Flight, now: Date = new Date()): LiveFlightInfo {
  const localTime = localNow(flight.originTimeZone, now).slice(11, 16);
  const currentMin = toMinutes(localTime);
  const depMin = toMinutes(flight.departureTime);
  const dur = Math.max(30, flight.durationMinutes);
  const arrMin = depMin + dur;

  const seed = hashCode(`${flight.flightNumber}|${flight.originCode}|${flight.destinationCode}`);
  const terminal = `T${(seed % 2) + 1}`;
  const gateLetter = ["A", "B", "C"][seed % 3] ?? "A";
  const gate = `${gateLetter}${10 + (seed % 18)}`;
  const belt = `${1 + (seed % 8)}`;

  // Handle flights whose local arrival wraps past midnight.
  let sinceDep = currentMin - depMin;
  if (sinceDep < -720) sinceDep += 1440;

  if (sinceDep < -45) {
    return {
      status: "scheduled",
      progress: 0,
      elapsedMinutes: 0,
      remainingMinutes: dur,
      terminal,
      gate,
      altitudeFt: null,
      speedKmh: null,
      baggageBelt: null,
    };
  }

  if (sinceDep < 0) {
    return {
      status: "boarding",
      progress: 0,
      elapsedMinutes: 0,
      remainingMinutes: dur,
      terminal,
      gate,
      altitudeFt: null,
      speedKmh: null,
      baggageBelt: null,
    };
  }

  if (sinceDep < dur && currentMin < arrMin + 1440) {
    const progress = Math.max(4, Math.min(96, Math.round((sinceDep / dur) * 100)));
    const cruiseAlt = 33000 + ((seed % 6) * 1000);
    const altitudeFt =
      progress < 15
        ? Math.round((progress / 15) * cruiseAlt)
        : progress > 85
          ? Math.round(((100 - progress) / 15) * cruiseAlt)
          : cruiseAlt;
    const speedKmh = 790 + (seed % 90);

    return {
      status: "in_flight",
      progress,
      elapsedMinutes: sinceDep,
      remainingMinutes: Math.max(1, dur - sinceDep),
      terminal,
      gate,
      altitudeFt,
      speedKmh,
      baggageBelt: null,
    };
  }

  return {
    status: "landed",
    progress: 100,
    elapsedMinutes: dur,
    remainingMinutes: 0,
    terminal,
    gate,
    altitudeFt: null,
    speedKmh: null,
    baggageBelt: belt,
  };
}

export function statusLabel(status: FlightStatus, lang: Lang): string {
  if (lang === "pt") {
    switch (status) {
      case "scheduled":
        return "Programado";
      case "boarding":
        return "Embarque";
      case "in_flight":
        return "Em voo";
      case "landed":
        return "Aterrado";
    }
  }
  switch (status) {
    case "scheduled":
      return "Scheduled";
    case "boarding":
      return "Boarding";
    case "in_flight":
      return "In flight";
    case "landed":
      return "Landed";
  }
}
