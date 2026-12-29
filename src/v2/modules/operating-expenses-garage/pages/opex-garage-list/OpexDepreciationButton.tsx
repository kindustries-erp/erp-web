import * as React from "react";
import { CalendarClock } from "lucide-react";
import { AUTO_DEPRECIATION_FROM_YEAR } from "@/v2/core/operating-expenses";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { navigateV2Url } from "@/v2/shared/utils/v2Url";
import { useOpexGarageDepreciationQuery } from "../../api";

const ASSETS_URL = "/fixed-assets-finance?tab=run";
const monthOf = (period: string) => period.split("-").reverse().join("/");

/** Khấu hao Garage lấy từ sổ tài sản (từ 01/2027), chỉ xem: tổng năm trên nút, bấm ra từng tháng. */
export function OpexDepreciationButton() {
  const { t } = useV2Translation();
  const [open, setOpen] = React.useState(false);
  const year = Math.max(AUTO_DEPRECIATION_FROM_YEAR, new Date().getFullYear());
  const { data } = useOpexGarageDepreciationQuery(year);
  const rows = data ?? [];
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const k = (key: string, values?: Record<string, unknown>) =>
    t(`v2.opexGarage.depreciation.${key}`, values);

  return (
    <>
      <V2Button
        size="sm"
        variant="outline"
        data-testid="opex-depreciation"
        leftIcon={<CalendarClock className="h-3.5 w-3.5" />}
        onClick={() => setOpen(true)}
      >
        {k("label", { year })}: {rows.length ? formatAmount(total) : k("empty")}
      </V2Button>
      <V2Modal
        open={open}
        onOpenChange={setOpen}
        size="sm"
        title={k("label", { year })}
        footer={
          <div className="flex justify-end">
            <V2Button
              size="sm"
              variant="outline"
              onClick={() => navigateV2Url(ASSETS_URL)}
            >
              {k("open")}
            </V2Button>
          </div>
        }
      >
        {rows.length ? (
          <V2DrawerLinesTable
            ariaLabel={k("label", { year })}
            columns={[
              { id: "period", header: k("monthColumn"), grow: true },
              {
                id: "amount",
                header: k("amount"),
                width: 160,
                align: "right",
              },
            ]}
            rows={[...rows, { period: "", amount: total }]}
            getRowKey={(row) => row.period || "total"}
            isRowHighlighted={(row) => !row.period}
            renderCell={(col, row) =>
              col.id === "amount"
                ? formatAmount(row.amount)
                : row.period
                  ? monthOf(row.period)
                  : k("total")
            }
          />
        ) : (
          <V2Text as="p" variant="body-sm" color="muted">
            {k("empty")}
          </V2Text>
        )}
      </V2Modal>
    </>
  );
}
