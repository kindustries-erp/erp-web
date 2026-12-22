import { V2Input, V2Switch } from "@/v2/shared/components/atoms";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { cn } from "@/v2/shared/utils/cn";
import { V2_FIELD_SIZE_CLASS } from "@/v2/shared/utils/v2FieldSize";
import type { GarageItemGroupFormValue } from "../../../domain/garageItemGroup";
import {
  GarageItemAccountFields,
  type GarageItemAccountOption,
} from "../garage-item-form/GarageItemAccountFields";

interface Props {
  form: GarageItemGroupFormValue;
  accounts: GarageItemAccountOption[];
  errorField: string | null;
  errorMessage: string;
  t: (key: string, fallback?: string) => string;
  setField: <K extends keyof GarageItemGroupFormValue>(
    key: K,
    value: GarageItemGroupFormValue[K],
  ) => void;
}

/** Form nhóm hàng: mã, tên, trạng thái và ba tài khoản kế toán của nhóm */
export function GarageItemGroupFormSections(props: Props) {
  const { form, t, setField } = props;
  const label = (key: string, fallback: string) =>
    t(`v2.itemsGarage.groups.columns.${key}`, fallback);
  const text = (key: "groupCode" | "groupName", fallback: string) => (
    <DrawerField
      label={label(key, fallback)}
      required
      error={props.errorField === key ? props.errorMessage : undefined}
    >
      <V2Input
        aria-label={label(key, fallback)}
        value={form[key]}
        className={cn(V2_FIELD_SIZE_CLASS, key === "groupCode" && "font-mono")}
        onChange={(event) => setField(key, event.target.value)}
      />
    </DrawerField>
  );

  return (
    <>
      <DrawerSection title={t("v2.itemsGarage.form.identity", "Thông tin")}>
        <div className="grid gap-3 sm:grid-cols-2">
          {text("groupCode", "Mã nhóm")}
          {text("groupName", "Tên nhóm")}
          <DrawerField label={label("isActive", "Đang dùng")}>
            <V2Switch
              aria-label={label("isActive", "Đang dùng")}
              checked={form.isActive}
              onCheckedChange={(checked) => setField("isActive", checked)}
            />
          </DrawerField>
        </div>
      </DrawerSection>
      <DrawerSection
        title={t("v2.itemsGarage.accounts.title", "Tài khoản kế toán")}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <GarageItemAccountFields
            values={form}
            accounts={props.accounts}
            t={t}
            onChange={setField}
          />
        </div>
      </DrawerSection>
    </>
  );
}
