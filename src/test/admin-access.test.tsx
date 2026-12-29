import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ProtectedRoute } from "@/components/protected-route";

const fake = vi.hoisted(() => ({
  session: null as null | { user: { id: string; email: string } },
  role: "customer",
  navigate: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: fake.session } }) },
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: { role: fake.role }, error: null }) }),
      }),
    }),
  },
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => fake.navigate }));
vi.mock("sonner", () => ({ toast: { error: fake.toastError } }));

const signedIn = { user: { id: "u1", email: "someone@example.com" } };

function openAdmin() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ProtectedRoute adminOnly from="/admin">
        {() => <h1>Dashboard</h1>}
      </ProtectedRoute>
    </QueryClientProvider>,
  );
}

async function expectSentHome() {
  await waitFor(() => expect(fake.navigate).toHaveBeenCalledWith({ to: "/", replace: true }));
  expect(fake.toastError).toHaveBeenCalledWith("Access denied", expect.anything());
  expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
}

describe("Who can view /admin", () => {
  beforeEach(() => {
    fake.session = null;
    fake.role = "customer";
    fake.navigate.mockReset();
    fake.toastError.mockReset();
  });
  afterEach(cleanup);

  it("sends a logged-out visitor to the homepage", async () => {
    openAdmin();
    await expectSentHome();
  });

  it("sends a signed-in customer to the homepage", async () => {
    fake.session = signedIn;
    openAdmin();
    await expectSentHome();
  });

  it("shows the dashboard to an admin", async () => {
    fake.session = signedIn;
    fake.role = "admin";
    openAdmin();
    expect(await screen.findByText("Dashboard")).toBeInTheDocument();
    expect(fake.navigate).not.toHaveBeenCalled();
  });
});
