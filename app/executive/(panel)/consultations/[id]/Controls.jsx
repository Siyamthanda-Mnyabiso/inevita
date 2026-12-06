"use client";
import { useState, useTransition } from "react";
import { deleteConsultation, saveConsultationNotes, setConsultationStatus } from "@/app/executive/actions";
import { Card, STATUS_LABEL, inputCls } from "@/components/admin/ui";

export default function ConsultationControls({ id, status, notes, email }) {
  const [current, setCurrent] = useState(status);
  const [text, setText] = useState(notes);
  const [msg, setMsg] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();

  const run = (fn, ok) =>
    start(async () => {
      const r = await fn();
      setMsg(r?.error ? r.error : ok);
    });

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-xl font-semibold tracking-tight">Status</h2>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {Object.entries(STATUS_LABEL).map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-pressed={current === k}
              disabled={pending}
              onClick={() => {
                const prev = current;
                setCurrent(k);
                start(async () => {
                  const r = await setConsultationStatus(id, k);
                  if (r?.error) {
                    setCurrent(prev);
                    setMsg(r.error);
                  } else setMsg(`Marked as ${label.toLowerCase()}.`);
                });
              }}
              className={`rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                current === k ? "bg-lime text-[#121212]" : "bg-foreground/[0.06] hover:bg-foreground/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <a href={`mailto:${email}`} className="mt-4 block rounded-full bg-foreground py-3 text-center text-sm font-semibold text-white">
          Reply by email
        </a>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold tracking-tight">Internal notes</h2>
        <label htmlFor="notes" className="sr-only">Internal notes</label>
        <textarea id="notes" rows={5} value={text} onChange={(e) => setText(e.target.value)} className={`${inputCls} mt-4`} placeholder="Only visible to admins" />
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => saveConsultationNotes(id, text), "Notes saved.")}
          className="mt-3 rounded-full bg-foreground px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          Save notes
        </button>
        <p role="status" className="mt-3 min-h-5 text-sm text-foreground/60">{msg}</p>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold tracking-tight">Delete request</h2>
        {!confirming ? (
          <button type="button" onClick={() => setConfirming(true)} className="mt-4 text-sm font-medium text-red-700 underline underline-offset-4">
            Delete this request
          </button>
        ) : (
          <div className="mt-4">
            <p className="text-sm text-foreground/70">This permanently removes the request and its notes. It cannot be undone.</p>
            <div className="mt-4 flex gap-3">
              <button type="button" disabled={pending} onClick={() => start(() => deleteConsultation(id))} className="rounded-full bg-red-700 px-5 py-2.5 text-sm font-semibold text-white">
                Delete permanently
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="rounded-full bg-foreground/[0.06] px-5 py-2.5 text-sm font-medium">
                Keep
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
