import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { fetchAll } from "./fetch-all";
import { toFlight } from "./flight-row";

/** `db` is the signed-in admin's own connection, so the database rules decide what it reads. */
export async function loadDashboard(db: SupabaseClient<Database>) {
  const [flightRows, bookingRows] = await Promise.all([
    fetchAll((from, to) => db.from("flights").select("*").order("flight_number").range(from, to)),
    fetchAll((from, to) =>
      db
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, to),
    ),
  ]);

  const byId = new Map(flightRows.map((row) => [row.id, row]));

  return {
    flights: flightRows
      .filter((row) => row.active)
      .map((row) => ({ ...toFlight(row), createdAt: row.created_at, auto: row.auto })),
    bookings: bookingRows.map((row) => {
      const outbound = byId.get(row.outbound_flight_id);
      return {
        id: row.id,
        reference: row.reference,
        name: `${row.first_name} ${row.last_name}`,
        email: row.email,
        originCode: outbound?.origin_code ?? "",
        destinationCode: outbound?.destination_code ?? "",
        returnDate: row.return_date,
        total: row.total_price_eur,
        status: row.status,
        refundProcessed: row.refund_processed,
        createdAt: row.created_at,
        cancelledAt: row.cancelled_at,
      };
    }),
  };
}

export type Dashboard = Awaited<ReturnType<typeof loadDashboard>>;
export type AdminFlight = Dashboard["flights"][number];
