import { GarageCustomerDebtSummary } from "@/v2/core/cases-garage";
import { V2Skeleton, V2Text, createInitialQuery } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useGarageCustomerCasesQuery } from "../../../api/queries/useGarageCustomerDocumentsQueries";
import type { GarageCustomerKeys } from "../../../api/garageCustomerKeys";

export interface GarageCustomerDebtPanelProps {
  customerId: string;
  keys: GarageCustomerKeys;
}

/** Công nợ tính trên mọi phiếu của khách, không phụ thuộc bộ lọc: chỉ cần trang đầu một dòng. */
const DEBT_QUERY = { ...createInitialQuery(), page: 1, pageSize: 1 };

/** Tab Công nợ: thẻ tổng phải thu, đã thu, còn nợ và tuổi nợ do API tính. */
export function GarageCustomerDebtPanel({
  customerId,
  keys,
}: GarageCustomerDebtPanelProps) {
  const { t } = useV2Translation();
  const { data, error } = useGarageCustomerCasesQuery({
    keys,
    customerId,
    query: DEBT_QUERY,
  });

  if (data) return <GarageCustomerDebtSummary {...data.extraData} />;
  if (error) {
    return (
      <V2Text variant="caption" color="muted" role="alert">
        {t(
          "v2.garageCustomersPage.debt.loadError",
          "Không thể tải công nợ của khách",
        )}
      </V2Text>
    );
  }
  return <V2Skeleton className="h-48 w-full" />;
}
