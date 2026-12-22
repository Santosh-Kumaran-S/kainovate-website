"use client";

import { useEffect, useState, type ReactNode } from "react";

const base =
  "block w-full border-0 border-b border-graphite/45 bg-transparent px-0 py-3 text-base text-graphite placeholder:text-graphite/50 transition-colors focus:border-graphite focus:outline-none focus-visible:outline-none";

export function Field({
  label,
  name,
  error,
  hint,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  children: (props: { id: string; className: string; "aria-invalid": boolean; "aria-describedby": string | undefined }) => ReactNode;
}) {
  const id = `f-${name}`;
  const describedBy = [error ? `${id}-err` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[11px] font-medium uppercase tracking-[0.2em] text-graphite/85">
        {label}
      </label>
      {children({ id, className: `${base} ${error ? "border-graphite" : ""}`, "aria-invalid": !!error, "aria-describedby": describedBy })}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-graphite/75">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm font-medium text-graphite">
          <span aria-hidden="true">— </span>
          {error}
        </p>
      )}
    </div>
  );
}

/** Hidden anti-spam inputs: signed time-trap token + honeypot. */
export function SpamTraps() {
  const [token, setToken] = useState("");
  useEffect(() => {
    let alive = true;
    fetch("/api/form-token", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { token: string }) => alive && setToken(d.token))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  return (
    <>
      <input type="hidden" name="ft" value={token} />
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Leave this field empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
    </>
  );
}

export function Consent({ error }: { error?: string }) {
  return (
    <div>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-graphite/90">
        <input type="checkbox" name="consent" className="mt-1 h-4 w-4 shrink-0 accent-graphite" aria-invalid={!!error} aria-describedby={error ? "f-consent-err" : undefined} />
        <span>
          I have read the{" "}
          <a href="/privacy-policy" className="underline underline-offset-4 hover:text-blue">
            Privacy Policy
          </a>{" "}
          and agree to my details being used to respond to this submission.
        </span>
      </label>
      {error && (
        <p id="f-consent-err" role="alert" className="mt-1.5 text-sm font-medium">
          <span aria-hidden="true">— </span>
          {error}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="group inline-flex items-center gap-3 bg-graphite px-9 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-mist transition-colors hover:bg-blue disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Sending…" : children}
      {!pending && (
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
          →
        </span>
      )}
    </button>
  );
}
