"use client";
import Link from "next/link";
import { useActionState } from "react";
import { setupAdmin } from "../actions";

const input =
  "h-12 w-full rounded-xl border border-foreground/15 bg-white px-4 text-base outline-none transition-colors placeholder:text-foreground/40 focus:border-foreground";

export default function SetupForm() {
  const [state, action, pending] = useActionState(setupAdmin, null);

  return (
    <form action={action} className="mt-8 space-y-5">
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={input} />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label>
        <input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" className={input} placeholder="At least 10 characters" />
      </div>
      <div>
        <label htmlFor="confirm" className="mb-2 block text-sm font-medium">Confirm password</label>
        <input id="confirm" name="confirm" type="password" required minLength={10} autoComplete="new-password" className={input} />
      </div>
      {state?.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>
      )}
      {state?.info && (
        <p role="status" className="rounded-xl bg-foreground/[0.06] px-4 py-3 text-sm">{state.info}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-12 w-full rounded-full bg-foreground text-base font-semibold text-white transition-colors hover:bg-lime hover:text-[#121212] disabled:opacity-60"
      >
        {pending ? "Creating account..." : "Create admin account"}
      </button>
      <p className="text-center text-sm text-foreground/60">
        Already set up? <Link href="/executive/login" className="font-medium text-foreground underline underline-offset-4">Sign in</Link>
      </p>
    </form>
  );
}
