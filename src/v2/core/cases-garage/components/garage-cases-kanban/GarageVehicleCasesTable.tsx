import * as React from "react";
import { ExternalLink } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { formatGarageMoney } from "../../cases";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageCaseStatusBadge } from "../garage-case-status-badge";
import type { GarageVehicleKanbanItem } from "../../kanban";

export interface GarageVehicleCasesTableProps {
  item: GarageVehicleKanbanItem;
  vehicleName: string;
  onOpenCase: (caseCode: string) => void;
}

const COLUMNS: Array<{ key: string; label: string; className?: string }> = [
  { key: "colCaseCode", label: "Số phiếu" },
  { key: "colLicensePlate", label: "Biển số xe" },
  { key: "colChassis", label: "Số khung" },
  { key: "colVehicleType", label: "Loại xe" },
  { key: "colModelYear", label: "Đời xe", className: "text-center" },
  { key: "colStatus", label: "Trạng thái", className: "text-center" },
  { key: "colAmount", label: "Số tiền", className: "text-right" },
  { key: "colRemaining", label: "Còn nợ", className: "text-right" },
];

/** Bảng các phiếu của một xe trong popover thẻ Kanban. */
export const GarageVehicleCasesTable: React.FC<
  GarageVehicleCasesTableProps
> = ({ item, vehicleName, onOpenCase }) => {
  const { t } = useV2Translation();

  return (
    <div
      onWheel={(e) => e.stopPropagation()}
      className="overflow-x-auto max-h-64 overflow-y-auto rounded-lg border border-border-light overscroll-contain"
    >
      <table className="w-full text-left border-collapse text-xs">
        <thead className="bg-surface-hover sticky top-0 z-10 border-b border-border-light">
          <tr className="text-[11px] text-muted-fg font-semibold uppercase tracking-wider">
            <th className="py-2 px-2.5 text-center w-10">#</th>
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                className={`py-2 px-2.5 ${col.className ?? ""}`}
              >
                {t(`v2.garageCases.kanban.${col.key}`, col.label)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-light bg-surface">
          {item.cases.map((c, idx) => (
            <tr
              key={c.id || c.rowKey}
              className="hover:bg-surface-hover transition-colors"
            >
              <td className="py-2 px-2.5 text-center text-muted-fg font-mono">
                {idx + 1}
              </td>
              <td className="py-2 px-2.5 whitespace-nowrap">
                <V2Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 font-mono font-bold text-xs text-primary hover:underline inline-flex items-center gap-1"
                  onClick={() => onOpenCase(c.soChungTu || c.id)}
                >
                  <V2Text as="span" variant={null} color="inherit">
                    {c.soChungTu}
                  </V2Text>
                  <ExternalLink className="w-3 h-3 text-muted-fg shrink-0" />
                </V2Button>
              </td>
              <td className="py-2 px-2.5 font-mono font-medium text-foreground whitespace-nowrap">
                {c.bienSoXe || item.licensePlate}
              </td>
              <td className="py-2 px-2.5 font-mono text-[11px] text-muted-fg whitespace-nowrap">
                {c.soKhung || item.chassisNumber || "—"}
              </td>
              <td className="py-2 px-2.5 text-foreground whitespace-nowrap">
                {[c.hangXeName, c.dongXeName].filter(Boolean).join(" ") ||
                  vehicleName ||
                  "—"}
              </td>
              <td className="py-2 px-2.5 text-center font-mono text-muted-fg whitespace-nowrap">
                {c.namSanXuat || item.modelYear || "—"}
              </td>
              <td className="py-2 px-2.5 text-center whitespace-nowrap">
                {c.serviceStatus ? (
                  <GarageCaseStatusBadge status={c.serviceStatus} />
                ) : (
                  "—"
                )}
              </td>
              <td className="py-2 px-2.5 text-right font-mono font-semibold text-foreground whitespace-nowrap">
                {formatGarageMoney(c.billed)}
              </td>
              <td className="py-2 px-2.5 text-right font-mono font-semibold whitespace-nowrap">
                {c.remaining > 0 ? (
                  <V2Text
                    as="span"
                    variant={null}
                    color="inherit"
                    className="text-warn-fg"
                  >
                    {formatGarageMoney(c.remaining)}
                  </V2Text>
                ) : (
                  <V2Text
                    as="span"
                    variant={null}
                    color="inherit"
                    className="text-up-fg"
                  >
                    0 ₫
                  </V2Text>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
