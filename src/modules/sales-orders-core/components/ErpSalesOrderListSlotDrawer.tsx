import { useCallback, useEffect, useMemo, useState } from "react";
import { basicMastersApi } from "@/modules/basic-masters/api/basicMastersApi";
import { useBasicMasterInfinite } from "@/modules/basic-masters/hooks/useBasicMasterInfinite";
import { updateEntityTags } from "@/modules/tags/api/tagsApi";
import {
  salesOrdersCoreApi,
  type ErpSalesOrder,
} from "../api/salesOrdersCoreApi";
import {
  SoFormDrawer,
  type SoForm,
  type SoLineForm,
  buildForm,
  calcAmount,
  emptyForm,
  emptyLine,
  toPayload,
} from "./SoFormDrawer";

export interface SoDrawerSlotTarget {
  id: string | null;
  item?: ErpSalesOrder;
  mode: "view" | "edit";
}

export interface ErpSalesOrderListSlotDrawerProps {
  target: SoDrawerSlotTarget;
  canUpdate: boolean;
  onClose: () => void;
  onSaved: (created: boolean) => Promise<void>;
}

/** Wrapper mỗi slot đơn bán hàng V1 giữ form/state độc lập khi thu nhỏ hoặc ghim nhiều drawer. */
export function ErpSalesOrderListSlotDrawer({
  target,
  canUpdate,
  onClose,
  onSaved,
}: ErpSalesOrderListSlotDrawerProps) {
  const [drawerLoading, setDrawerLoading] = useState(Boolean(target.id));
  const [editing, setEditing] = useState<ErpSalesOrder | null>(
    target.item ?? null,
  );
  const [viewOnly, setViewOnly] = useState(target.mode === "view");
  const [form, setForm] = useState<SoForm>(() =>
    target.item ? buildForm(target.item) : emptyForm(),
  );
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingTagIds, setPendingTagIds] = useState<string[]>([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [itemSearch, setItemSearch] = useState("");

  useEffect(() => {
    setViewOnly(target.mode === "view");
  }, [target.mode]);

  useEffect(() => {
    let cancelled = false;
    if (!target.id) {
      setDrawerLoading(false);
      salesOrdersCoreApi
        .nextNo()
        .then((nextNo) => {
          if (!cancelled) setForm((prev) => ({ ...prev, soNo: nextNo }));
        })
        .catch(() => {
          // bỏ qua lỗi lấy số tiếp theo
        });
      return () => {
        cancelled = true;
      };
    }

    setDrawerLoading(true);
    salesOrdersCoreApi
      .get(target.id)
      .then((detail) => {
        if (cancelled) return;
        const customerName =
          detail.customerName || target.item?.customerName || "";
        const mergedDetail = { ...detail, customerName };
        setEditing(mergedDetail);
        setForm(buildForm(mergedDetail));

        if (!customerName && detail.customerId) {
          basicMastersApi
            .list({
              search: detail.customerId || undefined,
              entities: "customers",
            })
            .then((res) => {
              if (cancelled) return;
              const c = res.items.customers?.find(
                (x: { id: string }) => x.id === detail.customerId,
              );
              if (c) {
                const name = `${c.code} — ${c.displayName || c.name}`;
                setEditing((prev) =>
                  prev?.id === detail.id
                    ? { ...prev, customerName: name }
                    : prev,
                );
              }
            })
            .catch(() => {
              // không bắt buộc
            });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setSaveError(
            err instanceof Error
              ? err.message
              : "Không thể tải chi tiết sales order",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setDrawerLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [target.id, target.item]);

  const {
    data: customersData,
    fetchNextPage: fetchNextCustomers,
    isFetchingNextPage: loadingCustomers,
  } = useBasicMasterInfinite({
    search: customerSearch,
    limit: 50,
    entities: "customers",
  });

  const {
    data: itemsData,
    fetchNextPage: fetchNextItems,
    isFetchingNextPage: loadingItems,
  } = useBasicMasterInfinite({
    search: itemSearch,
    limit: 50,
    entities: "inventoryItems",
    inventoryItemAttributes: viewOnly ? "" : "CAN_BE_SOLD",
  });

  const customerOptions = useMemo(
    () =>
      customersData?.pages.flatMap((p) =>
        (p.items.customers || []).map((c) => ({
          value: c.id,
          label: `${c.code} — ${c.displayName || c.name}`,
        })),
      ) || [],
    [customersData],
  );

  const itemOptions = useMemo(
    () =>
      itemsData?.pages.flatMap((p) =>
        (p.items.inventoryItems || []).map((i) => ({
          value: i.id,
          label: `${i.sku} — ${i.itemName}`,
          original: i,
        })),
      ) || [],
    [itemsData],
  );

  const updateLine = useCallback(
    (index: number, patch: Partial<SoLineForm>) => {
      setForm((prev) => ({
        ...prev,
        lines: prev.lines.map((line, i) => {
          if (i !== index) return line;
          const next = { ...line, ...patch };
          return {
            ...next,
            amount: calcAmount(next.qtyOrdered, next.unitPrice),
          };
        }),
      }));
    },
    [],
  );

  const addLine = useCallback(() => {
    setForm((prev) => ({ ...prev, lines: [...prev.lines, emptyLine()] }));
  }, []);

  const removeLine = useCallback((index: number) => {
    setForm((prev) => ({
      ...prev,
      lines:
        prev.lines.length === 1
          ? [emptyLine()]
          : prev.lines.filter((_, i) => i !== index),
    }));
  }, []);

  const handleSave = useCallback(
    async (overrideStatus?: string) => {
      if (viewOnly) {
        onClose();
        return;
      }
      if (!form.soNo.trim()) {
        setSaveError("Số đơn bán hàng là bắt buộc");
        return;
      }
      if (!form.customerId) {
        setSaveError("Khách hàng là bắt buộc");
        return;
      }
      if (
        !form.lines.length ||
        form.lines.some((line) => !line.qtyOrdered.trim())
      ) {
        setSaveError("Mỗi dòng phải có số lượng đặt hợp lệ");
        return;
      }

      setSaving(true);
      setSaveError(null);
      try {
        const payload = {
          ...toPayload(form),
          status: overrideStatus || form.status,
        };
        if (payload.status === "DRAFT") {
          payload.lines = payload.lines?.map((l) => ({
            ...l,
            serialIds: undefined,
          }));
        }

        const isCreate = !editing;
        if (editing) {
          await salesOrdersCoreApi.update(editing.id, payload);
        } else {
          const created = await salesOrdersCoreApi.create(payload);
          if (pendingTagIds.length > 0 && created?.id) {
            try {
              await updateEntityTags(
                "erp_sales_order",
                created.id,
                pendingTagIds,
              );
            } catch {
              // tags không bắt buộc
            }
          }
        }
        onClose();
        await onSaved(isCreate);
      } catch (e: unknown) {
        const err = e as {
          response?: { data?: { message?: string } };
          message?: string;
        };
        setSaveError(
          err?.response?.data?.message ||
            err?.message ||
            "Không thể lưu sales order",
        );
      } finally {
        setSaving(false);
      }
    },
    [editing, form, onClose, onSaved, pendingTagIds, viewOnly],
  );

  return (
    <SoFormDrawer
      open
      onClose={onClose}
      mode={viewOnly ? "view" : editing ? "edit" : "create"}
      editing={editing}
      form={form}
      setForm={setForm}
      drawerLoading={drawerLoading}
      saving={saving}
      saveError={saveError}
      handleSave={handleSave}
      onRefresh={() => onSaved(false)}
      customerOptions={customerOptions}
      setCustomerSearch={setCustomerSearch}
      fetchNextCustomers={fetchNextCustomers}
      loadingCustomers={loadingCustomers}
      itemOptions={itemOptions}
      setItemSearch={setItemSearch}
      fetchNextItems={fetchNextItems}
      loadingItems={loadingItems}
      addLine={addLine}
      removeLine={removeLine}
      updateLine={updateLine}
      pendingTagIds={pendingTagIds}
      onPendingTagsChange={setPendingTagIds}
      onToggleEdit={
        viewOnly &&
        canUpdate &&
        editing &&
        !["CANCELLED"].includes(editing.status || "DRAFT")
          ? () => setViewOnly(false)
          : undefined
      }
    />
  );
}
