import {
  ClipboardPlus,
  Eye,
  Network,
  Plus,
  Printer,
  Settings,
} from "lucide-react";
import {
  canCreateCase,
  type ReceptionListItem,
} from "@/v2/core/vehicle-receptions";
import type { V2DropdownGroup } from "@/v2/shared/components";
import type { V2TableToolbarConfig } from "@/v2/shared/components/organisms/v2-standard-table";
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

export interface BuildReceptionToolbarCreateInput {
  t: Translate;
  canCreate: boolean;
  onCreate: () => void;
  onOpenGuide?: () => void;
  onOpenSettings?: () => void;
}

const TOOLBAR_ICON = "h-4 w-4";

/**
 * Nút hành động chính + menu dropdown chia nhóm trên toolbar tab Tiếp nhận xe:
 * nhóm "Tra cứu" (Sơ đồ quy trình), "Thao tác" (Thêm phiếu tiếp nhận), "Cấu hình" (Cấu hình tiếp nhận xe).
 */
export function buildReceptionToolbarCreate({
  t,
  canCreate,
  onCreate,
  onOpenGuide,
  onOpenSettings,
}: BuildReceptionToolbarCreateInput): V2TableToolbarConfig["create"] {
  const actions: V2DropdownGroup[] = [
    {
      groupLabel: t(k("groupLookup")),
      hidden: !onOpenGuide,
      items: onOpenGuide
        ? [
            {
              key: "guide",
              label: t(k("workflowGuide")),
              icon: <Network className={TOOLBAR_ICON} />,
              onClick: onOpenGuide,
            },
          ]
        : [],
    },
    {
      groupLabel: t(k("groupOperate")),
      hidden: !canCreate,
      items: [
        {
          key: "create",
          label: t(k("create")),
          icon: <Plus className={TOOLBAR_ICON} />,
          hidden: !canCreate,
          onClick: onCreate,
        },
      ],
    },
    {
      groupLabel: t(k("groupConfig")),
      hidden: !onOpenSettings,
      items: onOpenSettings
        ? [
            {
              key: "settings",
              label: t(k("checkSettings")),
              icon: <Settings className={TOOLBAR_ICON} />,
              onClick: onOpenSettings,
            },
          ]
        : [],
    },
  ];

  const hasVisibleActions = actions.some((g) => !g.hidden);
  if (!canCreate) {
    return hasVisibleActions ? { label: t(k("more")), actions } : undefined;
  }

  return {
    label: t(k("create")),
    icon: createIcon,
    onClick: onCreate,
    actions: hasVisibleActions ? actions : undefined,
  };
}
