import { describe, expect, it } from "vitest";

import { arrivalFor, computeStats } from "@/lib/admin-rules";
import { seatsBeyond } from "@/lib/seats";

describe("dashboard figures", () => {
  const booking = (createdAt: string, total: number, status = "confirmed") => ({
    createdAt,
    total,
    status,
  });

  it("adds up booking prices without cancelled ones and compares with last week", () => {
    const stats = computeStats(
      [
        booking("2027-01-20T10:00:00Z", 100),
        booking("2027-01-18T10:00:00Z", 500, "cancelled"),
        booking("2027-01-13T10:00:00Z", 40),
      ],
      [],
      new Date("2027-01-20T12:00:00Z"),
    );
    expect(stats.bookings).toEqual({ value: 3, change: 1 });
    expect(stats.revenue).toEqual({ value: 140, change: 60 });
    expect(stats.today).toEqual({ value: 1, change: 0 });
  });
});

describe("added flights", () => {
  it("works out local arrival across time zones", () => {
    expect(arrivalFor("2027-01-10", "06:40", 150, "Europe/Lisbon", "Europe/Paris")).toEqual({
      time: "10:10",
      dayOffset: 0,
    });
    expect(arrivalFor("2027-01-10", "22:00", 840, "Europe/Lisbon", "Asia/Tokyo")).toEqual({
      time: "21:00",
      dayOffset: 1,
    });
  });

  it("only has as many seats as the total set for the flight", () => {
    expect(seatsBeyond(180)).toEqual([]);
    expect(seatsBeyond(174)).toEqual(["30A", "30B", "30C", "30D", "30E", "30F"]);
  });
});
