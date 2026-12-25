import * as React from "react";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction } from "@/v2/shared/types";
import { useStockIssueMutations } from "../api/mutations/useStockIssueMutations";
import { useStockVoucherQuery } from "../api/queries/useStockVoucherQuery";
import {
  canCancelStockIssue,
  canDeleteStockIssue,
  canEditStockIssue,
  canPostStockIssue,
  emptyStockIssueForm,
  toStockIssueForm,
  toStockIssuePayload,
  validateStockIssueForm,
  type StockIssueFormError,
  type StockIssueFormValue,
} from "../domain/stockIssue";
import type { StockWarehouse } from "../domain/stockWarehouse";
import type {
  InventoryMovementsModuleConfig,
  StockIssueModuleConfig,
} from "../inventoryMovements.config.type";

export interface StockIssueDrawerProps {
  config: InventoryMovementsModuleConfig & { issue: StockIssueModuleConfig };
  /** `null` là tạo phiếu mới */
  id: string | null;
  onClose: () => void;
  /** Gọi sau khi lưu phiếu mới để trang chuyển drawer sang phiếu vừa tạo */
  onCreated?: (id: string) => void;
  /** Gọi sau mỗi lệnh ghi thành công (lưu, ghi sổ, hủy, xóa) */
  onChanged?: () => void;
}

export type StockIssueConfirm = "cancel" | "delete" | "warehouse" | null;

const today = () => new Date().toLocaleDateString("sv-SE");

/** Trạng thái drawer phiếu xuất kho: nạp phiếu, form nháp, quyền theo trạng thái và bốn lệnh ghi */
export function useStockIssueDrawer(props: StockIssueDrawerProps) {
  const { config, id, onClose, onCreated, onChanged } = props;
  const { issue } = config;
  const { t } = useV2Translation();
  const collection = issue.permissionCollection;
  const canUpdate = useV2HasPermission({
    collection,
    action: V2ErpAction.UPDATE,
  });
  const canDelete = useV2HasPermission({
    collection,
    action: V2ErpAction.DELETE,
  });

  const query = useStockVoucherQuery({
    api: config.api,
    keys: config.keys,
    type: issue.typeCode,
    id,
  });
  const detail = id ? (query.data ?? null) : null;

  const [editing, setEditing] = React.useState(id === null);
  const [form, setForm] = React.useState<StockIssueFormValue>(() =>
    emptyStockIssueForm(today()),
  );
  const [dirty, setDirty] = React.useState(false);
  const [error, setError] = React.useState<StockIssueFormError | null>(null);
  const [confirm, setConfirm] = React.useState<StockIssueConfirm>(null);
  const [reason, setReason] = React.useState("");
  /** Phiếu dịch vụ: đang mở ô chọn kho, và kho vừa chọn chờ xác nhận (`null` là tự chọn) */
  const [choosingWarehouse, setChoosingWarehouse] = React.useState(false);
  const [nextWarehouse, setNextWarehouse] =
    React.useState<StockWarehouse | null>(null);

  // Phiếu nạp lại (sau lưu, ghi sổ, hủy) thì form theo dữ liệu máy chủ, trừ khi đang sửa dở
  React.useEffect(() => {
    if (detail && !dirty) setForm(toStockIssueForm(detail));
  }, [detail, dirty]);

  const mutations = useStockIssueMutations({
    api: issue.api,
    keys: config.keys,
    t,
    onSaved: (savedId) => {
      setDirty(false);
      setEditing(false);
      if (!id) onCreated?.(savedId);
    },
    onRemoved: onClose,
    onChanged,
  });
  const { save, post, cancel, remove, setWarehouse } = mutations;

  const change = (next: StockIssueFormValue) => {
    setForm(next);
    setDirty(true);
    setError(null);
  };
  const canSetWarehouse = Boolean(
    detail?.sourceId &&
    detail.status === "DRAFT" &&
    canUpdate &&
    issue.api.setWarehouse,
  );
  /** Phiếu sinh từ phiếu dịch vụ hỏi lại rồi lưu, vì đủ hàng là ghi sổ luôn; phiếu lập tay thì theo form nháp */
  const pickWarehouse = (row: StockWarehouse | null) => {
    if (canSetWarehouse) {
      setNextWarehouse(row);
      setConfirm("warehouse");
    } else
      change({
        ...form,
        warehouseId: row?.id ?? "",
        branchId: row?.branchId ?? "",
      });
  };
  const submit = () => {
    const invalid = validateStockIssueForm(form);
    setError(invalid);
    if (!invalid) save.mutate({ id, payload: toStockIssuePayload(form) });
  };
  const cancelEdit = () => {
    if (!id) return onClose();
    setDirty(false);
    setError(null);
    setEditing(false);
    if (detail) setForm(toStockIssueForm(detail));
  };
  const closeConfirm = () => {
    setConfirm(null);
    setReason("");
    setChoosingWarehouse(false);
  };
  const runConfirm = () => {
    if (!id) return;
    if (confirm === "delete") remove.mutate(id);
    if (confirm === "warehouse")
      setWarehouse.mutate({ id, warehouseId: nextWarehouse?.id ?? null });
    if (confirm === "cancel")
      cancel.mutate({ id, reason: reason.trim() || undefined });
    closeConfirm();
  };

  const viewing = !editing;
  return {
    t,
    detail,
    form,
    error,
    viewing,
    creating: id === null,
    dirty,
    loading: Boolean(id) && query.isLoading,
    busy:
      save.isPending ||
      post.isPending ||
      cancel.isPending ||
      remove.isPending ||
      setWarehouse.isPending,
    saving: save.isPending,
    posting: post.isPending,
    cancelling: cancel.isPending,
    fromSource: Boolean(detail?.sourceId),
    canSetWarehouse,
    pickWarehouse,
    choosingWarehouse,
    chooseWarehouse: () => setChoosingWarehouse(true),
    nextWarehouse,
    canEdit: Boolean(detail && canUpdate && canEditStockIssue(detail)),
    canPost: Boolean(detail && canUpdate && canPostStockIssue(detail)),
    canCancel: Boolean(detail && canUpdate && canCancelStockIssue(detail)),
    canDelete: Boolean(detail && canDelete && canDeleteStockIssue(detail)),
    confirm,
    reason,
    setReason,
    change,
    submit,
    cancelEdit,
    startEdit: () => setEditing(true),
    post: () => id && post.mutate(id),
    openConfirm: setConfirm,
    closeConfirm,
    runConfirm,
  };
}

export type StockIssueDrawerState = ReturnType<typeof useStockIssueDrawer>;
