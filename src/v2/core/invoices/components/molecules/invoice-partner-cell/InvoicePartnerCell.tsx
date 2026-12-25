import * as React from "react";
import { V2CopyButton, V2Text, V2Tooltip } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { InvoicePartnerCellProps } from "./InvoicePartnerCell.type";

/** Nút copy hiện khi rê chuột hoặc focus; màn cảm ứng không có hover nên luôn hiện. */
const COPY_CLASS =
  "h-5 w-5 shrink-0 p-0 text-muted-fg opacity-0 transition-opacity hover:bg-transparent hover:text-foreground focus-visible:opacity-100 group-hover/partner:opacity-100 [@media(hover:none)]:opacity-100";

/** Ô đối tác: tên và mã số thuế cùng một hàng, mỗi giá trị có nút copy. Tên dài thì cắt, MST luôn hiện đủ. */
export const InvoicePartnerCell: React.FC<InvoicePartnerCellProps> = ({
  name,
  taxCode,
}) => {
  const { t } = useV2Translation();
  const partnerName = name?.trim() || "";
  const code = taxCode?.trim() || "";

  return (
    // Ô tự có tooltip: báo bảng đừng bọc tooltip nữa, vì lúc bọc `<td>` bị dựng lại và mất cú bấm copy
    <div
      data-ellipsis-tooltip="true"
      className="group/partner flex w-full min-w-0 items-center gap-1"
    >
      <V2Tooltip content={partnerName || "—"}>
        <V2Text
          as="span"
          variant="body-sm"
          weight="medium"
          truncate
          className="min-w-0"
        >
          {partnerName || "—"}
        </V2Text>
      </V2Tooltip>
      {partnerName && (
        <V2CopyButton
          value={partnerName}
          label={t("v2.invoices.columns.copyPartner", "Copy tên đối tác")}
          className={COPY_CLASS}
        />
      )}
      {code && (
        <>
          <V2Text
            as="span"
            variant="caption"
            color="muted"
            className="shrink-0 font-mono text-[11px] select-text"
          >
            {code}
          </V2Text>
          <V2CopyButton
            value={code}
            label={t("v2.invoices.columns.copyTaxCode", "Copy MST")}
            className={COPY_CLASS}
          />
        </>
      )}
    </div>
  );
};
InvoicePartnerCell.displayName = "InvoicePartnerCell";
