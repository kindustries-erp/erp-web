import * as React from "react";
import { AlertTriangle, CornerDownRight } from "lucide-react";
import { V2Button, V2Text, V2Tooltip } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import type {
  InvoiceRelation,
  InvoiceRelationRole,
} from "../../../domain/invoice.types";

const K = "v2.invoices.relation";

const ROLE_FALLBACK: Record<InvoiceRelationRole, string> = {
  REPLACES: "Thay cho",
  ADJUSTS: "ĐC cho",
  REPLACED_BY: "Thay bởi",
  ADJUSTED_BY: "ĐC bởi",
};

export interface InvoiceRelationLineProps {
  relation: InvoiceRelation;
  /** Bỏ trống hoặc hóa đơn kia chưa có trong hệ thống thì chỉ hiện chữ. */
  onOpen?: (id: string) => void;
}

/** Một dòng "↳ ĐC bởi 1830: -946.980", bấm số để mở hóa đơn kia. */
export const InvoiceRelationLine: React.FC<InvoiceRelationLineProps> = ({
  relation,
  onOpen,
}) => {
  const { t } = useV2Translation();
  const { id, role, invoiceNo, serialNo, totalAmount } = relation;
  const showAmount = role === "ADJUSTED_BY" && totalAmount != null;
  const tooltip = id
    ? `${serialNo ? `${serialNo} - ` : ""}${invoiceNo}`
    : t(`${K}.notInSystem`, "Hóa đơn này chưa có trong hệ thống");

  return (
    <div className="flex min-w-0 items-center gap-1 text-[11px] leading-tight text-muted-fg">
      <CornerDownRight className="h-3 w-3 shrink-0" aria-hidden />
      <V2Text
        as="span"
        variant="caption"
        className="shrink-0 text-[11px] leading-tight text-muted-fg"
      >
        {t(`${K}.roles.${role}`, ROLE_FALLBACK[role])}
      </V2Text>
      <V2Tooltip content={tooltip}>
        {id && onOpen ? (
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-auto min-w-0 truncate p-0 text-[11px] font-semibold leading-tight text-primary hover:bg-transparent hover:underline"
            onClick={(event) => {
              event.stopPropagation();
              onOpen(id);
            }}
          >
            {invoiceNo}
          </V2Button>
        ) : (
          <V2Text
            as="span"
            variant="caption"
            className="truncate font-semibold text-[11px] leading-tight text-muted-fg"
          >
            {invoiceNo}
          </V2Text>
        )}
      </V2Tooltip>
      {showAmount && (
        <V2Text
          as="span"
          variant="caption"
          className="shrink-0 tabular-nums text-[11px] leading-tight text-muted-fg"
        >
          {totalAmount.toLocaleString("vi-VN")}
        </V2Text>
      )}
    </div>
  );
};
InvoiceRelationLine.displayName = "InvoiceRelationLine";

/** Hóa đơn điều chỉnh/thay thế chưa biết hóa đơn gốc. */
export const InvoiceUnknownOriginal: React.FC = () => {
  const { t } = useV2Translation();
  return (
    <V2Tooltip
      content={t(
        `${K}.unknownOriginalHint`,
        "Chưa rõ hóa đơn gốc, hãy đồng bộ lại hoặc tải lên XML",
      )}
    >
      <V2Text
        as="span"
        variant="caption"
        className="inline-flex items-center gap-1 text-[11px] leading-tight text-warning"
      >
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden />
        {t(`${K}.unknownOriginal`, "Chưa rõ HĐ gốc")}
      </V2Text>
    </V2Tooltip>
  );
};
InvoiceUnknownOriginal.displayName = "InvoiceUnknownOriginal";
