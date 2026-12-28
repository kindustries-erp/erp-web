import * as React from "react";
import {
  CostGroupBadge,
  OPEX_COST_GROUPS,
  OpexAmountFields,
  OpexPeriodSelect,
  OpexRecurrenceFields,
  formatOpexPeriod,
  isAutoDepreciation,
  resolveCostGroup,
  selectableCategoryKeys,
} from "@/v2/core/operating-expenses";
import {
  DrawerField,
  DrawerRow,
} from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2FormField } from "@/v2/shared/components/molecules/v2-form-field";
import { useOpexGarageBranchesQuery } from "../../api";
import type { OpexGarageDrawerController } from "./OpexGarageDrawer.hook";

interface Props {
  ctl: OpexGarageDrawerController;
  viewing: boolean;
}

const ek = (key: string) => `v2.operatingExpenses.${key}`;

/** Các trường của drawer chi phí; chế độ xem dùng cùng component ở dạng chỉ đọc. */
export const OpexGarageFormFields: React.FC<Props> = ({ ctl, viewing }) => {
  const { t, form, patch } = ctl;
  const branches = useOpexGarageBranchesQuery();
  const categoryOptions = React.useMemo(
    () =>
      OPEX_COST_GROUPS.flatMap((g) =>
        selectableCategoryKeys(g)
          .filter((key) => !isAutoDepreciation(key, form.periodYear))
          .map((key) => ({
            value: key,
            label: `${t(ek(`costGroups.${g}`))} · ${t(ek(`categories.${key}`), key)}`,
          })),
      ),
    [t, form.periodYear],
  );
  const branchOptions = (branches.data ?? []).map((b) => ({
    value: b.id,
    label: `${b.code} - ${b.name}`,
  }));
  const onCategory = (key: string) =>
    patch({
      categoryKey: key,
      categoryName: form.categoryName || t(ek(`categories.${key}`), ""),
    });
  const periodText = formatOpexPeriod({
    year: form.periodYear,
    month: form.periodMonth,
  });

  return (
    <>
      <DrawerSection title={t("v2.opexGarage.drawer.sectionGeneral")}>
        {viewing ? (
          <DrawerRow label={t(ek("fields.period"))} value={periodText} />
        ) : (
          <DrawerField label={t(ek("fields.period"))} required>
            <OpexPeriodSelect
              value={{ year: form.periodYear, month: form.periodMonth }}
              onChange={(p) =>
                p && patch({ periodYear: p.year, periodMonth: p.month })
              }
            />
          </DrawerField>
        )}
        <V2FormField
          type="select"
          label={t(ek("fields.categoryKey"))}
          required
          viewing={viewing}
          value={form.categoryKey}
          options={
            viewing
              ? [
                  {
                    value: form.categoryKey,
                    label: t(
                      ek(`categories.${form.categoryKey}`),
                      form.categoryKey,
                    ),
                  },
                ]
              : categoryOptions
          }
          onChange={onCategory}
        />
        <DrawerRow
          label={t("v2.opexGarage.drawer.costGroup")}
          value={<CostGroupBadge group={resolveCostGroup(form.categoryKey)} />}
        />
        <V2FormField
          label={t(ek("fields.categoryName"))}
          required
          viewing={viewing}
          value={form.categoryName}
          onChange={(v: string) => patch({ categoryName: v })}
        />
        <V2FormField
          type="multi-select"
          label={t(ek("fields.branches"))}
          viewing={viewing}
          value={form.branchIds}
          options={branchOptions}
          onChange={(v: string[]) => patch({ branchIds: v })}
        />
        <V2FormField
          type="textarea"
          label={t(ek("fields.note"))}
          viewing={viewing}
          value={form.note}
          onChange={(v: string) => patch({ note: v })}
        />
      </DrawerSection>
      <DrawerSection title={t("v2.opexGarage.drawer.sectionAmount")}>
        <OpexAmountFields
          viewing={viewing}
          value={{ amount: form.amount, ojAmount: form.ojAmount }}
          onChange={patch}
        />
      </DrawerSection>
      <DrawerSection title={t("v2.opexGarage.drawer.sectionRecurrence")}>
        <OpexRecurrenceFields
          viewing={viewing}
          value={{
            recurring: form.recurring,
            until:
              form.recurrenceUntilYear && form.recurrenceUntilMonth
                ? {
                    year: form.recurrenceUntilYear,
                    month: form.recurrenceUntilMonth,
                  }
                : null,
          }}
          onChange={(r) =>
            patch({
              recurring: r.recurring,
              recurrenceUntilYear: r.until?.year ?? null,
              recurrenceUntilMonth: r.until?.month ?? null,
            })
          }
        />
      </DrawerSection>
    </>
  );
};
