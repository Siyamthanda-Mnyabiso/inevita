import { Suspense } from "react";
import LoginForm from "./LoginForm";

export const metadata = { title: "Sign in | Inevita Admin" };

export default function LoginPage() {
  return (
    <main className="grid min-h-svh bg-white lg:grid-cols-2">
      <div className="hidden flex-col justify-between rounded-r-[2rem] bg-lime p-14 text-[#121212] lg:flex">
        <div className="flex items-center gap-3 text-lg font-medium">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" className="h-8 w-auto" />
          Inevita
          <span className="font-sans text-xs uppercase tracking-widest opacity-70">Admin</span>
        </div>
        <p className="text-[6.5vw] font-semibold leading-[0.9] tracking-tighter xl:text-[6rem]">
          Made to feel
          <br />
          inevitable.
        </p>
      </div>
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-2 text-foreground/60">Manage consultations, work and site content.</p>
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
