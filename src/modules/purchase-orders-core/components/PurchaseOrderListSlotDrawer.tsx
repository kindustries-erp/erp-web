import { useCallback, useEffect, useState } from "react";
import {
  operationalApi,
  type OperationalDocument,
} from "@/modules/operational/api/operationalApi";
import {
  purchaseOrdersCoreApi,
  type ErpPoReceipt,
} from "../api/purchaseOrdersCoreApi";
import { PurchaseOrderDrawer } from "./PurchaseOrderDrawer";

export interface PoDrawerSlotTarget {
  id: string | null;
  row: OperationalDocument | null;
  mode: "view" | "edit";
  initialTab: string;
}

export interface PurchaseOrderListSlotDrawerProps {
  target: PoDrawerSlotTarget;
  canUpdatePo: boolean;
  isAdminEmail: boolean;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
  onExportExcel: (row: OperationalDocument) => void;
}

/** Wrapper mỗi slot PO giữ state chi tiết, tab, mode và tag độc lập khi thu nhỏ/ghim. */
export function PurchaseOrderListSlotDrawer({
  target,
  canUpdatePo,
  isAdminEmail,
  onClose,
  onSaved,
  onExportExcel,
}: PurchaseOrderListSlotDrawerProps) {
  const [editing, setEditing] = useState<OperationalDocument | null>(
    target.row,
  );
  const [loading, setLoading] = useState(Boolean(target.id));
  const [viewOnly, setViewOnly] = useState(target.mode === "view");
  const [activeTabKey, setActiveTabKey] = useState(target.initialTab);
  const [poReceipts, setPoReceipts] = useState<ErpPoReceipt[]>([]);
  const [pendingTagIds, setPendingTagIds] = useState<string[]>([]);

  useEffect(() => {
    setViewOnly(target.mode === "view");
    setActiveTabKey(target.initialTab);
  }, [target.mode, target.initialTab]);

  useEffect(() => {
    let cancelled = false;
    if (!target.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([
      operationalApi.getDocument("purchase_orders", target.id),
      purchaseOrdersCoreApi.get(target.id).catch(() => ({ receipts: [] })),
    ])
      .then(([doc, po]) => {
        if (cancelled) return;
        setEditing(doc);
        setPoReceipts((po as { receipts?: ErpPoReceipt[] }).receipts || []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [target.id]);

  const handleClose = useCallback(() => {
    setPendingTagIds([]);
    onClose();
  }, [onClose]);

  const handleToggleEdit = useCallback(() => {
    setViewOnly(false);
  }, []);

  return (
    <PurchaseOrderDrawer
      open
      loading={loading}
      editing={editing}
      viewOnly={viewOnly}
      activeTabKey={activeTabKey}
      onTabChange={setActiveTabKey}
      poReceipts={poReceipts}
      onClose={handleClose}
      onSaved={onSaved}
      onToggleEdit={canUpdatePo ? handleToggleEdit : undefined}
      onExportExcel={editing ? () => onExportExcel(editing) : undefined}
      isAdminEmail={isAdminEmail}
      pendingTagIds={pendingTagIds}
      onPendingTagsChange={setPendingTagIds}
    />
  );
}
