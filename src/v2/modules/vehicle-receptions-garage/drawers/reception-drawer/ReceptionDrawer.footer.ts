import { ReceptionAction } from "@/v2/core/vehicle-receptions";
import type {
  DrawerAction,
  V2DropdownEntry,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import type { ReceptionActionsController } from "./ReceptionActions.hook";
import type { ChecksSaveState } from "./ReceptionChecks.hook";
import type { ReceptionDrawerController } from "./ReceptionDrawer.hook";
import { ReceptionConfirm } from "./ReceptionDrawer.type";

interface FooterInput {
  ctl: ReceptionDrawerController;
  /** Kết quả kiểm tra (gộp lần nhận và lần giao) đang sửa được trên trang */
  checks: ChecksSaveState | null;
  actions: ReceptionActionsController;
  print: () => void;
  /** Màn hình nhập một trang: lưu tất cả (header, checklist) */
  saveEntry: () => Promise<unknown>;
  saveAndReceive: () => Promise<void>;
}

/**
 * Nút chân drawer: form thì Lưu/Hủy; có kiểm tra sửa được thì Lưu kết quả;
 * Nhận xe/Giao xe là nút chính; Hủy phiếu, Xóa, In nằm trong menu.
 */
export function buildReceptionFooter({
  ctl,
  checks,
  actions,
  print,
  saveEntry,
  saveAndReceive,
}: FooterInput): { buttons: DrawerAction[]; menu: V2DropdownEntry[] } {
  const a = (key: string) => ctl.t(`v2.receptionsGarage.actions.${key}`);
  if (ctl.entryMode) {
    const buttons: DrawerAction[] = [
      {
        label: a("close"),
        variant: "outline",
        disabled: ctl.saving,
        onClick: ctl.close,
      },
      {
        label: a("save"),
        variant: actions.canUpdate ? "secondary" : "primary",
        loading: ctl.saving,
        onClick: () => void saveEntry(),
      },
    ];
    if (actions.canUpdate)
      buttons.push({
        label: a("saveAndReceive"),
        variant: "primary",
        disabled: ctl.saving,
        onClick: () => void saveAndReceive(),
      });
    return { buttons, menu: ctl.isNew ? [] : draftMenu(a, actions, print) };
  }
  if (ctl.formMode) {
    return {
      buttons: [
        {
          label: a("close"),
          variant: "outline",
          disabled: ctl.saving,
          onClick: ctl.isNew ? ctl.close : ctl.cancelEdit,
        },
        {
          label: a("save"),
          variant: "primary",
          loading: ctl.saving,
          onClick: () => void ctl.save(),
        },
      ],
      menu: [],
    };
  }

  const buttons: DrawerAction[] = [];
  if (checks?.editable)
    buttons.push({
      label: a("saveChecks"),
      variant: "outline",
      disabled: !checks.dirty,
      loading: checks.saving,
      onClick: () => void checks.save(),
    });
  if (actions.canCreateCase)
    buttons.push({
      label: a("createCase"),
      variant: "outline",
      onClick: () => void actions.createCase(),
    });
  if (actions.can(ReceptionAction.RECEIVE))
    buttons.push({
      label: a("receive"),
      variant: "primary",
      onClick: () => actions.open(ReceptionConfirm.RECEIVE),
    });
  if (actions.can(ReceptionAction.DELIVER))
    buttons.push({
      label: a("deliver"),
      variant: "primary",
      onClick: () => actions.open(ReceptionConfirm.DELIVER),
    });

  return { buttons, menu: draftMenu(a, actions, print, false) };
}

/** Menu phụ: In / Xuất PDF, Tạo phiếu dịch vụ, Hủy phiếu, Xóa nháp (theo quyền và trạng thái). */
function draftMenu(
  a: (key: string) => string,
  actions: ReceptionActionsController,
  print: () => void,
  /** Màn nhập một trang không còn chỗ cho nút riêng: đưa "Tạo phiếu dịch vụ" vào menu. */
  withCreateCase = true,
): V2DropdownEntry[] {
  const menu: V2DropdownEntry[] = [
    { key: "print", label: a("print"), onClick: print },
  ];
  if (withCreateCase && actions.canCreateCase)
    menu.push({
      key: "createCase",
      label: a("createCase"),
      onClick: () => void actions.createCase(),
    });
  if (actions.can(ReceptionAction.CANCEL))
    menu.push({
      key: "cancel",
      label: a("cancel"),
      variant: "danger",
      onClick: () => actions.open(ReceptionConfirm.CANCEL),
    });
  if (actions.can(ReceptionAction.DELETE))
    menu.push({
      key: "delete",
      label: a("delete"),
      variant: "danger",
      onClick: () => actions.open(ReceptionConfirm.DELETE),
    });
  return menu;
}
