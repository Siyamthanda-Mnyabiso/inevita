import { Suspense } from "react";
import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin";

async function Shell({ children }) {
  const { user } = await requireAdmin();
  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      <AdminNav email={user.email} />
      <div className="min-w-0 p-5 md:p-10">{children}</div>
    </div>
  );
}

export default function PanelLayout({ children }) {
  return (
    <Suspense fallback={<p className="p-10 text-foreground/60">Loading...</p>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
