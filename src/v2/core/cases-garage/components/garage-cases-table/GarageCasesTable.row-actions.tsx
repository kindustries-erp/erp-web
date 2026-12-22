import {
  Columns3,
  Copy,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  Network,
  Pencil,
  PictureInPicture2,
  Printer,
  Scale,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import { GarageCasePrintKind } from "../garage-case-print/garageCasePrint.type";
import { buildGarageCaseEinvoiceActionGroups } from "./GarageCasesTable.einvoice-action";
import type { GarageCaseTranslate } from "./GarageCaseColumns.type";

/** Module bơm thao tác mở drawer; core không giữ trạng thái và không gọi API. */
export interface GarageCaseRowActionContext {
  t: GarageCaseTranslate;
  /** Có quyền sửa vụ việc garage. */
  canUpdate: boolean;
  onOpenDetail: (item: GarageCaseListItem) => void;
  /** Mở thẻ Mini View của phiếu dịch vụ. */
  onOpenMiniView?: (item: GarageCaseListItem) => void;
  /** Mở Mini Canvas sơ đồ chứng từ liên kết của phiếu dịch vụ. */
  onOpenMiniCanvas?: (item: GarageCaseListItem) => void;
  /** Mở chi tiết ở chế độ sửa. */
  onOpenEdit: (item: GarageCaseListItem) => void;
  /** Mở tab Tài chính để đối soát. */
  onOpenFinancials: (item: GarageCaseListItem) => void;
  /** Nhân bản: mở form tạo phiếu điền sẵn từ dòng. Bỏ trống thì không có mục này. */
  onClone?: (item: GarageCaseListItem) => void;
  /** Đối chiếu thu chi của phiếu bằng file Excel. Bỏ trống thì không có mục này. */
  onReconcile?: (item: GarageCaseListItem) => void;
  /** Có quyền tạo phiếu (khóa mục Nhân bản khi không có). */
  canCreate?: boolean;
  /** In báo giá sửa chữa hoặc lợi nhuận dự kiến trực tiếp từ dòng. */
  onPrint?: (item: GarageCaseListItem, kind: GarageCasePrintKind) => void;
  /** Mở hóa đơn nháp Viettel của phiếu (chỉ hiện với phiếu kết thúc có xuất hóa đơn). */
  onCreateEinvoice?: (item: GarageCaseListItem) => void;
  /** Hành động so sánh hàng loạt khi đang chọn >= 2 dòng trên bảng. */
  bulkCompare?: {
    count: number;
    disabled?: boolean;
    disabledReason?: string;
    onCompare: () => void;
  };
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
      ...(ctx.bulkCompare
        ? [
            {
              groupLabel: t(
                "v2.garageCases.compare.bulkGroup",
                "Thao tác hàng loạt",
              ),
              items: [
                {
                  label: t(
                    "v2.garageCases.compare.contextAction",
                    "So sánh {{count}} phiếu đã chọn",
                  ).replace("{{count}}", String(ctx.bulkCompare.count)),
                  icon: <Columns3 className={ICON} />,
                  disabled: ctx.bulkCompare.disabled,
                  disabledReason: ctx.bulkCompare.disabledReason,
                  onClick: ctx.bulkCompare.onCompare,
                },
              ],
            },
          ]
        : []),
      {
        groupLabel: t("v2.garageCases.rowActions.lookupGroup", "Tra cứu"),
        items: [
          {
            label: t("v2.garageCases.rowActions.viewDetail", "Xem chi tiết"),
            icon: <Eye className={ICON} />,
            onClick: () => ctx.onOpenDetail(item),
          },
          ...(ctx.onOpenMiniView
            ? [
                {
                  label: t("v2.miniView.openFromRow", "Mở Mini View"),
                  icon: <PictureInPicture2 className={ICON} />,
                  onClick: () => ctx.onOpenMiniView!(item),
                },
              ]
            : []),
          ...(ctx.onOpenMiniCanvas
            ? [
                {
                  label: t(
                    "v2.miniView.openCanvasFromRow",
                    "Mở Sơ đồ liên kết (Mini)",
                  ),
                  icon: <Network className={ICON} />,
                  onClick: () => ctx.onOpenMiniCanvas!(item),
                },
              ]
            : []),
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
          ...(ctx.onReconcile
            ? [
                {
                  label: t(
                    "v2.garageCases.rowActions.reconcilePayments",
                    "Đối chiếu thu chi (Excel)",
                  ),
                  icon: <FileCheck2 className={ICON} />,
                  onClick: () => ctx.onReconcile!(item),
                },
              ]
            : []),
          ...(ctx.onClone
            ? [
                {
                  label: t("v2.garageCases.rowActions.clone", "Nhân bản"),
                  icon: <Copy className={ICON} />,
                  onClick: () => ctx.onClone!(item),
                  disabled: !ctx.canCreate,
                  disabledReason: ctx.canCreate
                    ? undefined
                    : t(
                        "v2.garageCases.rowActions.noCreatePermission",
                        "Bạn không có quyền tạo phiếu garage",
                      ),
                },
              ]
            : []),
        ],
      },
      ...buildGarageCaseEinvoiceActionGroups(
        t,
        item,
        canUpdate,
        ctx.onCreateEinvoice,
      ),
      ...(ctx.onPrint
        ? [
            {
              groupLabel: t("v2.garageCasePrint.menu.trigger", "In báo giá"),
              items: [
                {
                  label: t(
                    "v2.garageCasePrint.menu.repairQuote",
                    "Báo giá sửa chữa",
                  ),
                  icon: <Printer className={ICON} />,
                  onClick: () =>
                    ctx.onPrint!(item, GarageCasePrintKind.REPAIR_QUOTE),
                },
                {
                  label: t(
                    "v2.garageCasePrint.menu.insuranceSettlement",
                    "Quyết toán lệnh",
                  ),
                  icon: <Printer className={ICON} />,
                  onClick: () =>
                    ctx.onPrint!(
                      item,
                      GarageCasePrintKind.INSURANCE_SETTLEMENT,
                    ),
                },
                {
                  label: t(
                    "v2.garageCasePrint.menu.expectedProfit",
                    "Lợi nhuận dự kiến",
                  ),
                  icon: <Printer className={ICON} />,
                  onClick: () =>
                    ctx.onPrint!(item, GarageCasePrintKind.EXPECTED_PROFIT),
                },
                {
                  label: t(
                    "v2.garageCasePrint.menu.repairQuoteExcel",
                    "Xuất Excel báo giá",
                  ),
                  icon: <FileSpreadsheet className={ICON} />,
                  onClick: () =>
                    ctx.onPrint!(item, GarageCasePrintKind.REPAIR_QUOTE_EXCEL),
                },
              ],
            },
          ]
        : []),
    ];
  };
