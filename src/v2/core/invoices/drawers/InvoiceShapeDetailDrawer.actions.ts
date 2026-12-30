import type { DrawerAction } from "@/v2/shared/components/organisms/v2-standard-drawer";
import type { InvoiceDrawerState } from "./InvoiceShapeDetailDrawer.hook";

interface InvoiceDrawerActionsInput {
  t: (key: string, fallback: string) => string;
  state: InvoiceDrawerState;
  saving: boolean;
  /** Header mobile không có nút sửa nên đưa xuống footer. */
  mobileEdit?: () => void;
  netoffActions?: DrawerAction[];
  /** Còn thay đổi chưa lưu: bỏ nút Đóng, chỉ đóng bằng nút X có hỏi xác nhận. */
  dirty?: boolean;
  onClose: () => void;
}

/** Nút ở footer theo tab đang mở: tab cấn trừ không hiện Hủy/Lưu của form. */
export function buildInvoiceDrawerActions({
  t,
  state,
  saving,
  mobileEdit,
  netoffActions = [],
  dirty = false,
  onClose,
}: InvoiceDrawerActionsInput): DrawerAction[] {
  const close: DrawerAction[] = dirty
    ? []
    : [{ label: t("v2.invoices.actions.close", "Đóng"), onClick: onClose }];
  // Hộp xác nhận nằm trong phần Cấn trừ nên nút chỉ hiện khi đang mở phần này.
  if (state.tab === "netoff")
    return [...close, ...(state.linkedView === "netoff" ? netoffActions : [])];
  if (state.drawerMode === "edit") {
    return [
      {
        label: t("v2.invoices.actions.cancel", "Hủy"),
        onClick: state.cancelEdit,
      },
      {
        label: t("v2.invoices.actions.save", "Lưu thay đổi"),
        variant: "primary",
        loading: saving,
        onClick: () => void state.handleSave(),
      },
    ];
  }
  return [
    ...(mobileEdit
      ? [
          {
            label: t("v2.invoices.actions.edit", "Chỉnh sửa"),
            onClick: mobileEdit,
          },
        ]
      : []),
    ...close,
  ];
}
