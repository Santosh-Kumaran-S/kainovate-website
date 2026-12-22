"use client";

import { useActionState } from "react";
import { submitEnquiry } from "@/app/actions/public";
import type { FormState } from "@/lib/validation";
import { Consent, Field, SpamTraps, SubmitButton } from "./fields";

const initial: FormState = { ok: false };

export function ContactForm() {
  const [state, action, pending] = useActionState(submitEnquiry, initial);
  const v = state.values ?? {};
  const e = state.errors ?? {};

  if (state.ok) {
    return (
      <div role="status" className="border border-graphite/30 bg-grey/40 p-8 md:p-10">
        <p className="font-serif text-3xl">Message received.</p>
        <p className="mt-4 max-w-lg leading-relaxed">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="relative space-y-8" aria-describedby={state.message ? "contact-msg" : undefined}>
      {state.message && (
        <p id="contact-msg" role="alert" className="border-l-2 border-graphite bg-grey/40 px-4 py-3 text-sm font-medium">
          {state.message}
        </p>
      )}
      <div className="grid gap-8 md:grid-cols-2">
        <Field label="Name" name="name" error={e.name}>
          {(p) => <input {...p} name="name" type="text" autoComplete="name" required defaultValue={v.name} />}
        </Field>
        <Field label="Email" name="email" error={e.email}>
          {(p) => <input {...p} name="email" type="email" autoComplete="email" required defaultValue={v.email} />}
        </Field>
        <Field label="Company (optional)" name="company" error={e.company}>
          {(p) => <input {...p} name="company" type="text" autoComplete="organization" defaultValue={v.company} />}
        </Field>
        <Field label="Topic" name="topic" error={e.topic}>
          {(p) => (
            <select {...p} name="topic" defaultValue={v.topic ?? "general"}>
              <option value="general">General enquiry</option>
              <option value="product">A product idea or build</option>
              <option value="venture">Ventures</option>
              <option value="partnership">Collaboration</option>
              <option value="other">Something else</option>
            </select>
          )}
        </Field>
      </div>
      <Field label="Message" name="message" error={e.message} hint="At least 20 characters. Please don't include sensitive personal data.">
        {(p) => <textarea {...p} name="message" rows={6} required defaultValue={v.message} />}
      </Field>
      <Consent error={e.consent} />
      <SpamTraps />
      <SubmitButton pending={pending}>Send message</SubmitButton>
    </form>
  );
}
