import * as React from "react";
import {
  V2Button,
  V2DrawerFieldGrid,
  V2Modal,
  V2Stack,
  V2Switch,
  V2Text,
  V2Textarea,
  V2TextField,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  toStockWarehouseForm,
  toStockWarehousePayload,
  validateStockWarehouseForm,
  type StockWarehouse,
  type StockWarehouseFormError,
  type StockWarehouseFormValue,
  type StockWarehousePayload,
} from "../../../domain/stockWarehouse";
import { StockWarehousePurposeField } from "./StockWarehousePurposeField";

const K = "v2.stockWarehouses";
const ERROR_FALLBACK: Record<StockWarehouseFormError, string> = {
  branchId: "Chọn chi nhánh",
  code: "Mã kho chỉ gồm chữ không dấu, số, gạch nối và gạch dưới",
  name: "Nhập tên kho",
};

export interface StockWarehouseFormModalProps {
  open: boolean;
  /** `null` là thêm kho mới */
  row: StockWarehouse | null;
  saving?: boolean;
  onClose: () => void;
  onSubmit: (payload: StockWarehousePayload) => void;
  /** Ô chọn chi nhánh do module cung cấp; chỉ dùng khi thêm mới */
  renderBranch: (
    value: { id: string; name: string },
    onChange: (id: string, name: string) => void,
  ) => React.ReactNode;
}

/** Modal thêm, sửa kho. Kho đã tạo không đổi được chi nhánh */
export function StockWarehouseFormModal(props: StockWarehouseFormModalProps) {
  const { open, row, saving = false, onClose, onSubmit } = props;
  const { t } = useV2Translation();
  const [form, setForm] = React.useState(() => toStockWarehouseForm(row));
  const [error, setError] = React.useState<StockWarehouseFormError | null>(
    null,
  );
  React.useEffect(() => {
    if (!open) return;
    setForm(toStockWarehouseForm(row));
    setError(null);
  }, [open, row]);

  const patch = (next: Partial<StockWarehouseFormValue>) => {
    setForm((prev) => ({ ...prev, ...next }));
    setError(null);
  };
  const submit = () => {
    const invalid = validateStockWarehouseForm(form);
    setError(invalid);
    if (!invalid) onSubmit(toStockWarehousePayload(form, row === null));
  };
  const errorOf = (key: StockWarehouseFormError) =>
    error === key ? t(`${K}.errors.${key}`, ERROR_FALLBACK[key]) : undefined;
  const purposeLabel = t(`${K}.columns.purpose`, "Mục đích");
  const noteLabel = t(`${K}.columns.note`, "Ghi chú");

  const fields: V2DrawerFieldItem[] = [
    {
      key: "branchId",
      label: t(`${K}.columns.branch`, "Chi nhánh"),
      required: true,
      error: errorOf("branchId"),
      className: "sm:col-span-2",
      render: () =>
        row ? (
          <V2Text variant="body-sm">{row.branchName ?? "—"}</V2Text>
        ) : (
          props.renderBranch(
            { id: form.branchId, name: form.branchName },
            (branchId, branchName) => patch({ branchId, branchName }),
          )
        ),
    },
    {
      key: "code",
      label: t(`${K}.columns.code`, "Mã kho"),
      required: true,
      error: errorOf("code"),
      render: () => (
        <V2TextField
          viewing={false}
          value={form.code}
          onChange={(code) => patch({ code: code.toUpperCase() })}
        />
      ),
    },
    {
      key: "name",
      label: t(`${K}.columns.name`, "Tên kho"),
      required: true,
      error: errorOf("name"),
      render: () => (
        <V2TextField
          viewing={false}
          value={form.name}
          onChange={(name) => patch({ name })}
        />
      ),
    },
    {
      key: "purpose",
      label: purposeLabel,
      required: true,
      className: "sm:col-span-2",
      render: () => (
        <StockWarehousePurposeField
          label={purposeLabel}
          value={form.purpose}
          onChange={(purpose) => patch({ purpose })}
        />
      ),
    },
    {
      key: "note",
      label: noteLabel,
      className: "sm:col-span-2",
      render: () => (
        <V2Textarea
          aria-label={noteLabel}
          className="min-h-16"
          value={form.note}
          onChange={(e) => patch({ note: e.target.value })}
        />
      ),
    },
  ];

  return (
    <V2Modal
      open={open}
      onOpenChange={(next) => !next && onClose()}
      size="md"
      title={
        row ? t(`${K}.editTitle`, "Sửa kho") : t(`${K}.createTitle`, "Thêm kho")
      }
      footer={
        <V2Stack gap="xs" className="flex-row justify-end">
          <V2Button variant="outline" onClick={onClose} disabled={saving}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button onClick={submit} disabled={saving} isLoading={saving}>
            {t(`${K}.actions.save`, "Lưu")}
          </V2Button>
        </V2Stack>
      }
    >
      <V2Stack gap="sm">
        <V2DrawerFieldGrid fields={fields} columns={2} />
        {form.purpose === "MAIN" && (
          <V2Switch
            checked={form.isDefault}
            onCheckedChange={(isDefault) => patch({ isDefault })}
            label={t(`${K}.isDefault`, "Kho nhận hàng mặc định của chi nhánh")}
          />
        )}
        <V2Switch
          checked={form.isActive}
          onCheckedChange={(isActive) => patch({ isActive })}
          label={t(`${K}.isActive`, "Đang dùng")}
        />
      </V2Stack>
    </V2Modal>
  );
}
