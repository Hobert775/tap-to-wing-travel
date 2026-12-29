import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useHydrated } from "@tanstack/react-router";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { accountQuery } from "@/lib/account";
import { getT, useI18n } from "@/lib/i18n";
import { newPasswordSchema } from "@/lib/schemas";

export const Route = createFileRoute("/reset-password")({
  head: () => {
    const t = getT();
    const title = `${t("Choose a new password")} | TAPSKY Airlines`;
    const description = t("Set a new password for your TAPSKY account.");
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  // The emailed link signs the visitor in; without that there is nothing to change.
  const { data: account, isPending } = useQuery(accountQuery);
  // The server can't know who this is, so the first browser render must match it.
  const hydrated = useHydrated();
  const { t } = useI18n();
  const form = useForm<{ password: string }>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "" },
  });
  const mutation = useMutation({
    mutationFn: async ({ password }: { password: string }) => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
    },
  });
  const code = (mutation.error as { code?: string } | null)?.code;

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <h1 className="text-2xl font-semibold">{t("Choose a new password")}</h1>
        {!hydrated || isPending ? (
          <p className="mt-4 text-muted-foreground">{t("Checking your link…")}</p>
        ) : mutation.isSuccess ? (
          <>
            <p role="status" className="mt-4 font-semibold">
              {t("Your password has been changed.")}
            </p>
            <Button asChild className="mt-5 rounded-full">
              <Link to="/account">{t("Go to My bookings")}</Link>
            </Button>
          </>
        ) : !account ? (
          <>
            <p className="mt-4 text-muted-foreground">
              {t("This link has expired or was already used.")}
            </p>
            <Button asChild className="mt-5 rounded-full">
              <Link to="/auth" search={{ mode: "forgot" }}>
                {t("Request a new link")}
              </Link>
            </Button>
          </>
        ) : (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
              noValidate
              className="mt-6 space-y-4"
            >
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("New password")}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        autoComplete="new-password"
                        className="h-11 rounded-xl"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {mutation.isError ? (
                <p role="alert" className="text-sm font-semibold text-destructive">
                  {code === "weak_password"
                    ? t("That password is too easy to guess. Choose another.")
                    : code === "same_password"
                      ? t("Choose a password you haven't used here.")
                      : t("We couldn't change your password. Request a new link and try again.")}
                </p>
              ) : null}
              <Button
                type="submit"
                className="h-11 w-full rounded-xl"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? t("Saving…") : t("Save password")}
              </Button>
            </form>
          </Form>
        )}
      </div>
    </div>
  );
}
