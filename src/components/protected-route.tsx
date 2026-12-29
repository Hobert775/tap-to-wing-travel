import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { accountQuery, type Account } from "@/lib/account";

const Checking = () => (
  <p role="status" className="p-16 text-center text-muted-foreground">
    Checking access…
  </p>
);

function Redirect({ adminOnly, from }: { adminOnly: boolean; from: string }) {
  const navigate = useNavigate();
  useEffect(() => {
    if (adminOnly) {
      toast.error("Access denied", { id: "access-denied" });
      void navigate({ to: "/", replace: true });
    } else {
      void navigate({ to: "/auth", search: { redirect: from }, replace: true });
    }
  }, [adminOnly, from, navigate]);
  return <Checking />;
}

/**
 * Shows its content only to the right visitor. Use it on routes with `ssr: false`, so the
 * server never renders what is inside. The database rules protect the data itself.
 */
export function ProtectedRoute({
  adminOnly = false,
  from,
  children,
}: {
  adminOnly?: boolean;
  /** Where to come back to after signing in. */
  from: string;
  children: (account: Account) => ReactNode;
}) {
  const { data, isPending, isFetching, isError, refetch } = useQuery({
    ...accountQuery,
    refetchOnMount: "always",
  });
  const allowed = !!data && (!adminOnly || data.isAdmin);

  if (isError && !data) {
    return (
      <div className="p-16 text-center">
        <p className="font-semibold">We couldn't check your access.</p>
        <Button className="mt-4" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  // An old "no" is not trusted while a fresh answer is on its way.
  if (isPending || (!allowed && isFetching)) return <Checking />;
  if (!allowed) return <Redirect adminOnly={adminOnly} from={from} />;
  return children(data);
}
