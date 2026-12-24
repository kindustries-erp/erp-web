import { ReceiptText } from "lucide-react";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import {
  isGarageCaseEinvoiceEligible,
  type GarageCaseListItem,
} from "../../cases";
import type { GarageCaseTranslate } from "./GarageCaseColumns.type";

/** Nhóm "Hóa đơn điện tử" của menu dòng: mọi phiếu có chọn xuất hóa đơn, trừ phiếu đã hủy; thiếu quyền sửa thì khóa. */
export function buildGarageCaseEinvoiceActionGroups(
  t: GarageCaseTranslate,
  item: GarageCaseListItem,
  canUpdate: boolean,
  onCreateEinvoice?: (item: GarageCaseListItem) => void,
): V2RowActionGroup[] {
  if (!onCreateEinvoice || !isGarageCaseEinvoiceEligible(item)) return [];
  return [
    {
      groupLabel: t(
        "v2.garageCases.rowActions.einvoiceGroup",
        "Hóa đơn điện tử",
      ),
      items: [
        {
          label: t(
            "v2.garageCases.rowActions.createEinvoice",
            "Tạo hóa đơn nháp",
          ),
          icon: <ReceiptText className="h-4 w-4" />,
          onClick: () => onCreateEinvoice(item),
          disabled: !canUpdate,
          disabledReason: canUpdate
            ? undefined
            : t(
                "v2.garageCases.rowActions.noUpdatePermission",
                "Bạn không có quyền sửa phiếu garage",
              ),
        },
      ],
    },
  ];
}
