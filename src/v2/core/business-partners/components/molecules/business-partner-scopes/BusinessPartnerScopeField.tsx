import {
  DrawerField,
  DrawerSection,
  V2MultiCombobox,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { BusinessPartnerScope } from "../../../domain/entities/businessPartner";
import { BusinessPartnerScopeBadges } from "./BusinessPartnerScopeBadges";
import { partnerScopeOptions } from "./partnerScopeLabel";

export interface BusinessPartnerScopeFieldProps {
  viewing: boolean;
  value: string[];
  /** Phân hệ đã lưu, dùng để hiện mã riêng khi xem */
  scopes?: BusinessPartnerScope[];
  onChange: (value: string[]) => void;
}

/** Mục Phân hệ trong drawer đối tác: đối tác hiện ở phân hệ nào thì chọn phân hệ đó */
export function BusinessPartnerScopeField(
  props: BusinessPartnerScopeFieldProps,
) {
  const { t } = useV2Translation();
  const shown = props.value.map(
    (groupKey) =>
      props.scopes?.find((scope) => scope.groupKey === groupKey) ?? {
        groupKey,
        role: "",
      },
  );
  return (
    <DrawerSection title={t("v2.partners.scopes.title", "Phân hệ sử dụng")}>
      <DrawerField
        label={t("v2.partners.columns.scopes", "Phân hệ")}
        helperText={
          props.viewing
            ? undefined
            : t(
                "v2.partners.scopes.hint",
                "Đối tác hiện trong danh mục của các phân hệ được chọn",
              )
        }
      >
        {props.viewing ? (
          <BusinessPartnerScopeBadges scopes={shown} />
        ) : (
          <V2MultiCombobox
            searchable={false}
            options={partnerScopeOptions(t)}
            value={props.value}
            onValueChange={props.onChange}
            placeholder={t("v2.partners.scopes.placeholder", "Chọn phân hệ")}
          />
        )}
      </DrawerField>
    </DrawerSection>
  );
}
