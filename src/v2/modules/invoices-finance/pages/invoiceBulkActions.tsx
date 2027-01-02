import { Tags } from "lucide-react";
import {
  buildV2CompareBulkActions,
  type V2DropdownGroup,
} from "@/v2/shared/components";

export interface InvoiceBulkActionsOptions {
  t: (key: string, fallback?: string) => string;
  /** Không có quyền sửa thì không có mục Mục đích */
  canUpdate: boolean;
  selected: string[];
  onCategorize: (ids: string[]) => void;
  onCompare: (ids: string[]) => void;
}

/** Menu của các dòng hóa đơn đang chọn: mục đích (cần quyền sửa) và so sánh 2–3 hóa đơn. */
export const buildInvoiceBulkActions = ({
  t,
  canUpdate,
  selected,
  onCategorize,
  onCompare,
}: InvoiceBulkActionsOptions): V2DropdownGroup[] => [
  ...(canUpdate
    ? [
        {
          groupLabel: t("v2.invoices.bulkCategory.action", "Mục đích"),
          items: [
            {
              key: "categorize-selected",
              label: t(
                "v2.invoices.bulkCategory.title",
                "Đặt mục đích hóa đơn",
              ),
              icon: <Tags className="h-3.5 w-3.5" />,
              onClick: () => onCategorize(selected),
            },
          ],
        },
      ]
    : []),
  ...buildV2CompareBulkActions({
    groupLabel: t("v2.invoices.compare.groupLabel", "So sánh"),
    actionLabel: t("v2.invoices.compare.action", "So sánh hóa đơn"),
    needMinLabel: t(
      "v2.invoices.compare.needMin",
      "Chọn từ 2 đến 3 hóa đơn để so sánh",
    ),
    exceedMaxLabel: t(
      "v2.invoices.compare.exceedMax",
      "Chỉ so sánh được tối đa 3 hóa đơn cùng lúc",
    ),
    selectedCount: selected.length,
    onCompare: () => onCompare(selected.slice(0, 3)),
  }),
];
