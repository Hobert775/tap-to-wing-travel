<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture

- The database enforces access (row security, column grants, triggers); app code uses the publishable key or the signed-in user's token, never the service role. Why: anyone can call the data API directly.
- Booking prices, seat rules and allowed status changes live in database triggers, and the `booked_seats` primary key blocks double booking. Why: browser values cannot be trusted and two travellers can confirm at once. Keep `src/lib/booking-rules.ts` and `seats.ts` in step with them.
- Guests reach existing bookings only through `lookup_booking` and `cancel_booking` (reference plus last name, never another account's). Why: they have no identity for row rules to check.
- Roles are `profiles.role`, changeable only by admins and read through `is_admin()`. Why: the owner asked for a role column on profiles, so grants and a trigger block self-promotion.
- Signed-in pages use `ssr: false` with `ProtectedRoute`; admin server functions use the `requireAdmin` middleware. Why: the session lives in the browser.
- Airports are rows in `airports` (OurAirports data, loaded with `scripts/build-airports.cjs`), searched with `search_airports`; `airports.ts` lists only home bases and featured deals. Why: there are about 9,000, too many for app code or a migration.
- A route with no daily timetable gets estimated flights from `ensure_route_flights`; daily flights are withdrawn (`active = false`), never deleted. Why: travellers may book any two airports, and a deleted route would be created again.
- Customer pages use `src/lib/i18n` for text and formatting, with a request-read language cookie and Portugal’s Portuguese; keep airport names in `places.ts` aligned with database search aliases. Why: one language choice must follow the traveller through booking and accounts without a hydration mismatch.
