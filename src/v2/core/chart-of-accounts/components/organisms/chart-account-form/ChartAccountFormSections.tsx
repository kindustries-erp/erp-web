import { V2Input, V2Switch, V2Textarea } from "@/v2/shared/components/atoms";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { cn } from "@/v2/shared/utils/cn";
import { V2_FIELD_SIZE_CLASS } from "@/v2/shared/utils/v2FieldSize";
import {
  CHART_ACCOUNT_TYPES,
  type ChartAccountFormValue,
  type ChartAccountOption,
} from "../../../domain/chartAccount";
import { chartAccountLabel } from "../../../domain/chartAccountRules";

export interface ChartAccountFormSectionsProps {
  form: ChartAccountFormValue;
  /** Tài khoản chọn làm mẹ được (đã loại chính nó) */
  parentOptions: ChartAccountOption[];
  errorField: string | null;
  errorMessage: string;
  t: (key: string, fallback?: string) => string;
  setField: <K extends keyof ChartAccountFormValue>(
    key: K,
    value: ChartAccountFormValue[K],
  ) => void;
}

export function ChartAccountFormSections(props: ChartAccountFormSectionsProps) {
  const { form, t, setField } = props;
  const label = (key: string, fallback: string) =>
    t(`v2.chartOfAccounts.columns.${key}`, fallback);
  const error = (key: string) =>
    props.errorField === key ? props.errorMessage : undefined;
  const text = (key: "accountCode" | "accountName", fallback: string) => (
    <DrawerField label={label(key, fallback)} required error={error(key)}>
      <V2Input
        aria-label={label(key, fallback)}
        value={form[key]}
        maxLength={key === "accountCode" ? 50 : 255}
        className={cn(
          V2_FIELD_SIZE_CLASS,
          key === "accountCode" && "font-mono",
        )}
        onChange={(event) => setField(key, event.target.value)}
      />
    </DrawerField>
  );

  return (
    <DrawerSection title={t("v2.chartOfAccounts.form.identity", "Thông tin")}>
      <div className="grid gap-3 sm:grid-cols-2">
        {text("accountCode", "Số tài khoản")}
        {text("accountName", "Tên tài khoản")}
        <DrawerField
          label={label("accountType", "Loại")}
          required
          error={error("accountType")}
        >
          <V2Combobox
            aria-label={label("accountType", "Loại")}
            className={V2_FIELD_SIZE_CLASS}
            options={CHART_ACCOUNT_TYPES.map((type) => ({
              value: type,
              label: t(`v2.chartOfAccounts.types.${type}`, type),
            }))}
            value={form.accountType || null}
            searchable={false}
            onValueChange={(v) => setField("accountType", v ?? "")}
          />
        </DrawerField>
        <DrawerField label={label("parentAccount", "Tài khoản mẹ")}>
          <V2Combobox
            aria-label={label("parentAccount", "Tài khoản mẹ")}
            className={V2_FIELD_SIZE_CLASS}
            options={props.parentOptions.map((account) => ({
              value: account.id,
              label: chartAccountLabel(
                account.accountCode,
                account.accountName,
              ),
            }))}
            value={form.parentId}
            clearable
            onValueChange={(v) => setField("parentId", v)}
          />
        </DrawerField>
        <DrawerField
          label={label("description", "Diễn giải")}
          className="sm:col-span-2"
        >
          <V2Textarea
            aria-label={label("description", "Diễn giải")}
            value={form.description}
            maxLength={2000}
            onChange={(event) => setField("description", event.target.value)}
          />
        </DrawerField>
        <DrawerField label={label("isActive", "Trạng thái")}>
          <V2Switch
            aria-label={label("isActive", "Trạng thái")}
            checked={form.isActive}
            onCheckedChange={(checked) => setField("isActive", checked)}
          />
        </DrawerField>
      </div>
    </DrawerSection>
  );
}
