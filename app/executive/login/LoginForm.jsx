"use client";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "../actions";

const input =
  "h-12 w-full rounded-xl border border-foreground/15 bg-white px-4 text-base outline-none transition-colors placeholder:text-foreground/40 focus:border-foreground";

export default function LoginForm() {
  const [state, action, pending] = useActionState(signIn, null);
  const denied = useSearchParams().get("error") === "denied";
  const error = state?.error || (denied ? "This account does not have admin access." : "");

  return (
    <form action={action} className="mt-8 space-y-5">
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={input} placeholder="you@inevita.com" />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={input} placeholder="Enter your password" />
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-12 w-full rounded-full bg-foreground text-base font-semibold text-white transition-colors hover:bg-lime hover:text-[#121212] disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
