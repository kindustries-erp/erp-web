import * as React from "react";
import { V2Combobox, V2Input, V2MultiCombobox } from "@/v2/shared/components";
import type { V2ComboboxOption } from "@/v2/shared/components";

/** Giới tính hợp lệ của file import (khớp schema API) */
const GENDER_OPTIONS: V2ComboboxOption[] = ["Nam", "Nữ", "Khác"].map((v) => ({
  value: v,
  label: v,
}));

const DATE_KEYS = new Set(["birthDate", "startDate", "leaveDate"]);

/** Ô "Nơi làm việc" có thể ghi nhiều mã (`LVL/ĐT`, `LVL, ĐT`), cùng quy ước với API */
export const splitBranchCodes = (text: string): string[] => [
  ...new Set(
    text
      .split(/[/,;]/)
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean),
  ),
];

export interface EmployeeImportEditCellProps {
  /** Key cột cần sửa (field schema import) */
  fieldKey: string;
  /** Giá trị hiện tại: bản sửa nếu có, không thì giá trị trong file */
  value: string;
  edited: boolean;
  disabled?: boolean;
  branchOptions: V2ComboboxOption[];
  /** Ngân hàng theo mã (VCB, MB...) cho ô "Ngân hàng" */
  bankOptions?: V2ComboboxOption[];
  /** Ô chọn một theo danh mục, key là `fieldKey` (phòng ban, hình thức làm việc) */
  catalogOptions?: Record<string, V2ComboboxOption[]>;
  emptyLabel: string;
  onCommit: (value: string) => void;
}

/**
 * Ô sửa một giá trị lỗi/cảnh báo: chi nhánh chọn nhiều, giới tính chọn một, ngày nhập `dd/MM/yyyy`,
 * còn lại nhập text. Ô text giữ state riêng và chỉ ghi khi rời ô để bảng không render lại theo từng phím.
 */
export function EmployeeImportEditCell({
  fieldKey,
  value,
  edited,
  disabled,
  branchOptions,
  bankOptions = [],
  catalogOptions = {},
  emptyLabel,
  onCommit,
}: EmployeeImportEditCellProps) {
  const [draft, setDraft] = React.useState(value);
  React.useEffect(() => setDraft(value), [value]);
  const accent = edited ? "ring-1 ring-primary/60 rounded-md" : undefined;

  if (fieldKey === "branchCode") {
    // Nhân viên làm được nhiều nơi: chọn nhiều mã, gửi lại dạng "LVL/ĐT" như trong file
    const selected = splitBranchCodes(value).filter((c) =>
      branchOptions.some((o) => o.value === c),
    );
    return (
      <V2MultiCombobox
        className={accent}
        aria-label={fieldKey}
        options={branchOptions}
        value={selected}
        onValueChange={(codes) => onCommit(codes.join("/"))}
        placeholder={value || emptyLabel}
        clearable
        disabled={disabled}
      />
    );
  }

  if (fieldKey === "bankName" && bankOptions.length) {
    const match = bankOptions.find(
      (o) => o.value.toLowerCase() === value.trim().toLowerCase(),
    );
    return (
      <V2Combobox
        className={accent}
        aria-label={fieldKey}
        options={bankOptions}
        value={match?.value ?? null}
        onValueChange={(next) => onCommit(next ?? "")}
        placeholder={value || emptyLabel}
        clearable
        disabled={disabled}
      />
    );
  }

  const catalog = catalogOptions[fieldKey];
  if (catalog?.length) {
    const match = catalog.find(
      (o) => o.value.toLowerCase() === value.trim().toLowerCase(),
    );
    return (
      <V2Combobox
        className={accent}
        aria-label={fieldKey}
        options={catalog}
        value={match?.value ?? null}
        onValueChange={(next) => onCommit(next ?? "")}
        placeholder={value || emptyLabel}
        clearable
        disabled={disabled}
      />
    );
  }

  if (fieldKey === "gender") {
    return (
      <V2Combobox
        className={accent}
        options={GENDER_OPTIONS}
        value={GENDER_OPTIONS.some((o) => o.value === value) ? value : null}
        onValueChange={(next) => onCommit(next ?? "")}
        placeholder={value || emptyLabel}
        clearable
        searchable={false}
        disabled={disabled}
      />
    );
  }

  return (
    <V2Input
      sizeVariant="sm"
      containerClassName={accent}
      value={draft}
      placeholder={DATE_KEYS.has(fieldKey) ? "dd/MM/yyyy" : emptyLabel}
      disabled={disabled}
      aria-label={fieldKey}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => draft !== value && onCommit(draft)}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
      }}
    />
  );
}
