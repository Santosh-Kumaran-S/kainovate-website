"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState, useTransition, type ReactNode } from "react";

type Result = { ok: boolean; message?: string; redirect?: string };

const btn =
  "inline-flex items-center justify-center bg-graphite px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-mist transition-colors hover:bg-blue disabled:opacity-50";

export function AdminForm({
  action,
  children,
  submitLabel = "Save",
  confirmMessage,
  resetOnSuccess,
  className = "space-y-5",
  danger,
}: {
  action: (fd: FormData) => Promise<Result>;
  children?: ReactNode;
  submitLabel?: string;
  confirmMessage?: string;
  resetOnSuccess?: boolean;
  className?: string;
  danger?: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <form
      className={className}
      encType="multipart/form-data"
      onSubmit={(e) => {
        e.preventDefault();
        if (confirmMessage && !window.confirm(confirmMessage)) return;
        const form = e.currentTarget;
        const fd = new FormData(form);
        start(async () => {
          const r = await action(fd);
          setMsg(r.message ? { ok: r.ok, text: r.message } : null);
          if (r.ok) {
            if (resetOnSuccess) form.reset();
            if (r.redirect) router.push(r.redirect);
            else router.refresh();
          }
        });
      }}
    >
      {children}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={`${btn} ${danger ? "!bg-[#333B45] hover:!bg-black" : ""}`}>
          {pending ? "Working…" : submitLabel}
        </button>
        {msg && (
          <p role={msg.ok ? "status" : "alert"} className={`text-sm font-medium ${msg.ok ? "text-graphite" : "text-graphite underline decoration-blue decoration-2 underline-offset-4"}`}>
            {msg.text}
          </p>
        )}
      </div>
    </form>
  );
}

/** One-click server action (delete, toggle…) with optional confirmation. */
export function ActionButton({
  action,
  children,
  confirmMessage,
  className = "text-xs font-medium uppercase tracking-[0.14em] underline underline-offset-4 hover:text-blue",
}: {
  action: () => Promise<Result>;
  children: ReactNode;
  confirmMessage?: string;
  className?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className={`${className} disabled:opacity-50`}
      onClick={() => {
        if (confirmMessage && !window.confirm(confirmMessage)) return;
        start(async () => {
          const r = await action();
          if (!r.ok && r.message) window.alert(r.message);
          if (r.redirect) router.push(r.redirect);
          else router.refresh();
        });
      }}
    >
      {pending ? "…" : children}
    </button>
  );
}

export function StatusSelect({
  value,
  options,
  action,
  label,
}: {
  value: string;
  options: { value: string; label: string }[];
  action: (value: string) => Promise<Result>;
  label: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <select
      aria-label={label}
      value={value}
      disabled={pending}
      className="border border-graphite/40 bg-mist px-2 py-1.5 text-sm"
      onChange={(e) =>
        start(async () => {
          const r = await action(e.target.value);
          if (!r.ok && r.message) window.alert(r.message);
          router.refresh();
        })
      }
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

type AuthState = { error?: string };

export function AuthForm({
  action,
  mode,
  tokenRequired,
}: {
  action: (prev: AuthState, fd: FormData) => Promise<AuthState>;
  mode: "login" | "setup";
  tokenRequired?: boolean;
}) {
  const [state, run, pending] = useActionState(action, {});
  const input = "mt-1 block w-full border border-graphite/40 bg-mist px-3 py-2.5 text-base focus:border-graphite focus:outline-none";
  const label = "block text-[11px] font-medium uppercase tracking-[0.18em]";
  return (
    <form action={run} className="space-y-5">
      {state.error && (
        <p role="alert" className="border-l-2 border-graphite bg-grey/50 px-3 py-2 text-sm font-medium">
          {state.error}
        </p>
      )}
      {mode === "setup" && (
        <>
          <label className={label}>
            Name
            <input name="name" required autoComplete="name" className={input} />
          </label>
        </>
      )}
      <label className={label}>
        Email
        <input name="email" type="email" required autoComplete="username" className={input} />
      </label>
      <label className={label}>
        Password
        <input name="password" type="password" required autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "setup" ? 12 : undefined} className={input} />
      </label>
      {mode === "setup" && (
        <>
          <label className={label}>
            Confirm password
            <input name="confirm" type="password" required autoComplete="new-password" className={input} />
          </label>
          {tokenRequired && (
            <label className={label}>
              Setup token
              <input name="token" type="password" required className={input} />
            </label>
          )}
          <p className="text-xs text-graphite/80">At least 12 characters, with upper-case, lower-case and a number.</p>
        </>
      )}
      <button type="submit" disabled={pending} className={`${btn} w-full py-3.5`}>
        {pending ? "Please wait…" : mode === "login" ? "Sign in" : "Create administrator"}
      </button>
    </form>
  );
}
