"use client";
import { useState, useTransition } from "react";
import { deleteService, reorderServices, saveService } from "@/app/executive/actions";
import { Card, Field, inputCls } from "@/components/admin/ui";
import { colorMap } from "@/lib/defaults";

const COLORS = [["lime", "Lime"], ["surface", "Grey"], ["ink", "Black"], ["amber", "Amber"]];
const blank = { id: null, name: "", description: "", capabilities: [], color: "lime", visible: true };

export default function ServicesEditor({ initial }) {
  const [list, setList] = useState(initial);
  const [editing, setEditing] = useState(null); // service object being edited
  const [removing, setRemoving] = useState(null);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();

  const reload = (next) => setList(next);

  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    const prev = list;
    reload(next);
    start(async () => {
      const r = await reorderServices(next.map((s) => s.id));
      if (r?.error) {
        reload(prev);
        setMsg(r.error);
      } else setMsg("Order saved.");
    });
  };

  const submit = (draft) =>
    start(async () => {
      const r = await saveService({ ...draft, capabilities: draft.capabilities });
      if (r?.error) return setMsg(r.error);
      if (draft.id) reload(list.map((s) => (s.id === draft.id ? { ...s, ...draft } : s)));
      else reload([...list, { ...draft, id: r.id }]);
      setEditing(null);
      setMsg(draft.id ? "Service updated." : "Service added.");
    });

  const toggle = (s) =>
    start(async () => {
      const r = await saveService({ ...s, visible: !s.visible });
      if (r?.error) return setMsg(r.error);
      reload(list.map((x) => (x.id === s.id ? { ...x, visible: !s.visible } : x)));
      setMsg(s.visible ? "Hidden from the site." : "Visible on the site.");
    });

  const confirmRemove = () =>
    start(async () => {
      const r = await deleteService(removing.id);
      if (r?.error) return setMsg(r.error);
      reload(list.filter((s) => s.id !== removing.id));
      setRemoving(null);
      setMsg("Service removed.");
    });

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p role="status" className="text-sm text-foreground/60">{msg}</p>
        <button type="button" onClick={() => setEditing({ ...blank })} className="rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-white hover:bg-lime hover:text-[#121212]">
          Add service
        </button>
      </div>

      <div className="space-y-3">
        {list.length === 0 && <Card className="text-foreground/60">No services yet. Add your first one.</Card>}
        {list.map((s, i) => (
          <Card key={s.id} className="flex flex-wrap items-center gap-4">
            <span className="h-12 w-12 shrink-0 rounded-xl border border-foreground/10" style={{ background: colorMap[s.color]?.bg }} aria-hidden />
            <div className="min-w-0 flex-1 basis-56">
              <p className="text-lg font-semibold tracking-tight">{s.name}</p>
              <p className="text-sm text-foreground/60">
                {s.capabilities.length} capabilities · {s.visible ? "Visible" : "Hidden"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
              <button type="button" aria-label={`Move ${s.name} up`} disabled={pending || i === 0} onClick={() => move(i, -1)} className="rounded-full bg-foreground/[0.06] px-3 py-2 disabled:opacity-30">Up</button>
              <button type="button" aria-label={`Move ${s.name} down`} disabled={pending || i === list.length - 1} onClick={() => move(i, 1)} className="rounded-full bg-foreground/[0.06] px-3 py-2 disabled:opacity-30">Down</button>
              <button type="button" disabled={pending} onClick={() => toggle(s)} className="rounded-full bg-foreground/[0.06] px-4 py-2">{s.visible ? "Hide" : "Show"}</button>
              <button type="button" onClick={() => setEditing({ ...s })} className="rounded-full bg-foreground px-4 py-2 text-white">Edit</button>
              <button type="button" onClick={() => setRemoving(s)} className="px-2 py-2 text-red-700 underline underline-offset-4">Remove</button>
            </div>
          </Card>
        ))}
      </div>

      {editing && <EditDialog key={editing.id ?? "new"} initial={editing} pending={pending} onCancel={() => setEditing(null)} onSave={submit} />}

      {removing && (
        <Dialog label="Remove service" onClose={() => setRemoving(null)}>
          <h2 className="text-2xl font-semibold tracking-tight">Remove {removing.name}?</h2>
          <p className="mt-3 text-foreground/70">
            It will disappear from the site and the contact form. This cannot be undone. If you only want to pause it, hide it instead.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" disabled={pending} onClick={confirmRemove} className="rounded-full bg-red-700 px-6 py-3 text-sm font-semibold text-white">Remove permanently</button>
            <button type="button" onClick={() => setRemoving(null)} className="rounded-full bg-foreground/[0.06] px-6 py-3 text-sm font-medium">Keep it</button>
          </div>
        </Dialog>
      )}
    </>
  );
}

function Dialog({ children, label, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={label} className="w-full max-w-xl rounded-3xl bg-white p-6 md:p-8"
        onKeyDown={(e) => e.key === "Escape" && onClose()}>
        {children}
      </div>
    </div>
  );
}

function EditDialog({ initial, pending, onCancel, onSave }) {
  const [d, setD] = useState({ ...initial, capText: initial.capabilities.join("\n") });
  const [err, setErr] = useState("");
  const set = (k, v) => setD((p) => ({ ...p, [k]: v }));

  return (
    <Dialog label={initial.id ? "Edit service" : "Add service"} onClose={onCancel}>
      <h2 className="text-2xl font-semibold tracking-tight">{initial.id ? "Edit service" : "Add service"}</h2>
      <div className="mt-6 space-y-5">
        <Field label="Name" htmlFor="svc-name"><input id="svc-name" autoFocus value={d.name} onChange={(e) => set("name", e.target.value)} className={inputCls} /></Field>
        <Field label="Description" htmlFor="svc-desc"><textarea id="svc-desc" rows={3} value={d.description} onChange={(e) => set("description", e.target.value)} className={inputCls} /></Field>
        <Field label="What is included" htmlFor="svc-cap" hint="One item per line"><textarea id="svc-cap" rows={5} value={d.capText} onChange={(e) => set("capText", e.target.value)} className={inputCls} /></Field>
        <div>
          <p className="mb-2 text-sm font-medium">Block colour</p>
          <div className="grid grid-cols-4 gap-2">
            {COLORS.map(([k, l]) => (
              <button key={k} type="button" aria-pressed={d.color === k} onClick={() => set("color", k)}
                className={`rounded-xl border-2 px-2 py-3 text-sm font-medium ${d.color === k ? "border-foreground" : "border-transparent"}`}
                style={{ background: colorMap[k].bg, color: colorMap[k].fg }}>{l}</button>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={d.visible} onChange={(e) => set("visible", e.target.checked)} className="h-4 w-4 accent-[#121212]" />
          Show on the site
        </label>
      </div>
      {err && <p role="alert" className="mt-4 text-sm text-red-700">{err}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" disabled={pending} onClick={() => {
          if (!d.name.trim()) return setErr("Add a name for the service.");
          const { capText, ...rest } = d;
          onSave({ ...rest, capabilities: capText.split("\n").map((x) => x.trim()).filter(Boolean) });
        }} className="rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">
          {pending ? "Saving..." : "Save service"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-full bg-foreground/[0.06] px-6 py-3 text-sm font-medium">Cancel</button>
      </div>
    </Dialog>
  );
}
