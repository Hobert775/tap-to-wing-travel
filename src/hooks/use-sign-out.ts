import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";

export function useSignOut() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return async () => {
    // Leave signed-in pages first, so their guard doesn't report a denial.
    await navigate({ to: "/", replace: true });
    await queryClient.cancelQueries();
    const { error } = await supabase.auth.signOut();
    if (error) toast.error("We couldn't sign you out. Please try again.");
  };
}
