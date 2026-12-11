import * as React from "react";
import {
  Copy,
  Eye,
  PackageCheck,
  Pencil,
  PictureInPicture2,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import type { V2RowAction, V2RowActionGroup } from "@/v2/shared/types/v2-table";
import {
  isProcurementCreator,
  type ProcurementCreatorRef,
} from "../procurement.creator";
import type { ProcurementActionKey } from "../procurement.rules";
import type { ProcurementListConfig } from "./procurementListConfig.type";
import { buildTransitionItems } from "./procurementRowTransitions";

type TFn = (key: string, fallback: string) => string;

const ICON_CLASS = "h-3.5 w-3.5";

/** Trạng thái được phép nhân bản (khớp API: từ chối hoặc hủy) */
const CLONABLE_STATUSES = ["REJECTED", "CANCELLED"];

export interface BuildProcurementRowActionsInput<T extends { id: string }> {
  t: TFn;
  config: ProcurementListConfig<T>;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  currentUserId?: string | null;
  currentUserEmail?: string | null;
  /** Mở drawer của một chứng từ ở chế độ xem hoặc sửa */
  openDrawer: (id: string, mode: "view" | "edit") => void;
  /** Mở Mini View của chứng từ */
  onOpenMiniView?: (row: T) => void;
  /** Mở modal lý do hoặc xác nhận cho một hành động chuyển trạng thái */
  start: (row: T, action: ProcurementActionKey) => void;
  /** Mở modal xóa nháp */
  openDelete: (row: T) => void;
  /** Chuyển sang lập PO từ PR */
  orderFromRequest: (row: T) => void;
  /** Nhân bản phiếu đã từ chối/hủy thành nháp mới */
  cloneRow?: (row: T) => void;
  /** Quyền nhập kho (tạo phiếu nhập) và hành động mở trang nhập kho từ đơn mua */
  canReceive?: boolean;
  receive?: (row: T) => void;
}

/**
 * Dựng menu chuột phải theo dòng, dùng chung cho mọi họ procurement.
 * Nhóm 1 TRA CỨU chỉ có "Xem chi tiết". Nhóm 2 THAO TÁC có Chỉnh sửa đứng đầu
 * để nút nhanh khi hover là Xem + Chỉnh sửa; chuyển trạng thái thường đứng trước
 * các hành động nguy hiểm; Xóa và Xóa vĩnh viễn đứng cuối.
 */
export function buildProcurementRowActions<T extends { id: string }>(
  input: BuildProcurementRowActionsInput<T>,
) {
  const {
    t,
    config,
    canCreate,
    canUpdate,
    canDelete,
    currentUserId,
    currentUserEmail,
    openDrawer,
    onOpenMiniView,
    start,
    openDelete,
    orderFromRequest,
    cloneRow,
    canReceive: canReceiveGoods = false,
    receive,
  } = input;

  return (row: T): V2RowActionGroup[] => {
    const isCreator = isProcurementCreator(
      row as unknown as ProcurementCreatorRef,
      currentUserId,
      currentUserEmail,
    );
    const lookupItems: V2RowAction[] = [
      {
        label: t("v2.procurement.actions.view", "Xem chi tiết"),
        icon: <Eye className={ICON_CLASS} />,
        onClick: () => openDrawer(row.id, "view"),
      },
      ...(onOpenMiniView
        ? [
            {
              label: t("v2.miniView.openFromRow", "Mở Mini View"),
              icon: <PictureInPicture2 className={ICON_CLASS} />,
              onClick: () => onOpenMiniView(row),
            },
          ]
        : []),
    ];

    // Luôn hiện Chỉnh sửa khi có quyền (khớp bảng hóa đơn); không phải nháp thì mờ kèm lý do
    const editable = config.isEditable(row);
    const edit: V2RowAction[] = canUpdate
      ? [
          {
            label: t("v2.procurement.actions.edit", "Chỉnh sửa"),
            icon: <Pencil className={ICON_CLASS} />,
            disabled: !editable,
            disabledReason: t(
              "v2.procurement.actions.editDisabledReason",
              "Chỉ sửa được khi còn nháp",
            ),
            onClick: () => openDrawer(row.id, "edit"),
          },
        ]
      : [];

    // Luôn hiện khi là PR có quyền tạo; không lập được thì mờ kèm lý do (tooltip)
    const orderBlockedKey = config.orderFromRequestBlockedKey?.(row) ?? null;
    const orderAllowed = config.canOrderFromRequest?.(row) ?? false;
    const fromRequest: V2RowAction[] =
      canCreate && config.poHref && config.canOrderFromRequest
        ? [
            {
              label: t(
                "v2.procurement.actions.createOrder",
                "Lập đơn mua từ đề nghị này",
              ),
              icon: <ShoppingCart className={ICON_CLASS} />,
              disabled: !orderAllowed,
              disabledReason: orderAllowed
                ? undefined
                : orderBlockedKey === "fullyOrdered"
                  ? t(
                      "v2.procurement.actions.orderFullyOrderedReason",
                      "Đề nghị đã được lập đủ đơn mua",
                    )
                  : t(
                      "v2.procurement.actions.orderNotApprovedReason",
                      "Chỉ lập đơn mua khi đề nghị đã duyệt",
                    ),
              onClick: () => orderFromRequest(row),
            },
          ]
        : [];

    // PO: "Nhập kho" mở trang nhập kho với đơn đã chọn; không đủ điều kiện thì mờ kèm lý do
    const receiveAllowed = config.canReceive?.(row) ?? false;
    const receiveBlockedKey = config.receiveBlockedKey?.(row) ?? null;
    const receiveItems: V2RowAction[] =
      canReceiveGoods && receive && config.receiveHref && config.canReceive
        ? [
            {
              label: t("v2.procurement.actions.receive", "Nhập kho"),
              icon: <PackageCheck className={ICON_CLASS} />,
              disabled: !receiveAllowed,
              disabledReason: receiveAllowed
                ? undefined
                : receiveBlockedKey === "fullyReceived"
                  ? t(
                      "v2.procurement.actions.receiveFullReason",
                      "Đơn mua đã nhận đủ hàng",
                    )
                  : t(
                      "v2.procurement.actions.receiveNotIssuedReason",
                      "Chỉ nhập kho khi đơn mua đã phát hành",
                    ),
              onClick: () => receive(row),
            },
          ]
        : [];

    const { normal: normalTransitions, danger: dangerTransitions } =
      buildTransitionItems({ t, config, row, isCreator, canUpdate, start });

    const deletable: V2RowAction[] =
      canDelete && config.api.remove && config.isEditable(row)
        ? [
            {
              label: t("v2.procurement.actions.delete", "Xóa"),
              icon: <Trash2 className={ICON_CLASS} />,
              onClick: () => openDelete(row),
              variant: "danger",
            },
          ]
        : [];

    // Nhân bản: chỉ phiếu đã từ chối/hủy, cần quyền tạo
    const rowStatus = (row as unknown as { status?: string }).status ?? "";
    const clonable: V2RowAction[] =
      canCreate &&
      config.cloneable &&
      cloneRow &&
      CLONABLE_STATUSES.includes(rowStatus)
        ? [
            {
              label: t("v2.procurement.actions.clone", "Nhân bản"),
              icon: <Copy className={ICON_CLASS} />,
              onClick: () => cloneRow(row),
            },
          ]
        : [];

    const operate: V2RowAction[] = [
      ...edit,
      ...clonable,
      ...fromRequest,
      ...receiveItems,
      ...normalTransitions,
      ...dangerTransitions,
      ...deletable,
    ];

    return [
      {
        groupLabel: t("v2.procurement.actionGroups.lookup", "Tra cứu"),
        items: lookupItems,
      },
      ...(operate.length
        ? [
            {
              groupLabel: t("v2.procurement.actionGroups.operate", "Thao tác"),
              items: operate,
            },
          ]
        : []),
    ];
  };
}
