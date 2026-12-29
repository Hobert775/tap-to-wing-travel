import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useForm } from "react-hook-form";
import type { z } from "zod";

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
import { signIn } from "@/lib/admin.functions";
import { adminSignInSchema } from "@/lib/schemas";

type Credentials = z.output<typeof adminSignInSchema>;

export function AdminLogin() {
  const queryClient = useQueryClient();
  const login = useServerFn(signIn);
  const form = useForm<Credentials>({
    resolver: zodResolver(adminSignInSchema),
    defaultValues: { email: "", password: "" },
  });
  const mutation = useMutation({
    mutationFn: (values: Credentials) => login({ data: values }),
    onSuccess: async (result) => {
      if (result.ok) await queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });
  const error = mutation.isError
    ? "Sign-in is unavailable. Please try again."
    : mutation.data && !mutation.data.ok
      ? mutation.data.error
      : "";

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy px-4">
      <div className="w-full max-w-sm rounded-3xl bg-card p-7 text-card-foreground shadow-lift">
        <h1 className="text-2xl font-semibold">TAPSKY Admin</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sign in to manage flights and bookings.</p>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            noValidate
            className="mt-6 space-y-4"
          >
            {(
              [
                { name: "email", label: "Email", type: "email", autoComplete: "username" },
                {
                  name: "password",
                  label: "Password",
                  type: "password",
                  autoComplete: "current-password",
                },
              ] as const
            ).map((item) => (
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
            {error ? (
              <p role="alert" className="text-sm font-semibold text-destructive">
                {error}
              </p>
            ) : null}
            <Button type="submit" className="h-11 w-full rounded-xl" disabled={mutation.isPending}>
              {mutation.isPending ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
