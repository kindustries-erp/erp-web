import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { Checkbox } from "@/v2/shared/ui/checkbox";

export interface GarageCaseFlagFieldProps {
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

/** Ô tick kèm nhãn và giải thích. */
export function GarageCaseFlagField({
  label,
  hint,
  checked,
  disabled,
  onChange,
}: GarageCaseFlagFieldProps) {
  return (
    <V2Stack className="mb-2.5 flex-row items-start gap-2.5 rounded-lg border border-border-light bg-surface p-2.5">
      <Checkbox
        checked={checked}
        disabled={disabled}
        onCheckedChange={(value) => onChange(value === true)}
        aria-label={label}
        className="mt-0.5"
      />
      <V2Stack className="min-w-0 gap-0.5">
        <V2Text
          as="label"
          onClick={() => !disabled && onChange(!checked)}
          variant="body-sm"
          weight="semibold"
          className="cursor-pointer select-none"
        >
          {label}
        </V2Text>
        {hint && (
          <V2Text variant="caption" color="muted">
            {hint}
          </V2Text>
        )}
      </V2Stack>
    </V2Stack>
  );
}
