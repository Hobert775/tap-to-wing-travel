# Tap To Wing Travel

Build a modern Portugal based airline booking website called "TAPSKY Airlines".

PAGES & FEATURES:
1. Homepage — hero image with a flight search form (from, to, departure/return dates, passengers, one-way or round-trip), a "Deals" section with destination cards showing image, city name, and starting price, and a simple footer.

2. Search results page — after searching, show a list of flight cards: departure/arrival times, duration, number of stops, airline, and price. Add filters for stops, price range, and departure time, plus sort by price or duration.

3. Booking flow — selecting a flight opens a passenger details form (name, email, phone) with validation, then a booking summary page with a "Confirm Booking" button. Store bookings in Supabase and show a confirmation with a generated booking reference code.

4. Manage booking page — let users enter their booking reference + last name to view or cancel their booking, reading from Supabase.

5. Static pages — Baggage Policy, FAQ, and Contact pages with simple, well-formatted content.

DESIGN:
- Clean, premium look: deep navy header, sky blue accents, white background
- Fully responsive, mobile-friendly
- Rounded cards, soft shadows, smooth hover effects
- Use Unsplash images for hero and destinations

DATA:
Create a Supabase table for flights with real time data: 20 flights across all destinations (France, London, Tokyo, Australia , Dubai, China etc.), including price, duration, stops, and times. Generate the data with realistic values.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://tap-to-wing-travel.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3e49fe2f-ff2a-4a0e-8c74-174ef32092eb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
