import type { Tables } from "@/integrations/supabase/types";

import type { Flight } from "./booking-rules";

export function toFlight(row: Tables<"flights">): Flight {
  return {
    id: row.id,
    flightNumber: row.flight_number,
    airline: row.airline,
    originCode: row.origin_code,
    originCity: row.origin_city,
    originTimeZone: row.origin_time_zone,
    destinationCode: row.destination_code,
    destinationCity: row.destination_city,
    departureTime: row.departure_time.slice(0, 5),
    arrivalTime: row.arrival_time.slice(0, 5),
    arrivalDayOffset: row.arrival_day_offset,
    durationMinutes: row.duration_minutes,
    stops: row.stops,
    stopCities: row.stop_cities,
    price: row.price_eur,
    aircraft: row.aircraft,
    departureDate: row.departure_date,
    totalSeats: row.total_seats,
  };
}
