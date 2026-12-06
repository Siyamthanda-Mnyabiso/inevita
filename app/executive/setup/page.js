import { Suspense } from "react";
import { redirect } from "next/navigation";
import { publicClient } from "@/lib/supabase/public";
import SetupForm from "./SetupForm";

export const metadata = { title: "Set up admin | Inevita" };

async function Gate() {
  const { data } = await publicClient().rpc("admin_setup_open");
  if (data !== true) redirect("/executive/login");
  return <SetupForm />;
}

export default function SetupPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-white p-8">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-semibold tracking-tight">Set up admin</h1>
        <p className="mt-2 text-foreground/60">
          Create the first admin account. This page closes as soon as an admin exists.
        </p>
        <Suspense fallback={<p className="mt-8 text-foreground/60">Loading...</p>}>
          <Gate />
        </Suspense>
      </div>
    </main>
  );
}
