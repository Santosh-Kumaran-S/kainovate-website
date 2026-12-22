import type { Field } from "@/app/admin/resources";

const input = "mt-1.5 block w-full border border-graphite/40 bg-white/40 px-3 py-2.5 text-[15px] focus:border-graphite focus:outline-none";

const toLocal = (v: unknown) => {
  if (!(v instanceof Date)) return "";
  const d = new Date(v.getTime() - v.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
};

export function FieldInput({ f, value }: { f: Field; value?: unknown }) {
  const id = `fld-${f.name}`;
  const help = f.help ? (
    <span id={`${id}-h`} className="mt-1 block text-xs text-graphite/75">
      {f.help}
    </span>
  ) : null;
  const common = { id, name: f.name, "aria-describedby": f.help ? `${id}-h` : undefined, required: f.required };

  if (f.type === "checkbox") {
    return (
      <label className="flex items-center gap-3 text-sm font-medium">
        <input type="checkbox" name={f.name} defaultChecked={value === undefined ? true : !!value} className="h-4 w-4 accent-graphite" />
        {f.label}
      </label>
    );
  }
  return (
    <div>
      <label htmlFor={id} className="block text-[11px] font-medium uppercase tracking-[0.18em]">
        {f.label}
        {f.required && <span aria-hidden="true"> *</span>}
      </label>
      {f.type === "textarea" ? (
        <textarea {...common} rows={f.rows ?? 4} maxLength={f.max} defaultValue={String(value ?? "")} className={`${input} font-mono text-[13px] leading-relaxed`} />
      ) : f.type === "select" ? (
        <select {...common} defaultValue={String(value ?? f.options?.[0]?.value ?? "")} className={input}>
          {f.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : f.type === "number" ? (
        <input {...common} type="number" defaultValue={Number(value ?? 0)} className={input} />
      ) : f.type === "datetime" ? (
        <input {...common} type="datetime-local" defaultValue={toLocal(value)} className={input} />
      ) : (
        <input {...common} type="text" maxLength={f.max} defaultValue={String(value ?? "")} className={input} />
      )}
      {help}
    </div>
  );
}
