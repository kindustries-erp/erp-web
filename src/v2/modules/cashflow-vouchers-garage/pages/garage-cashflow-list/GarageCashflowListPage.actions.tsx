import {
  Ban,
  CheckCircle2,
  Eye,
  Pencil,
  PictureInPicture2,
  Printer,
  Wallet,
} from "lucide-react";
import {
  cashflowVoucherCommands,
  type CashflowVoucherRecord,
} from "@/v2/core/cashflow-vouchers";
import type { V2RowAction, V2RowActionGroup } from "@/v2/shared/types/v2-table";

type Translate = (key: string, fallback?: string) => string;

export interface GarageCashflowRowActionParams {
  t: Translate;
  canUpdate: boolean;
  canCancel: boolean;
  onView: (row: CashflowVoucherRecord) => void;
  onOpenMiniView?: (row: CashflowVoucherRecord) => void;
  onEdit: (row: CashflowVoucherRecord) => void;
  onApprove: (row: CashflowVoucherRecord) => void;
  onMarkPaid: (row: CashflowVoucherRecord) => void;
  onPrint: (row: CashflowVoucherRecord) => void;
  onCancel: (row: CashflowVoucherRecord) => void;
}

const icon = "h-3.5 w-3.5";

/** TRA CỨU (xem, in) rồi THAO TÁC theo luồng trạng thái; phiếu đã hủy khóa thao tác. */
export function buildGarageCashflowRowActions(
  p: GarageCashflowRowActionParams,
) {
  const k = (key: string) => p.t(`v2.garageCashflow.actions.${key}`);
  return (row: CashflowVoucherRecord): V2RowActionGroup[] => {
    const cmd = cashflowVoucherCommands(row.status);
    const reason = k("cancelledReason");
    const operate: V2RowAction[] = [];
    if (p.canUpdate) {
      operate.push(
        {
          label: k("edit"),
          icon: <Pencil className={icon} />,
          disabled: !cmd.canEdit,
          disabledReason: reason,
          onClick: () => p.onEdit(row),
        },
        ...(cmd.canApprove
          ? [
              {
                label: k("approve"),
                icon: <CheckCircle2 className={icon} />,
                onClick: () => p.onApprove(row),
              },
            ]
          : []),
        ...(cmd.canMarkPaid
          ? [
              {
                label: k("markPaid"),
                icon: <Wallet className={icon} />,
                onClick: () => p.onMarkPaid(row),
              },
            ]
          : []),
      );
    }
    if (p.canCancel)
      operate.push({
        label: k("cancel"),
        icon: <Ban className={icon} />,
        variant: "danger",
        disabled: !cmd.canCancel,
        disabledReason: reason,
        onClick: () => p.onCancel(row),
      });

    return [
      {
        groupLabel: k("groupLookup"),
        items: [
          {
            label: k("view"),
            icon: <Eye className={icon} />,
            onClick: () => p.onView(row),
          },
          ...(p.onOpenMiniView
            ? [
                {
                  label: p.t("v2.miniView.openFromRow", "Mở Mini View"),
                  icon: <PictureInPicture2 className={icon} />,
                  onClick: () => p.onOpenMiniView!(row),
                },
              ]
            : []),
          {
            label: k("print"),
            icon: <Printer className={icon} />,
            onClick: () => p.onPrint(row),
          },
        ],
      },
      ...(operate.length
        ? [{ groupLabel: k("groupOperate"), items: operate }]
        : []),
    ];
  };
}
