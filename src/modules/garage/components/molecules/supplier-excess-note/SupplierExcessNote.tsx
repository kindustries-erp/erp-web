import React from "react";
import { useTranslation } from "react-i18next";
import { money } from "@/shared/utils/format";

/** Chi thường đã vượt phần nhà cung cấp: không tính vào "đã chi", không cấn vào hoa hồng. */
export function SupplierExcessNote({ amount }: { amount?: number | string }) {
  const { t } = useTranslation("garage");
  const value = Number(amount) || 0;
  if (value <= 0) return null;

  return (
    <span className="block text-[10px] font-medium text-rose-600 dark:text-rose-400">
      {t("cases.financials.supplierExcess", "Chi vượt phần NCC")}:{" "}
      {money(value)}
    </span>
  );
}
