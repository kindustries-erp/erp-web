import { useState } from "react";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { Eye, EyeOff } from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";

const INPUT_CLASS = "text-base md:text-xs min-h-[44px] md:min-h-0 pr-9";

function getPasswordStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

export function PasswordStrengthBar({ password }: { password: string }) {
  const { t } = useV2Translation();
  if (!password) return null;
  const score = getPasswordStrength(password);
  const levels = [
    {
      label: t("v2.authProfile.password.strengthWeak"),
      color: "bg-destructive",
    },
    {
      label: t("v2.authProfile.password.strengthMedium"),
      color: "bg-amber-400",
    },
    {
      label: t("v2.authProfile.password.strengthStrong"),
      color: "bg-emerald-500",
    },
  ];
  const idx = score <= 1 ? 0 : score <= 2 ? 1 : 2;
  const { label, color } = levels[idx];

  return (
    <div className="mt-1.5 flex items-center gap-2">
      <div className="flex gap-1 flex-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-all duration-300",
              i <= idx ? color : "bg-muted",
            )}
          />
        ))}
      </div>
      <V2Text
        variant="caption"
        className="text-[10px] text-muted-foreground font-medium"
      >
        {label}
      </V2Text>
    </div>
  );
}

export function PasswordInputField({
  value,
  onChange,
  placeholder,
  autoComplete,
  hasError,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  autoComplete?: string;
  hasError?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <V2Input
        type={show ? "text" : "password"}
        className={INPUT_CLASS}
        error={Boolean(hasError)}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
      <V2Button
        type="button"
        variant="ghost"
        size="icon-xs"
        tabIndex={-1}
        onClick={() => setShow((prev) => !prev)}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground"
      >
        {show ? (
          <EyeOff className="w-3.5 h-3.5" />
        ) : (
          <Eye className="w-3.5 h-3.5" />
        )}
      </V2Button>
    </div>
  );
}
