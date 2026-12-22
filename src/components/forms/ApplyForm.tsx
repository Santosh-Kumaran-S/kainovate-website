"use client";

import { useActionState, useEffect, useState } from "react";
import { submitApplication } from "@/app/actions/public";
import type { FormState } from "@/lib/validation";
import { Consent, Field, SpamTraps, SubmitButton } from "./fields";

const initial: FormState = { ok: false };

export function ApplyButton({ jobId, children }: { jobId: number; children: React.ReactNode }) {
  return (
    <a
      href="#apply"
      onClick={() => window.dispatchEvent(new CustomEvent("kv-apply-job", { detail: String(jobId) }))}
      className="inline-block border-b border-graphite pb-0.5 text-[11px] font-medium uppercase tracking-[0.2em] hover:text-blue"
    >
      {children}
    </a>
  );
}

export function ApplyForm({ jobs }: { jobs: { id: number; title: string }[] }) {
  const [state, action, pending] = useActionState(submitApplication, initial);
  const [job, setJob] = useState("");
  const v = state.values ?? {};
  const e = state.errors ?? {};

  useEffect(() => {
    const on = (ev: Event) => setJob((ev as CustomEvent<string>).detail);
    window.addEventListener("kv-apply-job", on);
    return () => window.removeEventListener("kv-apply-job", on);
  }, []);

  if (state.ok) {
    return (
      <div role="status" className="border border-graphite/30 bg-grey/40 p-8 md:p-10">
        <p className="font-serif text-3xl">Application received.</p>
        <p className="mt-4 max-w-lg leading-relaxed">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} noValidate encType="multipart/form-data" className="relative space-y-8">
      {state.message && (
        <p role="alert" className="border-l-2 border-graphite bg-grey/40 px-4 py-3 text-sm font-medium">
          {state.message}
        </p>
      )}
      <Field label="Position" name="jobId">
        {(p) => (
          <select {...p} name="jobId" value={job} onChange={(ev) => setJob(ev.target.value)}>
            <option value="">General application</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>
        )}
      </Field>
      <div className="grid gap-8 md:grid-cols-2">
        <Field label="Name" name="name" error={e.name}>
          {(p) => <input {...p} name="name" type="text" autoComplete="name" required defaultValue={v.name} />}
        </Field>
        <Field label="Email" name="email" error={e.email}>
          {(p) => <input {...p} name="email" type="email" autoComplete="email" required defaultValue={v.email} />}
        </Field>
        <Field label="Phone (optional)" name="phone" error={e.phone}>
          {(p) => <input {...p} name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} />}
        </Field>
        <Field label="CV" name="cv" error={e.cv} hint="PDF, DOC or DOCX, up to 5 MB.">
          {(p) => (
            <input
              {...p}
              name="cv"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf"
              required
              className="block w-full py-3 text-sm file:mr-4 file:border-0 file:bg-graphite file:px-4 file:py-2 file:text-[11px] file:font-medium file:uppercase file:tracking-[0.18em] file:text-mist hover:file:bg-blue"
            />
          )}
        </Field>
      </div>
      <Field label="A note to us (optional)" name="message" error={e.message}>
        {(p) => <textarea {...p} name="message" rows={5} defaultValue={v.message} />}
      </Field>
      <Consent error={e.consent} />
      <SpamTraps />
      <SubmitButton pending={pending}>Submit application</SubmitButton>
    </form>
  );
}
