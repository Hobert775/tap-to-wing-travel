import { describe, expect, it } from "vitest";

import {
  filterAndSort,
  generateReference,
  normalizeName,
  quoteBooking,
  type Flight,
} from "@/lib/booking-rules";
import { isRoute } from "@/lib/airports";
import { checkSeats, seatsFee } from "@/lib/seats";

const flight = (over: Partial<Flight>): Flight => ({
  id: "a",
  flightNumber: "TS101",
  airline: "TAPSKY Airlines",
  originCode: "LIS",
  originCity: "Lisbon",
  originTimeZone: "Europe/Lisbon",
  destinationCode: "CDG",
  destinationCity: "Paris",
  departureTime: "10:00",
  arrivalTime: "13:30",
  arrivalDayOffset: 0,
  durationMinutes: 150,
  stops: 0,
  stopCities: null,
  price: 100,
  aircraft: "A321",
  departureDate: null,
  totalSeats: 180,
  ...over,
});

const out = flight({});
const back = flight({ originCode: "CDG", destinationCode: "LIS", departureTime: "09:00", price: 80 });
const now = new Date("2027-01-01T12:00:00Z");

describe("booking price and dates", () => {
  it("charges both flights for every passenger", () => {
    const quote = quoteBooking({
      outbound: out,
      inbound: back,
      departureDate: "2027-01-10",
      returnDate: "2027-01-17",
      passengers: 3,
      now,
    });
    expect(quote).toEqual({ ok: true, total: 540 });
  });

  it("refuses a return that leaves before the outbound lands", () => {
    const quote = quoteBooking({
      outbound: out,
      inbound: back,
      departureDate: "2027-01-10",
      returnDate: "2027-01-10",
      passengers: 1,
      now,
    });
    expect(quote.ok).toBe(false);
  });

  it("refuses a flight that has already departed", () => {
    const quote = quoteBooking({
      outbound: out,
      inbound: null,
      departureDate: "2027-01-01",
      returnDate: null,
      passengers: 1,
      now,
    });
    expect(quote.ok).toBe(false);
  });
});

describe("search results", () => {
  const cheapSlow = flight({ id: "slow", price: 50, durationMinutes: 400, stops: 1 });
  const dearFast = flight({ id: "fast", price: 200, departureTime: "19:00" });

  it("sorts by price or by duration", () => {
    const none = { stops: [], times: [] };
    expect(filterAndSort([dearFast, cheapSlow], none, "price").map((f) => f.id)).toEqual([
      "slow",
      "fast",
    ]);
    expect(filterAndSort([cheapSlow, dearFast], none, "duration").map((f) => f.id)).toEqual([
      "fast",
      "slow",
    ]);
  });

  it("filters by stops, price and departure time", () => {
    const all = [cheapSlow, dearFast];
    expect(filterAndSort(all, { stops: [0], times: [] }, "price")).toEqual([dearFast]);
    expect(filterAndSort(all, { stops: [], times: [], maxPrice: 60 }, "price")).toEqual([cheapSlow]);
    expect(filterAndSort(all, { stops: [], times: ["evening"] }, "price")).toEqual([dearFast]);
  });
});

describe("managing a booking", () => {
  it("matches last names regardless of capitals and accents", () => {
    expect(normalizeName("  GONCALVES ")).toBe(normalizeName("Gonçalves"));
  });

  it("generates a TS reference code", () => {
    expect(generateReference()).toMatch(/^TS[A-HJ-NP-Z2-9]{6}$/);
  });
});

describe("seat selection", () => {
  it("keeps Economy free, adds 25 for exit rows 10 and 20 and 150 for rows 1 to 5", () => {
    expect(seatsFee(["6A", "11C", "30F"])).toBe(0);
    expect(seatsFee(["10A", "20F"])).toBe(50);
    expect(seatsFee(["1A", "5F"])).toBe(300);
  });

  it("requires exactly one free seat per passenger", () => {
    const occupied = new Set(["12B"]);
    expect(checkSeats(["12A"], 2, occupied)).not.toBeNull();
    expect(checkSeats(["12A", "12C", "12D"], 2, occupied)).not.toBeNull();
    expect(checkSeats(["12A", "12B"], 2, occupied)).not.toBeNull();
    expect(checkSeats(["12A", "12C"], 2, occupied)).toBeNull();
  });
});

describe("routes", () => {
  it("allows flying between any two different airports in the world", () => {
    expect(isRoute("NBO", "GRU")).toBe(true);
    expect(isRoute("OPO", "LIS")).toBe(true);
    expect(isRoute("LIS", "LIS")).toBe(false);
  });
});
