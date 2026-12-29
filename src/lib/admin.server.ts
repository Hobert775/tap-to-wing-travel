import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

import { getRequestHeader, useSession } from "@tanstack/react-start/server";

import { supabaseAdmin } from "@/integrations/supabase/client.server";

import { toFlight } from "./flights.server";

interface AdminSession {
  adminId?: string;
  version?: number;
}

function sessionConfig() {
  const password = process.env["SESSION_SECRET"];
  if (!password) throw new Error("Admin sign-in is not set up.");
  return {
    password,
    name: "tapsky-admin",
    maxAge: 60 * 60 * 8,
    cookie: {
      sameSite: "none" as const, // the preview runs inside a frame
      secure: true,
      httpOnly: true,
      partitioned: true,
      path: "/",
    },
  };
}

function openSession() {
  // A server utility, not a React hook, despite its name.
  return useSession<AdminSession>(sessionConfig());
}

export async function currentAdmin() {
  const session = await openSession();
  const { adminId, version } = session.data;
  if (!adminId) return null;
  const { data } = await supabaseAdmin
    .from("admins")
    .select("id, email, name, session_version")
    .eq("id", adminId)
    .maybeSingle();
  return data && data.session_version === version ? { email: data.email, name: data.name } : null;
}

/** Every admin read and write starts here. */
export async function requireAdmin() {
  const admin = await currentAdmin();
  if (!admin) throw new Error("Please sign in again.");
  return admin;
}

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await deriveKey(password, salt)).toString("hex")}`;
}

async function matchesHash(password: string, stored: string): Promise<boolean> {
  const [salt = "", hash = ""] = stored.split(":");
  const expected = Buffer.from(hash, "hex");
  const actual = await deriveKey(password, Buffer.from(salt, "hex"));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

const sha256 = (value: string) => createHash("sha256").update(value).digest();

async function takeAttempt(key: string, limit: number, window: string) {
  const { data, error } = await supabaseAdmin.rpc("take_sign_in_attempt", {
    _key: key,
    _limit: limit,
    _window: window,
  });
  return !error && data === true;
}

export async function signInAdmin(
  email: string,
  password: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const fail = (error: string) => ({ ok: false as const, error });
  const wrong = "That email and password don't match.";

  const { data: admin, error } = await supabaseAdmin
    .from("admins")
    .select("*")
    .eq("email", email)
    .maybeSingle();
  if (error) {
    console.error(error);
    return fail("Sign-in is unavailable. Please try again.");
  }

  const id = admin?.id ?? email;
  const address = getRequestHeader("cf-connecting-ip") ?? "none";
  const keys = [`person:${id}:${address}`, `person:${id}`] as const;
  if (
    !(await takeAttempt(keys[0], 5, "15 minutes")) ||
    !(await takeAttempt(keys[1], 50, "1 hour"))
  ) {
    return fail("Too many attempts. Please wait 15 minutes and try again.");
  }
  if (!admin) return fail(wrong);

  if (admin.password_hash) {
    if (!(await matchesHash(password, admin.password_hash))) return fail(wrong);
  } else {
    // First sign-in: check against the private secret once, then keep only a salted hash.
    const initial = process.env["ADMIN_PASSWORD"];
    if (!initial || initial.length < 12) {
      return fail("The admin password hasn't been set up yet (at least 12 characters).");
    }
    if (!timingSafeEqual(sha256(password), sha256(initial))) return fail(wrong);
    const { error: saveError } = await supabaseAdmin
      .from("admins")
      .update({ password_hash: await hashPassword(initial) })
      .eq("id", admin.id);
    if (saveError) {
      console.error(saveError);
      return fail("Sign-in is unavailable. Please try again.");
    }
  }

  await supabaseAdmin.from("sign_in_attempts").delete().in("key", [...keys]);
  const session = await openSession();
  await session.update({ adminId: admin.id, version: admin.session_version });
  return { ok: true };
}

export async function signOutAdmin() {
  const session = await openSession();
  await session.clear();
}

type Page<T> = PromiseLike<{ data: T[] | null; error: unknown }>;

/** The database returns a limited number of rows per request, so read until none are left. */
async function fetchAll<T>(page: (from: number, to: number) => Page<T>): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await page(rows.length, rows.length + 999);
    if (error || !data) {
      console.error(error);
      throw new Error("We couldn't load the dashboard. Please try again.");
    }
    if (!data.length) return rows;
    rows.push(...data);
  }
}

export async function loadDashboard() {
  const [flightRows, bookingRows] = await Promise.all([
    fetchAll((from, to) =>
      supabaseAdmin.from("flights").select("*").order("flight_number").range(from, to),
    ),
    fetchAll((from, to) =>
      supabaseAdmin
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
      .map((row) => ({ ...toFlight(row), createdAt: row.created_at })),
    bookings: bookingRows.map((row) => {
      const outbound = byId.get(row.outbound_flight_id);
      return {
        id: row.id,
        reference: row.reference,
        name: `${row.first_name} ${row.last_name}`,
        email: row.email,
        originCode: outbound?.origin_code ?? "",
        destinationCode: outbound?.destination_code ?? "",
        departureDate: row.departure_date,
        returnDate: row.return_date,
        passengers: row.passengers,
        outboundSeats: row.outbound_seats,
        returnSeats: row.return_seats,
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
export type AdminBooking = Dashboard["bookings"][number];
export type AdminFlight = Dashboard["flights"][number];
