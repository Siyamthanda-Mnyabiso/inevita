"use client";
import { useActionState, useState } from "react";
import { saveSettings } from "@/app/executive/actions";
import { Card, Field, inputCls } from "@/components/admin/ui";

export default function SettingsForm({ settings }) {
  const [state, action, pending] = useActionState(saveSettings, null);
  const [times, setTimes] = useState(settings.time_options.join("\n"));

  return (
    <form action={action} className="max-w-3xl space-y-6">
      {times.split("\n").map((t, i) => <input key={i} type="hidden" name="time_options" value={t} />)}
      <Card className="space-y-5">
        <h2 className="text-xl font-semibold tracking-tight">Site</h2>
        <Field label="Site title" htmlFor="site_title"><input id="site_title" name="site_title" defaultValue={settings.site_title} className={inputCls} /></Field>
        <Field label="Description" htmlFor="site_description"><textarea id="site_description" name="site_description" rows={3} defaultValue={settings.site_description} className={inputCls} /></Field>
        <Field label="Public contact email" htmlFor="public_email" hint="Shown in the footer and on the contact page.">
          <input id="public_email" name="public_email" type="email" required defaultValue={settings.public_email} className={inputCls} />
        </Field>
      </Card>
      <Card className="space-y-5">
        <h2 className="text-xl font-semibold tracking-tight">Consultations</h2>
        <Field label="Time slots offered" htmlFor="times" hint="One per line. Shown in the booking form.">
          <textarea id="times" rows={4} value={times} onChange={(e) => setTimes(e.target.value)} className={inputCls} />
        </Field>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="notify_enabled" defaultChecked={settings.notify_enabled} className="mt-0.5 h-4 w-4 accent-[#121212]" />
          <span>
            Email me when a request arrives
            <span className="block text-foreground/50">The recipient address is set on the server (CONTACT_TO_EMAIL).</span>
          </span>
        </label>
      </Card>
      {state?.error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}
      {state?.ok && <p role="status" className="text-sm font-medium">Settings saved.</p>}
      <button type="submit" disabled={pending} className="rounded-full bg-foreground px-8 py-3 text-sm font-semibold text-white disabled:opacity-60">
        {pending ? "Saving..." : "Save settings"}
      </button>
    </form>
  );
}
