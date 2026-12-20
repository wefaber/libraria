import { useId, type ReactNode } from "react";
import { Field, type PropControl as Control } from "@wefaber/ui";
import { SelectField } from "@/components/SelectField";
import { LABEL } from "@/lib/styles";

export interface PropControlRowProps {
  name: string;
  control: Control;
  value: unknown;
  onChange: (value: unknown) => void;
}

/** One inspector row generated from the `props` of a component meta (select, boolean, text or number). */
export function PropControlRow({ name, control, value, onChange }: PropControlRowProps) {
  const id = useId();
  const current = value === undefined ? control.default : value;

  if (control.type === "boolean") {
    return (
      <div className="flex items-center justify-between gap-3 pointer-coarse:min-h-11">
        <label htmlFor={id} className="text-body text-text">
          {name}
        </label>
        <input
          id={id}
          type="checkbox"
          checked={Boolean(current)}
          onChange={(event) => onChange(event.target.checked)}
          className="size-4 accent-accent"
        />
      </div>
    );
  }

  let input: ReactNode;
  if (control.type === "select") {
    const options = control.options.map((option) => ({ value: option, label: option }));
    input = (
      <SelectField id={id} value={String(current ?? "")} options={options} onChange={onChange} />
    );
  } else if (control.type === "number") {
    input = (
      <Field
        id={id}
        type="number"
        density="compact"
        value={Number(current ?? 0)}
        min={control.min}
        max={control.max}
        step={control.step}
        onChange={(event) => {
          const next = event.target.value;
          if (next === "" || next === "-") return;
          const parsed = Number(next);
          if (Number.isFinite(parsed)) onChange(parsed);
        }}
      />
    );
  } else {
    input = (
      <Field
        id={id}
        density="compact"
        value={String(current ?? "")}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={LABEL}>
        {name}
      </label>
      {input}
    </div>
  );
}
