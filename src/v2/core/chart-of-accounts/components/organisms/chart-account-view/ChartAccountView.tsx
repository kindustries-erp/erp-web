import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import type { ChartAccountFormValue } from "../../../domain/chartAccount";

export interface ChartAccountViewProps {
  form: ChartAccountFormValue;
  /** "mã — tên" của tài khoản mẹ; rỗng là không có */
  parentLabel: string;
  /** Nhãn chi nhánh của tài khoản con; rỗng với tài khoản thường */
  branchLabel?: string;
  /** Nhãn có hay không hóa đơn của tài khoản con */
  invoiceLabel?: string;
  /** Nhãn trạng thái tách: đã bật tách, đã tách, tài khoản con */
  splitLabel?: string;
  t: (key: string, fallback?: string) => string;
}

const dash = (text: string) => text.trim() || "—";

/** Chế độ xem của drawer tài khoản: thông tin dạng dòng, không có ô nhập. */
export function ChartAccountView(props: ChartAccountViewProps) {
  const { form, t } = props;
  const label = (key: string, fallback: string) =>
    t(`v2.chartOfAccounts.columns.${key}`, fallback);

  return (
    <DrawerSection title={t("v2.chartOfAccounts.form.identity", "Thông tin")}>
      <V2DrawerRowList
        rows={[
          {
            key: "accountCode",
            label: label("accountCode", "Số tài khoản"),
            value: dash(form.accountCode),
            copyable: Boolean(form.accountCode),
            valueClassName: "font-mono",
          },
          {
            key: "accountName",
            label: label("accountName", "Tên tài khoản"),
            value: dash(form.accountName),
            multiline: 2,
          },
          {
            key: "accountType",
            label: label("accountType", "Loại"),
            value: form.accountType
              ? t(
                  `v2.chartOfAccounts.types.${form.accountType}`,
                  form.accountType,
                )
              : "—",
          },
          {
            key: "parentAccount",
            label: label("parentAccount", "Tài khoản mẹ"),
            value:
              props.parentLabel ||
              t("v2.chartOfAccounts.form.noParent", "Không có"),
          },
          ...(props.splitLabel
            ? [
                {
                  key: "splitState",
                  label: label("splitState", "Tách chi nhánh"),
                  value: props.splitLabel,
                },
              ]
            : []),
          ...(props.branchLabel || props.invoiceLabel
            ? [
                {
                  key: "branchId",
                  label: label("branchId", "Chi nhánh"),
                  value: dash(props.branchLabel ?? ""),
                },
                {
                  key: "invoiceFlag",
                  label: label("invoiceFlag", "Hóa đơn"),
                  value: dash(props.invoiceLabel ?? ""),
                },
              ]
            : []),
          {
            key: "description",
            label: label("description", "Diễn giải"),
            value: dash(form.description),
            multiline: 3,
          },
          {
            key: "isActive",
            label: label("isActive", "Trạng thái"),
            value: form.isActive
              ? t("v2.chartOfAccounts.status.active", "Đang dùng")
              : t("v2.chartOfAccounts.status.inactive", "Ngừng dùng"),
          },
        ]}
      />
    </DrawerSection>
  );
}
