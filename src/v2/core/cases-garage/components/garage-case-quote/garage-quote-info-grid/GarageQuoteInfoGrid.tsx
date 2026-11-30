import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageVoucherNameText } from "../../../customer";
import type { GarageCaseDetail } from "../../../cases";
import {
  buildGarageQuoteCustomerRows,
  buildGarageQuoteVehicleRows,
} from "./GarageQuoteInfoGrid.rows";

/** Khối khách hàng và xe của báo giá, chỉ xem. */
export function GarageQuoteInfoGrid({ record }: { record: GarageCaseDetail }) {
  const { t } = useV2Translation();
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border border-border-light bg-surface p-3 md:grid-cols-2">
      <div className="min-w-0">
        <V2DrawerRowList rows={buildGarageQuoteCustomerRows(t, record)} />
        <GarageVoucherNameText
          customerName={record.customerName}
          voucherName={record.voucherCustomerName}
        />
      </div>
      <V2DrawerRowList
        className="min-w-0"
        rows={buildGarageQuoteVehicleRows(t, record)}
      />
    </div>
  );
}
