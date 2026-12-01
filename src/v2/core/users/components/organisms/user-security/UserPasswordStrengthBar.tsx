import { V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";

function getPasswordStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

export interface UserPasswordStrengthBarProps {
  password: string;
  t: (key: string, fallback?: string) => string;
}

export function UserPasswordStrengthBar({
  password,
  t,
}: UserPasswordStrengthBarProps) {
  if (!password) return null;
  const score = getPasswordStrength(password);
  const idx = score <= 1 ? 0 : score <= 2 ? 1 : 2;
  const levels = [
    { label: t("v2.users.reset.strengthWeak", "Yếu"), color: "bg-destructive" },
    {
      label: t("v2.users.reset.strengthMedium", "Trung bình"),
      color: "bg-amber-400",
    },
    {
      label: t("v2.users.reset.strengthStrong", "Mạnh"),
      color: "bg-emerald-500",
    },
  ];
  const strength = levels[idx];

  return (
    <div className="mt-1.5 flex items-center gap-2">
      <div className="flex gap-1 flex-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-all duration-300",
              i <= idx ? strength.color : "bg-muted",
            )}
          />
        ))}
      </div>
      <V2Text
        variant="caption"
        className="text-[10px] text-muted-foreground font-medium"
      >
        {strength.label}
      </V2Text>
    </div>
  );
}
