import { Eye, Pencil, Scale, SlidersHorizontal, Users } from "lucide-react";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import type { GarageCaseTranslate } from "./GarageCaseColumns.type";

/** Module bơm thao tác mở drawer; core không giữ trạng thái và không gọi API. */
export interface GarageCaseRowActionContext {
  t: GarageCaseTranslate;
  /** Có quyền sửa vụ việc garage. */
  canUpdate: boolean;
  onOpenDetail: (item: GarageCaseListItem) => void;
  /** Mở chi tiết ở chế độ sửa. */
  onOpenEdit: (item: GarageCaseListItem) => void;
  /** Mở tab Tài chính để đối soát. */
  onOpenFinancials: (item: GarageCaseListItem) => void;
}

const ICON = "h-4 w-4";

/** Thao tác trên một dòng của danh sách phiếu dịch vụ. */
export const buildGarageCaseRowActions =
  (ctx: GarageCaseRowActionContext) =>
  (item: GarageCaseListItem): V2RowActionGroup[] => {
    const { t, canUpdate } = ctx;
    const editGuard = {
      disabled: !canUpdate,
      disabledReason: canUpdate
        ? undefined
        : t(
            "v2.garageCases.rowActions.noUpdatePermission",
            "Bạn không có quyền sửa phiếu garage",
          ),
    };
    return [
      {
        groupLabel: t("v2.garageCases.rowActions.lookupGroup", "Tra cứu"),
        items: [
          {
            label: t("v2.garageCases.rowActions.viewDetail", "Xem chi tiết"),
            icon: <Eye className={ICON} />,
            onClick: () => ctx.onOpenDetail(item),
          },
          {
            label: t(
              "v2.garageCases.rowActions.viewPartnerDetail",
              "Chi tiết theo đối tượng",
            ),
            icon: <Users className={ICON} />,
            onClick: () => ctx.onOpenDetail(item),
          },
        ],
      },
      {
        groupLabel: t("v2.garageCases.rowActions.manageGroup", "Thao tác"),
        items: [
          {
            label: t("v2.garageCases.rowActions.edit", "Chỉnh sửa"),
            icon: <Pencil className={ICON} />,
            onClick: () => ctx.onOpenEdit(item),
            ...editGuard,
          },
          {
            label: t("v2.garageCases.rowActions.classify", "Phân loại"),
            icon: <SlidersHorizontal className={ICON} />,
            onClick: () => ctx.onOpenEdit(item),
            ...editGuard,
          },
          {
            label: t("v2.garageCases.rowActions.reconcile", "Đối soát"),
            icon: <Scale className={ICON} />,
            onClick: () => ctx.onOpenFinancials(item),
          },
        ],
      },
    ];
  };
