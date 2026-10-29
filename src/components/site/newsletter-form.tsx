"use client";

import { useActionState } from "react";
import { Honeypot } from "@/components/ui/form-field";
import { initialFormState } from "@/lib/validators/forms";
import { subscribeNewsletter } from "@/server/actions/leads";
import { cn } from "@/lib/utils";

export function NewsletterForm({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [state, action, pending] = useActionState(subscribeNewsletter, initialFormState);

  return (
    <form action={action} className="relative">
      <Honeypot />
      <label htmlFor="newsletter-email" className="sr-only">
        Seu e-mail
      </label>
      <div
        className={cn(
          "flex items-center border-b",
          tone === "dark"
            ? "border-white/40 focus-within:border-white"
            : "border-line focus-within:border-ink",
        )}
      >
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Seu e-mail"
          className="h-11 flex-1 bg-transparent text-sm placeholder:opacity-60 focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 py-2 pl-4 text-sm underline-offset-4 hover:underline disabled:opacity-50"
        >
          {pending ? "Enviando…" : "Inscrever"}
        </button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-xs opacity-80">
        {state.status !== "idle" ? state.message : null}
      </p>
    </form>
  );
}
