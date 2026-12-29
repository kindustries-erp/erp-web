import { V2Badge, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { BusinessPartnerScope } from "../../../domain/entities/businessPartner";
import { partnerScopeLabel } from "./partnerScopeLabel";

export interface BusinessPartnerScopeBadgesProps {
  scopes?: BusinessPartnerScope[];
}

/** Nhãn các phân hệ của đối tác; kèm mã riêng trong phân hệ khi có */
export function BusinessPartnerScopeBadges({
  scopes,
}: BusinessPartnerScopeBadgesProps) {
  const { t } = useV2Translation();
  if (!scopes?.length) return <V2Text className="text-muted-fg">—</V2Text>;
  return (
    <div className="flex min-w-0 flex-wrap gap-1">
      {scopes.map((scope) => (
        <V2Badge
          key={scope.groupKey}
          variant="secondary"
          size="xs"
          title={scope.localCode ?? undefined}
        >
          {partnerScopeLabel(t, scope.groupKey)}
        </V2Badge>
      ))}
    </div>
  );
}
