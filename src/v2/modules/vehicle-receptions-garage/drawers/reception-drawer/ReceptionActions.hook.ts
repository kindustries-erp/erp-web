import * as React from "react";
import {
  allowedActions,
  findMissingPhotos,
  ReceptionAction,
  type CheckTemplate,
  type ReceptionDetail,
} from "@/v2/core/vehicle-receptions";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useVehicleReceptionMutations } from "../../api";
import { useReceptionToast } from "../../hooks/useReceptionToast";
import { ReceptionConfirm } from "./ReceptionDrawer.type";

const usePerm = (action: V2ErpAction) =>
  useV2HasPermission({
    collection: V2ErpResource.GARAGE_VEHICLE_RECEPTIONS,
    action,
  });

/** Nhận xe, giao xe, hủy (có lý do), xóa nháp; luôn qua hộp xác nhận. */
export function useReceptionActions(
  detail: ReceptionDetail | undefined,
  angles: CheckTemplate[],
  /** Lưu checklist đang sửa trước khi chuyển trạng thái; false thì dừng */
  beforeTransition: () => Promise<boolean>,
  onDeleted: () => void,
) {
  const toast = useReceptionToast();
  const m = useVehicleReceptionMutations();
  const canUpdate = usePerm(V2ErpAction.UPDATE);
  const canDelete = usePerm(V2ErpAction.DELETE);
  const [confirm, setConfirm] = React.useState<ReceptionConfirm | null>(null);
  const [reason, setReason] = React.useState("");

  const allowed = detail ? allowedActions(detail.status) : [];
  const can = (a: ReceptionAction) =>
    allowed.includes(a) &&
    (a === ReceptionAction.DELETE ? canDelete : canUpdate);

  const missing = React.useMemo(
    () =>
      detail
        ? findMissingPhotos(
            angles,
            detail.checks.RECEPTION,
            detail.photos.RECEPTION,
          )
        : { angles: [], items: [] },
    [angles, detail],
  );

  const open = (c: ReceptionConfirm) => {
    setReason("");
    setConfirm(c);
  };

  const run = async () => {
    if (!detail || !confirm) return;
    try {
      if (confirm === ReceptionConfirm.DELETE) {
        await m.remove.mutateAsync(detail.id);
        toast.ok("deleted");
        setConfirm(null);
        onDeleted();
        return;
      }
      if (confirm === ReceptionConfirm.CANCEL) {
        await m.cancel.mutateAsync({ id: detail.id, reason: reason.trim() });
        toast.ok("cancelled");
      } else {
        if (!(await beforeTransition())) return;
        if (confirm === ReceptionConfirm.RECEIVE) {
          await m.receive.mutateAsync(detail.id);
          toast.ok("received");
        } else {
          await m.deliver.mutateAsync(detail.id);
          toast.ok("delivered");
        }
      }
      setConfirm(null);
    } catch (error) {
      toast.fail(error);
    }
  };

  return {
    can,
    canUpdate,
    confirm,
    open,
    close: () => setConfirm(null),
    reason,
    setReason,
    missing,
    run,
    running:
      m.receive.isPending ||
      m.deliver.isPending ||
      m.cancel.isPending ||
      m.remove.isPending,
  };
}

export type ReceptionActionsController = ReturnType<typeof useReceptionActions>;
