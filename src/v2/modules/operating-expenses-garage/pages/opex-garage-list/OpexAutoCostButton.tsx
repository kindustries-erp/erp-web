import * as React from "react";
import { CalendarClock, Users } from "lucide-react";
import { AUTO_DEPRECIATION_FROM_YEAR } from "@/v2/core/operating-expenses";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { navigateV2Url } from "@/v2/shared/utils/v2Url";
import { type OpexAutoCostKind, useOpexGarageAutoCostQuery } from "../../api";

const SOURCES = {
  depreciation: { url: "/fixed-assets-finance?tab=run", icon: CalendarClock },
  payroll: { url: "/payroll-finance?tab=summary", icon: Users },
} as const;
const monthOf = (period: string) => period.split("-").reverse().join("/");

export interface OpexAutoCostButtonProps {
  kind: OpexAutoCostKind;
}

/** Khấu hao hoặc nhân sự Garage lấy từ phân hệ khác, chỉ xem: tổng năm trên nút, bấm ra từng tháng. */
export function OpexAutoCostButton({ kind }: OpexAutoCostButtonProps) {
  const { t } = useV2Translation();
  const [open, setOpen] = React.useState(false);
  const year = Math.max(AUTO_DEPRECIATION_FROM_YEAR, new Date().getFullYear());
  const { url, icon: Icon } = SOURCES[kind];
  const { data } = useOpexGarageAutoCostQuery(kind, year);
  const rows = data ?? [];
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const k = (key: string, values?: Record<string, unknown>) =>
    t(`v2.opexGarage.${kind}.${key}`, values);

  return (
    <>
      <V2Button
        size="sm"
        variant="outline"
        data-testid={`opex-${kind}`}
        leftIcon={<Icon className="h-3.5 w-3.5" />}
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
              onClick={() => navigateV2Url(url)}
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
