import type { DrawerAction } from "@/v2/shared/components/molecules/v2-drawer-footer";
import type { V2DropdownItem } from "@/v2/shared/components/molecules/v2-dropdown";
import { GarageCasePrintKind } from "../garage-case-print/garageCasePrint.type";
import type {
  GarageCaseDrawerEdit,
  GarageCaseDrawerPrint,
  GarageCaseDrawerSync,
} from "./GarageCaseDrawer.type";

type Translate = (key: string, fallback: string) => string;

const syncAction = (
  t: Translate,
  sync: GarageCaseDrawerSync,
): DrawerAction => ({
  label: t(
    "v2.garageCases.caseDrawer.sync.action",
    "Đồng bộ chi tiết từ KGara",
  ),
  variant: "outline",
  align: "left",
  loading: sync.syncing,
  disabled: sync.syncing || !sync.available,
  disabledReason: sync.available
    ? undefined
    : t(
        "v2.garageCases.caseDrawer.sync.unavailable",
        "Vụ việc nhập tay không có phiếu KGara để đồng bộ",
      ),
  onClick: sync.onSync,
});

const linkedDocsAction = (
  t: Translate,
  onOpen: () => void,
  count?: number,
): DrawerAction => {
  const baseLabel = t(
    "v2.garageCases.caseDrawer.views.linkedDocs",
    "Chứng từ liên kết",
  );
  return {
    label:
      typeof count === "number" && count > 0
        ? `${baseLabel} (${count})`
        : baseLabel,
    variant: "outline",
    align: "left",
    onClick: onOpen,
  };
};

/**
 * Mục menu In báo giá. Đang nhập (sửa hoặc tạo, chưa lưu) chỉ in được Báo giá sửa chữa từ bản nháp; Lợi nhuận
 * dự kiến cần số server tính nên chỉ có khi xem.
 */
export function buildGarageCaseDrawerPrintItems(
  t: Translate,
  print: GarageCaseDrawerPrint | undefined,
  editing: boolean,
): V2DropdownItem[] | undefined {
  if (!print) return undefined;
  const quote: V2DropdownItem = {
    key: GarageCasePrintKind.REPAIR_QUOTE,
    label: t("v2.garageCasePrint.menu.repairQuote", "Báo giá sửa chữa"),
    onClick: () => print.onPrint(GarageCasePrintKind.REPAIR_QUOTE),
  };
  if (editing) return [quote];
  return [
    quote,
    {
      key: GarageCasePrintKind.EXPECTED_PROFIT,
      label: t("v2.garageCasePrint.menu.expectedProfit", "Lợi nhuận dự kiến"),
      onClick: () => print.onPrint(GarageCasePrintKind.EXPECTED_PROFIT),
    },
  ];
}

/**
 * Nút ở chân drawer: đang xem thì có đồng bộ KGara, Chứng từ liên kết và Nhân bản; đang sửa thì có Chứng từ liên kết, Hủy và Lưu.
 * Nút sửa trên đầu drawer bị ẩn ở mobile nên mobile có thêm nút ở chân.
 */
export function buildGarageCaseDrawerActions(
  t: Translate,
  edit: GarageCaseDrawerEdit | undefined,
  isMobile: boolean,
  sync?: GarageCaseDrawerSync,
  onOpenLinkedDocs?: () => void,
  linkedDocsCount?: number,
  onClone?: () => void,
): DrawerAction[] | undefined {
  const linked = onOpenLinkedDocs
    ? [linkedDocsAction(t, onOpenLinkedDocs, linkedDocsCount)]
    : [];
  if (edit?.editing) {
    return [
      ...linked,
      {
        label: t("v2.common.cancel", "Hủy"),
        variant: "outline",
        disabled: edit.saving,
        onClick: edit.onCancel,
      },
      {
        label: t("v2.garageCases.caseDrawer.edit.save", "Lưu thay đổi"),
        primary: true,
        loading: edit.saving,
        disabled: edit.saving || !edit.dirty,
        onClick: edit.onSave,
      },
    ];
  }
  const actions: DrawerAction[] = [
    ...(sync ? [syncAction(t, sync)] : []),
    ...linked,
  ];
  if (onClone) {
    actions.push({
      label: t("v2.garageCases.caseDrawer.clone", "Nhân bản"),
      variant: "outline",
      align: "left",
      onClick: onClone,
    });
  }
  if (isMobile && edit?.onStart) {
    actions.push({
      label: t("v2.drawer.edit", "Chỉnh sửa"),
      variant: "outline",
      onClick: edit.onStart,
    });
  }
  return actions.length ? actions : undefined;
}
