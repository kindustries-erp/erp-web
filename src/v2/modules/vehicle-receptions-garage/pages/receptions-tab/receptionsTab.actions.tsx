import { ClipboardPlus, Eye, Plus, Printer } from "lucide-react";
import {
  canCreateCase,
  type ReceptionListItem,
} from "@/v2/core/vehicle-receptions";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.receptionsGarage.actions.${key}`;

export const createIcon = <Plus className="h-4 w-4" />;

export interface ReceptionRowHandlers {
  onView: (row: ReceptionListItem) => void;
  onPrint: (row: ReceptionListItem) => void;
  /** Mở form tạo phiếu dịch vụ điền sẵn từ phiếu; bỏ trống khi thiếu quyền. */
  onCreateCase?: (row: ReceptionListItem) => void;
}

/**
 * Thao tác trên dòng. Phiếu tạo được phiếu dịch vụ (nháp/đã nhận, chưa gắn RO) có thêm nhóm
 * "Thao tác" nên 2 nút nhanh là Xem và Tạo phiếu dịch vụ (In nằm trong menu);
 * phiếu khác có 2 nút nhanh Xem và In. Chuyển trạng thái nằm trong drawer.
 */
export const buildReceptionRowActions =
  (t: Translate, { onView, onPrint, onCreateCase }: ReceptionRowHandlers) =>
  (row: ReceptionListItem): V2RowActionGroup[] => {
    const groups: V2RowActionGroup[] = [
      {
        groupLabel: t(k("groupLookup")),
        items: [
          {
            label: t(k("view")),
            icon: <Eye className="h-3.5 w-3.5" />,
            onClick: () => onView(row),
          },
          {
            label: t(k("print")),
            icon: <Printer className="h-3.5 w-3.5" />,
            onClick: () => onPrint(row),
          },
        ],
      },
    ];
    if (onCreateCase && canCreateCase(row))
      groups.push({
        groupLabel: t(k("groupOperate")),
        items: [
          {
            label: t(k("createCase")),
            icon: <ClipboardPlus className="h-3.5 w-3.5" />,
            onClick: () => onCreateCase(row),
          },
        ],
      });
    return groups;
  };
