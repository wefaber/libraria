import { useId } from "react";
import { Chip } from "@wefaber/ui";
import {
  MODE_LABELS,
  THEMES,
  supportsMode,
  themeById,
  type ThemeId,
  type ThemeMode,
} from "@/lib/theme";
import { LABEL, TOUCH } from "@/lib/styles";
import { SelectField } from "./SelectField";

export interface ThemeSelectProps {
  theme: ThemeId;
  mode: ThemeMode;
  onChange: (theme: ThemeId, mode: ThemeMode) => void;
}

/** Theme + mode picker shared by the workbench toolbar and the Temas section. */
export function ThemeSelect({ theme, mode, onChange }: ThemeSelectProps) {
  const themeId = useId();
  const modeLabelId = useId();
  const current = themeById(theme);

  const pickTheme = (value: string) => {
    const next = value as ThemeId;
    onChange(next, supportsMode(next, mode) ? mode : themeById(next).defaultMode);
  };

  return (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={themeId} className={LABEL}>
          Tema del preview
        </label>
        <SelectField
          id={themeId}
          value={theme}
          onChange={pickTheme}
          className="w-52"
          options={THEMES.map((item) => ({
            value: item.id,
            label: `${item.name} · ${item.product}`,
          }))}
        />
      </div>
      {current.modes.length > 1 && (
        <div className="flex flex-col gap-1.5">
          <span id={modeLabelId} className={LABEL}>
            Modo
          </span>
          <div role="group" aria-labelledby={modeLabelId} className="flex items-center gap-1.5">
            {current.modes.map((item) => (
              <Chip
                key={item}
                className={TOUCH}
                selected={mode === item}
                onClick={() => onChange(theme, item)}
              >
                {MODE_LABELS[item]}
              </Chip>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
