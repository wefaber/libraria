import { SELECT_CLASS } from "@/lib/styles";

export interface SelectOption {
  value: string;
  label: string;
}

/** Styled native select on the token roles; the label lives next to it (`htmlFor` = `id`). */
export function SelectField({
  id,
  value,
  options,
  onChange,
  className = "",
}: {
  id: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`${SELECT_CLASS} ${className}`}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
