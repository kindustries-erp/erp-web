import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export function ProfileStatusBadge({ status }: { status: string }) {
  const { t } = useV2Translation();
  const normalized = status.toLowerCase();
  const labels: Record<string, string> = {
    active: t("v2.authProfile.statusActive"),
    inactive: t("v2.authProfile.statusInactive"),
    resigned: t("v2.authProfile.statusResigned"),
  };
  return (
    <V2Badge
      variant={normalized === "active" ? "success" : "warning"}
      size="sm"
    >
      {labels[normalized] ?? status}
    </V2Badge>
  );
}
