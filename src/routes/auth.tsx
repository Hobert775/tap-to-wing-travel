import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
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
import { accountQuery, safePath } from "@/lib/account";
import { getT, useI18n, type TKey } from "@/lib/i18n";
import { forgotPasswordSchema, signInSchema, signUpSchema } from "@/lib/schemas";

type Mode = "signin" | "signup" | "forgot";

export const Route = createFileRoute("/auth")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { redirect?: string; mode?: "signup" | "forgot" } => {
    const redirect = safePath(search["redirect"]);
    const mode = search["mode"];
    return {
      ...(redirect ? { redirect } : {}),
      ...(mode === "signup" || mode === "forgot" ? { mode } : {}),
    };
  },
  head: () => {
    const t = getT();
    const title = `${t("Sign in")} | TAPSKY Airlines`;
    const description = t("Sign in to see your TAPSKY bookings.");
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
  component: AuthPage,
});

const COPY: Record<Mode, { title: TKey; intro: TKey; submit: TKey }> = {
  signin: { title: "Sign in", intro: "See and manage your bookings.", submit: "Sign in" },
  signup: {
    title: "Create your account",
    intro: "Keep every trip you book in one place.",
    submit: "Create account",
  },
  forgot: {
    title: "Reset your password",
    intro: "We'll email you a link to choose a new one.",
    submit: "Email me a link",
  },
};

function AuthPage() {
  const { redirect, mode = "signin" } = Route.useSearch();
  const router = useRouter();
  const { data: account } = useQuery(accountQuery);

  // Also covers an email link confirmed in another tab.
  useEffect(() => {
    if (account) router.history.replace(redirect ?? (account.isAdmin ? "/admin" : "/account"));
  }, [account, redirect, router]);

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
        {/* A new key per mode, so nothing typed or reported carries over. */}
        <AuthForm key={mode} mode={mode} redirect={redirect} />
      </div>
    </div>
  );
}

function errorMessage(error: unknown): string {
  const code = (error as { code?: string }).code;
  if (code === "invalid_credentials") return "That email and password don't match.";
  if (code === "email_not_confirmed")
    return "Confirm your email first, using the link we sent you.";
  if (code === "weak_password") return "That password is too easy to guess. Choose another.";
  if ((error as { status?: number }).status === 429) {
    return "Too many attempts. Please wait a few minutes and try again.";
  }
  return "Something went wrong. Please try again.";
}

function AuthForm({ mode, redirect }: { mode: Mode; redirect: string | undefined }) {
  const form = useForm<{ email: string; password: string }>({
    resolver: zodResolver(
      mode === "signin" ? signInSchema : mode === "signup" ? signUpSchema : forgotPasswordSchema,
    ),
    defaultValues: { email: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const origin = window.location.origin;
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${origin}/reset-password`,
        });
        if (error) throw error;
        return "If there is an account for that email, we've sent it a reset link.";
      }
      if (mode === "signup") {
        const back = redirect ? `?redirect=${encodeURIComponent(redirect)}` : "";
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${origin}/auth${back}` },
        });
        if (error) throw error;
        return data.session
          ? ""
          : "Check your email and open the link to confirm your account. Keep this tab open to carry on where you were.";
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return "";
    },
  });

  const { t, tx } = useI18n();
  const copy = COPY[mode];
  const keep = redirect ? { redirect } : {};
  const fields = [
    { name: "email", label: t("Email"), type: "email", autoComplete: "username" },
    ...(mode === "forgot"
      ? []
      : [
          {
            name: "password",
            label: t("Password"),
            type: "password",
            autoComplete: mode === "signup" ? "new-password" : "current-password",
          },
        ]),
  ] as { name: "email" | "password"; label: string; type: string; autoComplete: string }[];

  return (
    <>
      <h1 className="text-2xl font-semibold">{t(copy.title)}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t(copy.intro)}</p>

      {mutation.data ? (
        <p role="status" className="mt-6 rounded-2xl bg-sky-soft p-4 text-sm font-semibold">
          {tx(mutation.data)}
        </p>
      ) : (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            noValidate
            className="mt-6 space-y-4"
          >
            {fields.map((item) => (
              <FormField
                key={item.name}
                control={form.control}
                name={item.name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{item.label}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type={item.type}
                        autoComplete={item.autoComplete}
                        className="h-11 rounded-xl"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
            {mutation.isError ? (
              <p role="alert" className="text-sm font-semibold text-destructive">
                {tx(errorMessage(mutation.error))}
              </p>
            ) : null}
            <Button type="submit" className="h-11 w-full rounded-xl" disabled={mutation.isPending}>
              {mutation.isPending ? t("Please wait…") : t(copy.submit)}
            </Button>
          </form>
        </Form>
      )}

      <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm font-semibold">
        {mode === "signin" ? (
          <>
            <Link to="/auth" search={{ ...keep, mode: "signup" }} className="hover:underline">
              {t("Create an account")}
            </Link>
            <Link to="/auth" search={{ ...keep, mode: "forgot" }} className="hover:underline">
              {t("Forgot password?")}
            </Link>
          </>
        ) : (
          <Link to="/auth" search={keep} className="hover:underline">
            {t("Back to sign in")}
          </Link>
        )}
      </div>
    </>
  );
}
