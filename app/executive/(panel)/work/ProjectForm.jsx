"use client";
import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { deleteProject, saveProject } from "@/app/executive/actions";
import { browserClient } from "@/lib/supabase/browser";
import { Card, Field, inputCls } from "@/components/admin/ui";

const slugify = (s) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

async function upload(file) {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Images must be under 10 MB.");
  const sb = browserClient();
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `projects/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
}

export default function ProjectForm({ project, serviceNames }) {
  const [state, action, saving] = useActionState(saveProject, null);
  const [title, setTitle] = useState(project.title ?? "");
  const [slug, setSlug] = useState(project.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project.slug));
  const [cover, setCover] = useState(project.cover_url ?? "");
  const [gallery, setGallery] = useState(project.gallery ?? []);
  const [picked, setPicked] = useState(project.services ?? []);
  const [deliverables, setDeliverables] = useState((project.deliverables ?? []).join("\n"));
  const [status, setStatus] = useState(project.status ?? "draft");
  const [uploadErr, setUploadErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, startDelete] = useTransition();

  const handleUpload = async (files, onDone) => {
    setUploadErr("");
    setBusy(true);
    try {
      const urls = [];
      for (const f of files) urls.push(await upload(f));
      onDone(urls);
    } catch (e) {
      setUploadErr(e.message);
    }
    setBusy(false);
  };

  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[2fr_1fr]">
      <input type="hidden" name="id" value={project.id ?? ""} />
      <input type="hidden" name="cover_url" value={cover} />
      <input type="hidden" name="position" value={project.position ?? 0} />
      {gallery.map((u) => <input key={u} type="hidden" name="gallery" value={u} />)}
      {picked.map((s) => <input key={s} type="hidden" name="services" value={s} />)}
      {deliverables.split("\n").map((d, i) => <input key={i} type="hidden" name="deliverables" value={d} />)}

      <div className="space-y-6">
        <Card className="space-y-5">
          <Field label="Title" htmlFor="title">
            <input id="title" name="title" required value={title} className={inputCls}
              onChange={(e) => { setTitle(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} />
          </Field>
          <Field label="Page address" htmlFor="slug" hint={`Shown as /work/${slug || "page-address"}`}>
            <input id="slug" name="slug" required value={slug} className={inputCls}
              onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); }} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Client" htmlFor="client"><input id="client" name="client" defaultValue={project.client ?? ""} className={inputCls} /></Field>
            <Field label="Year" htmlFor="year"><input id="year" name="year" defaultValue={project.year ?? ""} maxLength={10} className={inputCls} /></Field>
            <Field label="Type" htmlFor="kind" hint="For example Identity / Web"><input id="kind" name="kind" defaultValue={project.kind ?? ""} className={inputCls} /></Field>
          </div>
          <Field label="The brief" htmlFor="brief">
            <textarea id="brief" name="brief" rows={7} defaultValue={project.brief ?? ""} className={inputCls} />
          </Field>
          <Field label="What we delivered" htmlFor="deliverables" hint="One item per line">
            <textarea id="deliverables" rows={5} value={deliverables} onChange={(e) => setDeliverables(e.target.value)} className={inputCls} />
          </Field>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold tracking-tight">Images</h2>
          <div className="mt-5">
            <p className="mb-2 text-sm font-medium">Cover image</p>
            {cover ? (
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt="" className="h-24 w-32 rounded-xl object-cover" />
                <button type="button" onClick={() => setCover("")} className="text-sm font-medium underline underline-offset-4">Remove</button>
              </div>
            ) : (
              <input type="file" accept="image/*" disabled={busy} aria-label="Cover image"
                onChange={(e) => e.target.files[0] && handleUpload([e.target.files[0]], ([u]) => setCover(u))} className="text-sm" />
            )}
          </div>
          <div className="mt-6">
            <p className="mb-2 text-sm font-medium">Gallery</p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {gallery.map((u) => (
                <div key={u} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt="" className="aspect-square w-full rounded-xl object-cover" />
                  <button type="button" onClick={() => setGallery(gallery.filter((g) => g !== u))}
                    className="absolute right-1.5 top-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-medium shadow">Remove</button>
                </div>
              ))}
            </div>
            <input type="file" accept="image/*" multiple disabled={busy || gallery.length >= 12} aria-label="Add gallery images"
              onChange={(e) => handleUpload([...e.target.files], (urls) => setGallery([...gallery, ...urls].slice(0, 12)))} className="mt-3 text-sm" />
          </div>
          {busy && <p role="status" className="mt-3 text-sm text-foreground/60">Uploading...</p>}
          {uploadErr && <p role="alert" className="mt-3 text-sm text-red-700">{uploadErr}</p>}
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <h2 className="text-xl font-semibold tracking-tight">Publishing</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {[["draft", "Draft"], ["published", "Published"]].map(([k, l]) => (
              <button key={k} type="button" aria-pressed={status === k} onClick={() => setStatus(k)}
                className={`rounded-xl px-4 py-3 text-sm font-medium ${status === k ? "bg-lime text-[#121212]" : "bg-foreground/[0.06]"}`}>{l}</button>
            ))}
          </div>
          <input type="hidden" name="status" value={status} />
          {state?.error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}
          <button type="submit" disabled={saving || busy} className="mt-5 w-full rounded-full bg-foreground py-3 text-sm font-semibold text-white disabled:opacity-60">
            {saving ? "Saving..." : "Save project"}
          </button>
          <Link href="/executive/work" className="mt-3 block text-center text-sm font-medium text-foreground/60 hover:text-foreground">Cancel</Link>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold tracking-tight">Services</h2>
          <p className="mt-1 text-sm text-foreground/60">Used by the filters on the Work page.</p>
          <div className="mt-4 space-y-2">
            {serviceNames.map((s) => (
              <label key={s} className="flex items-center gap-3 text-sm">
                <input type="checkbox" checked={picked.includes(s)} className="h-4 w-4 accent-[#121212]"
                  onChange={(e) => setPicked(e.target.checked ? [...picked, s] : picked.filter((x) => x !== s))} />
                {s}
              </label>
            ))}
          </div>
        </Card>

        {project.id && (
          <Card>
            <h2 className="text-xl font-semibold tracking-tight">Delete project</h2>
            {!confirming ? (
              <button type="button" onClick={() => setConfirming(true)} className="mt-4 text-sm font-medium text-red-700 underline underline-offset-4">Delete this project</button>
            ) : (
              <div className="mt-4">
                <p className="text-sm text-foreground/70">This removes the project from the site. It cannot be undone.</p>
                <div className="mt-4 flex gap-3">
                  <button type="button" disabled={deleting} onClick={() => startDelete(() => deleteProject(project.id))} className="rounded-full bg-red-700 px-5 py-2.5 text-sm font-semibold text-white">Delete permanently</button>
                  <button type="button" onClick={() => setConfirming(false)} className="rounded-full bg-foreground/[0.06] px-5 py-2.5 text-sm font-medium">Keep</button>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </form>
  );
}
