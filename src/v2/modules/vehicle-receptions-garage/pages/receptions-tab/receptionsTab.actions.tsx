import { Eye, Plus, Printer } from "lucide-react";
import type { ReceptionListItem } from "@/v2/core/vehicle-receptions";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.receptionsGarage.actions.${key}`;

export const createIcon = <Plus className="h-4 w-4" />;

/**
 * Thao tác trên dòng: Xem và In / Xuất PDF hiện thành 2 nút nhanh (mắt, máy in);
 * chuyển trạng thái nằm trong drawer.
 */
export const buildReceptionRowActions =
  (
    t: Translate,
    onView: (row: ReceptionListItem) => void,
    onPrint: (row: ReceptionListItem) => void,
  ) =>
  (row: ReceptionListItem): V2RowActionGroup[] => [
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
