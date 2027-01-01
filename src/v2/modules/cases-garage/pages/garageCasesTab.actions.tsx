import {
  ArrowDownCircle,
  ArrowUpCircle,
  Columns3,
  FileCheck2,
  FileSpreadsheet,
  Network,
  Plus,
  RefreshCw,
} from "lucide-react";
import type { V2DropdownGroup } from "@/v2/shared/components";
import type { V2TableToolbarConfig } from "@/v2/shared/components/organisms/v2-standard-table";

type Translate = (key: string, fallback?: string) => string;

/** Nút chính đồng bộ KGara của một tab (tab Phiếu dịch vụ OJ). */
export interface GarageCasesToolbarSync {
  label: string;
  onClick: () => void;
}

export interface BuildGarageCasesToolbarCreateInput {
  t: Translate;
  canCreate: boolean;
  onCreate: () => void;
  /** Có thì nút chính là đồng bộ, thay cho Thêm phiếu dịch vụ. */
  sync?: GarageCasesToolbarSync;
  onOpenExport: () => void;
  onOpenGuide?: () => void;
  /** Mở đối chiếu thu chi theo kỳ; bỏ trống khi không có quyền. */
  onOpenReconcile?: () => void;
}

const ICON = "h-4 w-4";

/**
 * Nút hành động chính + menu dropdown chia nhóm trên toolbar tab Phiếu dịch vụ:
 * nhóm "Tra cứu" (Xuất Excel, Đối soát thu chi & hóa đơn, Sơ đồ quy trình) và nhóm "Thao tác" (Thêm phiếu dịch vụ).
 */
export function buildGarageCasesToolbarCreate({
  t,
  canCreate,
  onCreate,
  sync,
  onOpenExport,
  onOpenGuide,
  onOpenReconcile,
}: BuildGarageCasesToolbarCreateInput): V2TableToolbarConfig["create"] {
  const createLabel = t("v2.garageCasesPage.create.add", "Thêm phiếu dịch vụ");
  const actions: V2DropdownGroup[] = [
    {
      groupLabel: t("v2.garageCasesPage.actions.groupLookup", "Tra cứu"),
      items: [
        {
          key: "export",
          label: t("v2.garageCaseExport.button", "Xuất Excel"),
          icon: <FileSpreadsheet className={ICON} />,
          onClick: onOpenExport,
        },
        ...(onOpenReconcile
          ? [
              {
                key: "reconcile",
                label: t(
                  "v2.reconciliationGarage.button",
                  "Đối soát thu chi & hóa đơn",
                ),
                icon: <FileCheck2 className={ICON} />,
                onClick: onOpenReconcile,
              },
            ]
          : []),
        ...(onOpenGuide
          ? [
              {
                key: "guide",
                label: t("v2.garageCasesPage.workflowGuide", "Sơ đồ quy trình"),
                icon: <Network className={ICON} />,
                onClick: onOpenGuide,
              },
            ]
          : []),
      ],
    },
    {
      groupLabel: t("v2.garageCasesPage.actions.groupOperate", "Thao tác"),
      hidden: !canCreate,
      items: [
        {
          key: "create",
          label: createLabel,
          icon: <Plus className={ICON} />,
          hidden: !canCreate,
          onClick: onCreate,
        },
      ],
    },
  ];

  if (sync) {
    return {
      label: sync.label,
      icon: <RefreshCw className={ICON} />,
      onClick: sync.onClick,
      actions,
    };
  }

  if (!canCreate) {
    return {
      label: t("v2.garageCasesPage.actions.more", "Thao tác"),
      actions,
    };
  }

  return {
    label: createLabel,
    icon: <Plus className={ICON} />,
    onClick: onCreate,
    actions,
  };
}

export const MIN_COMPARE_CASES = 2;
export const MAX_COMPARE_CASES = 3;

export interface BuildGarageCasesBulkActionsInput {
  t: Translate;
  selectedCount: number;
  onCompare: () => void;
  /** Tạo một phiếu thu/chi cấn trừ cho mọi phiếu đã chọn; không truyền thì ẩn nhóm Thu chi. */
  voucher?: {
    canCreate: boolean;
    onCreate: (type: "RECEIPT" | "PAYMENT") => void;
  };
}

/** Nhóm "Thu chi": tạo phiếu thu / phiếu chi từ các phiếu DV đã chọn. */
function buildVoucherGroup(
  t: Translate,
  selectedCount: number,
  voucher: NonNullable<BuildGarageCasesBulkActionsInput["voucher"]>,
): V2DropdownGroup {
  const k = (key: string, fallback: string) =>
    t(`v2.garageCasesPage.bulkVoucher.${key}`, fallback);
  const disabledReason = !voucher.canCreate
    ? k("noPermission", "Bạn không có quyền tạo phiếu thu chi")
    : selectedCount === 0
      ? k("needSelection", "Chọn ít nhất một phiếu dịch vụ")
      : undefined;
  const count = (label: string) =>
    label.replace("{{count}}", String(selectedCount));
  return {
    groupLabel: k("group", "Thu chi"),
    items: [
      {
        key: "bulk-receipt",
        label: count(k("receipt", "Tạo phiếu thu ({{count}} phiếu)")),
        icon: <ArrowDownCircle className={ICON} />,
        disabled: !!disabledReason,
        disabledReason,
        onClick: () => voucher.onCreate("RECEIPT"),
      },
      {
        key: "bulk-payment",
        label: count(k("payment", "Tạo phiếu chi ({{count}} phiếu)")),
        icon: <ArrowUpCircle className={ICON} />,
        disabled: !!disabledReason,
        disabledReason,
        onClick: () => voucher.onCreate("PAYMENT"),
      },
    ],
  };
}

/** Menu thao tác hàng loạt khi chọn nhiều phiếu ở tab Phiếu dịch vụ. */
export function buildGarageCasesBulkActions({
  t,
  selectedCount,
  onCompare,
  voucher,
}: BuildGarageCasesBulkActionsInput): V2DropdownGroup[] {
  const tooFew = selectedCount < MIN_COMPARE_CASES;
  const tooMany = selectedCount > MAX_COMPARE_CASES;
  const disabledReason = tooFew
    ? t("v2.garageCases.compare.needMin", "Chọn từ 2 đến 3 phiếu để so sánh")
    : tooMany
      ? t(
          "v2.garageCases.compare.exceedMax",
          "Chỉ so sánh được tối đa 3 phiếu cùng lúc",
        )
      : undefined;

  return [
    {
      groupLabel: t("v2.garageCases.compare.groupLabel", "So sánh"),
      items: [
        {
          key: "compare-cases",
          label: t("v2.garageCases.compare.action", "So sánh phiếu"),
          icon: <Columns3 className={ICON} />,
          disabled: tooFew || tooMany,
          disabledReason,
          onClick: onCompare,
        },
      ],
    },
    ...(voucher ? [buildVoucherGroup(t, selectedCount, voucher)] : []),
  ];
}
