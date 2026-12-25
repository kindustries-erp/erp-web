import * as React from "react";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction } from "@/v2/shared/types";
import { useStockTransferMutations } from "../api/mutations/useStockTransferMutations";
import { useStockVoucherQuery } from "../api/queries/useStockVoucherQuery";
import {
  canCancelStockTransfer,
  canEditStockTransfer,
  emptyStockTransferForm,
  nextStockTransferStep,
  toStockTransferForm,
  toStockTransferPayload,
  validateStockTransferForm,
  type StockTransferDetail,
  type StockTransferFormError,
  type StockTransferFormValue,
} from "../domain/stockTransfer";
import type {
  InventoryMovementsModuleConfig,
  StockTransferModuleConfig,
  StockWarehouseModuleConfig,
} from "../inventoryMovements.config.type";

export interface StockTransferDrawerProps {
  config: InventoryMovementsModuleConfig & {
    transfer: StockTransferModuleConfig;
    warehouses: StockWarehouseModuleConfig;
  };
  /** `null` là tạo phiếu mới */
  id: string | null;
  onClose: () => void;
  /** Gọi sau khi lưu phiếu mới để trang chuyển drawer sang phiếu vừa tạo */
  onCreated?: (id: string) => void;
}

export type StockTransferConfirm = "receive" | "cancel" | "delete" | null;

const today = () => new Date().toLocaleDateString("sv-SE");

/** Trạng thái drawer phiếu điều chuyển: nạp phiếu, form nháp, quyền và bước kế tiếp theo trạng thái */
export function useStockTransferDrawer(props: StockTransferDrawerProps) {
  const { config, id, onClose, onCreated } = props;
  const { transfer } = config;
  const { t } = useV2Translation();
  const collection = transfer.permissionCollection;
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
    type: transfer.typeCode,
    id,
  });
  const detail = id
    ? ((query.data as StockTransferDetail | undefined) ?? null)
    : null;

  const [editing, setEditing] = React.useState(id === null);
  const [form, setForm] = React.useState<StockTransferFormValue>(() =>
    emptyStockTransferForm(today()),
  );
  const [dirty, setDirty] = React.useState(false);
  const [error, setError] = React.useState<StockTransferFormError | null>(null);
  const [confirm, setConfirm] = React.useState<StockTransferConfirm>(null);
  const [reason, setReason] = React.useState("");

  React.useEffect(() => {
    if (detail && !dirty) setForm(toStockTransferForm(detail));
  }, [detail, dirty]);

  const { save, advance, cancel, remove } = useStockTransferMutations({
    api: transfer.api,
    keys: config.keys,
    t,
    onSaved: (savedId) => {
      setDirty(false);
      setEditing(false);
      if (!id) onCreated?.(savedId);
    },
    onRemoved: onClose,
  });

  const change = (next: StockTransferFormValue) => {
    setForm(next);
    setDirty(true);
    setError(null);
  };
  const submit = () => {
    const invalid = validateStockTransferForm(form);
    setError(invalid);
    if (!invalid) save.mutate({ id, payload: toStockTransferPayload(form) });
  };
  const cancelEdit = () => {
    if (!id) return onClose();
    setDirty(false);
    setError(null);
    setEditing(false);
    if (detail) setForm(toStockTransferForm(detail));
  };
  const step = detail && canUpdate ? nextStockTransferStep(detail) : null;
  /** Nhận hàng ghi bút toán giữa hai chi nhánh nên hỏi lại; gửi và ghi sổ trong chi nhánh chạy ngay */
  const goNext = () => {
    if (!id || !step) return;
    if (step === "receive") setConfirm("receive");
    else advance.mutate({ id, step });
  };
  const closeConfirm = () => {
    setConfirm(null);
    setReason("");
  };
  const runConfirm = () => {
    if (!id) return;
    if (confirm === "receive") advance.mutate({ id, step: "receive" });
    if (confirm === "delete") remove.mutate(id);
    if (confirm === "cancel")
      cancel.mutate({ id, reason: reason.trim() || undefined });
    closeConfirm();
  };

  const isDraft = Boolean(detail && canEditStockTransfer(detail));
  return {
    t,
    detail,
    form,
    error,
    viewing: !editing,
    creating: id === null,
    dirty,
    loading: Boolean(id) && query.isLoading,
    busy:
      save.isPending ||
      advance.isPending ||
      cancel.isPending ||
      remove.isPending,
    saving: save.isPending,
    advancing: advance.isPending,
    cancelling: cancel.isPending,
    step,
    canEdit: isDraft && canUpdate,
    canDelete: isDraft && canDelete,
    canCancel: Boolean(detail && canUpdate && canCancelStockTransfer(detail)),
    confirm,
    reason,
    setReason,
    change,
    submit,
    cancelEdit,
    startEdit: () => setEditing(true),
    goNext,
    openConfirm: setConfirm,
    closeConfirm,
    runConfirm,
  };
}

export type StockTransferDrawerState = ReturnType<
  typeof useStockTransferDrawer
>;
